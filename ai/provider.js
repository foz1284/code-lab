// The only file in AI Lab that talks to an AI company or touches the learner's key.
//
// Code Lab is a static site, so there is no server to hold a shared key. Each learner brings
// their own, it stays in their browser, and requests go straight from the browser to the
// company they chose. Never put a real key in this file: everything here is public.
//
// To move to a backend later, keep window.AI_PROVIDER's shape and make complete() call your
// server instead. The rest of the lab only uses:
//   isReady()                                  can we send messages yet?
//   complete({ system, messages, json, signal }) -> { text, truncated }
//       messages are { role: "user" | "assistant", text }
//   connection(), connect(), forget(), companies   used by the "Connect an AI" window
// Failures are thrown as AIError, whose kind is one of the keys of MESSAGES below.
//
// The page's Content-Security-Policy (in index.html) lists the hosts below. Update both together.

(function () {
  "use strict";

  const STORE_KEY = "ailab.connection.v1";
  const TIMEOUT_MS = 120000;
  // Reasoning models spend part of this on thinking, so it is far more than a reply needs.
  const MAX_TOKENS = 16000;

  const MESSAGES = {
    no_key: "Connect an AI first. You need an API key to send messages.",
    bad_key: "Your API key was not accepted. Check that you copied all of it, and that it has not been deleted or expired.",
    no_access: "Your key works, but it is not allowed to do this. Try another model, or check the key's permissions.",
    no_model: "That model is not available to your key. Open the AI settings and pick another one.",
    rate_limit: "You have sent too many messages for now. Wait a minute, then try again.",
    quota: "Your account has run out of credit or reached its limit. Check billing with your AI company, or use a different key.",
    network: "Could not reach the AI. Check your internet connection. A firewall or ad blocker can also cause this.",
    refused: "The AI company turned the request down without saying why. This is often a rate limit or a billing problem. Wait a minute, then try again.",
    timeout: "The AI took too long to answer. Try again.",
    overloaded: "The AI company is having problems or is very busy. Try again in a minute.",
    bad_request: "The AI company did not accept the request. Try another model in the AI settings.",
    blocked: "The AI returned no answer. It may have declined the request. Try saying it another way.",
    aborted: "Stopped.",
  };

  class AIError extends Error {
    constructor(kind, detail) {
      super(MESSAGES[kind]);
      this.name = "AIError";
      this.kind = kind;
      this.detail = detail || "";
    }
  }

  // ================================================================
  // One entry per company. build() makes the request, read() unpacks the reply.
  // ================================================================

  function openAIStyle(base) {
    const headers = (key) => ({ Authorization: "Bearer " + key });
    return {
      build(c, req) {
        const body = {
          model: c.model,
          max_completion_tokens: MAX_TOKENS,
          messages: [{ role: "system", content: req.system }].concat(
            req.messages.map((m) => ({ role: m.role, content: m.text }))
          ),
        };
        if (req.json) body.response_format = { type: "json_object" };
        return { url: base + "/chat/completions", headers: headers(c.key), body: body };
      },
      read(data) {
        const choice = (data.choices || [])[0] || {};
        return { text: (choice.message && choice.message.content) || "", truncated: choice.finish_reason === "length" };
      },
      models: (key) => ({ url: base + "/models", headers: headers(key) }),
      readModels: (data) => (data.data || []).map((m) => m.id),
    };
  }

  const COMPANIES = {
    gemini: {
      name: "Google Gemini",
      model: "gemini-flash-latest",
      keyUrl: "https://aistudio.google.com/apikey",
      note: "Has a free tier. On the free tier, Google may use what you type to improve its products.",
      build(c, req) {
        const body = {
          systemInstruction: { parts: [{ text: req.system }] },
          contents: req.messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.text }] })),
          generationConfig: { maxOutputTokens: MAX_TOKENS },
        };
        if (req.json) body.generationConfig.responseMimeType = "application/json";
        return {
          url: "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(c.model) + ":generateContent",
          headers: { "x-goog-api-key": c.key },
          body: body,
        };
      },
      read(data) {
        const candidate = (data.candidates || [])[0] || {};
        const parts = (candidate.content && candidate.content.parts) || [];
        return {
          text: parts.filter((p) => p.text && !p.thought).map((p) => p.text).join(""),
          truncated: candidate.finishReason === "MAX_TOKENS",
        };
      },
      models: (key) => ({
        url: "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000",
        headers: { "x-goog-api-key": key },
      }),
      readModels: (data) =>
        (data.models || [])
          .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
          .map((m) => m.name.replace(/^models\//, "")),
    },

    openai: Object.assign(openAIStyle("https://api.openai.com/v1"), {
      name: "OpenAI",
      model: "gpt-6.1-terra",
      keyUrl: "https://platform.openai.com/api-keys",
      note: "Paid. A ChatGPT subscription does not include API credit.",
    }),

    anthropic: {
      name: "Anthropic Claude",
      model: "claude-sonnet-5-6",
      keyUrl: "https://platform.claude.com/settings/keys",
      note: "Paid. A Claude subscription does not include API credit.",
      headers: (key) => ({
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      }),
      build(c, req) {
        return {
          url: "https://api.anthropic.com/v1/messages",
          headers: this.headers(c.key),
          body: {
            model: c.model,
            max_tokens: MAX_TOKENS,
            system: req.system,
            messages: req.messages.map((m) => ({ role: m.role, content: m.text })),
          },
        };
      },
      read(data) {
        return {
          text: (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join(""),
          truncated: data.stop_reason === "max_tokens",
        };
      },
      models(key) {
        return { url: "https://api.anthropic.com/v1/models?limit=1000", headers: this.headers(key) };
      },
      readModels: (data) => (data.data || []).map((m) => m.id),
    },

    xai: Object.assign(openAIStyle("https://api.x.ai/v1"), {
      name: "xAI Grok",
      model: "grok-4.7",
      keyUrl: "https://console.x.ai",
      note: "Paid.",
    }),
  };

  // ================================================================
  // The learner's connection: { company, model, key, remember }
  // ================================================================

  // Used when the browser blocks storage, so the lab still works until the page is closed.
  let inMemory = null;

  function connection() {
    for (const name of ["sessionStorage", "localStorage"]) {
      try {
        const saved = JSON.parse(window[name].getItem(STORE_KEY));
        if (saved && saved.key && COMPANIES[saved.company]) return saved;
      } catch (e) {
        // Blocked or corrupt storage: try the next place.
      }
    }
    return inMemory;
  }

  function forget() {
    inMemory = null;
    for (const name of ["sessionStorage", "localStorage"]) {
      try {
        window[name].removeItem(STORE_KEY);
      } catch (e) {
        // ignore
      }
    }
  }

  function store(c) {
    forget();
    inMemory = c;
    try {
      window[c.remember ? "localStorage" : "sessionStorage"].setItem(STORE_KEY, JSON.stringify(c));
    } catch (e) {
      // Still held in memory.
    }
  }

  // Checks the key by listing the models it can use, which costs nothing, then saves it.
  async function connect(c, signal) {
    const key = (c.key || "").trim();
    if (!key) throw new AIError("no_key");
    // Anything else can't go in a request header, and would look like a network failure.
    if (!/^[\x21-\x7e]+$/.test(key)) throw new AIError("bad_key");

    const company = COMPANIES[c.company];
    const model = (c.model || "").trim() || company.model;
    let models = [];
    try {
      models = company.readModels(await send(company.models(key), key, signal));
    } catch (e) {
      // OpenAI keys can be limited to chatting only, which is all this lab needs.
      if (!(e.kind === "no_access" && /scope/i.test(e.detail))) throw e;
    }
    store({ company: c.company, model: model, key: key, remember: !!c.remember });
    return { models: models, modelListed: !models.length || models.includes(model) };
  }

  // ================================================================
  // Sending
  // ================================================================

  async function complete(req) {
    const c = connection();
    if (!c) throw new AIError("no_key");
    const company = COMPANIES[c.company];

    let data;
    try {
      data = await send(company.build(c, req), c.key, req.signal);
    } catch (e) {
      if (e.kind !== "network") throw e;
      // Some companies leave out the header that lets a web page read an error reply, so a bad
      // key looks just like being offline. The models list does send it, so ask that instead.
      await send(company.models(c.key), c.key, req.signal);
      throw new AIError("refused");
    }

    const reply = company.read(data);
    if (!reply.text.trim()) throw new AIError("blocked");
    return reply;
  }

  async function send(request, key, signal) {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, TIMEOUT_MS);
    const stop = () => controller.abort();
    if (signal) {
      if (signal.aborted) stop();
      signal.addEventListener("abort", stop);
    }

    try {
      const res = await fetch(request.url, {
        method: request.body ? "POST" : "GET",
        headers: Object.assign(request.body ? { "Content-Type": "application/json" } : {}, request.headers),
        body: request.body ? JSON.stringify(request.body) : undefined,
        signal: controller.signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      const raw = await res.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch (e) {
        // Handled below: an unreadable success is treated as a server problem.
      }
      if (!res.ok) throw errorFor(res.status, data, key);
      if (!data) throw new AIError("overloaded");
      return data;
    } catch (e) {
      if (e instanceof AIError) throw e;
      if (timedOut) throw new AIError("timeout");
      if (controller.signal.aborted) throw new AIError("aborted");
      throw new AIError("network");
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", stop);
    }
  }

  function errorFor(status, data, key) {
    const err = (data && data.error) || {};
    const text = typeof err === "string" ? err : err.message || "";
    const detail = String(text).split(key).join("[your key]").slice(0, 300);
    const about = (detail + " " + (err.code || "") + " " + (err.type || "")).toLowerCase();

    // Google and xAI answer 400, not 401, for a key they don't recognise.
    if (status === 401 || (status === 400 && /api key (not valid|expired)|incorrect api key/.test(about))) {
      return new AIError("bad_key", detail);
    }
    if (status === 402 || ((status === 400 || status === 403 || status === 429) && /insufficient_quota|credit|billing|spend|usage limit/.test(about))) {
      return new AIError("quota", detail);
    }
    if (status === 429) return new AIError("rate_limit", detail);
    if (status === 403) return new AIError("no_access", detail);
    if (status === 404) return new AIError("no_model", detail);
    if (status === 408 || status === 504) return new AIError("timeout", detail);
    if (status >= 500) return new AIError("overloaded", detail);
    return new AIError("bad_request", detail);
  }

  window.AI_PROVIDER = {
    companies: COMPANIES,
    AIError: AIError,
    isReady: () => !!connection(),
    connection: connection,
    connect: connect,
    forget: forget,
    complete: complete,
  };
})();

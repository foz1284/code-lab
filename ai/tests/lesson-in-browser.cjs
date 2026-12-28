// Plays one lesson in a real browser: failing conversation, review, retry, passing conversation, review.
// The AI company's replies are replaced with the lesson's samples, so no key is needed.
//   npm install --prefix /tmp/pw playwright
//   NODE_PATH=/tmp/pw/node_modules node ai/tests/lesson-in-browser.cjs clear-ask /tmp/shots
// Uses Google Chrome if it is installed. Otherwise run "npx playwright install chromium" first.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const load = require("./load.cjs");

const [id = "clear-ask", shots] = process.argv.slice(2);
const ROOT = path.join(__dirname, "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

function serve() {
  const server = http.createServer((req, res) => {
    let file = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (file.endsWith("/")) file += "index.html";
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
  });
  return new Promise((done) => server.listen(0, () => done(server)));
}

(async () => {
  const lessons = load().AI_LESSONS;
  const index = lessons.findIndex((l) => l.id === id);
  const lesson = lessons[index];
  if (!lesson || lesson.draft) throw new Error("No finished lesson called " + id);

  const server = await serve();
  const browser = await chromium.launch({ channel: fs.existsSync("/usr/local/bin/google-chrome") || fs.existsSync("/usr/bin/google-chrome") ? "chrome" : undefined });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/favicon|404/.test(m.text()) && problems.push(m.text()));
  page.on("dialog", (d) => d.accept());

  let sample;
  let turn = 0;
  await page.route("https://generativelanguage.googleapis.com/**", (route) => {
    const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, headers });
    if (route.request().url().includes("/models?")) {
      return route.fulfill({ headers, json: { models: [{ name: "models/gemini-flash-latest", supportedGenerationMethods: ["generateContent"] }] } });
    }
    const isReview = !!route.request().postDataJSON().generationConfig.responseMimeType;
    const text = isReview ? JSON.stringify(sample.review) : sample.messages.filter((m) => m.role === "assistant")[turn++].text;
    return route.fulfill({ headers, json: { candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }] } });
  });

  const shot = (name) => shots && page.screenshot({ path: path.join(shots, id + "-" + name + ".png") });
  if (shots) fs.mkdirSync(shots, { recursive: true });

  async function play(kind, verdict) {
    sample = lesson.samples[kind];
    turn = 0;
    for (const m of sample.messages.filter((x) => x.role === "user")) {
      await page.fill("#composer", m.text);
      await page.click("#sendBtn");
      await page.waitForFunction(() => !document.querySelector(".waiting") && document.querySelector("#composer").value === "");
    }
    await page.click("#reviewBtn");
    await page.waitForSelector(".verdict");
    const got = await page.textContent(".verdict h2");
    if (got !== verdict) throw new Error(`The ${kind} sample gave "${got}", expected "${verdict}"`);
    await shot(kind);
  }

  try {
    await page.goto(`http://localhost:${server.address().port}/ai/`);
    await page.evaluate((i) => localStorage.setItem("ailab.progress.v1", JSON.stringify({ current: i })), index);
    await page.reload();
    await page.click("#connectBtn");
    await page.fill("#keyInput", "test-key");
    await page.click("#connectSave");
    await page.waitForFunction(() => !document.querySelector("#connectDialog").open);
    await shot("start");

    await play("fail", "Not there yet");
    await page.click("text=Try again from the start");
    await play("pass", "Goal achieved");
    if ((await page.textContent("#progressText")) !== "1 / " + lessons.length) throw new Error("Passing did not count towards progress");
    if (problems.length) throw new Error("Errors in the page: " + problems.join("; "));
    console.log("OK: " + id + " failed, was retried and passed, with no page errors.");
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

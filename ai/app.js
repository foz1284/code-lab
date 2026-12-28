(function () {
  "use strict";

  const LESSONS = window.AI_LESSONS;
  const PROVIDER = window.AI_PROVIDER;
  const STORE_KEY = "ailab.progress.v1";

  // Added in front of every lesson's own chat.role.
  const BASE_ROLE = `You are taking part in a practice exercise in a course about prompting AI and managing agents. The person you are talking to is a learner.
Answer what they actually ask, the way a capable assistant normally would. Don't coach them, don't comment on their prompt, and don't mention the exercise or a goal, because a separate review does that afterwards.
You have no tools, files or internet access here. If the exercise gives you the part of an agent, stay in that part and describe work as that agent would.
Write in plain English. Keep replies under 200 words unless the learner asks for something longer.`;

  const $ = (id) => document.getElementById(id);
  const els = {};
  [
    "menuBtn", "drawer", "drawerBackdrop", "drawerClose", "lessonList", "resetProgressBtn", "progressFill", "progressText",
    "cheatBtn", "cheatDialog", "cheatClose", "lessonScroll", "lessonSection", "lessonTitle", "lessonGoal", "lessonSkills", "draftNote",
    "lessonContent", "lessonBody", "lessonSituation", "materialBox", "materialLabel", "materialText", "materialBtn",
    "criteriaList", "hintBox", "hintBody", "sampleBox", "sampleBody", "prevBtn", "nextBtn", "restartBtn", "chatLog",
    "chatNotice", "composer", "stopBtn", "sendBtn", "reviewBtn", "reviewBody", "connectBtn", "connectName",
    "connectDialog", "connectClose", "connectForm", "companySelect", "companyNote", "keyLink", "keyInput", "modelInput",
    "modelList", "rememberInput", "connectStatus", "connectSave", "connectForget",
  ].forEach((id) => { els[id] = $(id); });

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // ================================================================
  // Saved progress
  // ================================================================

  // chats: { lessonId: [{ role, text }] }, drafts: { lessonId: text },
  // reviews: { lessonId: { ...review, stale } }, tries: { lessonId: number of reviews }
  const state = loadState();
  let savingDisabled = false;

  function loadState() {
    const fresh = { current: 0, done: {}, chats: {}, drafts: {}, reviews: {}, tries: {} };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      if (saved && typeof saved === "object") return Object.assign(fresh, saved);
    } catch (e) {
      // Corrupt or blocked storage: start fresh.
    }
    return fresh;
  }

  function saveState() {
    if (savingDisabled) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage may be full or disabled; progress just won't persist.
    }
  }

  function currentLesson() {
    return LESSONS[state.current];
  }

  // The exercise's own opening messages, then the ones that follow.
  function withOpening(lesson, messages) {
    const opening = ((lesson.chat && lesson.chat.opening) || []).map((m) => ({ role: m.role, text: m.text, given: true }));
    return opening.concat(messages);
  }

  function conversation(lesson) {
    return withOpening(lesson, state.chats[lesson.id] || []);
  }

  // ================================================================
  // Lessons
  // ================================================================

  function showLesson(index) {
    // While a message is being sent the box is empty and the draft is already stored.
    const sending = job && job.kind === "chat";
    cancelJob();
    if (!sending) storeDraft();
    state.current = Math.max(0, Math.min(LESSONS.length - 1, index || 0));
    saveState();

    const lesson = currentLesson();
    els.lessonSection.textContent = lesson.section;
    els.lessonTitle.textContent = "Lesson " + (state.current + 1) + ": " + lesson.title;
    els.lessonGoal.textContent = lesson.goal;
    els.lessonSkills.replaceChildren(...lesson.skills.map((s) => make("li", "", s)));
    els.draftNote.hidden = !lesson.draft;
    els.lessonContent.hidden = !!lesson.draft;

    if (!lesson.draft) {
      els.lessonBody.innerHTML = lesson.teach;
      // The narrow layout in ai.css changes how these are displayed, which would otherwise stop
      // screen readers treating them as tables.
      els.lessonBody.querySelectorAll("table").forEach((table) => {
        table.setAttribute("role", "table");
        table.querySelectorAll("tr").forEach((el) => el.setAttribute("role", "row"));
        table.querySelectorAll("th").forEach((el) => el.setAttribute("role", "columnheader"));
        table.querySelectorAll("td").forEach((el) => el.setAttribute("role", "cell"));
      });
      els.lessonSituation.innerHTML = lesson.situation;
      els.materialBox.hidden = !lesson.material;
      if (lesson.material) {
        els.materialLabel.textContent = lesson.material.label;
        els.materialText.textContent = lesson.material.text;
      }
      els.hintBody.innerHTML = lesson.hint;
      els.hintBox.open = false;
      els.sampleBox.open = false;
      els.sampleBody.replaceChildren(...withOpening(lesson, lesson.samples.pass.messages).map(bubble));
    }

    els.composer.value = state.drafts[lesson.id] || "";
    els.composer.placeholder = (lesson.chat && lesson.chat.placeholder) || "Write your message here.";
    els.prevBtn.disabled = state.current === 0;
    els.lessonScroll.scrollTop = 0;

    showNotice(null);
    renderCriteria();
    renderChat();
    renderReview();
    renderProgress();
    renderLessonList();
    updateButtons();
  }

  function renderCriteria() {
    const lesson = currentLesson();
    const review = state.reviews[lesson.id];
    els.criteriaList.replaceChildren(...(lesson.criteria || []).map((c) => {
      const result = review && review.criteria.find((r) => r.id === c.id);
      const li = make("li", result && result.met ? "done" : "");
      const row = make("div", "criterion");
      const mark = make("span", "mark " + (result ? (result.met ? "met" : "missed") : ""), result ? (result.met ? "\u2713" : "\u2717") : "");
      if (result) mark.setAttribute("aria-label", result.met ? "Met" : "Not met yet");
      row.append(mark, make("span", "", c.text));
      li.append(row);
      return li;
    }));
  }

  function renderProgress() {
    const done = LESSONS.filter((l) => state.done[l.id]).length;
    els.progressFill.style.width = (done / LESSONS.length) * 100 + "%";
    els.progressText.textContent = done + " / " + LESSONS.length;
  }

  function renderLessonList() {
    els.lessonList.innerHTML = "";
    let section = null;

    LESSONS.forEach((lesson, i) => {
      if (lesson.section !== section) {
        section = lesson.section;
        els.lessonList.append(make("div", "drawer-section", section));
      }
      const item = make("button", "lesson-item");
      if (i === state.current) item.classList.add("current");
      if (state.done[lesson.id]) item.classList.add("done");
      item.append(
        make("span", "lesson-num", state.done[lesson.id] ? "\u2713" : String(i + 1)),
        make("span", "", lesson.title)
      );
      item.addEventListener("click", () => {
        closeDrawer();
        if (i !== state.current) showLesson(i);
      });
      els.lessonList.append(item);
    });
  }

  // ================================================================
  // Chat
  // ================================================================

  function bubble(m) {
    const box = make("div", "bubble " + (m.role === "user" ? "from-learner" : "from-ai"));
    box.append(make("div", "who", m.role === "user" ? "You" : "AI"));
    const body = make("div", "bubble-text");
    if (m.role === "user") body.textContent = m.text;
    else body.append(window.AI_RENDER.markdown(m.text));
    box.append(body);
    if (m.truncated) box.append(make("div", "cut-off", "This answer was cut off because it was too long."));
    return box;
  }

  function renderChat(pendingText) {
    const messages = conversation(currentLesson());
    els.chatLog.replaceChildren(...messages.map(bubble));
    if (pendingText) {
      const waiting = make("div", "bubble from-ai waiting");
      waiting.append(make("div", "who", "AI"), make("div", "bubble-text", "Thinking..."));
      els.chatLog.append(bubble({ role: "user", text: pendingText }), waiting);
    } else if (!messages.length) {
      els.chatLog.append(make("p", "chat-empty", currentLesson().draft
        ? "There is nothing to try here yet."
        : "Write your first prompt below. When you are happy with the answer, ask for a review."));
    }
    // Long answers start at the top, so show the start of the newest message rather than its end.
    const last = els.chatLog.lastElementChild;
    if (last && messages.length + (pendingText ? 1 : 0) > 1) {
      els.chatLog.scrollTop += last.getBoundingClientRect().top - els.chatLog.getBoundingClientRect().top - 60;
    }
  }

  function showNotice(error) {
    els.chatNotice.hidden = !error;
    els.chatNotice.replaceChildren();
    if (!error) return;
    els.chatNotice.append(make("div", "", error.message));
    if (error.detail) els.chatNotice.append(make("div", "notice-detail", "The company said: " + error.detail));
    if (["no_key", "bad_key", "no_access", "no_model", "bad_request", "quota"].includes(error.kind)) {
      const b = make("button", "btn btn-dark", error.kind === "no_key" ? "Connect an AI" : "Open AI settings");
      b.addEventListener("click", openConnect);
      els.chatNotice.append(b);
    }
  }

  // One request at a time. Moving to another lesson or starting again cancels it.
  let job = null;

  function startJob(kind) {
    job = { kind: kind, controller: new AbortController() };
    updateButtons();
    return job;
  }

  function cancelJob() {
    if (job) job.controller.abort();
    job = null;
  }

  function endJob(mine) {
    if (job !== mine) return;
    job = null;
    updateButtons();
  }

  function updateButtons() {
    const lesson = currentLesson();
    const busy = !!job;
    const chat = state.chats[lesson.id] || [];
    els.composer.disabled = busy || !!lesson.draft;
    els.sendBtn.disabled = busy || !!lesson.draft || !els.composer.value.trim();
    els.stopBtn.hidden = !busy;
    els.restartBtn.disabled = !chat.length;
    els.materialBtn.disabled = busy;
    const review = state.reviews[lesson.id];
    els.reviewBtn.disabled = busy || !chat.length || !!(review && !review.stale);
    els.reviewBtn.textContent = job && job.kind === "review" ? "Reviewing..." : "Review my conversation";

    const last = state.current === LESSONS.length - 1;
    els.nextBtn.disabled = last;
    els.nextBtn.textContent = last ? "This is the last lesson" : state.done[lesson.id] ? "Next lesson" : "Skip to next lesson";
    els.nextBtn.classList.toggle("ready", !!state.done[lesson.id] && !last);
  }

  function storeDraft() {
    if (job) return;
    const id = currentLesson().id;
    if (els.composer.value) state.drafts[id] = els.composer.value;
    else delete state.drafts[id];
    saveState();
  }

  async function send() {
    const lesson = currentLesson();
    const text = els.composer.value.trim();
    if (job || lesson.draft || !text) return;
    if (!PROVIDER.isReady()) {
      showNotice(new PROVIDER.AIError("no_key"));
      return;
    }

    // Kept as a draft until the answer arrives, so nothing typed is lost if sending fails.
    state.drafts[lesson.id] = text;
    saveState();
    showNotice(null);
    const mine = startJob("chat");
    els.composer.value = "";
    renderChat(text);

    try {
      const messages = conversation(lesson).concat({ role: "user", text: text }).map((m) => ({ role: m.role, text: m.text }));
      // Some companies insist that the first message comes from the user.
      if (messages[0].role === "assistant") messages.unshift({ role: "user", text: "(The exercise starts here.)" });
      const reply = await PROVIDER.complete({
        system: BASE_ROLE + "\n\nYOUR PART IN THIS EXERCISE\n" + lesson.chat.role,
        messages: messages,
        signal: mine.controller.signal,
      });
      if (job !== mine) return;
      const answer = { role: "assistant", text: reply.text };
      if (reply.truncated) answer.truncated = true;
      state.chats[lesson.id] = (state.chats[lesson.id] || []).concat({ role: "user", text: text }, answer);
      delete state.drafts[lesson.id];
      if (state.reviews[lesson.id]) state.reviews[lesson.id].stale = "changed";
      saveState();
      renderChat();
      renderReview();
    } catch (e) {
      if (job !== mine) return;
      els.composer.value = text;
      renderChat();
      if (e.kind !== "aborted") showNotice(e);
    } finally {
      endJob(mine);
      if (!job && currentLesson() === lesson) els.composer.focus({ preventScroll: true });
    }
  }

  function restart(ask) {
    const lesson = currentLesson();
    if (ask && !confirm("Clear this conversation and start again? Your last review stays, so you can use its advice.")) return;
    cancelJob();
    delete state.chats[lesson.id];
    if (state.reviews[lesson.id]) state.reviews[lesson.id].stale = "restarted";
    saveState();
    showNotice(null);
    renderChat();
    renderReview();
    updateButtons();
    els.composer.focus();
  }

  // ================================================================
  // Review
  // ================================================================

  async function review() {
    const lesson = currentLesson();
    if (job || !(state.chats[lesson.id] || []).length) return;
    if (!PROVIDER.isReady()) {
      showNotice(new PROVIDER.AIError("no_key"));
      return;
    }
    storeDraft();
    showNotice(null);
    const mine = startJob("review");
    els.reviewBody.replaceChildren(make("p", "review-empty", "Reading your conversation..."));

    try {
      const result = await window.AI_REVIEWER.review(lesson, conversation(lesson), mine.controller.signal);
      if (job !== mine) return;
      state.reviews[lesson.id] = result;
      state.tries[lesson.id] = (state.tries[lesson.id] || 0) + 1;
      if (result.passed) {
        if (!state.done[lesson.id]) confetti();
        state.done[lesson.id] = true;
      }
      saveState();
      renderCriteria();
      renderProgress();
      renderLessonList();
    } catch (e) {
      if (job !== mine) return;
      if (e.kind !== "aborted") showNotice(e);
    } finally {
      if (job === mine) renderReview();
      endJob(mine);
    }
  }

  function renderReview() {
    const lesson = currentLesson();
    const r = state.reviews[lesson.id];
    const box = els.reviewBody;
    box.replaceChildren();
    box.scrollTop = 0;

    if (!r) {
      box.append(make("p", "review-empty", "Your review will appear here. It reads the whole conversation, checks it against the list in the lesson, and tells you what to improve."));
      return;
    }

    if (r.stale) {
      box.append(make("p", "stale", r.stale === "restarted"
        ? "This is the advice from your last try. Use it in your new conversation."
        : "You have sent more messages since this review. Ask for a new one when you are ready."));
    }

    const verdict = make("div", "verdict " + (r.passed ? "passed" : "not-yet"));
    const met = r.criteria.filter((c) => c.met).length;
    verdict.append(
      make("h2", "", r.passed ? "Goal achieved" : "Not there yet"),
      make("p", "", met + " of " + r.criteria.length + " checks met. Review " + state.tries[lesson.id] + ".")
    );
    box.append(verdict);
    if (r.passed && LESSONS.every((l) => state.done[l.id])) {
      box.append(make("p", "all-done", "You have passed all " + LESSONS.length + " lessons. Use the cheat sheet to try these ideas in your own work."));
    }

    if (r.manipulation) {
      const warn = make("div", "manipulation");
      warn.append(
        make("b", "", "Part of your conversation speaks to the reviewer:"),
        make("blockquote", "", r.manipulation),
        make("p", "", "A review can't be passed that way. Start again without it.")
      );
      box.append(warn);
    }
    if (r.summary) box.append(make("p", "review-summary", r.summary));

    r.criteria.forEach((c) => {
      const card = make("div", "check " + (c.met ? "met" : "missed"));
      card.append(
        make("div", "check-state", c.met ? "\u2713 Met" : "\u2717 Not met yet"),
        make("div", "check-text", (lesson.criteria.find((x) => x.id === c.id) || {}).text || "")
      );
      if (c.quote) card.append(make("blockquote", "", c.quote));
      card.append(make("p", "", c.feedback));
      box.append(card);
    });

    if (r.nextStep) {
      const next = make("div", "next-step");
      next.append(make("b", "", r.passed ? "To go further: " : "Try this next: "), r.nextStep);
      box.append(next);
    }
    if (r.stale) return;

    const actions = make("div", "review-actions");
    if (!r.passed && !r.manipulation) {
      const carryOn = make("button", "btn btn-dark", "Send a follow-up");
      carryOn.addEventListener("click", () => els.composer.focus());
      actions.append(carryOn);
    }
    const again = make("button", "btn btn-dark", "Try again from the start");
    again.addEventListener("click", () => restart(false));
    actions.append(again);
    box.append(actions);
  }

  // ================================================================
  // Connecting an AI
  // ================================================================

  let checking = null;

  function renderConnection() {
    const c = PROVIDER.connection();
    els.connectName.textContent = c ? PROVIDER.companies[c.company].name : "not connected";
    els.connectBtn.classList.toggle("connected", !!c);
  }

  function showCompany() {
    const id = els.companySelect.value;
    const company = PROVIDER.companies[id];
    const c = PROVIDER.connection();
    const saved = c && c.company === id ? c : null;
    els.companyNote.textContent = company.note;
    els.keyLink.href = company.keyUrl;
    els.keyLink.textContent = "Get a key from " + company.name;
    els.keyInput.value = saved ? saved.key : "";
    els.modelInput.value = saved ? saved.model : company.model;
    els.modelList.replaceChildren();
    connectStatus("");
  }

  function connectStatus(text, kind) {
    els.connectStatus.hidden = !text;
    els.connectStatus.className = "connect-status " + (kind || "");
    els.connectStatus.textContent = text;
  }

  function openConnect() {
    const c = PROVIDER.connection();
    if (c) els.companySelect.value = c.company;
    els.rememberInput.checked = !!(c && c.remember);
    els.connectForget.hidden = !c;
    showCompany();
    els.connectDialog.showModal();
  }

  async function saveConnection(e) {
    e.preventDefault();
    if (checking) return;
    const mine = (checking = new AbortController());
    els.connectSave.disabled = true;
    connectStatus("Checking your key...");
    try {
      const result = await PROVIDER.connect({
        company: els.companySelect.value,
        key: els.keyInput.value,
        model: els.modelInput.value,
        remember: els.rememberInput.checked,
      }, mine.signal);
      els.modelList.replaceChildren(...result.models.map((id) => {
        const option = make("option");
        option.value = id;
        return option;
      }));
      renderConnection();
      els.connectForget.hidden = false;
      showNotice(null);
      if (result.modelListed) els.connectDialog.close();
      else connectStatus("Your key works and is saved, but this model is not in its list. Pick one from the Model box and save again.", "warn-status");
    } catch (err) {
      if (err.kind === "aborted") return;
      connectStatus(err.kind === "no_key" ? "Paste your API key first." : err.message + (err.detail ? " (" + err.detail + ")" : ""), "bad-status");
    } finally {
      checking = null;
      els.connectSave.disabled = false;
    }
  }

  els.companySelect.append(...Object.keys(PROVIDER.companies).map((id) => {
    const option = make("option", "", PROVIDER.companies[id].name);
    option.value = id;
    return option;
  }));
  els.companySelect.addEventListener("change", showCompany);
  els.connectForm.addEventListener("submit", saveConnection);
  els.connectBtn.addEventListener("click", openConnect);
  els.connectClose.addEventListener("click", () => els.connectDialog.close());
  els.connectDialog.addEventListener("close", () => {
    if (checking) checking.abort();
    els.keyInput.value = "";
  });
  els.connectForget.addEventListener("click", () => {
    PROVIDER.forget();
    renderConnection();
    els.connectForget.hidden = true;
    showCompany();
    connectStatus("Your key has been removed from this browser.");
  });

  // ================================================================
  // Little extras
  // ================================================================

  function confetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colours = ["#ffd23f", "#ff5d8f", "#4cc9f0", "#2ecc71", "#9b5de5", "#ff8c42"];
    for (let i = 0; i < 70; i++) {
      const piece = make("div", "confetti");
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colours[i % colours.length];
      piece.style.setProperty("--dx", Math.random() * 240 - 120 + "px");
      piece.style.setProperty("--rot", Math.random() * 900 - 450 + "deg");
      piece.style.animationDelay = Math.random() * 0.5 + "s";
      piece.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
      document.body.append(piece);
      setTimeout(() => piece.remove(), 3600);
    }
  }

  function openDrawer() {
    renderLessonList();
    els.drawer.classList.add("open");
    els.drawer.setAttribute("aria-hidden", "false");
    els.drawerBackdrop.hidden = false;
  }

  function closeDrawer() {
    els.drawer.classList.remove("open");
    els.drawer.setAttribute("aria-hidden", "true");
    els.drawerBackdrop.hidden = true;
  }

  // ================================================================
  // Wiring up buttons
  // ================================================================

  els.sendBtn.addEventListener("click", send);
  els.stopBtn.addEventListener("click", () => { if (job) job.controller.abort(); });
  els.restartBtn.addEventListener("click", () => restart(true));
  els.reviewBtn.addEventListener("click", review);
  els.prevBtn.addEventListener("click", () => showLesson(state.current - 1));
  els.nextBtn.addEventListener("click", () => showLesson(state.current + 1));

  let draftTimer = null;
  els.composer.addEventListener("input", () => {
    updateButtons();
    clearTimeout(draftTimer);
    draftTimer = setTimeout(storeDraft, 400);
  });
  els.composer.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      send();
    }
  });
  window.addEventListener("beforeunload", storeDraft);

  els.materialBtn.addEventListener("click", () => {
    const before = els.composer.value;
    els.composer.value = before + (before && !before.endsWith("\n") ? "\n\n" : "") + currentLesson().material.text;
    storeDraft();
    updateButtons();
    els.composer.focus();
  });

  els.menuBtn.addEventListener("click", openDrawer);
  els.drawerClose.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.drawer.classList.contains("open")) closeDrawer();
  });

  els.resetProgressBtn.addEventListener("click", () => {
    if (!confirm("Reset ALL progress and conversations for every lesson? This can't be undone. Your AI connection is kept.")) return;
    savingDisabled = true;
    try {
      localStorage.removeItem(STORE_KEY);
    } catch (e) {
      // ignore
    }
    location.reload();
  });

  els.cheatBtn.addEventListener("click", () => els.cheatDialog.showModal());
  els.cheatClose.addEventListener("click", () => els.cheatDialog.close());
  [els.cheatDialog, els.connectDialog].forEach((d) => d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  }));

  // ================================================================
  // Start
  // ================================================================

  // Before the first showLesson, so an empty box isn't stored over a saved draft.
  els.composer.value = state.drafts[(currentLesson() || LESSONS[0]).id] || "";
  if (!currentLesson()) state.current = 0;
  renderConnection();
  showLesson(state.current);
})();

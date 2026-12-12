(function () {
  "use strict";

  const ALL = window.MES_LESSONS;
  const SIMS = window.MES_SIMS;
  const STORE_KEY = "mes.progress.v1";

  const TRACKS = {
    newcomer: {
      name: "Newcomer",
      who: "Operators, graduates and new engineers",
      blurb: "Learn what it is like to work with an MES every day: running jobs at a terminal, recording scrap and downtime properly, scanning material and handing over a shift.",
    },
    engineer: {
      name: "Engineer",
      who: "Software and automation engineers",
      blurb: "Learn how an MES is built and connected: ISA-95 objects, the data model, ERP messages, machine integration with OPC UA and PackML, SPC and electronic batch records.",
    },
    manager: {
      name: "Manager",
      who: "Managers and business users",
      blurb: "Learn how to choose and roll out an MES: the business case, KPIs, buy versus build, vendor selection, scoping, rollout strategy and change management.",
    },
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    menuBtn: $("menuBtn"),
    drawer: $("drawer"),
    drawerBackdrop: $("drawerBackdrop"),
    drawerClose: $("drawerClose"),
    lessonList: $("lessonList"),
    resetProgressBtn: $("resetProgressBtn"),
    drawerTrackBtn: $("drawerTrackBtn"),
    progressFill: $("progressFill"),
    progressText: $("progressText"),
    trackBtn: $("trackBtn"),
    trackName: $("trackName"),
    trackDialog: $("trackDialog"),
    trackClose: $("trackClose"),
    trackGrid: $("trackGrid"),
    glossaryBtn: $("glossaryBtn"),
    glossaryDialog: $("glossaryDialog"),
    glossaryClose: $("glossaryClose"),
    lessonScroll: $("lessonScroll"),
    lessonSection: $("lessonSection"),
    lessonTitle: $("lessonTitle"),
    lessonBody: $("lessonBody"),
    missionList: $("missionList"),
    quizBox: $("quizBox"),
    quizList: $("quizList"),
    prevBtn: $("prevBtn"),
    nextBtn: $("nextBtn"),
    simTitle: $("simTitle"),
    simRoot: $("simRoot"),
    simResetBtn: $("simResetBtn"),
    log: $("log"),
    clearBtn: $("clearBtn"),
  };

  // ================================================================
  // Saved progress
  // ================================================================

  const state = loadState();
  let savingDisabled = false;

  function loadState() {
    const fresh = { track: null, pos: {}, done: {}, missions: {}, quiz: {} };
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

  // ================================================================
  // Lessons for the chosen track
  // ================================================================

  let lessons = [];
  let index = 0;
  let sim = null;
  let simToken = 0;

  function lessonsFor(track) {
    return ALL.filter((l) => l.track === "core" || l.track === track);
  }

  function currentLesson() {
    return lessons[index];
  }

  function setTrack(track) {
    state.track = track;
    saveState();
    lessons = lessonsFor(track);
    els.trackName.textContent = TRACKS[track].name;
    showLesson(state.pos[track] || 0);
  }

  function normMission(m) {
    return typeof m === "string" ? { text: m, goal: null } : m;
  }

  function isBonus(m) {
    return /^<b>Bonus/i.test(m.text);
  }

  // Goals are either an event name ("orderCompleted") or a metric test ("finalOee>=0.6").
  const METRIC_RE = /^(\w+)\s*(>=|<=|>|<)\s*(-?[\d.]+)$/;

  function metricPasses(goal, name, value) {
    const m = METRIC_RE.exec(goal);
    if (!m || m[1] !== name) return false;
    const target = parseFloat(m[3]);
    switch (m[2]) {
      case ">=": return value >= target;
      case "<=": return value <= target;
      case ">": return value > target;
      case "<": return value < target;
    }
    return false;
  }

  function tickMission(lesson, i) {
    const list = state.missions[lesson.id] || (state.missions[lesson.id] = []);
    if (list[i]) return;
    list[i] = true;
    saveState();
    const li = els.missionList.children[i];
    if (li) {
      li.classList.add("done", "just-done");
      const box = li.querySelector("input");
      if (box) box.checked = true;
    }
    addLog("Mission complete: " + stripTags(normMission(lesson.missions[i]).text), "mission");
    updateNextReady();
  }

  function stripTags(html) {
    const d = document.createElement("div");
    d.innerHTML = html;
    return d.textContent;
  }

  function makeApi(lesson, token) {
    const live = () => token === simToken;
    return {
      emit(name) {
        if (!live()) return;
        lesson.missions.forEach((m, i) => {
          if (normMission(m).goal === name) tickMission(lesson, i);
        });
      },
      metric(name, value) {
        if (!live()) return;
        lesson.missions.forEach((m, i) => {
          const goal = normMission(m).goal;
          if (goal && metricPasses(goal, name, value)) tickMission(lesson, i);
        });
      },
      log(text, kind) {
        if (live()) addLog(text, kind);
      },
    };
  }

  function mountSim() {
    const lesson = currentLesson();
    if (sim && sim.destroy) sim.destroy();
    sim = null;
    simToken++;
    els.simRoot.innerHTML = "";
    clearLog();
    const spec = lesson.sim;
    if (!spec || !SIMS[spec.type]) {
      els.simTitle.textContent = "Factory floor";
      els.simRoot.innerHTML = '<p class="sim-empty">No simulation for this lesson.</p>';
      return;
    }
    els.simTitle.textContent = spec.title || "Factory floor";
    // A fresh host per mount so listeners from the previous widget are discarded with it.
    const host = document.createElement("div");
    els.simRoot.append(host);
    sim = SIMS[spec.type](host, spec.config || {}, makeApi(lesson, simToken));
  }

  function showLesson(i) {
    index = Math.max(0, Math.min(lessons.length - 1, i));
    if (state.track) {
      state.pos[state.track] = index;
      saveState();
    }

    const lesson = currentLesson();
    els.lessonSection.textContent = lesson.section;
    els.lessonTitle.textContent = "Lesson " + (index + 1) + ": " + lesson.title;
    els.lessonBody.innerHTML = lesson.intro;

    renderMissions();
    renderQuiz();

    els.prevBtn.disabled = index === 0;
    els.nextBtn.textContent = index === lessons.length - 1 ? "Done! Finish the track" : "Done! Next lesson";
    els.lessonScroll.scrollTop = 0;

    renderLessonList();
    renderProgress();
    mountSim();
  }

  function renderMissions() {
    const lesson = currentLesson();
    const ticks = state.missions[lesson.id] || [];
    els.missionList.innerHTML = "";

    lesson.missions.forEach((raw, i) => {
      const m = normMission(raw);
      const li = document.createElement("li");
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!ticks[i];
      const text = document.createElement("span");
      text.innerHTML = m.text;
      li.classList.toggle("done", box.checked);

      if (m.goal) {
        box.disabled = true;
        li.classList.add("auto");
        const tag = document.createElement("span");
        tag.className = "auto-tag";
        tag.textContent = "auto";
        text.prepend(tag, " ");
      } else {
        box.addEventListener("change", () => {
          const list = state.missions[lesson.id] || (state.missions[lesson.id] = []);
          list[i] = box.checked;
          li.classList.toggle("done", box.checked);
          saveState();
          updateNextReady();
        });
      }

      label.append(box, text);
      li.append(label);
      els.missionList.append(li);
    });

    updateNextReady();
  }

  // Stable per-question shuffle, so the right answer is not always in the same position.
  function displayOrder(seedText, n) {
    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) h = Math.imul(h ^ seedText.charCodeAt(i), 16777619);
    const order = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 13), 2246822507) >>> 0;
      const j = h % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  function quizPassed(lesson) {
    const answers = state.quiz[lesson.id] || [];
    return (lesson.quiz || []).every((q, i) => answers[i] === q.answer);
  }

  function renderQuiz() {
    const lesson = currentLesson();
    const quiz = lesson.quiz || [];
    els.quizBox.hidden = quiz.length === 0;
    els.quizList.innerHTML = "";

    quiz.forEach((q, qi) => {
      const box = document.createElement("div");
      box.className = "quiz-q";
      const p = document.createElement("p");
      p.className = "quiz-question";
      p.innerHTML = "<b>" + (qi + 1) + ".</b> " + q.q;
      const opts = document.createElement("div");
      opts.className = "quiz-options";
      const feedback = document.createElement("div");
      feedback.className = "quiz-feedback";

      function paint() {
        const chosen = (state.quiz[lesson.id] || [])[qi];
        [...opts.children].forEach((b) => {
          const oi = +b.dataset.oi;
          b.classList.toggle("chosen", oi === chosen);
          b.classList.toggle("right", oi === chosen && chosen === q.answer);
          b.classList.toggle("wrong", oi === chosen && chosen !== q.answer);
        });
        if (chosen == null) {
          feedback.hidden = true;
        } else {
          feedback.hidden = false;
          feedback.className = "quiz-feedback " + (chosen === q.answer ? "right" : "wrong");
          feedback.innerHTML = chosen === q.answer
            ? "<b>Correct.</b> " + (q.explain || "")
            : "<b>Not quite.</b> Have another go." + (q.nudge ? " " + q.nudge : "");
        }
      }

      displayOrder(lesson.id + qi, q.options.length).forEach((oi) => {
        const opt = q.options[oi];
        const b = document.createElement("button");
        b.dataset.oi = oi;
        b.className = "quiz-option";
        b.innerHTML = opt;
        b.addEventListener("click", () => {
          const list = state.quiz[lesson.id] || (state.quiz[lesson.id] = []);
          list[qi] = oi;
          saveState();
          paint();
          updateNextReady();
        });
        opts.append(b);
      });

      box.append(p, opts, feedback);
      els.quizList.append(box);
      paint();
    });
  }

  function updateNextReady() {
    const lesson = currentLesson();
    const ticks = state.missions[lesson.id] || [];
    const missionsDone = lesson.missions.every((raw, i) => isBonus(normMission(raw)) || ticks[i]);
    els.nextBtn.classList.toggle("ready", missionsDone && quizPassed(lesson));
  }

  function completeLesson() {
    const lesson = currentLesson();
    state.done[lesson.id] = true;
    saveState();
    confetti();

    if (index < lessons.length - 1) {
      showLesson(index + 1);
    } else {
      renderLessonList();
      renderProgress();
      addLog("You finished the " + TRACKS[state.track].name + " track. Try another track from the Lessons menu to see MES from a different angle.", "mission");
    }
  }

  function renderProgress() {
    const done = lessons.filter((l) => state.done[l.id]).length;
    els.progressFill.style.width = (done / lessons.length) * 100 + "%";
    els.progressText.textContent = done + " / " + lessons.length;
  }

  function renderLessonList() {
    els.lessonList.innerHTML = "";
    let section = null;

    lessons.forEach((lesson, i) => {
      if (lesson.section !== section) {
        section = lesson.section;
        const heading = document.createElement("div");
        heading.className = "drawer-section";
        heading.textContent = section;
        els.lessonList.append(heading);
      }

      const item = document.createElement("button");
      item.className = "lesson-item";
      if (i === index) item.classList.add("current");
      if (state.done[lesson.id]) item.classList.add("done");

      const num = document.createElement("span");
      num.className = "lesson-num";
      num.textContent = state.done[lesson.id] ? "\u2713" : String(i + 1);
      const title = document.createElement("span");
      title.textContent = lesson.title;
      item.append(num, title);

      item.addEventListener("click", () => {
        closeDrawer();
        if (i !== index) showLesson(i);
      });
      els.lessonList.append(item);
    });
  }

  // ================================================================
  // Log
  // ================================================================

  function clearLog() {
    els.log.innerHTML = "";
  }

  function addLog(text, kind) {
    const line = document.createElement("div");
    line.className = "line " + (kind || "info");
    line.textContent = text;
    els.log.append(line);
    while (els.log.children.length > 200) els.log.firstChild.remove();
    els.log.scrollTop = els.log.scrollHeight;
  }

  // ================================================================
  // Track picker, drawer, extras
  // ================================================================

  function renderTrackGrid() {
    els.trackGrid.innerHTML = "";
    Object.keys(TRACKS).forEach((key) => {
      const t = TRACKS[key];
      const total = lessonsFor(key).length;
      const done = lessonsFor(key).filter((l) => state.done[l.id]).length;
      const card = document.createElement("button");
      card.className = "track-card" + (state.track === key ? " current" : "");
      card.innerHTML =
        "<h3>" + t.name + "</h3>" +
        '<div class="track-who">' + t.who + "</div>" +
        "<p>" + t.blurb + "</p>" +
        '<div class="track-count">' + total + " lessons &middot; " + done + " done</div>";
      card.addEventListener("click", () => {
        els.trackDialog.close();
        if (state.track !== key) setTrack(key);
      });
      els.trackGrid.append(card);
    });
  }

  function openTrackDialog() {
    renderTrackGrid();
    els.trackClose.hidden = !state.track;
    els.trackDialog.showModal();
  }

  function confetti() {
    const colours = ["#ffd23f", "#ff5d8f", "#4cc9f0", "#2ecc71", "#9b5de5", "#ff8c42"];
    for (let i = 0; i < 70; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti";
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

  els.prevBtn.addEventListener("click", () => showLesson(index - 1));
  els.nextBtn.addEventListener("click", completeLesson);
  els.simResetBtn.addEventListener("click", mountSim);
  els.clearBtn.addEventListener("click", clearLog);

  els.menuBtn.addEventListener("click", openDrawer);
  els.drawerClose.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);

  els.trackBtn.addEventListener("click", openTrackDialog);
  els.drawerTrackBtn.addEventListener("click", () => {
    closeDrawer();
    openTrackDialog();
  });
  els.trackClose.addEventListener("click", () => els.trackDialog.close());
  els.trackDialog.addEventListener("cancel", (e) => {
    if (!state.track) e.preventDefault();
  });

  els.resetProgressBtn.addEventListener("click", () => {
    if (!confirm("Reset ALL progress on every track? This can't be undone.")) return;
    savingDisabled = true;
    try {
      localStorage.removeItem(STORE_KEY);
    } catch (e) {
      // ignore
    }
    location.reload();
  });

  els.glossaryBtn.addEventListener("click", () => els.glossaryDialog.showModal());
  els.glossaryClose.addEventListener("click", () => els.glossaryDialog.close());
  els.glossaryDialog.addEventListener("click", (e) => {
    if (e.target === els.glossaryDialog) els.glossaryDialog.close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.drawer.classList.contains("open")) closeDrawer();
  });

  // ================================================================
  // Start
  // ================================================================

  if (state.track && TRACKS[state.track]) {
    setTrack(state.track);
  } else {
    state.track = null;
    lessons = lessonsFor("newcomer");
    showLesson(0);
    openTrackDialog();
  }
})();

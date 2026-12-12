// Simulation widgets for MES Lab.
// Each widget is MES_SIMS[type](root, config, api) and returns { destroy }.
// api.emit(name) ticks missions whose goal is that event name.
// api.metric(name, value) ticks missions whose goal is a test like "finalOee>=0.6".
// api.log(text, kind) writes to the shop floor log (kind: info, good, warn, error).

(function () {
  "use strict";

  const SIMS = {};

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Seeded random numbers so every learner sees the same shift.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function shuffle(list, R) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Only rewrite an element when its content key changes, so open selects and typed text survive.
  function patch(el, key, html) {
    if (el.__key !== key) {
      el.__key = key;
      el.innerHTML = html;
    }
  }

  function pct(x) {
    return Math.round(x * 100) + "%";
  }

  function clock(min) {
    const h = Math.floor(min / 60);
    const m = Math.floor(min % 60);
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }

  function money(k) {
    const sign = k < 0 ? "-" : "";
    const v = Math.abs(k);
    return sign + "\u00a3" + (v >= 1000 ? (v / 1000).toFixed(2) + "m" : Math.round(v) + "k");
  }

  function on(root, handlers) {
    root.addEventListener("click", (e) => {
      const el = e.target.closest("[data-act]");
      if (!el || !root.contains(el) || el.disabled) return;
      const fn = handlers[el.dataset.act];
      if (fn) fn(el, e);
    });
  }

  function refs(root) {
    const r = {};
    root.querySelectorAll("[data-ref]").forEach((e) => (r[e.dataset.ref] = e));
    return r;
  }

  // ================================================================
  // line: a production line you run for one shift
  // ================================================================

  const DEFAULT_STATIONS = [
    { name: "Cut", cycle: 2 },
    { name: "Weld", cycle: 3 },
    { name: "Paint", cycle: 2.5 },
    { name: "Inspect", cycle: 1.5 },
  ];
  const DEFAULT_ORDERS = [
    { id: "WO-1001", product: "Bracket A", qty: 30 },
    { id: "WO-1002", product: "Bracket B", qty: 25 },
    { id: "WO-1003", product: "Bracket A", qty: 30 },
  ];
  const FAULTS = [
    { id: "jam", symptom: "Sensor reports a part stuck in the infeed", reason: "Material jam", repair: 3, weight: 5 },
    { id: "tool", symptom: "Tool life counter has reached its limit", reason: "Tool change", repair: 6, weight: 2 },
    { id: "motor", symptom: "Drive overload alarm: motor has tripped", reason: "Mechanical failure", repair: 10, weight: 1.5 },
    { id: "qc", symptom: "First part after adjustment is waiting for quality sign-off", reason: "Quality check", repair: 4, weight: 1.5 },
  ];
  const DOWN_REASONS = ["Material jam", "Tool change", "Mechanical failure", "Quality check", "Other"];
  const DEFECTS = [
    { defect: "Scratch across the painted surface", reason: "Paint defect" },
    { defect: "Weld seam incomplete at one corner", reason: "Weld defect" },
    { defect: "Hole 2 mm out of position", reason: "Dimension out of tolerance" },
    { defect: "Dented corner from being dropped", reason: "Handling damage" },
  ];
  const SCRAP_REASONS = ["Paint defect", "Weld defect", "Dimension out of tolerance", "Handling damage", "Other"];
  const OPERATORS = ["Priya (badge 102)", "Tom (badge 117)", "Ana (badge 131)"];

  function pickFault(R) {
    const total = FAULTS.reduce((s, f) => s + f.weight, 0);
    let x = R() * total;
    for (const f of FAULTS) {
      x -= f.weight;
      if (x <= 0) return f;
    }
    return FAULTS[0];
  }

  SIMS.line = function (root, cfg, api) {
    const R = rng(cfg.seed || 11);
    const CAP = 3;
    const shift = cfg.shift || 240;
    const faultRate = cfg.faults ? cfg.faultRate || 0.006 : 0;
    const scrapRate = cfg.scrapRate != null ? cfg.scrapRate : 0.04;
    const stations = (cfg.stations || DEFAULT_STATIONS).map((s) => ({
      name: s.name, cycle: s.cycle, state: "idle", unit: null, progress: 0, fault: null, repairLeft: 0, reason: null, downStart: 0,
    }));
    const last = stations.length - 1;
    const idealCycle = Math.max.apply(null, stations.map((s) => s.cycle));
    const buffers = stations.map(() => []);
    const orders = (cfg.orders || DEFAULT_ORDERS).map((o) =>
      Object.assign({ status: cfg.autoRelease ? "running" : "planned", started: 0, good: 0, scrap: 0 }, o)
    );
    const lots = cfg.material ? cfg.material.lots.map((l) => Object.assign({ left: l.qty }, l)) : null;
    let lot = null;
    let operator = cfg.terminal ? null : "auto";
    let t = 0, runTime = 0, good = 0, scrap = 0, speed = cfg.speed || 5;
    let running = false, started = false, ended = false, tab = "line", unitSeq = 0;
    const downLog = [];
    const pendingScrap = [];
    let reasonsGiven = 0, reasonsRight = 0, scrapGiven = 0, scrapRight = 0, handoverDone = false;

    const tabs = [["line", "Line"]];
    if (cfg.pareto) tabs.push(["pareto", "Downtime Pareto"]);
    if (cfg.report) tabs.push(["report", "Shift report"]);

    root.innerHTML = `
<div class="line-sim">
  <div class="sim-bar">
    <div class="sim-clock">Shift time <b data-ref="clock">00:00</b> / ${clock(shift)}</div>
    <div class="spacer"></div>
    <button class="btn btn-run btn-small" data-act="start" data-ref="startBtn">&#9654; Start shift</button>
    <div class="speed" data-ref="speed" hidden>
      <button class="btn btn-dark" data-act="pause" data-ref="pauseBtn">Pause</button>
      ${[1, 5, 20].map((s) => `<button class="btn btn-dark" data-act="speed" data-s="${s}">${s}x</button>`).join("")}
    </div>
  </div>
  <div class="kpis" data-ref="kpis"></div>
  ${tabs.length > 1 ? `<div class="sim-tabs">${tabs.map(([k, l]) => `<button class="sim-tab" data-act="tab" data-tab="${k}">${l}</button>`).join("")}</div>` : ""}
  <div class="tab-body" data-pane="line">
    ${cfg.terminal ? '<div class="sim-box terminal" data-ref="terminal"></div>' : ""}
    <div class="stations">
      ${stations.map((s, i) => `<div class="station" data-st="${i}"></div>${i < last ? `<div class="buffer" data-buf="${i}"></div>` : ""}`).join("")}
    </div>
    ${lots ? `<div class="sim-box material">
      <div data-ref="matStatus"></div>
      <div class="row">
        <select data-ref="lotSelect">${lots.map((l) => `<option value="${esc(l.id)}">${esc(l.id)} - ${esc(l.material)}${l.status === "hold" ? " - QUALITY HOLD" : ""}</option>`).join("")}</select>
        <button class="btn btn-small btn-blue" data-act="scan">Scan lot into ${esc(stations[0].name)}</button>
      </div>
    </div>` : ""}
    ${cfg.recordScrap ? '<div class="sim-box scrapq" data-ref="scrapq"></div>' : ""}
    <div class="sim-box" data-ref="orders"></div>
  </div>
  ${cfg.pareto ? '<div class="tab-body" data-pane="pareto" hidden></div>' : ""}
  ${cfg.report ? '<div class="tab-body" data-pane="report" hidden></div>' : ""}
</div>`;

    const ref = refs(root);
    const stationEls = [...root.querySelectorAll("[data-st]")];
    const bufferEls = [...root.querySelectorAll("[data-buf]")];
    const panes = {};
    root.querySelectorAll("[data-pane]").forEach((p) => (panes[p.dataset.pane] = p));

    function oee() {
      const A = t > 0 ? runTime / t : 1;
      const P = runTime > 0 ? Math.min(1, ((good + scrap) * idealCycle) / runTime) : 0;
      const Q = good + scrap > 0 ? good / (good + scrap) : 1;
      return { A, P, Q, OEE: A * P * Q };
    }

    function wip() {
      return stations.filter((s) => s.unit).length + buffers.reduce((n, b) => n + b.length, 0);
    }

    // ---------- simulation step ----------

    function takeInput(i) {
      if (i > 0) return buffers[i - 1].shift() || null;
      if (cfg.terminal && !operator) return null;
      const o = orders.find((x) => x.status === "running" && x.started < x.qty);
      if (!o) return null;
      if (lots) {
        if (!lot || lot.left <= 0) return null;
        lot.left--;
        if (lot.left === 0) api.log("Lot " + lot.id + " is used up. Scan the next lot to keep " + stations[0].name + " fed.", "warn");
      }
      o.started++;
      return { id: ++unitSeq, order: o.id, lot: lot ? lot.id : null };
    }

    function breakDown(s) {
      s.fault = pickFault(R);
      s.state = "down";
      s.downStart = t;
      api.log(clock(t) + "  " + s.name + " stopped: " + s.fault.symptom, "error");
      api.emit("fault");
    }

    function finishRepair(s) {
      downLog.push({ station: s.name, reason: s.reason, trueReason: s.fault.reason, minutes: t - s.downStart });
      api.log(clock(t) + "  " + s.name + " is running again after " + Math.round(t - s.downStart) + " min down.", "good");
      s.fault = null;
      s.state = s.unit ? "running" : "idle";
    }

    function finishUnit(u) {
      const o = orders.find((x) => x.id === u.order);
      if (R() < scrapRate) {
        scrap++;
        o.scrap++;
        const d = DEFECTS[Math.floor(R() * DEFECTS.length)];
        if (cfg.recordScrap) {
          pendingScrap.push({ id: u.id, order: o.id, defect: d });
          api.log(clock(t) + "  Inspection rejected a part from " + o.id + ": " + d.defect + ". Record it in the scrap queue.", "warn");
        } else {
          api.log(clock(t) + "  Inspection scrapped a part from " + o.id + ": " + d.defect, "warn");
        }
      } else {
        good++;
        o.good++;
      }
      if (o.status === "running" && o.good + o.scrap >= o.qty) {
        if (cfg.terminal) {
          o.status = "ready";
          api.log(o.id + " has finished all " + o.qty + " units. Complete it on the terminal to confirm it to ERP.", "info");
        } else {
          o.status = "complete";
          api.log(o.id + " complete: " + o.good + " good, " + o.scrap + " scrap.", "good");
          api.emit("orderCompleted");
        }
      }
      api.metric("good", good);
    }

    function step(dt) {
      dt = Math.min(dt, shift - t);
      t += dt;
      const lineDown = stations.some((s) => s.state === "down" || s.state === "repair");
      if (!lineDown) runTime += dt;

      for (let i = last; i >= 0; i--) {
        const s = stations[i];
        if (s.state === "down") continue;
        if (s.state === "repair") {
          s.repairLeft -= dt;
          if (s.repairLeft <= 0) finishRepair(s);
          continue;
        }
        if (s.unit) {
          s.state = "running";
          if (s.progress < s.cycle) {
            s.progress += dt;
            if (faultRate && R() < faultRate * dt) {
              breakDown(s);
              continue;
            }
          }
          if (s.progress >= s.cycle) {
            if (i === last) {
              finishUnit(s.unit);
              s.unit = null;
            } else if (buffers[i].length < CAP) {
              buffers[i].push(s.unit);
              s.unit = null;
            } else {
              s.state = "blocked";
            }
          }
        }
        if (!s.unit) {
          const u = takeInput(i);
          if (u) {
            s.unit = u;
            s.progress = 0;
            s.state = "running";
          } else {
            s.state = "idle";
          }
        }
      }
      if (t >= shift) endShift();
    }

    function endShift() {
      ended = true;
      running = false;
      const k = oee();
      api.log("Shift over. Good " + good + ", scrap " + scrap + ", OEE " + pct(k.OEE) + " (A " + pct(k.A) + " x P " + pct(k.P) + " x Q " + pct(k.Q) + ").", "info");
      api.metric("finalOee", k.OEE);
      api.metric("finalGood", good);
      api.metric("finalAvailability", k.A);
      if (reasonsGiven) api.metric("finalReasonAccuracy", reasonsRight / reasonsGiven);
      if (cfg.recordScrap) api.metric("finalUnrecordedScrap", pendingScrap.length);
      if (scrapGiven) api.metric("finalScrapAccuracy", scrapRight / scrapGiven);
      api.emit("shiftComplete");
      if (cfg.report) showTab("report");
    }

    // ---------- rendering ----------

    function starveReason() {
      if (cfg.terminal && !operator) return "Nobody logged in at the terminal";
      const o = orders.find((x) => x.status === "running" && x.started < x.qty);
      if (!o) return orders.some((x) => x.status === "planned") ? "No work order released" : "No work left";
      if (lots && (!lot || lot.left <= 0)) return "No material loaded";
      return "Waiting for parts";
    }

    function stationHtml(s, i) {
      const labels = { idle: "Idle", running: "Running", blocked: "Blocked", down: "Stopped", repair: "Repairing" };
      let body = "";
      let key = s.state;
      if (s.state === "running") {
        const p = Math.min(100, Math.round((s.progress / s.cycle) * 10) * 10);
        key += p + s.unit.order;
        body = `<div class="bar"><div style="width:${p}%"></div></div><div class="st-note">${esc(s.unit.order)}</div>`;
      } else if (s.state === "idle") {
        const why = i === 0 ? starveReason() : "Waiting for parts";
        key += why;
        body = `<div class="st-note">${esc(why)}</div>`;
      } else if (s.state === "blocked") {
        body = `<div class="st-note">Next buffer is full</div>`;
      } else if (s.state === "down") {
        key += s.fault.id;
        body = `<div class="st-note st-symptom">${esc(s.fault.symptom)}</div>` +
          (cfg.reasons ? `<select data-reason="${i}"><option value="">Choose a reason code...</option>${DOWN_REASONS.map((r) => `<option>${r}</option>`).join("")}</select>` : "") +
          `<button class="btn btn-small btn-pink" data-act="repair" data-i="${i}">${cfg.reasons ? "Record reason and repair" : "Call maintenance"}</button>`;
      } else if (s.state === "repair") {
        const left = Math.max(1, Math.ceil(s.repairLeft));
        key += left;
        body = `<div class="st-note">Maintenance working: ${left} min left</div>`;
      }
      return [key, `<div class="st-head"><b>${esc(s.name)}</b><span class="st-cycle">${s.cycle} min/part</span></div>
        <div class="st-state st-${s.state}">${labels[s.state]}</div>${body}`];
    }

    function ordersHtml() {
      const head = cfg.terminal ? "Dispatch list on the terminal" : "Work orders from ERP";
      return `<div class="box-title">${head}</div>
<table class="sim-table"><tr><th>Order</th><th>Product</th><th>Qty</th><th>Good</th><th>Scrap</th><th>Status</th><th></th></tr>
${orders.map((o) => {
  const status = { planned: "Planned", running: "In progress", ready: "Ready to complete", complete: "Complete" }[o.status];
  let action = "";
  if (o.status === "planned") action = `<button class="btn btn-small btn-blue" data-act="release" data-id="${o.id}">${cfg.terminal ? "Start" : "Release"}</button>`;
  if (o.status === "ready") action = `<button class="btn btn-small btn-green" data-act="complete" data-id="${o.id}">Complete</button>`;
  return `<tr class="ord-${o.status}"><td>${o.id}</td><td>${esc(o.product)}</td><td>${o.qty}</td><td>${o.good}</td><td>${o.scrap}</td><td>${status}</td><td>${action}</td></tr>`;
}).join("")}</table>`;
    }

    function terminalHtml() {
      if (!operator) {
        return `<div class="box-title">Terminal 3, Line 1: scan your badge to log in</div>
<div class="row">${OPERATORS.map((o) => `<button class="btn btn-small btn-blue" data-act="login" data-op="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
      }
      return `<div class="row"><span>Logged in as <b>${esc(operator)}</b> at Terminal 3, Line 1</span><span class="spacer"></span><button class="btn btn-small btn-dark" data-act="logout">Log out</button></div>`;
    }

    function scrapHtml() {
      if (!pendingScrap.length) return `<div class="box-title">Scrap queue</div><div class="muted">No rejected parts waiting. Recorded so far: ${scrapGiven}.</div>`;
      return `<div class="box-title">Scrap queue: ${pendingScrap.length} rejected part${pendingScrap.length > 1 ? "s" : ""} to record</div>
${pendingScrap.map((p) => `<div class="scrap-item"><div><b>${p.order}</b>, part #${p.id}: ${esc(p.defect.defect)}</div>
<div class="row"><select data-scrap="${p.id}"><option value="">Choose a scrap reason...</option>${SCRAP_REASONS.map((r) => `<option>${r}</option>`).join("")}</select>
<button class="btn btn-small btn-pink" data-act="recordScrap" data-id="${p.id}">Record scrap</button></div></div>`).join("")}`;
    }

    function kpiHtml() {
      const k = oee();
      const targets = cfg.targets || {};
      const cell = (label, val, cls, target) =>
        `<div class="kpi ${cls || ""}"><span>${label}</span><b>${val}</b>${target ? `<small>target ${target}</small>` : ""}</div>`;
      return cell("Good", good, "", targets.good) + cell("Scrap", scrap) + cell("WIP", wip()) +
        cell("Availability", pct(k.A)) + cell("Performance", pct(k.P)) + cell("Quality", pct(k.Q)) +
        cell("OEE", t > 0 ? pct(k.OEE) : "-", "kpi-main", targets.oee ? pct(targets.oee) : "");
    }

    function paretoHtml() {
      if (!downLog.length) return `<p class="muted">No downtime has finished yet. When a station stops and is repaired, it shows up here.</p>`;
      const by = {};
      downLog.forEach((d) => {
        const k = d.reason || "Not recorded";
        by[k] = by[k] || { minutes: 0, count: 0 };
        by[k].minutes += d.minutes;
        by[k].count++;
      });
      const rows = Object.entries(by).sort((a, b) => b[1].minutes - a[1].minutes);
      const max = rows[0][1].minutes || 1;
      const total = rows.reduce((s, r) => s + r[1].minutes, 0);
      let cum = 0;
      const wrong = downLog.filter((d) => d.reason !== d.trueReason).length;
      return `<div class="box-title">Downtime by reason code (biggest first)</div>
${rows.map(([reason, v]) => {
  cum += v.minutes;
  return `<div class="pareto-row"><span class="pareto-label">${esc(reason)}</span><div class="pareto-bar"><div style="width:${(v.minutes / max) * 100}%"></div></div><span class="pareto-val">${Math.round(v.minutes)} min, ${v.count}x <small>(${Math.round((cum / total) * 100)}% cumulative)</small></span></div>`;
}).join("")}
${cfg.reasons ? `<p class="muted">${wrong ? wrong + " of " + downLog.length + " stops were given a reason code that does not match the symptom, so this chart is partly wrong." : "Every stop was coded correctly, so you can trust this chart."}</p>` : ""}`;
    }

    function reportHtml() {
      const k = oee();
      const by = {};
      downLog.forEach((d) => (by[d.reason] = (by[d.reason] || 0) + d.minutes));
      const issues = [];
      if (pendingScrap.length) issues.push(pendingScrap.length + " rejected part(s) still not recorded in the scrap queue");
      orders.filter((o) => o.status === "ready").forEach((o) => issues.push(o.id + " finished but not completed on the terminal, so ERP does not know"));
      orders.filter((o) => o.status === "running").forEach((o) => issues.push(o.id + " still in progress: " + o.good + " of " + o.qty + " good"));
      stations.filter((s) => s.state === "down" || s.state === "repair").forEach((s) => issues.push(s.name + " is still stopped: " + s.fault.symptom));
      if (lots && lot && lot.left < 5) issues.push("Loaded lot " + lot.id + " has only " + lot.left + " left");
      return `<div class="box-title">${ended ? "End of shift report" : "Shift report so far (" + clock(t) + ")"}</div>
<table class="sim-table report"><tr><td>Good parts</td><td><b>${good}</b></td></tr><tr><td>Scrap</td><td>${scrap}</td></tr>
<tr><td>OEE</td><td><b>${pct(k.OEE)}</b> = availability ${pct(k.A)} x performance ${pct(k.P)} x quality ${pct(k.Q)}</td></tr>
<tr><td>Downtime</td><td>${Object.keys(by).length ? Object.entries(by).map(([r, m]) => esc(r) + " " + Math.round(m) + " min").join(", ") : "none"}</td></tr>
<tr><td>Orders</td><td>${orders.map((o) => o.id + " " + o.status).join(", ")}</td></tr></table>
<div class="box-title">Open issues for the next shift</div>
${issues.length ? `<ul class="issues">${issues.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : '<p class="muted">Nothing open.</p>'}
${cfg.handover ? (handoverDone ? '<p class="good-note">Handover submitted. The next shift supervisor has your notes.</p>' :
  `<div class="box-title">Handover notes</div><textarea data-ref="handoverText" rows="4" placeholder="What does the next shift need to know? Mention the open issues above."></textarea>
<button class="btn btn-small btn-green" data-act="handover">Submit handover</button>`) : ""}`;
    }

    function render() {
      ref.clock.textContent = clock(t);
      ref.kpis.innerHTML = kpiHtml();
      stations.forEach((s, i) => {
        const [key, html] = stationHtml(s, i);
        stationEls[i].className = "station st-" + s.state;
        patch(stationEls[i], key, html);
      });
      bufferEls.forEach((el, i) => {
        const n = buffers[i].length;
        patch(el, n, `<div class="arrow">&rarr;</div><div class="buf-count" title="Parts waiting">${n}/${CAP}</div>`);
      });
      if (ref.terminal) patch(ref.terminal, String(operator), terminalHtml());
      if (ref.matStatus) {
        const need = cfg.material.need;
        patch(ref.matStatus, lot ? lot.id + lot.left : "none",
          `<div class="box-title">Material at ${esc(stations[0].name)}</div>This order needs <b>${esc(need)}</b>. Loaded: ${lot ? `<b>${esc(lot.id)}</b> (${esc(lot.material)}), <b>${lot.left}</b> left` : "<b>nothing</b>"}`);
      }
      if (ref.scrapq) patch(ref.scrapq, pendingScrap.map((p) => p.id).join(",") + "|" + scrapGiven, scrapHtml());
      patch(ref.orders, JSON.stringify(orders.map((o) => [o.status, o.good, o.scrap])) + operator, ordersHtml());
      if (tab === "pareto") patch(panes.pareto, JSON.stringify(downLog.map((d) => d.minutes)), paretoHtml());
      root.querySelectorAll("[data-act=speed]").forEach((b) => b.classList.toggle("active", running && +b.dataset.s === speed));
      if (ref.pauseBtn) {
        ref.pauseBtn.textContent = running ? "Pause" : "Resume";
        ref.pauseBtn.disabled = ended;
      }
    }

    function showTab(name) {
      tab = name;
      Object.entries(panes).forEach(([k, p]) => (p.hidden = k !== name));
      root.querySelectorAll(".sim-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
      if (name === "report") {
        panes.report.__key = null;
        patch(panes.report, "r" + ended + handoverDone, reportHtml());
      }
      if (name === "pareto") {
        panes.pareto.__key = null;
        if (downLog.length) api.emit("paretoViewed");
      }
      render();
    }

    on(root, {
      start() {
        started = running = true;
        ref.startBtn.hidden = true;
        ref.speed.hidden = false;
        api.log("Shift started. " + (cfg.terminal ? "Log in at the terminal and start a work order." : orders.some((o) => o.status === "planned") ? "Release a work order to give the line some work." : "The line is running."), "info");
        api.emit("shiftStarted");
      },
      pause() {
        if (!ended) running = !running;
      },
      speed(el) {
        speed = +el.dataset.s;
        if (!ended) running = true;
      },
      tab(el) {
        showTab(el.dataset.tab);
      },
      login(el) {
        operator = el.dataset.op;
        api.log("Logged in: " + operator + ". Every action is now recorded against this person.", "info");
        api.emit("login");
      },
      logout() {
        api.log(operator + " logged out. The line will stop taking new work until someone logs in.", "warn");
        operator = null;
      },
      release(el) {
        const o = orders.find((x) => x.id === el.dataset.id);
        if (cfg.terminal && !operator) {
          api.log("Log in at the terminal before starting a work order.", "warn");
          return;
        }
        if (!started) {
          api.log("Start the shift first.", "warn");
          return;
        }
        o.status = "running";
        api.log(o.id + (cfg.terminal ? " started by " + operator : " released to the line") + ": " + o.qty + " x " + o.product + ".", "info");
        api.emit(cfg.terminal ? "orderStarted" : "orderReleased");
      },
      complete(el) {
        const o = orders.find((x) => x.id === el.dataset.id);
        o.status = "complete";
        const missing = pendingScrap.filter((p) => p.order === o.id).length;
        api.log(o.id + " completed and confirmed to ERP: " + o.good + " good, " + o.scrap + " scrap.", "good");
        if (missing) api.log("Careful: " + missing + " scrapped part(s) from " + o.id + " still have no reason recorded.", "warn");
        api.emit("orderCompleted");
      },
      repair(el) {
        const i = +el.dataset.i;
        const s = stations[i];
        if (s.state !== "down") return;
        let reason = s.fault.reason;
        if (cfg.reasons) {
          const sel = root.querySelector('select[data-reason="' + i + '"]');
          if (!sel.value) {
            api.log("Choose a reason code first. Maintenance will not be called without one.", "warn");
            return;
          }
          reason = sel.value;
          reasonsGiven++;
          if (reason === s.fault.reason) {
            reasonsRight++;
            api.emit("reasonCorrect");
          } else {
            api.log('Recorded as "' + reason + '", but the symptom points to "' + s.fault.reason + '". Wrong codes make the downtime report misleading.', "warn");
          }
          api.emit("downtimeRecorded");
        }
        s.reason = reason;
        s.state = "repair";
        s.repairLeft = s.fault.repair;
        api.log(clock(t) + "  Maintenance called to " + s.name + (cfg.reasons ? ' with reason "' + reason + '"' : "") + ".", "info");
        api.emit("repairCalled");
      },
      recordScrap(el) {
        const id = +el.dataset.id;
        const p = pendingScrap.find((x) => x.id === id);
        const sel = root.querySelector('select[data-scrap="' + id + '"]');
        if (!p || !sel.value) {
          api.log("Choose a scrap reason first.", "warn");
          return;
        }
        pendingScrap.splice(pendingScrap.indexOf(p), 1);
        scrapGiven++;
        if (sel.value === p.defect.reason) {
          scrapRight++;
          api.log("Scrap recorded: part #" + id + " as " + sel.value + ".", "good");
          api.emit("scrapReasonCorrect");
        } else {
          api.log('Scrap recorded as "' + sel.value + '", but "' + p.defect.defect + '" is really "' + p.defect.reason + '".', "warn");
        }
        api.emit("scrapRecorded");
        api.metric("scrapAccuracy", scrapRight / scrapGiven);
      },
      scan() {
        const l = lots.find((x) => x.id === ref.lotSelect.value);
        if (l.material !== cfg.material.need) {
          api.log("MES blocked lot " + l.id + ": it is " + l.material + ", but this order needs " + cfg.material.need + ". Wrong material never reaches the machine.", "error");
          api.emit("wrongLotRejected");
          return;
        }
        if (l.status === "hold") {
          api.log("MES blocked lot " + l.id + ": it is on quality hold. It cannot be used until quality releases it.", "error");
          api.emit("holdLotRejected");
          return;
        }
        if (l.left <= 0) {
          api.log("Lot " + l.id + " is empty.", "warn");
          return;
        }
        lot = l;
        api.log("Lot " + l.id + " scanned and loaded (" + l.left + " units). Every part made now records this lot for traceability.", "good");
        api.emit("lotScanned");
      },
      handover() {
        const text = (root.querySelector("[data-ref=handoverText]") || {}).value || "";
        if (!ended) {
          api.log("Finish the shift before handing over.", "warn");
          return;
        }
        if (text.trim().length < 20) {
          api.log("Write a little more in the handover notes: what is open and what should the next shift watch?", "warn");
          return;
        }
        handoverDone = true;
        api.log("Handover submitted: " + text.trim(), "good");
        api.emit("handoverSubmitted");
        showTab("report");
      },
    });

    const timer = setInterval(() => {
      if (running && !ended) {
        let left = speed * 0.1;
        while (left > 0 && !ended) {
          const d = Math.min(0.25, left);
          step(d);
          left -= d;
        }
      }
      render();
    }, 100);

    if (tabs.length > 1) showTab("line");
    render();
    return { destroy: () => clearInterval(timer) };
  };

  // ================================================================
  // pyramid: the ISA-95 levels
  // ================================================================

  const LEVELS = [
    { n: 4, short: "Business planning", name: "Business planning and logistics", systems: "ERP (for example SAP, Oracle, Microsoft Dynamics), planning tools", time: "Months, weeks, days",
      does: "Decides <b>what</b> to make and when: sales orders, the production plan, buying materials, stock levels and costs." },
    { n: 3, short: "Manufacturing operations (MES)", name: "Manufacturing operations management", systems: "MES, plus quality (LIMS), warehouse (WMS) and maintenance (CMMS) systems", time: "Days, shifts, hours, minutes",
      does: "Turns the plan into real production: dispatches work orders, tracks WIP, enforces the routing, records materials, quality results, genealogy and OEE." },
    { n: 2, short: "Supervisory control", name: "Monitoring and supervisory control", systems: "SCADA, HMI screens, alarm systems, historians", time: "Minutes, seconds",
      does: "Lets people watch and steer the process live: screens, alarms, trends." },
    { n: 1, short: "Control (PLCs)", name: "Sensing and manipulating the process", systems: "PLCs, robot controllers, drives", time: "Seconds, milliseconds",
      does: "Runs the machine logic: if the tank is full, close the valve." },
    { n: 0, short: "Physical process", name: "The physical production process", systems: "Machines, motors, valves, sensors", time: "Real time",
      does: "The actual cutting, mixing, moulding and moving of material." },
  ];

  const PYRAMID_ITEMS = [
    { text: "The weekly production plan for every product", level: 4 },
    { text: "Dispatching today's work orders to Line 2", level: 3 },
    { text: "An operator screen showing the tank temperature live", level: 2 },
    { text: "A controller that opens a valve when a tank is full", level: 1 },
    { text: "A pump motor and a level sensor", level: 0 },
    { text: "Recording which resin lot went into batch 47", level: 3 },
    { text: "A purchase order sent to a supplier", level: 4 },
    { text: "Calculating OEE for the night shift", level: 3 },
    { text: "A flashing alarm list in the control room", level: 2 },
  ];

  SIMS.pyramid = function (root, cfg, api) {
    const items = cfg.items || PYRAMID_ITEMS;
    const seen = new Set();
    let sel = 3;
    let gi = 0, firstTry = 0, missed = false;

    function render() {
      const L = LEVELS.find((x) => x.n === sel);
      const item = items[gi];
      root.innerHTML = `
<div class="pyramid-sim">
  <div class="pyramid">${LEVELS.map((x, k) => `<button class="pyr-level lv${x.n}${sel === x.n ? " sel" : ""}${seen.has(x.n) ? " seen" : ""}" style="width:${38 + k * 15}%" data-act="level" data-n="${x.n}"><b>Level ${x.n}</b><span>${x.short}</span></button>`).join("")}</div>
  <div class="sim-box pyr-detail">
    <div class="box-title">Level ${L.n}: ${L.name}</div>
    <p>${L.does}</p>
    <p><b>Typical systems:</b> ${L.systems}<br><b>Time scale:</b> ${L.time}</p>
    <p class="muted">Explored ${seen.size} of 5 levels. Click each level of the pyramid.</p>
  </div>
  <div class="sim-box pyr-game">
    ${item ? `<div class="box-title">Where does this belong? (${gi + 1} of ${items.length})</div>
    <p class="game-item">${esc(item.text)}</p>
    <div class="row">${[4, 3, 2, 1, 0].map((n) => `<button class="btn btn-small btn-blue" data-act="answer" data-n="${n}">Level ${n}</button>`).join("")}</div>`
    : `<div class="box-title">All placed</div><p>You placed ${firstTry} of ${items.length} correctly first time.</p><button class="btn btn-small btn-dark" data-act="again">Play again</button>`}
  </div>
</div>`;
    }

    on(root, {
      level(el) {
        sel = +el.dataset.n;
        seen.add(sel);
        api.emit("level" + sel);
        if (seen.size === 5) api.emit("allLevels");
        render();
      },
      answer(el) {
        const item = items[gi];
        const n = +el.dataset.n;
        if (n === item.level) {
          if (!missed) firstTry++;
          api.log('Correct: "' + item.text + '" is level ' + n + " (" + LEVELS.find((x) => x.n === n).short + ").", "good");
          gi++;
          missed = false;
          if (gi === items.length) {
            api.emit("placedAll");
            api.metric("placeScore", firstTry / items.length);
          }
        } else {
          missed = true;
          api.log('Not level ' + n + '. Think about the time scale: does "' + item.text + '" happen over weeks, minutes, or milliseconds?', "warn");
        }
        render();
      },
      again() {
        gi = 0;
        firstTry = 0;
        render();
      },
    });

    seen.add(sel);
    render();
    return { destroy() {} };
  };

  // ================================================================
  // sort: put items into the right bucket
  // ================================================================

  SIMS.sort = function (root, cfg, api) {
    const R = rng(cfg.seed || 3);
    const items = cfg.shuffle === false ? cfg.items.slice() : shuffle(cfg.items, R);
    const placed = {};
    cfg.buckets.forEach((b) => (placed[b.id] = []));
    let gi = 0, firstTry = 0, missed = false, feedback = null;

    function render() {
      const item = items[gi];
      root.innerHTML = `
<div class="sort-sim">
  <div class="sim-box">
    <div class="box-title">${cfg.prompt || "Sort each item"}</div>
    ${item ? `<p class="game-item">${item.text}</p>
    <div class="row">${cfg.buckets.map((b) => `<button class="btn btn-small btn-blue" data-act="pick" data-b="${b.id}">${b.label}</button>`).join("")}</div>
    <p class="muted">${gi + 1} of ${items.length}</p>`
    : `<p>Done. ${firstTry} of ${items.length} right first time.</p><button class="btn btn-small btn-dark" data-act="again">Sort again</button>`}
    ${feedback ? `<div class="feedback ${feedback.ok ? "ok" : "bad"}">${feedback.html}</div>` : ""}
  </div>
  <div class="buckets">${cfg.buckets.map((b) => `<div class="bucket"><div class="box-title">${b.label}</div>${b.blurb ? `<div class="muted">${b.blurb}</div>` : ""}<ul>${placed[b.id].map((t) => `<li>${t}</li>`).join("")}</ul></div>`).join("")}</div>
</div>`;
    }

    on(root, {
      pick(el) {
        const item = items[gi];
        if (el.dataset.b === item.bucket) {
          if (!missed) firstTry++;
          placed[item.bucket].push(item.text);
          feedback = { ok: true, html: "<b>Yes.</b> " + (item.why || "") };
          gi++;
          missed = false;
          if (gi === items.length) {
            api.emit(cfg.goal || "sorted");
            api.metric("sortScore", firstTry / items.length);
            api.log("All sorted: " + firstTry + " of " + items.length + " right first time.", "good");
          }
        } else {
          missed = true;
          feedback = { ok: false, html: "<b>Not that one.</b> " + (item.hint || "Try another bucket.") };
        }
        render();
      },
      again() {
        gi = 0;
        firstTry = 0;
        feedback = null;
        cfg.buckets.forEach((b) => (placed[b.id] = []));
        render();
      },
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // orders: products, BOMs, routings and work orders
  // ================================================================

  const PRODUCTS = [
    {
      id: "BRK-A", name: "Steel bracket A",
      bom: [
        { item: "Steel sheet 2 mm", qty: 0.5, uom: "m\u00b2" },
        { item: "M6 bolt", qty: 4, uom: "pcs" },
        { item: "Grey powder paint", qty: 0.1, uom: "kg" },
      ],
      routing: [
        { op: 10, name: "Cut", wc: "Laser cutter", time: 2 },
        { op: 20, name: "Weld", wc: "Weld cell 1", time: 3 },
        { op: 30, name: "Paint", wc: "Paint booth", time: 2.5 },
        { op: 40, name: "Inspect", wc: "Quality bench", time: 1.5 },
      ],
    },
    {
      id: "BRK-B", name: "Heavy bracket B",
      bom: [
        { item: "Steel sheet 3 mm", qty: 0.8, uom: "m\u00b2" },
        { item: "M8 bolt", qty: 6, uom: "pcs" },
        { item: "Black powder paint", qty: 0.15, uom: "kg" },
        { item: "Rubber pad", qty: 2, uom: "pcs" },
      ],
      routing: [
        { op: 10, name: "Cut", wc: "Laser cutter", time: 3 },
        { op: 20, name: "Bend", wc: "Press brake", time: 2 },
        { op: 30, name: "Weld", wc: "Weld cell 2", time: 4 },
        { op: 40, name: "Paint", wc: "Paint booth", time: 3 },
        { op: 50, name: "Assemble pads", wc: "Assembly bench", time: 1 },
        { op: 60, name: "Inspect", wc: "Quality bench", time: 1.5 },
      ],
    },
  ];

  SIMS.orders = function (root, cfg, api) {
    const products = cfg.products || PRODUCTS;
    const viewed = new Set();
    let pi = 0, seq = 5001;
    const wos = [];

    function round(x) {
      return Math.round(x * 100) / 100;
    }

    function render() {
      const p = products[pi];
      viewed.add(p.id);
      root.innerHTML = `
<div class="orders-sim">
  <div class="sim-tabs">${products.map((x, i) => `<button class="sim-tab${i === pi ? " active" : ""}" data-act="product" data-i="${i}">${x.id}: ${esc(x.name)}</button>`).join("")}</div>
  <div class="two-col">
    <div class="sim-box"><div class="box-title">Bill of materials: what one ${esc(p.name)} needs</div>
      <table class="sim-table"><tr><th>Component</th><th>Qty per unit</th></tr>${p.bom.map((b) => `<tr><td>${esc(b.item)}</td><td>${b.qty} ${b.uom}</td></tr>`).join("")}</table></div>
    <div class="sim-box"><div class="box-title">Routing: the steps, in order</div>
      <table class="sim-table"><tr><th>Op</th><th>Step</th><th>Work centre</th><th>Std time</th></tr>${p.routing.map((r) => `<tr><td>${r.op}</td><td>${esc(r.name)}</td><td>${esc(r.wc)}</td><td>${r.time} min</td></tr>`).join("")}</table></div>
  </div>
  <div class="sim-box"><div class="box-title">Create a work order for ${esc(p.name)}</div>
    <div class="row"><label>Quantity <input type="number" min="1" max="500" value="40" data-ref="qty"></label>
    <button class="btn btn-small btn-blue" data-act="create">Create work order</button></div>
  </div>
  ${wos.map((w) => `<div class="sim-box wo-card"><div class="row"><b>${w.id}</b><span>${w.qty} x ${esc(w.product.name)}</span><span class="spacer"></span><span class="pill ${w.released ? "pill-green" : ""}">${w.released ? "Released to MES" : "Created"}</span>
    ${w.released ? "" : `<button class="btn btn-small btn-green" data-act="releaseWo" data-id="${w.id}">Release</button>`}</div>
    <div class="muted">Material needed: ${w.product.bom.map((b) => round(b.qty * w.qty) + " " + b.uom + " " + esc(b.item)).join(", ")}</div>
    <div class="muted">Standard time: ${round(w.product.routing.reduce((s, r) => s + r.time, 0) * w.qty / 60)} machine-hours across ${w.product.routing.length} operations</div></div>`).join("")}
</div>`;
    }

    on(root, {
      product(el) {
        pi = +el.dataset.i;
        render();
        if (viewed.size === products.length) api.emit("viewedAll");
      },
      create() {
        const qty = Math.max(1, Math.min(500, parseInt(root.querySelector("[data-ref=qty]").value, 10) || 0));
        const p = products[pi];
        const w = { id: "WO-" + seq++, product: p, qty, released: false };
        wos.unshift(w);
        api.log(w.id + " created: " + qty + " x " + p.name + ". The BOM was multiplied by " + qty + " to get the material list.", "info");
        api.emit("orderCreated");
        api.emit("orderCreated_" + p.id);
        render();
      },
      releaseWo(el) {
        const w = wos.find((x) => x.id === el.dataset.id);
        w.released = true;
        api.log(w.id + " released. It now appears on the MES dispatch list for the " + w.product.routing[0].wc + ".", "good");
        api.emit("orderReleased");
        render();
      },
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // genealogy: trace lots backward and forward
  // ================================================================

  const GEN_NODES = [
    { id: "RS-881", label: "Resin, Polymix delivery 3 May", col: 0 },
    { id: "RS-882", label: "Resin, Polymix delivery 10 May", col: 0 },
    { id: "PG-12", label: "Grey pigment", col: 0 },
    { id: "SC-500", label: "Screws", col: 0 },
    { id: "MH-201", label: "Moulded housings", col: 1 },
    { id: "MH-202", label: "Moulded housings", col: 1 },
    { id: "MH-203", label: "Moulded housings", col: 1 },
    { id: "FG-1040", label: "Finished drills", col: 2 },
    { id: "FG-1041", label: "Finished drills", col: 2 },
    { id: "FG-1042", label: "Finished drills", col: 2 },
    { id: "FG-1043", label: "Finished drills", col: 2 },
    { id: "FG-1044", label: "Finished drills", col: 2 },
    { id: "SH-1", label: "Shipment to Acme Tools", col: 3 },
    { id: "SH-2", label: "Shipment to Bolt Ltd", col: 3 },
    { id: "SH-3", label: "Shipment to Cara Retail", col: 3 },
    { id: "SH-4", label: "Shipment to Dune Hardware", col: 3 },
  ];
  const GEN_EDGES = [
    ["RS-881", "MH-201"], ["RS-881", "MH-203"], ["RS-882", "MH-202"],
    ["PG-12", "MH-201"], ["PG-12", "MH-202"], ["PG-12", "MH-203"],
    ["MH-201", "FG-1040"], ["MH-201", "FG-1043"], ["MH-202", "FG-1041"], ["MH-203", "FG-1042"], ["MH-202", "FG-1044"],
    ["SC-500", "FG-1040"], ["SC-500", "FG-1041"], ["SC-500", "FG-1042"], ["SC-500", "FG-1043"], ["SC-500", "FG-1044"],
    ["FG-1040", "SH-1"], ["FG-1041", "SH-2"], ["FG-1043", "SH-2"], ["FG-1042", "SH-3"], ["FG-1044", "SH-4"],
  ];
  const GEN_COLS = ["Raw material lots", "Intermediate lots", "Finished lots", "Shipments"];

  SIMS.genealogy = function (root, cfg, api) {
    const nodes = GEN_NODES;
    const edges = cfg.gap ? GEN_EDGES.filter((e) => !(e[0] === cfg.gap.from && e[1] === cfg.gap.to)) : GEN_EDGES;
    const complaint = cfg.complaint || "SH-3";
    const cause = cfg.cause || "RS-881";
    let sel = complaint;
    let lit = new Set();
    let mode = null;
    let causeRevealed = false;
    const recall = new Set();

    const parents = (id) => edges.filter((e) => e[1] === id).map((e) => e[0]);
    const children = (id) => edges.filter((e) => e[0] === id).map((e) => e[1]);

    function walk(id, next) {
      const out = new Set([id]);
      const stack = [id];
      while (stack.length) next(stack.pop()).forEach((n) => { if (!out.has(n)) { out.add(n); stack.push(n); } });
      return out;
    }

    function render() {
      const node = nodes.find((n) => n.id === sel);
      const ships = nodes.filter((n) => n.col === 3);
      root.innerHTML = `
<div class="gen-sim">
  <div class="sim-box"><div class="box-title">${cfg.gap ? "Data quality check" : "Customer complaint"}</div>
    <p>${cfg.gap ? cfg.gap.brief : "Cara Retail reports cracked drill housings in shipment <b>SH-3</b>. Find out where the problem came from, then decide which shipments to recall."}</p></div>
  <div class="gen-grid">${GEN_COLS.map((c, ci) => `<div class="gen-col"><div class="gen-col-title">${c}</div>${nodes.filter((n) => n.col === ci).map((n) =>
    `<button class="gen-node${n.id === sel ? " sel" : ""}${lit.has(n.id) ? " lit lit-" + mode : ""}" data-act="select" data-id="${n.id}"><b>${n.id}</b><span>${esc(n.label)}</span></button>`).join("")}</div>`).join("")}</div>
  <div class="sim-box">
    <div class="row"><b>Selected: ${node.id}</b> <span class="muted">${esc(node.label)}</span><span class="spacer"></span>
      <button class="btn btn-small btn-blue" data-act="back">Trace backward</button>
      <button class="btn btn-small btn-blue" data-act="forward">Trace forward</button>
      ${cfg.gap ? '<button class="btn btn-small btn-pink" data-act="flag">Flag incomplete genealogy</button>' : ""}</div>
    <div class="muted">Made from: ${parents(sel).join(", ") || "nothing recorded (raw material)"}. Used in: ${children(sel).join(", ") || "nothing yet"}.</div>
  </div>
  ${cfg.gap ? "" : `<div class="sim-box"><div class="box-title">Recall</div>
    ${causeRevealed ? "" : '<p class="muted">Trace backward from the complaint first to find the cause.</p>'}
    <div class="row">${ships.map((s) => `<label class="check"><input type="checkbox" data-recall="${s.id}"${recall.has(s.id) ? " checked" : ""}> ${s.id} (${esc(s.label.replace("Shipment to ", ""))})</label>`).join("")}</div>
    <button class="btn btn-small btn-pink" data-act="recall">Issue recall</button></div>`}
</div>`;
    }

    root.addEventListener("change", (e) => {
      const id = e.target.dataset && e.target.dataset.recall;
      if (!id) return;
      if (e.target.checked) recall.add(id);
      else recall.delete(id);
    });

    on(root, {
      select(el) {
        sel = el.dataset.id;
        render();
      },
      back() {
        mode = "back";
        lit = walk(sel, parents);
        api.log("Backward trace from " + sel + ": " + [...lit].filter((x) => x !== sel).join(", "), "info");
        if (!cfg.gap && (sel === complaint || parents(complaint).includes(sel))) {
          api.emit("tracedBack");
          if (!causeRevealed) {
            causeRevealed = true;
            api.log("Lab result: resin lot " + cause + " failed the strength test. The pigment and screws passed. Now trace FORWARD from " + cause + " to see everywhere it went.", "warn");
          }
        }
        render();
      },
      forward() {
        mode = "fwd";
        lit = walk(sel, children);
        api.log("Forward trace from " + sel + ": " + [...lit].filter((x) => x !== sel).join(", "), "info");
        if (sel === cause) api.emit("tracedForward");
        render();
      },
      flag() {
        if (sel === cfg.gap.node) {
          api.log(cfg.gap.explain, "good");
          api.emit("gapFound");
        } else {
          api.log(sel + " looks complete: everything it needs is recorded. Look for a lot whose inputs do not make sense.", "warn");
        }
      },
      recall() {
        const right = new Set(nodes.filter((n) => n.col === 3 && walk(cause, children).has(n.id)).map((n) => n.id));
        const missing = [...right].filter((x) => !recall.has(x));
        const extra = [...recall].filter((x) => !right.has(x));
        if (!recall.size) {
          api.log("Tick the shipments you want to recall first.", "warn");
        } else if (!missing.length && !extra.length) {
          api.log("Recall issued for " + [...right].join(", ") + " only. Genealogy let you recall " + right.size + " of " + nodes.filter((n) => n.col === 3).length + " shipments instead of everything made in May.", "good");
          api.emit("recallCorrect");
        } else {
          if (missing.length) api.log("Risky: " + missing.join(", ") + " also contain parts made with " + cause + ".", "error");
          if (extra.length) api.log("Costly: " + extra.join(", ") + " never touched " + cause + ". Recalling them wastes money and customer trust.", "warn");
        }
      },
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // spc: a control chart
  // ================================================================

  SIMS.spc = function (root, cfg, api) {
    const R = rng(cfg.seed || 5);
    const target = 25.0, sigma = 0.02;
    const UCL = target + 3 * sigma, LCL = target - 3 * sigma;
    const spikeAt = cfg.spikeAt || 9;
    const driftAt = cfg.driftAt || 20;
    const pts = [];
    let drift = 0, running = true, falseAlarms = 0;
    const flagged = new Set();

    function gauss() {
      return Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(2 * Math.PI * R());
    }

    function next() {
      const i = pts.length;
      if (i === driftAt) drift = 1.6 * sigma;
      let v = target + drift + gauss() * sigma * 0.75;
      if (i === spikeAt) v = target + 3.6 * sigma;
      v = Math.min(Math.max(v, target - 2.4 * sigma), i === spikeAt ? v : target + 2.9 * sigma);
      pts.push(v);
      if (i === spikeAt) api.log("Sample " + (i + 1) + " looks unusual...", "info");
    }

    function rule(i) {
      const v = pts[i];
      if (v > UCL || v < LCL) return 1;
      if (i >= 6) {
        const run = pts.slice(i - 6, i + 1);
        if (run.every((x) => x > target) || run.every((x) => x < target)) return 2;
      }
      return 0;
    }

    function render() {
      const W = 460, H = 220, pad = 34;
      const n = Math.max(30, pts.length);
      const first = Math.max(0, pts.length - 30);
      const x = (i) => pad + ((i - first) / (Math.min(n, 30) - 1)) * (W - pad - 10);
      const y = (v) => H / 2 - ((v - target) / (4 * sigma)) * (H / 2 - 14);
      const visible = pts.slice(first);
      root.innerHTML = `
<div class="spc-sim">
  <div class="sim-bar"><div><b>Bracket hole position</b>, target ${target.toFixed(2)} mm. Each point is the average of 5 parts.</div><div class="spacer"></div>
    <button class="btn btn-dark btn-small" data-act="toggle">${running ? "Pause" : "Resume"}</button>
    <button class="btn btn-small btn-pink" data-act="adjust">Adjust process</button></div>
  <svg class="spc-chart" viewBox="0 0 ${W} ${H}">
    <line x1="${pad}" x2="${W - 10}" y1="${y(UCL)}" y2="${y(UCL)}" class="lim"/><text x="2" y="${y(UCL) + 4}" class="lbl">UCL</text>
    <line x1="${pad}" x2="${W - 10}" y1="${y(target)}" y2="${y(target)}" class="mid"/><text x="2" y="${y(target) + 4}" class="lbl">Mean</text>
    <line x1="${pad}" x2="${W - 10}" y1="${y(LCL)}" y2="${y(LCL)}" class="lim"/><text x="2" y="${y(LCL) + 4}" class="lbl">LCL</text>
    <polyline class="trace" points="${visible.map((v, k) => x(first + k) + "," + y(v)).join(" ")}"/>
    ${visible.map((v, k) => { const i = first + k; return `<circle cx="${x(i)}" cy="${y(v)}" r="${flagged.has(i) ? 7 : 5}" class="pt${flagged.has(i) ? " flagged" : ""}" data-act="flag" data-i="${i}"><title>Sample ${i + 1}: ${v.toFixed(3)} mm</title></circle>`; }).join("")}
  </svg>
  <div class="sim-box"><div class="box-title">Rules we use</div>
    <p><b>Rule 1:</b> one point outside the control limits.<br><b>Rule 2:</b> 7 points in a row on the same side of the mean (the process has shifted).</p>
    <p class="muted">Click a point you think breaks a rule. Use <b>Adjust process</b> only when the process has really shifted. Samples so far: ${pts.length}. False alarms: ${falseAlarms}.</p></div>
</div>`;
    }

    on(root, {
      toggle() {
        running = !running;
        render();
      },
      flag(el) {
        const i = +el.dataset.i;
        const r = rule(i);
        if (r && !flagged.has(i)) {
          flagged.add(i);
          if (r === 1) {
            api.log("Sample " + (i + 1) + " breaks rule 1: outside the control limits. Check for a special cause (here: a part was measured on a dirty fixture).", "good");
            api.emit("flagRule1");
          } else {
            api.log("Sample " + (i + 1) + " breaks rule 2: 7 in a row above the mean. The process has shifted, so it needs adjusting.", "good");
            api.emit("flagRule2");
          }
        } else if (!r) {
          falseAlarms++;
          api.log("Sample " + (i + 1) + " is normal variation. Reacting to it would be tampering.", "warn");
          api.metric("falseAlarms", falseAlarms);
        }
        render();
      },
      adjust() {
        if (drift) {
          drift = 0;
          api.log("Tool offset corrected. The process is centred again.", "good");
          api.emit("adjusted");
        } else {
          falseAlarms++;
          api.log("The process had not shifted. Adjusting a stable process (tampering) only adds variation.", "warn");
          api.emit("tampered");
        }
        render();
      },
    });

    for (let i = 0; i < 6; i++) next();
    const timer = setInterval(() => {
      if (running && pts.length < 80) {
        next();
        render();
      }
    }, cfg.interval || 900);
    render();
    return { destroy: () => clearInterval(timer) };
  };

  // ================================================================
  // messages: ERP, MES and machine talking to each other
  // ================================================================

  const MSG_STEPS = [
    { from: "ERP", to: "MES", name: "ProductionSchedule", note: "ERP sends the work order to MES.",
      body: `<ProductionSchedule>
  <ProductionRequest>
    <ID>WO-5001</ID>
    <MaterialDefinitionID>BRK-A</MaterialDefinitionID>
    <Quantity unit="PC">100</Quantity>
    <EndTime>2026-12-14T16:00:00Z</EndTime>
  </ProductionRequest>
</ProductionSchedule>` },
    { from: "MES", to: "Machine", name: "Recipe download (OPC UA write)", note: "MES tells the laser cutter what to make.",
      body: `ns=2;s=Laser1.Recipe        = "BRK-A_v3"
ns=2;s=Laser1.TargetQty     = 100
ns=2;s=Laser1.OrderID       = "WO-5001"
ns=2;s=Laser1.Command       = Start` },
    { from: "Machine", to: "MES", name: "Counts and state (OPC UA subscription)", note: "The machine reports progress as it runs.",
      body: `ns=2;s=Laser1.State      changed to 6 (Execute)
ns=2;s=Laser1.GoodCount  changed to 1
ns=2;s=Laser1.GoodCount  changed to 2
...
ns=2;s=Laser1.GoodCount  changed to 98
ns=2;s=Laser1.RejectCount changed to 2` },
    { from: "MES", to: "ERP", name: "MaterialConsumption", note: "MES tells ERP which material lots were used.",
      body: `<ProductionPerformance>
  <SegmentResponse>
    <ProductionRequestID>WO-5001</ProductionRequestID>
    <MaterialConsumedActual>
      <MaterialDefinitionID>STEEL-2MM</MaterialDefinitionID>
      <MaterialLotID>L-4471</MaterialLotID>
      <Quantity unit="M2">50</Quantity>
    </MaterialConsumedActual>
  </SegmentResponse>
</ProductionPerformance>` },
    { from: "MES", to: "ERP", name: "ProductionPerformance (confirmation)", note: "MES confirms how much was made. ERP updates stock and costs.",
      body: `<ProductionPerformance>
  <SegmentResponse>
    <ProductionRequestID>WO-5001</ProductionRequestID>
    <MaterialProducedActual>
      <MaterialDefinitionID>BRK-A</MaterialDefinitionID>
      <MaterialLotID>FG-7731</MaterialLotID>
      <Quantity unit="PC">98</Quantity>
    </MaterialProducedActual>
    <ScrapQuantity unit="PC">2</ScrapQuantity>
  </SegmentResponse>
</ProductionPerformance>` },
  ];

  const MSG_INCIDENTS = [
    { id: "uom", title: "ERP rejects every confirmation from Line 1",
      evidence: `ERP inbound log 14:02:11
Message PP-88213 (ProductionPerformance WO-5003) REJECTED
Error: Unit of measure "EA" is not valid for material BRK-A.
       Allowed units: PC`,
      options: ["The ERP server is down", "MES sends unit EA but ERP expects PC: the unit of measure mapping is wrong", "The operator typed the wrong quantity", "The work order was never released"],
      answer: 1, explain: "Each system has its own code lists. The integration must map MES units to ERP units (EA to PC). It is a configuration fix, not a people problem." },
    { id: "master", title: "Work order WO-5002 never appears on the MES dispatch list",
      evidence: `ERP outbound log 09:15:40  ProductionSchedule WO-5002 sent OK
MES inbound log  09:15:41  ProductionSchedule WO-5002
  REJECTED: MaterialDefinitionID "BRK-C" not found in MES`,
      options: ["The network dropped the message", "A new product BRK-C was created in ERP but its material master (definition, BOM, routing) was never sent to MES", "MES only accepts one order per day", "The operator deleted it"],
      answer: 1, explain: "Master data (products, BOMs, routings) must reach MES before orders that use it. Good integrations sync master data first, and alert someone when an order is rejected." },
    { id: "dup", title: "ERP says 200 units were made on WO-5004, but the line made 100",
      evidence: `MES outbound log
10:31:02 ProductionPerformance WO-5004 qty 100  msgId=7f3a...  timeout, retrying
10:31:32 ProductionPerformance WO-5004 qty 100  msgId=91c2...  OK
ERP inbound log
10:31:05 msgId=7f3a... accepted (qty 100)
10:31:33 msgId=91c2... accepted (qty 100)`,
      options: ["The machine double-counted", "MES retried after a timeout with a new message ID, and ERP processed both: messages need a stable ID so duplicates are ignored", "Someone confirmed it by hand", "The BOM is wrong"],
      answer: 1, explain: "Networks fail, so retries happen. Retries must reuse the same message ID (idempotency), and the receiver must ignore an ID it has already processed." },
  ];

  SIMS.messages = function (root, cfg, api) {
    const steps = MSG_STEPS;
    const incidents = cfg.incidents === false ? [] : (cfg.incidents || MSG_INCIDENTS);
    const lanes = ["ERP", "MES", "Machine"];
    let shown = 0, open = null, payload = null;
    const solved = new Set();

    function render() {
      const inc = incidents.find((x) => x.id === open);
      root.innerHTML = `
<div class="msg-sim">
  <div class="sim-box">
    <div class="row"><div class="box-title">Happy path: one work order, start to finish</div><span class="spacer"></span>
      <button class="btn btn-small btn-blue" data-act="next"${shown >= steps.length ? " disabled" : ""}>Send next message</button></div>
    <div class="lanes">${lanes.map((l) => `<div class="lane-head">${l}</div>`).join("")}</div>
    ${steps.slice(0, shown).map((s, i) => {
      const a = lanes.indexOf(s.from), b = lanes.indexOf(s.to);
      const left = Math.min(a, b), right = Math.max(a, b);
      return `<button class="msg-row" data-act="show" data-i="${i}" style="--l:${left};--r:${right}"><span class="msg-arrow ${a < b ? "to-right" : "to-left"}">${i + 1}. ${esc(s.name)}</span></button>`;
    }).join("")}
    ${shown === 0 ? '<p class="muted">Press "Send next message" to start.</p>' : ""}
    <div data-ref="payload"></div>
  </div>
  ${incidents.length ? `<div class="sim-box"><div class="box-title">Integration incidents: ${solved.size} of ${incidents.length} diagnosed</div>
    <div class="row">${incidents.map((x) => `<button class="btn btn-small ${solved.has(x.id) ? "btn-green" : "btn-dark"}${open === x.id ? " active" : ""}" data-act="open" data-id="${x.id}">${solved.has(x.id) ? "\u2713 " : ""}${esc(x.title)}</button>`).join("")}</div>
    ${inc ? `<pre class="payload">${esc(inc.evidence)}</pre><div class="box-title">What is the root cause?</div>
      ${shuffle(inc.options.map((o, oi) => oi), rng(hash(inc.id))).map((oi) => `<button class="quiz-option dark" data-act="diagnose" data-o="${oi}">${esc(inc.options[oi])}</button>`).join("")}` : '<p class="muted">Pick an incident to investigate.</p>'}
  </div>` : ""}
</div>`;
      if (payload != null) showPayload(payload);
    }

    function showPayload(i) {
      payload = i;
      const s = steps[i];
      const el = root.querySelector("[data-ref=payload]");
      el.innerHTML = `<div class="muted"><b>${s.from} &rarr; ${s.to}:</b> ${esc(s.note)}</div><pre class="payload">${esc(s.body)}</pre>`;
    }

    on(root, {
      next() {
        shown++;
        payload = shown - 1;
        render();
        api.log("Message " + shown + ": " + steps[shown - 1].from + " -> " + steps[shown - 1].to + " " + steps[shown - 1].name, "info");
        if (shown === steps.length) api.emit("happyPath");
      },
      show(el) {
        showPayload(+el.dataset.i);
      },
      open(el) {
        open = el.dataset.id;
        render();
      },
      diagnose(el) {
        const inc = incidents.find((x) => x.id === open);
        if (+el.dataset.o === inc.answer) {
          solved.add(inc.id);
          api.log("Diagnosed: " + inc.title + ". " + inc.explain, "good");
          api.emit("diagnosed_" + inc.id);
          if (solved.size === incidents.length) api.emit("diagnosedAll");
          open = null;
          render();
        } else {
          api.log("That does not explain the evidence. Read the log lines again.", "warn");
        }
      },
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // packml: machine state model
  // ================================================================

  const PACK_STATES = {
    Clearing: 1, Stopped: 2, Starting: 3, Idle: 4, Execute: 6, Stopping: 7, Aborting: 8, Aborted: 9,
    Holding: 10, Held: 11, Unholding: 12, Resetting: 15, Completing: 16, Complete: 17,
  };
  const PACK_AUTO = { Resetting: "Idle", Starting: "Execute", Completing: "Complete", Holding: "Held", Unholding: "Execute", Stopping: "Stopped", Aborting: "Aborted", Clearing: "Stopped" };
  const PACK_LAYOUT = [
    ["Stopped", "Resetting", "Idle", "Starting", "Execute"],
    ["Clearing", "Stopping", "Holding", "Held", "Unholding"],
    ["Aborted", "Aborting", "Complete", "Completing", ""],
  ];

  SIMS.packml = function (root, cfg, api) {
    let state = "Stopped", count = 0, timer = 0;
    const target = cfg.target || 20;
    let busy = 0;

    function command(cmd) {
      const s = state;
      let next = null;
      if (cmd === "Reset" && (s === "Stopped" || s === "Complete")) next = "Resetting";
      if (cmd === "Start" && s === "Idle") next = "Starting";
      if (cmd === "Hold" && s === "Execute") next = "Holding";
      if (cmd === "Unhold" && s === "Held") next = "Unholding";
      if (cmd === "Stop" && !["Stopped", "Stopping", "Aborting", "Aborted", "Clearing"].includes(s)) next = "Stopping";
      if (cmd === "Abort" && !["Aborting", "Aborted"].includes(s)) next = "Aborting";
      if (cmd === "Clear" && s === "Aborted") next = "Clearing";
      if (!next) {
        api.log("Command " + cmd + " rejected: it is not allowed in state " + s + ".", "error");
        api.emit("rejected");
        return;
      }
      if (cmd === "Reset") count = 0;
      setState(next);
    }

    function setState(s) {
      state = s;
      busy = PACK_AUTO[s] ? 6 : 0;
      api.log("OPC UA: Line1.Filler.State changed to " + PACK_STATES[s] + " (" + s + ")", s === "Aborted" || s === "Aborting" ? "error" : "info");
      api.emit("state_" + s);
      render();
    }

    function render() {
      root.innerHTML = `
<div class="pack-sim">
  <div class="pack-grid">${PACK_LAYOUT.map((row) => row.map((s) => s ? `<div class="pack-state${s === state ? " current" : ""}${PACK_AUTO[s] ? " acting" : " waiting"}">${s}<small>${PACK_STATES[s]}</small></div>` : "<div></div>").join("")).join("")}</div>
  <p class="muted">Rounded "acting" states finish by themselves. Square "waiting" states need a command.</p>
  <div class="row">${["Reset", "Start", "Hold", "Unhold", "Stop", "Abort", "Clear"].map((c) => `<button class="btn btn-small ${c === "Abort" ? "btn-pink" : "btn-blue"}" data-act="cmd" data-c="${c}">${c}</button>`).join("")}</div>
  <div class="sim-box"><div class="box-title">PLC tags the MES subscribes to</div>
    <table class="sim-table mono">
      <tr><td>Line1.Filler.State</td><td>${PACK_STATES[state]} (${state})</td></tr>
      <tr><td>Line1.Filler.GoodCount</td><td>${count}</td></tr>
      <tr><td>Line1.Filler.TargetQty</td><td>${target}</td></tr>
      <tr><td>Line1.Filler.Speed</td><td>${state === "Execute" ? 120 : 0} bottles/min</td></tr>
    </table></div>
</div>`;
    }

    on(root, {
      cmd(el) {
        command(el.dataset.c);
      },
    });

    timer = setInterval(() => {
      if (busy > 0) {
        busy--;
        if (busy === 0) setState(PACK_AUTO[state]);
      } else if (state === "Execute") {
        count++;
        if (count >= target) setState("Completing");
        else render();
      }
    }, 250);

    render();
    return { destroy: () => clearInterval(timer) };
  };

  // ================================================================
  // ebr: electronic batch record with signatures and audit trail
  // ================================================================

  SIMS.ebr = function (root, cfg, api) {
    const users = { jsmith: "J. Smith (Operator)", mlee: "M. Lee (Operator)", akhan: "A. Khan (QA)" };
    const steps = [
      { id: "clear", text: "Line clearance: no material from the previous batch on the line", kind: "check" },
      { id: "weigh", text: "Dispense active ingredient", kind: "value", unit: "kg", min: 49.5, max: 50.5, target: "50.0 kg \u00b1 0.5" },
      { id: "blend", text: "Blend time", kind: "value", unit: "min", min: 14, max: 16, target: "15 min \u00b1 1" },
      { id: "qa", text: "QA review and batch release", kind: "approve" },
    ];
    const rec = {};
    const audit = [];
    let deviation = null, showAudit = false, minute = 0;

    function now() {
      minute += 3;
      return "14 Dec 2026 " + clock(8 * 60 + minute);
    }

    function addAudit(user, action, detail) {
      audit.push({ at: now(), user: users[user] || user, action, detail });
    }

    function stepOpen(i) {
      if (rec[steps[i].id]) return false;
      return steps.slice(0, i).every((s) => rec[s.id]);
    }

    function render() {
      root.innerHTML = `
<div class="ebr-sim">
  <div class="sim-box"><div class="box-title">Batch record B-2207: Paracetamol 500 mg tablets (training example)</div>
  ${steps.map((s, i) => {
    const r = rec[s.id];
    const open = stepOpen(i);
    let body = "";
    if (r) {
      body = `<div class="ebr-done">${s.kind === "value" ? `<b>${r.value} ${s.unit}</b> ` : ""}Signed by ${esc(users[r.user])}, meaning "${r.meaning}", ${r.at}${s.kind === "value" ? ` <button class="btn btn-small btn-dark" data-act="correct" data-s="${s.id}">Correct value</button>` : ""}</div>`;
    } else if (open) {
      body = `${s.kind === "value" ? `<label>Value (${s.target}) <input type="number" step="0.1" data-ref="val"></label>` : ""}
        ${s.id === "weigh" && deviation === "open" ? `<label>Deviation description <input type="text" data-ref="devText" placeholder="What happened and what you did"></label><button class="btn btn-small btn-pink" data-act="deviation">Raise deviation</button>` : ""}
        <div class="row sign"><select data-ref="user">${Object.entries(users).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
        <input type="password" data-ref="pw" placeholder="Password (demo: mes123)">
        <select data-ref="meaning">${(s.kind === "approve" ? ["Approved", "Rejected"] : ["Performed", "Verified"]).map((m) => `<option>${m}</option>`).join("")}</select>
        <button class="btn btn-small btn-green" data-act="sign" data-s="${s.id}">Sign</button></div>`;
    } else {
      body = '<div class="muted">Waiting for the previous step.</div>';
    }
    return `<div class="ebr-step${r ? " done" : ""}${open ? " open" : ""}"><div class="ebr-title">${i + 1}. ${esc(s.text)}</div>${body}</div>`;
  }).join("")}
  ${deviation === "raised" ? '<p class="warn-note">Deviation DEV-0412 raised for the dispense step. QA must review it before release.</p>' : ""}
  </div>
  <div class="sim-box"><div class="row"><div class="box-title">Audit trail (${audit.length} entries)</div><span class="spacer"></span><button class="btn btn-small btn-dark" data-act="audit">${showAudit ? "Hide" : "Show"}</button></div>
  ${showAudit ? `<table class="sim-table audit"><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr>${audit.map((a) => `<tr><td>${a.at}</td><td>${esc(a.user)}</td><td>${esc(a.action)}</td><td>${esc(a.detail)}</td></tr>`).join("")}</table>` : ""}</div>
</div>`;
    }

    function q(name) {
      const el = root.querySelector('[data-ref="' + name + '"]');
      return el ? el.value : "";
    }

    on(root, {
      sign(el) {
        const s = steps.find((x) => x.id === el.dataset.s);
        const user = q("user");
        if (q("pw") !== "mes123") {
          addAudit(user, "Failed signature", "Wrong password on step: " + s.text);
          api.log("Signature failed: wrong password. Failed attempts are recorded in the audit trail too.", "error");
          render();
          return;
        }
        let value = null;
        if (s.kind === "value") {
          value = parseFloat(q("val"));
          if (isNaN(value)) {
            api.log("Enter the measured value first.", "warn");
            return;
          }
          if ((value < s.min || value > s.max) && s.id === "weigh" && deviation !== "raised") {
            deviation = "open";
            addAudit(user, "Out of limits", s.text + ": " + value + " " + s.unit + " (limits " + s.target + ")");
            api.log(value + " " + s.unit + " is outside " + s.target + ". The MES will not let you continue until a deviation is raised.", "error");
            api.emit("outOfLimits");
            render();
            return;
          }
          if (value < s.min || value > s.max) {
            api.log(value + " " + s.unit + " is outside " + s.target + ". Enter the value you actually measured.", "error");
            return;
          }
        }
        if (s.kind === "approve") {
          if (user !== "akhan") {
            addAudit(user, "Approval blocked", "Only QA may release a batch");
            api.log("Blocked: only QA can approve batch release. Operators cannot approve their own work.", "error");
            api.emit("fourEyesBlocked");
            render();
            return;
          }
          if (deviation === "open") {
            api.log("Blocked: an out-of-limits result has no deviation raised.", "error");
            return;
          }
        } else if (user === "akhan") {
          api.log("QA reviews the record; operators perform the steps. Sign as an operator.", "warn");
          return;
        }
        const meaning = q("meaning");
        rec[s.id] = { user, meaning, value, at: now() };
        addAudit(user, "Signed (" + meaning + ")", s.text + (value != null ? ": " + value + " " + s.unit : ""));
        api.log(users[user] + " signed step " + (steps.indexOf(s) + 1) + ' with meaning "' + meaning + '".', "good");
        api.emit("stepSigned");
        if (s.kind === "approve" && meaning === "Approved") api.emit("qaApproved");
        render();
      },
      deviation() {
        const text = q("devText");
        if (text.trim().length < 10) {
          api.log("Describe the deviation: what happened and what you did about it.", "warn");
          return;
        }
        deviation = "raised";
        addAudit(q("user") || "jsmith", "Deviation raised", "DEV-0412: " + text.trim());
        api.log("Deviation DEV-0412 raised. You can now record the actual value; QA will review it.", "good");
        api.emit("deviationRaised");
        render();
      },
      correct(el) {
        const s = steps.find((x) => x.id === el.dataset.s);
        const r = rec[s.id];
        const nv = prompt("New value for " + s.text + " (" + s.unit + "):", r.value);
        if (nv == null) return;
        const reason = prompt("Reason for change (required by 21 CFR Part 11):", "");
        if (!reason || !reason.trim()) {
          api.log("A change without a reason is not allowed. The value was not changed.", "error");
          return;
        }
        const old = r.value;
        r.value = parseFloat(nv);
        addAudit(r.user, "Value corrected", s.text + ": " + old + " -> " + r.value + " " + s.unit + ". Reason: " + reason.trim());
        api.log("Value corrected. The old value, new value, who and why are all kept in the audit trail.", "good");
        api.emit("valueCorrected");
        render();
      },
      audit() {
        showAudit = !showAudit;
        if (showAudit) api.emit("auditViewed");
        render();
      },
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // roi: business case calculator
  // ================================================================

  SIMS.roi = function (root, cfg, api) {
    const v = Object.assign({
      lines: 4, oeeGain: 6, hourValue: 150, scrapCost: 400, scrapCut: 20, paperHours: 60, upfront: 900, running: 100, ramp: true,
    }, cfg.start || {});
    const fields = [
      ["lines", "Production lines in scope", 1, 10, 1, (x) => x],
      ["oeeGain", "OEE improvement (points)", 0, 15, 1, (x) => x + " pts"],
      ["hourValue", "Margin per extra line-hour", 50, 400, 10, (x) => "\u00a3" + x],
      ["scrapCost", "Scrap cost today, per year", 0, 1500, 50, (x) => money(x)],
      ["scrapCut", "Scrap reduction", 0, 50, 5, (x) => x + "%"],
      ["paperHours", "Paperwork hours saved per week", 0, 200, 10, (x) => x + " h"],
      ["upfront", "Upfront cost (licences + project)", 200, 2500, 50, (x) => money(x)],
      ["running", "Running cost per year", 20, 500, 10, (x) => money(x)],
    ];
    function calc() {
      const scale = v.lines / 4;
      const oee = (v.lines * 5000 * (v.oeeGain / 100) * v.hourValue) / 1000;
      const scrap = (v.scrapCost * v.scrapCut) / 100;
      const labour = (v.paperHours * 46 * 30) / 1000;
      const benefit = oee + scrap + labour;
      const upfront = v.upfront * (0.4 + 0.6 * scale);
      const flows = [];
      let npv = -upfront, cum = -upfront, payback = null;
      for (let y = 1; y <= 5; y++) {
        const f = benefit * (v.ramp && y === 1 ? 0.5 : 1) - v.running;
        flows.push(f);
        npv += f / Math.pow(1.08, y);
        const before = cum;
        cum += f;
        if (payback == null && cum >= 0 && f > 0) payback = (y - 1 + -before / f) * 12;
      }
      return { oee, scrap, labour, benefit, upfront, flows, npv, payback };
    }

    root.innerHTML = `
<div class="roi-sim">
  <div class="two-col">
    <div class="sim-box sliders">${fields.map(([k, label, min, max, st, fmt]) => `<label class="slider"><span>${label}: <b data-v="${k}">${fmt(v[k])}</b></span><input type="range" min="${min}" max="${max}" step="${st}" value="${v[k]}" data-k="${k}"></label>`).join("")}
      <label class="check"><input type="checkbox" data-k="ramp"${v.ramp ? " checked" : ""}> Only half the benefit in year 1 (people are still learning)</label></div>
    <div class="sim-box" data-ref="out"></div>
  </div>
</div>`;
    const out = root.querySelector("[data-ref=out]");

    function render() {
      const c = calc();
      const W = 420, H = 150;
      let cum = -c.upfront;
      const cums = [cum].concat(c.flows.map((f) => (cum += f)));
      const maxAbs = Math.max(1, ...cums.map(Math.abs));
      const y0 = H / 2;
      fields.forEach(([k, , , , , fmt]) => (root.querySelector('[data-v="' + k + '"]').textContent = fmt(v[k])));
      out.innerHTML = `
      <div class="box-title">Yearly benefit: ${money(c.benefit)}</div>
      <table class="sim-table"><tr><td>More output from OEE</td><td>${money(c.oee)}</td></tr><tr><td>Less scrap</td><td>${money(c.scrap)}</td></tr><tr><td>Less paperwork</td><td>${money(c.labour)}</td></tr>
      <tr><td>Upfront cost (scaled to ${v.lines} line${v.lines > 1 ? "s" : ""})</td><td>${money(c.upfront)}</td></tr></table>
      <div class="kpis"><div class="kpi kpi-main"><span>Payback</span><b>${c.payback == null ? "over 5 yrs" : Math.round(c.payback) + " months"}</b></div>
      <div class="kpi ${c.npv >= 0 ? "kpi-good" : "kpi-bad"}"><span>5-year NPV at 8%</span><b>${money(c.npv)}</b></div></div>
      <svg class="roi-chart" viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${y0}" y2="${y0}" class="axis"/>
        ${cums.map((cv, i) => { const bw = W / 6 - 10, x = i * (W / 6) + 5, h = (Math.abs(cv) / maxAbs) * (H / 2 - 12); return `<rect x="${x}" width="${bw}" y="${cv >= 0 ? y0 - h : y0}" height="${h}" class="${cv >= 0 ? "pos" : "neg"}"/><text x="${x + bw / 2}" y="${H - 2}" class="lbl" text-anchor="middle">${i === 0 ? "Start" : "Yr " + i}</text>`; }).join("")}
      </svg>
      <p class="muted">Bars show cumulative cash: below the line you are still paying back.</p>`;
    }

    root.addEventListener("input", (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      v[k] = e.target.type === "checkbox" ? e.target.checked : +e.target.value;
      const c = calc();
      render();
      api.metric("npv", c.npv);
      api.metric("paybackMonths", c.payback == null ? 999 : c.payback);
      if (k === "ramp" && !v.ramp) api.emit("rampOff");
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // rollout: plan the order of a rollout
  // ================================================================

  const ROLLOUT_CARDS = [
    { id: "baseline", text: "Map today's processes and measure baseline KPIs" },
    { id: "configure", text: "Configure the MES for the pilot line" },
    { id: "train", text: "Train pilot line operators and supervisors" },
    { id: "pilot", text: "Go live on one pilot line" },
    { id: "stabilise", text: "Stabilise and measure against the baseline" },
    { id: "site", text: "Roll out to the rest of the site" },
    { id: "multisite", text: "Roll out to other sites using a template" },
    { id: "bigbang", text: "Go live on every line at every site on one day" },
    { id: "skiptrain", text: "Skip training: the screens are easy" },
  ];
  const ROLLOUT_ORDER = ["baseline", "configure", "train", "pilot", "stabilise", "site", "multisite"];

  SIMS.rollout = function (root, cfg, api) {
    const R = rng(cfg.seed || 9);
    const cards = shuffle(ROLLOUT_CARDS, R);
    let plan = [];
    let result = null;

    function evaluate() {
      const issues = [];
      const has = (id) => plan.includes(id);
      const pos = (id) => plan.indexOf(id);
      if (has("bigbang")) issues.push("A big-bang go-live everywhere at once means any problem stops every line at once, with no fallback.");
      if (has("skiptrain")) issues.push("Skipping training is the most common reason MES projects fail: operators work around a system they do not understand.");
      ROLLOUT_ORDER.forEach((id) => { if (!has(id)) issues.push('Missing step: "' + ROLLOUT_CARDS.find((c) => c.id === id).text + '".'); });
      if (has("baseline") && pos("baseline") !== 0) issues.push("Measure the baseline first, or you can never prove the benefit.");
      if (has("train") && has("pilot") && pos("train") > pos("pilot")) issues.push("Train people before go-live, not after.");
      if (has("configure") && has("pilot") && pos("configure") > pos("pilot")) issues.push("You cannot go live before the system is configured.");
      if (has("stabilise") && has("site") && pos("stabilise") > pos("site")) issues.push("Stabilise the pilot before spreading it, or you copy its problems everywhere.");
      if (has("pilot") && has("site") && pos("site") < pos("pilot")) issues.push("Roll out to the site after the pilot proves it works.");
      if (has("site") && has("multisite") && pos("multisite") < pos("site")) issues.push("Prove it on one whole site before taking a template to others.");
      const risk = Math.min(100, issues.length * 18 + (has("bigbang") ? 30 : 0));
      return { issues, risk };
    }

    function render() {
      root.innerHTML = `
<div class="rollout-sim">
  <div class="two-col">
    <div class="sim-box"><div class="box-title">Available steps (click to add)</div>
      ${cards.filter((c) => !plan.includes(c.id)).map((c) => `<button class="card-btn" data-act="add" data-id="${c.id}">${esc(c.text)}</button>`).join("") || '<p class="muted">All steps used.</p>'}</div>
    <div class="sim-box"><div class="box-title">Your rollout plan (click to remove)</div>
      <ol class="plan">${plan.map((id) => `<li><button class="card-btn in-plan" data-act="remove" data-id="${id}">${esc(ROLLOUT_CARDS.find((c) => c.id === id).text)}</button></li>`).join("")}</ol>
      ${plan.length ? "" : '<p class="muted">Empty. Add steps in the order you would do them.</p>'}
      <div class="row"><button class="btn btn-small btn-green" data-act="evaluate"${plan.length ? "" : " disabled"}>Evaluate plan</button><button class="btn btn-small btn-dark" data-act="clear">Clear</button></div>
    </div>
  </div>
  ${result ? `<div class="sim-box"><div class="box-title">Risk score: ${result.risk}/100</div>
    <div class="risk-bar"><div style="width:${result.risk}%"></div></div>
    ${result.issues.length ? `<ul class="issues">${result.issues.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : '<p class="good-note">A solid, low-risk plan: measure, pilot, prove, then spread.</p>'}</div>` : ""}
</div>`;
    }

    on(root, {
      add(el) {
        plan.push(el.dataset.id);
        result = null;
        render();
      },
      remove(el) {
        plan = plan.filter((x) => x !== el.dataset.id);
        result = null;
        render();
      },
      clear() {
        plan = [];
        result = null;
        render();
      },
      evaluate() {
        result = evaluate();
        api.emit("planEvaluated");
        api.log("Plan evaluated: risk " + result.risk + "/100, " + result.issues.length + " issue(s).", result.issues.length ? "warn" : "good");
        if (!result.issues.length) api.emit("goodPlan");
        render();
      },
    });

    render();
    return { destroy() {} };
  };

  // ================================================================
  // vendor: weighted scoring of MES options
  // ================================================================

  const CRITERIA = [
    ["fit", "Functional fit"],
    ["compliance", "Regulatory compliance (audit trail, e-signatures)"],
    ["ease", "Easy to configure without programmers"],
    ["integration", "Ready-made ERP and machine connectors"],
    ["cost", "Low 5-year cost"],
    ["support", "Vendor support and roadmap"],
    ["cloud", "Cloud hosting option"],
  ];
  const VENDORS = [
    { id: "flow", name: "FactoryFlow", blurb: "Cloud, low-code, mid-market", s: { fit: 4, compliance: 4, ease: 5, integration: 4, cost: 3, support: 3, cloud: 5 } },
    { id: "omni", name: "OmniMES Enterprise", blurb: "Big suite, global vendor", s: { fit: 5, compliance: 5, ease: 2, integration: 5, cost: 1, support: 5, cloud: 2 } },
    { id: "lite", name: "LineLite", blurb: "Simple and cheap OEE tracker", s: { fit: 2, compliance: 1, ease: 5, integration: 2, cost: 5, support: 2, cloud: 4 } },
    { id: "build", name: "Build it in-house", blurb: "Your own developers", s: { fit: 3, compliance: 1, ease: 1, integration: 3, cost: 2, support: 1, cloud: 3 } },
  ];

  SIMS.vendor = function (root, cfg, api) {
    const w = { fit: 3, compliance: 3, ease: 3, integration: 3, cost: 3, support: 3, cloud: 3 };
    let changed = false;

    function totals() {
      const max = Object.values(w).reduce((s, x) => s + x * 5, 0) || 1;
      return VENDORS.map((v) => ({ v, score: CRITERIA.reduce((s, [k]) => s + w[k] * v.s[k], 0) / max })).sort((a, b) => b.score - a.score);
    }

    root.innerHTML = `
<div class="vendor-sim">
  ${cfg.brief ? `<div class="sim-box"><div class="box-title">Company brief</div><p>${cfg.brief}</p></div>` : ""}
  <div class="sim-box"><div class="box-title">How much does each criterion matter? (0 to 5)</div>
    <table class="sim-table score"><tr><th>Criterion</th><th>Weight</th>${VENDORS.map((v) => `<th>${v.name}</th>`).join("")}</tr>
    ${CRITERIA.map(([k, label]) => `<tr><td>${label}</td><td class="nowrap"><input type="range" min="0" max="5" value="${w[k]}" data-w="${k}"> <b data-wv="${k}">${w[k]}</b></td>${VENDORS.map((v) => `<td class="sc sc${v.s[k]}">${v.s[k]}</td>`).join("")}</tr>`).join("")}
    </table></div>
  <div class="sim-box"><div class="box-title">Weighted ranking</div><div data-ref="rank"></div></div>
</div>`;
    const rank = root.querySelector("[data-ref=rank]");

    function render() {
      rank.innerHTML = totals().map((x) => `<div class="pareto-row"><span class="pareto-label">${x.v.name} <small class="muted">${x.v.blurb}</small></span><div class="pareto-bar"><div style="width:${x.score * 100}%"></div></div><span class="pareto-val">${Math.round(x.score * 100)}%</span>
      ${cfg.brief ? `<button class="btn btn-small btn-green" data-act="pick" data-id="${x.v.id}">Recommend</button>` : ""}</div>`).join("");
    }

    root.addEventListener("input", (e) => {
      const k = e.target.dataset.w;
      if (!k) return;
      w[k] = +e.target.value;
      root.querySelector('[data-wv="' + k + '"]').textContent = w[k];
      if (!changed) {
        changed = true;
        api.emit("weightsChanged");
      }
      render();
    });

    on(root, {
      pick(el) {
        const id = el.dataset.id;
        const v = VENDORS.find((x) => x.id === id);
        const top = totals()[0].v.id;
        if (id === cfg.answer) {
          if (top === id) {
            api.log("Good recommendation: " + v.name + " fits the brief, and your weights back it up.", "good");
            api.emit("vendorCorrect");
          } else {
            api.log(v.name + " is the right answer, but your weights rank " + totals()[0].v.name + " first. Adjust the weights to match the brief so your scoring supports your decision.", "warn");
          }
        } else {
          api.log((cfg.why && cfg.why[id]) || v.name + " is a poor match for this brief.", "error");
        }
      },
    });

    render();
    return { destroy() {} };
  };

  window.MES_SIMS = SIMS;
})();

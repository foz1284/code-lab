(function () {
  "use strict";

  const LESSONS = window.LESSONS;
  const STORE_KEY = "vblab.progress.v1";
  const RUNNING_KEY = "vblab.running";

  const $ = (id) => document.getElementById(id);
  const els = {
    menuBtn: $("menuBtn"),
    drawer: $("drawer"),
    drawerBackdrop: $("drawerBackdrop"),
    drawerClose: $("drawerClose"),
    lessonList: $("lessonList"),
    resetProgressBtn: $("resetProgressBtn"),
    progressFill: $("progressFill"),
    progressText: $("progressText"),
    cheatBtn: $("cheatBtn"),
    cheatDialog: $("cheatDialog"),
    cheatClose: $("cheatClose"),
    lessonScroll: $("lessonScroll"),
    lessonSection: $("lessonSection"),
    lessonTitle: $("lessonTitle"),
    lessonBody: $("lessonBody"),
    missionList: $("missionList"),
    hintBox: $("hintBox"),
    hintBody: $("hintBody"),
    solutionBtn: $("solutionBtn"),
    restoreBtn: $("restoreBtn"),
    prevBtn: $("prevBtn"),
    nextBtn: $("nextBtn"),
    editor: $("editor"),
    highlight: $("highlight"),
    highlightCode: $("highlightCode"),
    gutter: $("gutter"),
    runBtn: $("runBtn"),
    stopBtn: $("stopBtn"),
    resetBtn: $("resetBtn"),
    saveNote: $("saveNote"),
    frame: $("frame"),
    gamePanel: $("gamePanel"),
    focusHint: $("focusHint"),
    console: $("console"),
    clearBtn: $("clearBtn"),
  };

  // ================================================================
  // Saved progress
  // ================================================================

  const state = loadState();
  let savingDisabled = false;

  function loadState() {
    const fresh = { current: 0, done: {}, missions: {}, code: {}, backup: {} };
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

  // ================================================================
  // Syntax highlighting
  // ================================================================

  const KEYWORDS = new Set(
    "dim as if then elseif else end for to step next while do loop until function sub return exit new with true false nothing not and or andalso orelse mod integer string boolean double object of list addressof call byval byref optional public private shared const".split(" ")
  );
  const BUILTINS = new Set("console writeline g fillrectangle fillcircle drawtext clear canvas rnd int math keys nextframe".split(" "));
  const TOKEN_RE = /('[^\n]*)|("(?:[^"]|"")*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;
  const CALL_RE = /[ \t]*\(/y;

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function span(cls, text) {
    return '<span class="tok-' + cls + '">' + esc(text) + "</span>";
  }

  function highlight(src) {
    let out = "";
    let last = 0;
    let m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += span("com", m[1]);
      else if (m[2]) out += span("str", m[2]);
      else if (m[3]) out += span("num", m[3]);
      else {
        const word = m[4];
        CALL_RE.lastIndex = TOKEN_RE.lastIndex;
        const low = word.toLowerCase();
        if (KEYWORDS.has(low)) out += span("kw", word);
        else if (CALL_RE.test(src)) out += span("fn", word);
        else if (BUILTINS.has(low)) out += span("bi", word);
        else out += esc(word);
      }
      last = TOKEN_RE.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function highlightBlocks(root) {
    root.querySelectorAll("pre").forEach((pre) => {
      const target = pre.querySelector("code") || pre;
      target.innerHTML = highlight(target.textContent);
    });
  }

  // ================================================================
  // Editor
  // ================================================================

  let errorLine = 0;
  let loadedId = null;
  let saveTimer = null;

  function updateEditorView() {
    const code = els.editor.value;
    els.highlightCode.innerHTML = highlight(code) + "\n";
    renderGutter(code);
    syncScroll();
  }

  function renderGutter(code) {
    const count = code.split("\n").length;
    let html = "";
    for (let i = 1; i <= count; i++) {
      html += (i === errorLine ? '<span class="err">' + i + "</span>" : i) + "\n";
    }
    els.gutter.innerHTML = html;
  }

  function syncScroll() {
    els.highlight.scrollTop = els.editor.scrollTop;
    els.highlight.scrollLeft = els.editor.scrollLeft;
    els.gutter.scrollTop = els.editor.scrollTop;
  }

  function setErrorLine(line) {
    errorLine = line;
    renderGutter(els.editor.value);
    syncScroll();
  }

  function setEditorValue(value) {
    els.editor.value = value;
    errorLine = 0;
    els.editor.scrollTop = 0;
    els.editor.scrollLeft = 0;
    updateEditorView();
  }

  function storeCode() {
    if (!loadedId) return;
    const lesson = LESSONS.find((l) => l.id === loadedId);
    if (!lesson) return;
    const value = els.editor.value;
    if (value === lesson.code) delete state.code[lesson.id];
    else state.code[lesson.id] = value;
    saveState();
  }

  // execCommand keeps the browser's undo history working; setRangeText is the fallback.
  function insertText(text) {
    els.editor.focus();
    if (!document.execCommand("insertText", false, text)) {
      els.editor.setRangeText(text, els.editor.selectionStart, els.editor.selectionEnd, "end");
      els.editor.dispatchEvent(new Event("input"));
    }
  }

  function indentLines(outdent) {
    const value = els.editor.value;
    const start = els.editor.selectionStart;
    const end = els.editor.selectionEnd;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    let lineEnd = value.indexOf("\n", end > start && value[end - 1] === "\n" ? end - 1 : end);
    if (lineEnd === -1) lineEnd = value.length;

    const block = value.slice(lineStart, lineEnd);
    const changed = block
      .split("\n")
      .map((line) => (outdent ? line.replace(/^ {1,4}/, "") : "    " + line))
      .join("\n");

    if (changed === block) return;
    els.editor.setSelectionRange(lineStart, lineEnd);
    insertText(changed);
    els.editor.setSelectionRange(lineStart, lineStart + changed.length);
  }

  function handleEnter() {
    const value = els.editor.value;
    const start = els.editor.selectionStart;
    const before = value.slice(0, start);
    const line = before.slice(before.lastIndexOf("\n") + 1);
    const indent = line.match(/^[ \t]*/)[0];
    const after = value.slice(els.editor.selectionEnd);

    const opens = /\b(Then|Sub|Function|ElseIf|Else|While|Do)\b\s*$/i.test(line) || /\bFor\s+\w/i.test(line);
    const isEnd = /^\s*End\b/i.test(line);
    if (opens && !isEnd) {
      insertText("\n" + indent + "    ");
    } else {
      insertText("\n" + indent);
    }
  }

  els.editor.addEventListener("keydown", (e) => {
    if (e.isComposing) return;

    if (e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      const hasSelection = els.editor.selectionStart !== els.editor.selectionEnd;
      if (e.shiftKey || hasSelection) indentLines(e.shiftKey);
      else insertText("    ");
      return;
    }

    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      handleEnter();
      return;
    }

    // Typing a closing bracket on an empty line lines it up with its opening line.
  });

  els.editor.addEventListener("input", () => {
    errorLine = 0;
    updateEditorView();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(storeCode, 400);
  });

  els.editor.addEventListener("scroll", syncScroll);

  // ================================================================
  // Running code inside a sandboxed iframe
  // ================================================================

  const PRELUDE = [
    "<!DOCTYPE html>",
    '<html><head><meta charset="utf-8">',
    "<style>html,body{margin:0;height:100%;overflow:hidden;background:#000}canvas{display:block;width:100%;height:100%}</style>",
    "</head><body>",
    '<canvas id="game" width="480" height="320"></canvas>',
    "<script>",
    "(function(){",
    "  var RUN=__RUN_ID__;",
    "  function send(type,text,line){try{parent.postMessage({codelab:true,run:RUN,type:type,text:String(text),line:line||0},'*');}catch(e){}}",
    "  var budget=0,budgetStart=0,skipped=false;",
    "  function allowLog(){",
    "    var now=Date.now();",
    "    if(now-budgetStart>1000){budgetStart=now;budget=0;skipped=false;}",
    "    if(++budget>200){if(!skipped){skipped=true;send('skip','');}return false;}",
    "    return true;",
    "  }",
    "  function show(v){",
    "    if(typeof v==='string')return v;",
    "    if(v===null||v===undefined||typeof v==='number'||typeof v==='boolean'||typeof v==='bigint'||typeof v==='symbol')return String(v);",
    "    if(typeof v==='function')return 'function '+(v.name||'')+'()';",
    "    if(typeof Element!=='undefined'&&v instanceof Element)return '<'+v.tagName.toLowerCase()+'>';",
    "    try{var s=JSON.stringify(v);return s===undefined?String(v):s;}catch(e){return String(v);}",
    "  }",
    "  ['log','info','warn','error'].forEach(function(k){",
    "    var orig=console[k];",
    "    var type=k==='info'?'log':(k==='error'?'cerror':k);",
    "    console[k]=function(){if(!allowLog())return;var parts=[];for(var i=0;i<arguments.length;i++)parts.push(show(arguments[i]));send(type,parts.join(' '));try{orig.apply(console,arguments);}catch(e){}};",
    "  });",
    "  window.alert=function(m){if(allowLog())send('log','[alert] '+show(m));};",
    "  window.__line=0;",
    "  window.onerror=function(msg,src,line){if(String(msg).indexOf('__codelab_loop__')!==-1)return true;send('error',msg,window.__line||0);return true;};",
    "  window.addEventListener('unhandledrejection',function(e){send('error',(e.reason&&e.reason.message)||e.reason,0);});",
    "  var loopStart=0;",
    "  window.__lg=function(line){",
    "    if(loopStart===0){loopStart=Date.now();Promise.resolve().then(function(){loopStart=0;});return;}",
    "    if(Date.now()-loopStart>1500){loopStart=0;send('loop','',line);throw new Error('__codelab_loop__');}",
    "  };",
    "  document.addEventListener('keydown',function(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].indexOf(e.key)!==-1)e.preventDefault();});",
    "})();",
    "window.canvas=document.getElementById('game');",
    "window.ctx=canvas.getContext('2d');",
    "function __list(a){a.add=function(x){this.push(x);return this.length;};try{Object.defineProperty(a,'count',{get:function(){return this.length;}});}catch(e){}return a;}",
    "function __get(o,k){if(typeof o==='function')return o(k);return o==null?undefined:o[k];}",
    "function __set(o,k,v){o[k]=v;return v;}",
    "var keys={};",
    "document.addEventListener('keydown',function(e){keys[e.key]=true;if(typeof __onkeydown==='function')__onkeydown(e.key);});",
    "document.addEventListener('keyup',function(e){keys[e.key]=false;if(typeof __onkeyup==='function')__onkeyup(e.key);});",
    "function int(n){return Math.floor(n);}",
    "function rnd(){return Math.random();}",
    "var g={",
    "  fillrectangle:function(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);},",
    "  fillcircle:function(c,x,y,r){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();},",
    "  drawtext:function(t,c,x,y,s){ctx.fillStyle=c;ctx.textAlign='left';ctx.font=(s||20)+'px Arial';ctx.fillText(t,x,y);},",
    "  drawtextcentre:function(t,c,x,y,s){ctx.fillStyle=c;ctx.textAlign='center';ctx.font=(s||32)+'px Arial';ctx.fillText(t,x,y);},",
    "  clear:function(c){ctx.fillStyle=c||'black';ctx.fillRect(0,0,canvas.width,canvas.height);},",
    "  filltriangle:function(c,x1,y1,x2,y2,x3,y3){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();ctx.fill();},",
    "  drawarc:function(c,x,y,r,a0,a1,w){ctx.strokeStyle=c;ctx.lineWidth=w||5;ctx.beginPath();ctx.arc(x,y,r,a0,a1);ctx.stroke();}",
    "};",
    "</script>",
    "<script>",
    "",
  ].join("\n");
  const PRELUDE_LINES = (PRELUDE.match(/\n/g) || []).length;
  const POSTLUDE = '\n</script>\n<script>parent.postMessage({codelab:true,run:__RUN_ID__,type:"done"},"*");</script>\n</body></html>';
  const BLANK_DOC = '<!DOCTYPE html><html><body style="margin:0;background:#000"></body></html>';

  function countNewlines(src, from, to) {
    let n = 0;
    for (let i = from; i < to; i++) if (src[i] === "\n") n++;
    return n;
  }

  // Adds a call to __lg(line) at the start of every loop body, so a loop
  // that never ends gets stopped instead of freezing the whole page.
  // Inserted text never contains newlines, so error line numbers still match.
  function instrumentLoops(src) {
    const toks = [];
    const n = src.length;
    let i = 0;
    let line = 1;

    while (i < n) {
      const c = src[i];
      if (c === "\n") {
        line++;
        i++;
      } else if (c === "/" && src[i + 1] === "/") {
        while (i < n && src[i] !== "\n") i++;
      } else if (c === "/" && src[i + 1] === "*") {
        let end = src.indexOf("*/", i + 2);
        end = end === -1 ? n : end + 2;
        line += countNewlines(src, i, end);
        i = end;
      } else if (c === '"' || c === "'" || c === "`") {
        let j = i + 1;
        while (j < n && src[j] !== c && !(src[j] === "\n" && c !== "`")) {
          if (src[j] === "\\") j++;
          j++;
        }
        j = Math.min(j, n);
        line += countNewlines(src, i, j);
        i = j < n && src[j] === c ? j + 1 : j;
      } else if (/[A-Za-z_$]/.test(c)) {
        let j = i + 1;
        while (j < n && /[\w$]/.test(src[j])) j++;
        toks.push({ t: src.slice(i, j), pos: i, line: line });
        i = j;
      } else if (/[0-9]/.test(c)) {
        let j = i + 1;
        while (j < n && /[\w.]/.test(src[j])) j++;
        i = j;
      } else {
        if ("(){};".includes(c)) toks.push({ t: c, pos: i, line: line });
        i++;
      }
    }

    const inserts = [];
    for (let k = 0; k < toks.length; k++) {
      const tok = toks[k];
      let brace = null;
      if ((tok.t === "for" || tok.t === "while") && toks[k + 1] && toks[k + 1].t === "(") {
        let depth = 0;
        let m = k + 1;
        for (; m < toks.length; m++) {
          if (toks[m].t === "(") depth++;
          else if (toks[m].t === ")" && --depth === 0) break;
        }
        if (toks[m + 1] && toks[m + 1].t === "{") brace = toks[m + 1];
      } else if (tok.t === "do" && toks[k + 1] && toks[k + 1].t === "{") {
        brace = toks[k + 1];
      }
      if (brace) inserts.push({ pos: brace.pos + 1, line: tok.line });
    }

    inserts.sort((a, b) => a.pos - b.pos);
    let out = "";
    let last = 0;
    for (const ins of inserts) {
      out += src.slice(last, ins.pos) + "__lg(" + ins.line + ");";
      last = ins.pos;
    }
    return out + src.slice(last);
  }

  let focusGameOnLoad = false;
  let runId = 0;
  let skipNoticeRun = 0;

  function setRunning(on) {
    try {
      if (on) localStorage.setItem(RUNNING_KEY, "1");
      else localStorage.removeItem(RUNNING_KEY);
    } catch (e) {
      // ignore
    }
  }

  function run() {
    const code = els.editor.value;
    storeCode();
    clearConsole();
    setErrorLine(0);
    setRunning(true);
    focusGameOnLoad = /OnKeyDown|OnKeyUp|Keys\s*\(/i.test(code);
    const compiled = window.transpileVB(code);
    if (!compiled.ok) {
      setRunning(false);
      showError(compiled.message, compiled.line, "This is a VB.NET lab: check Dim, If/Then/End If, Sub/End Sub, and quote marks.");
      return;
    }
    const js = compiled.js
      .replace(/\bfunction onkeydown\(/g, "function __onkeydown(")
      .replace(/\bfunction onkeyup\(/g, "function __onkeyup(");
    const safe = instrumentLoops(js).replace(/<\/(script)/gi, "<\\/$1");
    runId++;
    els.frame.srcdoc = PRELUDE.replace("__RUN_ID__", runId) + safe + POSTLUDE.replace("__RUN_ID__", runId);
  }

  function stop() {
    runId++;
    els.frame.srcdoc = BLANK_DOC;
    setRunning(false);
    addLine("system", "Stopped. Press Run to start again.");
  }

  els.frame.addEventListener("load", () => {
    if (!focusGameOnLoad) return;
    focusGameOnLoad = false;
    els.frame.focus();
    try {
      els.frame.contentWindow.focus();
    } catch (e) {
      // ignore
    }
    updateFocusHint();
  });

  window.addEventListener("message", (e) => {
    if (e.source !== els.frame.contentWindow) return;
    const d = e.data;
    if (!d || d.codelab !== true || d.run !== runId) return;

    switch (d.type) {
      case "skip":
        if (skipNoticeRun !== runId) {
          skipNoticeRun = runId;
          addLine("system", "So many messages! Some were skipped so the page doesn't slow down.");
        }
        break;
      case "done":
        setRunning(false);
        break;
      case "loop":
        setRunning(false);
        showError("Your loop kept going for too long, so Code Lab stopped it.", d.line, LOOP_TIP);
        break;
      case "error":
        showError(d.text, d.line || 0);
        break;
      case "cerror":
        addLine("error", d.text);
        break;
      case "warn":
        addLine("warn", d.text);
        break;
      default:
        addLine("log", d.text);
    }
  });

  // ================================================================
  // Console and friendly errors
  // ================================================================

  const LOOP_TIP =
    "A loop needs a way to finish. Check your For ... To ... Next, or the question in your While. Is the counter actually changing?";

  const TIPS = [
    [/Cannot access '([^']+)' before initialization/, (m) => 'You used "' + m[1] + '" before the Dim line that makes it. Move Dim further up.'],
    [/([\w$.]+) is not defined/, (m) => 'VB Lab doesn\'t know what "' + m[1] + '" is. Did you Dim it first? Check the spelling.'],
    [/has already been declared/, () => "You Dimmed two things with the same name. After the first Dim, just write name = value."],
    [/([\w$.]+) is not a function/, (m) => '"' + m[1] + '" isn\'t a command this lab knows. Try Console.WriteLine, g.FillRectangle or g.FillCircle.'],
    [/Cannot (read|set) propert(y|ies) of (undefined|null)/, () => "You tried to look inside something that doesn't exist. Check the name before the dot, and that the number in ( ) isn't too big. Lists start at 0."],
    [/Unexpected end of input/, () => "Something isn't closed. Every If needs End If, every Sub needs End Sub, every Function needs End Function."],
    [/Maximum call stack size exceeded/, () => "A Function or Sub keeps calling itself forever. Make sure it has a way to stop."],
  ];

  function friendlyTip(message) {
    for (const [re, make] of TIPS) {
      const m = message.match(re);
      if (m) return make(m);
    }
    return "";
  }

  let lastLine = null;

  function clearConsole() {
    els.console.innerHTML = "";
    lastLine = null;
    const empty = document.createElement("div");
    empty.className = "line empty";
    empty.textContent = "Messages from Console.WriteLine( ) will show up here.";
    els.console.append(empty);
  }

  function addLine(type, text, tip) {
    text = String(text);
    if (lastLine && lastLine.type === type && lastLine.text === text) {
      lastLine.count++;
      lastLine.badge.textContent = lastLine.count;
      lastLine.badge.hidden = false;
      return;
    }

    const empty = els.console.querySelector(".empty");
    if (empty) empty.remove();

    const nearBottom = els.console.scrollHeight - els.console.scrollTop - els.console.clientHeight < 40;

    const row = document.createElement("div");
    row.className = "line " + type;
    const badge = document.createElement("span");
    badge.className = "count";
    badge.hidden = true;
    const msg = document.createElement("span");
    msg.textContent = text;
    row.append(badge, msg);
    if (tip) {
      const tipEl = document.createElement("div");
      tipEl.className = "err-tip";
      tipEl.textContent = tip;
      row.append(tipEl);
    }
    els.console.append(row);
    lastLine = { type: type, text: text, count: 1, badge: badge };

    while (els.console.childElementCount > 300) els.console.firstElementChild.remove();
    if (nearBottom) els.console.scrollTop = els.console.scrollHeight;
  }

  function showError(message, line, tip) {
    message = String(message || "Something went wrong").replace(/^Uncaught\s+/, "");
    const lineCount = els.editor.value.split("\n").length;
    if (!(line >= 1 && line <= lineCount)) line = 0;
    const head = line ? "Oops! Problem on line " + line + ": " : "Oops! ";
    addLine("error", head + message, tip || friendlyTip(message));
    if (line) setErrorLine(line);
  }

  // ================================================================
  // Lessons
  // ================================================================

  function isBonus(missionHtml) {
    return /^<b>Bonus/i.test(missionHtml);
  }

  function showLesson(index, options) {
    storeCode();
    state.current = Math.max(0, Math.min(LESSONS.length - 1, index));
    saveState();

    const lesson = currentLesson();
    els.lessonSection.textContent = lesson.section;
    els.lessonTitle.textContent = "Lesson " + (state.current + 1) + ": " + lesson.title;
    els.lessonBody.innerHTML = lesson.intro;
    highlightBlocks(els.lessonBody);

    renderMissions();

    els.hintBox.open = false;
    els.hintBox.hidden = !lesson.hint;
    els.hintBody.innerHTML = lesson.hint || "";
    highlightBlocks(els.hintBody);

    setEditorValue(state.code[lesson.id] != null ? state.code[lesson.id] : lesson.code);
    loadedId = lesson.id;
    updateAnswerButtons();

    els.prevBtn.disabled = state.current === 0;
    els.nextBtn.textContent = state.current === LESSONS.length - 1 ? "I did it! Finish" : "I did it! Next lesson";
    els.lessonScroll.scrollTop = 0;

    renderLessonList();
    renderProgress();

    if (options && options.noRun) {
      els.frame.srcdoc = BLANK_DOC;
      clearConsole();
    } else {
      run();
    }
  }

  function renderMissions() {
    const lesson = currentLesson();
    const ticks = state.missions[lesson.id] || [];
    els.missionList.innerHTML = "";

    lesson.missions.forEach((html, i) => {
      const li = document.createElement("li");
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!ticks[i];
      const text = document.createElement("span");
      text.innerHTML = html;
      li.classList.toggle("done", box.checked);

      box.addEventListener("change", () => {
        const list = state.missions[lesson.id] || (state.missions[lesson.id] = []);
        list[i] = box.checked;
        li.classList.toggle("done", box.checked);
        saveState();
        updateNextReady();
      });

      label.append(box, text);
      li.append(label);
      els.missionList.append(li);
    });

    updateNextReady();
  }

  function updateNextReady() {
    const lesson = currentLesson();
    const ticks = state.missions[lesson.id] || [];
    const ready = lesson.missions.every((html, i) => isBonus(html) || ticks[i]);
    els.nextBtn.classList.toggle("ready", ready);
  }

  function updateAnswerButtons() {
    const lesson = currentLesson();
    const hasBackup = state.backup[lesson.id] != null;
    els.solutionBtn.hidden = !lesson.solution || hasBackup;
    els.restoreBtn.hidden = !hasBackup;
  }

  function completeLesson() {
    const lesson = currentLesson();
    state.done[lesson.id] = true;
    saveState();
    confetti();

    if (state.current < LESSONS.length - 1) {
      showLesson(state.current + 1);
    } else {
      renderLessonList();
      renderProgress();
      addLine("system", "You finished every lesson! You're a real VB.NET game developer now. Keep inventing!");
    }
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
        const heading = document.createElement("div");
        heading.className = "drawer-section";
        heading.textContent = section;
        els.lessonList.append(heading);
      }

      const item = document.createElement("button");
      item.className = "lesson-item";
      if (i === state.current) item.classList.add("current");
      if (state.done[lesson.id]) item.classList.add("done");

      const num = document.createElement("span");
      num.className = "lesson-num";
      num.textContent = state.done[lesson.id] ? "\u2713" : String(i + 1);
      const title = document.createElement("span");
      title.textContent = lesson.title;
      item.append(num, title);

      item.addEventListener("click", () => {
        closeDrawer();
        if (i !== state.current) showLesson(i);
      });
      els.lessonList.append(item);
    });
  }

  // ================================================================
  // Little extras
  // ================================================================

  function confetti() {
    const colours = ["#ffd23f", "#ff5d8f", "#4cc9f0", "#2ecc71", "#9b5de5", "#ff8c42"];
    for (let i = 0; i < 90; i++) {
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

  function flashSaved() {
    els.saveNote.textContent = "Saved!";
    els.saveNote.classList.add("flash");
    setTimeout(() => {
      els.saveNote.textContent = "Your code saves automatically";
      els.saveNote.classList.remove("flash");
    }, 1200);
  }

  function updateFocusHint() {
    const listening = document.activeElement === els.frame;
    els.gamePanel.classList.toggle("listening", listening);
    els.focusHint.textContent = listening ? "Listening to the keyboard" : "Click the game to use the keyboard";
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

  els.runBtn.addEventListener("click", run);
  els.stopBtn.addEventListener("click", stop);
  els.clearBtn.addEventListener("click", clearConsole);

  els.resetBtn.addEventListener("click", () => {
    if (!confirm("Start this lesson's code over from the beginning? Your changes will be lost.")) return;
    setEditorValue(currentLesson().code);
    storeCode();
    run();
  });

  els.solutionBtn.addEventListener("click", () => {
    if (!confirm("Have a really good try first! Show the answer?\n\n(Your own code is kept safe, so you can get it back.)")) return;
    const lesson = currentLesson();
    state.backup[lesson.id] = els.editor.value;
    setEditorValue(lesson.solution);
    storeCode();
    updateAnswerButtons();
    run();
  });

  els.restoreBtn.addEventListener("click", () => {
    const lesson = currentLesson();
    setEditorValue(state.backup[lesson.id]);
    delete state.backup[lesson.id];
    storeCode();
    updateAnswerButtons();
    run();
  });

  els.prevBtn.addEventListener("click", () => showLesson(state.current - 1));
  els.nextBtn.addEventListener("click", completeLesson);

  els.menuBtn.addEventListener("click", openDrawer);
  els.drawerClose.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);

  els.resetProgressBtn.addEventListener("click", () => {
    if (!confirm("Reset ALL progress and code for every lesson? This can't be undone.")) return;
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
  els.cheatDialog.addEventListener("click", (e) => {
    if (e.target === els.cheatDialog) els.cheatDialog.close();
  });

  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === "Enter") {
      e.preventDefault();
      run();
    } else if (mod && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      storeCode();
      flashSaved();
    } else if (e.key === "Escape") {
      closeDrawer();
    }
  });

  window.addEventListener("blur", () => setTimeout(updateFocusHint, 0));
  window.addEventListener("focus", updateFocusHint);
  document.addEventListener("focusin", updateFocusHint);
  window.addEventListener("beforeunload", storeCode);

  // ================================================================
  // Start up
  // ================================================================

  highlightBlocks(els.cheatDialog);

  let crashedLastTime = false;
  try {
    crashedLastTime = localStorage.getItem(RUNNING_KEY) === "1";
  } catch (e) {
    // ignore
  }
  setRunning(false);

  showLesson(state.current, { noRun: crashedLastTime });
  if (crashedLastTime) {
    addLine(
      "warn",
      "Last time, your code seemed to get stuck (maybe a loop that never ends?), so it hasn't been run yet. Check your code, then press Run.",
    );
  }
})();

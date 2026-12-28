// Turns a model's reply into page elements.
//
// Replies are untrusted, so this never uses innerHTML: every piece of text goes in through
// textContent. It covers the markdown models use most (headings, lists, tables, code, bold).
// Links and images are left as plain text on purpose, so a reply can't load or open anything.

(function () {
  "use strict";

  function el(tag, text) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  }

  function inline(parent, text) {
    const re = /`([^`\n]+)`|\*\*([^*\n]+)\*\*/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      parent.append(text.slice(last, m.index), m[1] != null ? el("code", m[1]) : el("strong", m[2]));
      last = re.lastIndex;
    }
    parent.append(text.slice(last));
    return parent;
  }

  const FENCE = /^\s*```/;
  const HEADING = /^#{1,6}\s+(.*)$/;
  const BULLET = /^\s*[-*\u2022]\s+(.*)$/;
  const NUMBER = /^\s*(\d+)[.)]\s+(.*)$/;
  const TABLE_RULE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

  function cells(line) {
    return line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  }

  function isTableStart(lines, i) {
    return lines[i].includes("|") && i + 1 < lines.length && lines[i + 1].includes("|") && TABLE_RULE.test(lines[i + 1]);
  }

  function tableRow(line, tag) {
    const tr = el("tr");
    cells(line).forEach((c) => tr.append(inline(el(tag), c)));
    return tr;
  }

  function markdown(text) {
    const root = document.createDocumentFragment();
    const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      let m;

      if (!line.trim()) {
        i++;
      } else if (FENCE.test(line)) {
        const code = [];
        for (i++; i < lines.length && !FENCE.test(lines[i]); i++) code.push(lines[i]);
        i++;
        const pre = el("pre");
        pre.append(el("code", code.join("\n")));
        root.append(pre);
      } else if ((m = HEADING.exec(line))) {
        root.append(inline(el("h4"), m[1]));
        i++;
      } else if (isTableStart(lines, i)) {
        const wrap = el("div");
        wrap.className = "table-wrap";
        const table = el("table");
        table.append(tableRow(line, "th"));
        for (i += 2; i < lines.length && lines[i].includes("|"); i++) table.append(tableRow(lines[i], "td"));
        wrap.append(table);
        root.append(wrap);
      } else if (BULLET.test(line)) {
        const list = el("ul");
        for (; i < lines.length && (m = BULLET.exec(lines[i])); i++) list.append(inline(el("li"), m[1]));
        root.append(list);
      } else if ((m = NUMBER.exec(line))) {
        const list = el("ol");
        list.start = Number(m[1]);
        for (; i < lines.length && (m = NUMBER.exec(lines[i])); i++) list.append(inline(el("li"), m[2]));
        root.append(list);
      } else {
        const para = [line];
        for (i++; i < lines.length && lines[i].trim() && ![FENCE, HEADING, BULLET, NUMBER].some((re) => re.test(lines[i])) && !isTableStart(lines, i); i++) {
          para.push(lines[i]);
        }
        root.append(inline(el("p"), para.join("\n")));
      }
    }
    return root;
  }

  window.AI_RENDER = { markdown: markdown };
})();

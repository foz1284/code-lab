// Educational VB.NET subset -> JavaScript, so Code Lab can run student programs
// in the browser. Case-insensitive, like real VB.

(function (root) {
  "use strict";

  const KW = new Set(
    "dim as if then elseif else end for to step next while do loop until function sub return exit new with true false nothing not and or andalso orelse mod integer string boolean double object of list addressof call byval byref optional public private shared const integer long single decimal variant".split(
      " "
    )
  );

  class VbError extends Error {
    constructor(message, line) {
      super(message);
      this.line = line || 1;
    }
  }

  function tokenize(src) {
    const toks = [];
    let i = 0;
    let line = 1;
    const n = src.length;

    function push(kind, text, extra) {
      toks.push({ kind, text, line, extra });
    }

    while (i < n) {
      const c = src[i];
      if (c === "\r") {
        i++;
        continue;
      }
      if (c === "\n") {
        push("nl", "\n");
        line++;
        i++;
        continue;
      }
      if (c === " " || c === "\t") {
        i++;
        continue;
      }
      if (c === "'") {
        while (i < n && src[i] !== "\n") i++;
        continue;
      }
      if (c === "_" && (i + 1 >= n || src[i + 1] === "\n" || src[i + 1] === "\r" || src[i + 1] === " ")) {
        i++;
        while (i < n && (src[i] === " " || src[i] === "\t")) i++;
        if (src[i] === "\r") i++;
        if (src[i] === "\n") {
          line++;
          i++;
        }
        continue;
      }
      if (c === '"') {
        let s = "";
        i++;
        while (i < n && src[i] !== "\n") {
          if (src[i] === '"') {
            if (src[i + 1] === '"') {
              s += '"';
              i += 2;
              continue;
            }
            i++;
            break;
          }
          s += src[i++];
        }
        push("str", s);
        continue;
      }
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] || ""))) {
        let j = i;
        while (j < n && /[0-9]/.test(src[j])) j++;
        if (src[j] === ".") {
          j++;
          while (j < n && /[0-9]/.test(src[j])) j++;
        }
        push("num", src.slice(i, j));
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
        const raw = src.slice(i, j);
        const low = raw.toLowerCase();
        if (KW.has(low)) push("kw", low, raw);
        else push("id", low, raw);
        i = j;
        continue;
      }
      const two = src.slice(i, i + 2);
      if (["<>", "<=", ">=", "+=", "-=", "*=", "/="].includes(two)) {
        push("op", two);
        i += 2;
        continue;
      }
      if ("=<>+-*/&(){},.:".includes(c)) {
        push("op", c);
        i++;
        continue;
      }
      throw new VbError("Unexpected character '" + c + "'", line);
    }
    push("eof", "");
    return toks;
  }

  function Parser(toks) {
    this.t = toks;
    this.i = 0;
  }

  Parser.prototype.peek = function () {
    return this.t[this.i];
  };
  Parser.prototype.peekKind = function () {
    return this.t[this.i].kind;
  };
  Parser.prototype.peekText = function () {
    return this.t[this.i].text;
  };
  Parser.prototype.line = function () {
    return this.t[this.i].line;
  };
  Parser.prototype.skipNl = function () {
    while (this.peekKind() === "nl") this.i++;
  };
  Parser.prototype.atStmtEnd = function () {
    const k = this.peekKind();
    const t = this.peekText();
    return k === "nl" || k === "eof" || t === ":";
  };
  Parser.prototype.eatEnds = function () {
    while (this.peekKind() === "nl" || this.peekText() === ":") this.i++;
  };
  Parser.prototype.matchKw = function (w) {
    if (this.peekKind() === "kw" && this.peekText() === w) {
      this.i++;
      return true;
    }
    return false;
  };
  Parser.prototype.matchOp = function (w) {
    if (this.peekKind() === "op" && this.peekText() === w) {
      this.i++;
      return true;
    }
    return false;
  };
  Parser.prototype.expectKw = function (w) {
    if (!this.matchKw(w)) this.fail("Expected " + w.toUpperCase());
  };
  Parser.prototype.expectOp = function (w) {
    if (!this.matchOp(w)) this.fail("Expected '" + w + "'");
  };
  Parser.prototype.fail = function (msg) {
    throw new VbError(msg, this.line());
  };
  Parser.prototype.id = function () {
    if (this.peekKind() !== "id" && this.peekKind() !== "kw") this.fail("Expected a name");
    const t = this.t[this.i++];
    return t.text;
  };

  Parser.prototype.parseType = function () {
    if (this.peekKind() === "id" || this.peekKind() === "kw") this.i++;
    if (this.matchKw("of")) {
      this.expectOp("(");
      this.parseType();
      this.expectOp(")");
    }
    while (this.matchOp("(")) {
      if (!this.matchOp(")")) this.fail("Expected )");
    }
  };

  Parser.prototype.parseModule = function () {
    const body = [];
    this.eatEnds();
    while (this.peekKind() !== "eof") {
      body.push(this.parseStmt());
      this.eatEnds();
    }
    return { type: "module", body };
  };

  Parser.prototype.parseBlockUntil = function (enders) {
    const body = [];
    this.eatEnds();
    while (this.peekKind() !== "eof") {
      if (this.peekKind() === "kw" && enders.indexOf(this.peekText()) !== -1) break;
      body.push(this.parseStmt());
      this.eatEnds();
    }
    return body;
  };

  Parser.prototype.parseStmt = function () {
    this.skipNl();
    const line = this.line();
    if (this.matchKw("dim")) return this.parseDim(line);
    if (this.matchKw("if")) return this.parseIf(line);
    if (this.matchKw("for")) return this.parseFor(line);
    if (this.matchKw("while")) return this.parseWhile(line);
    if (this.matchKw("do")) return this.parseDo(line);
    if (this.matchKw("function")) return this.parseFunc(line, true);
    if (this.matchKw("sub")) return this.parseFunc(line, false);
    if (this.matchKw("return")) {
      const value = this.atStmtEnd() ? null : this.parseExpr();
      return { type: "return", value, line };
    }
    if (this.matchKw("exit")) {
      const what = this.peekKind() === "kw" ? this.t[this.i++].text : "sub";
      return { type: "exit", what, line };
    }
    if (this.matchKw("call")) {
      return { type: "exprstmt", expr: this.parsePost(), line };
    }
    if (this.matchKw("end")) this.fail("Unexpected End here. Check that every If/For/Sub/Function is closed in the right order.");

    const expr = this.parsePost();
    if (this.matchOp("=") || this.matchOp("+=") || this.matchOp("-=") || this.matchOp("*=") || this.matchOp("/=")) {
      const op = this.t[this.i - 1].text;
      const value = this.parseExpr();
      return { type: "assign", target: expr, op, value, line };
    }
    return { type: "exprstmt", expr, line };
  };

  Parser.prototype.parseDim = function (line) {
    const name = this.id();
    while (this.matchOp("(")) {
      if (!this.matchOp(")")) this.fail("Expected ) after Dim " + name + "(");
    }
    let init = null;
    if (this.matchKw("as")) {
      if (this.matchKw("new")) {
        if (this.matchKw("list") || (this.peekKind() === "id" && this.peekText() === "list")) {
          if (this.peekText() === "list") this.i++;
          if (this.matchKw("of")) {
            this.expectOp("(");
            this.parseType();
            this.expectOp(")");
          }
          init = { type: "array", items: [] };
        } else {
          this.parseType();
          if (this.matchOp("{")) {
            init = this.parseNewWithBody();
          } else {
            init = { type: "object", props: [] };
          }
        }
      } else {
        this.parseType();
      }
    }
    if (this.matchOp("=")) {
      if (this.matchKw("new")) {
        if (this.matchKw("with")) {
          this.expectOp("{");
          init = this.parseNewWithBody();
        } else if (this.matchKw("list")) {
          if (this.matchKw("of")) {
            this.expectOp("(");
            this.parseType();
            this.expectOp(")");
          }
          init = { type: "array", items: [] };
        } else {
          this.parseType();
          init = { type: "object", props: [] };
        }
      } else {
        init = this.parseExpr();
      }
    }
    if (!init) init = { type: "lit", value: "null" };
    return { type: "dim", name, init, line };
  };

  Parser.prototype.parseNewWithBody = function () {
    const props = [];
    this.skipNl();
    while (!this.matchOp("}")) {
      this.matchOp(".");
      const key = this.id();
      this.expectOp("=");
      const value = this.parseExpr();
      props.push({ key, value });
      this.matchOp(",");
      this.skipNl();
      if (this.peekKind() === "eof") this.fail("Missing } to close New With");
    }
    return { type: "object", props };
  };

  Parser.prototype.parseIf = function (line) {
    const cond = this.parseExpr();
    this.expectKw("then");
    if (!this.atStmtEnd()) {
      const thenStmt = this.parseStmt();
      let elseStmt = null;
      if (this.matchKw("else")) elseStmt = this.parseStmt();
      return { type: "if", cond, then: [thenStmt], elseIfs: [], else: elseStmt ? [elseStmt] : [], line };
    }
    const thenBody = this.parseBlockUntil(["elseif", "else", "end"]);
    const elseIfs = [];
    while (this.matchKw("elseif")) {
      const c = this.parseExpr();
      this.expectKw("then");
      const body = this.parseBlockUntil(["elseif", "else", "end"]);
      elseIfs.push({ cond: c, body });
    }
    let elseBody = [];
    if (this.matchKw("else")) elseBody = this.parseBlockUntil(["end"]);
    this.expectKw("end");
    this.expectKw("if");
    return { type: "if", cond, then: thenBody, elseIfs, else: elseBody, line };
  };

  Parser.prototype.parseFor = function (line) {
    const name = this.id();
    if (this.matchKw("as")) this.parseType();
    this.expectOp("=");
    const from = this.parseExpr();
    this.expectKw("to");
    const to = this.parseExpr();
    let step = null;
    if (this.matchKw("step")) step = this.parseExpr();
    const body = this.parseBlockUntil(["next"]);
    this.expectKw("next");
    if (this.peekKind() === "id") this.i++;
    return { type: "for", name, from, to, step, body, line };
  };

  Parser.prototype.parseWhile = function (line) {
    const cond = this.parseExpr();
    const body = this.parseBlockUntil(["end"]);
    this.expectKw("end");
    this.expectKw("while");
    return { type: "while", cond, body, line };
  };

  Parser.prototype.parseDo = function (line) {
    let cond = null;
    let until = false;
    if (this.matchKw("while")) cond = this.parseExpr();
    else if (this.matchKw("until")) {
      until = true;
      cond = this.parseExpr();
    }
    const body = this.parseBlockUntil(["loop"]);
    this.expectKw("loop");
    if (!cond) {
      if (this.matchKw("while")) cond = this.parseExpr();
      else if (this.matchKw("until")) {
        until = true;
        cond = this.parseExpr();
      } else this.fail("Do Loop needs While or Until");
    }
    return { type: "while", cond: until ? { type: "unary", op: "not", expr: cond } : cond, body, line };
  };

  Parser.prototype.parseFunc = function (line, isFn) {
    const name = this.id();
    const params = [];
    this.expectOp("(");
    this.skipNl();
    while (!this.matchOp(")")) {
      this.matchKw("byval");
      this.matchKw("byref");
      this.matchKw("optional");
      const p = this.id();
      if (this.matchKw("as")) this.parseType();
      if (this.matchOp("=")) this.parseExpr();
      params.push(p);
      this.matchOp(",");
      this.skipNl();
      if (this.peekKind() === "eof") this.fail("Missing ) after parameter list");
    }
    if (this.matchKw("as")) this.parseType();
    const body = this.parseBlockUntil(["end"]);
    this.expectKw("end");
    this.expectKw(isFn ? "function" : "sub");
    return { type: "func", name, params, body, line };
  };

  Parser.prototype.parseExpr = function () {
    return this.parseOr();
  };

  Parser.prototype.parseOr = function () {
    let left = this.parseAnd();
    while (this.matchKw("or") || this.matchKw("orelse")) {
      const op = this.t[this.i - 1].text;
      left = { type: "bin", op: op === "or" ? "||" : "||", left, right: this.parseAnd() };
    }
    return left;
  };

  Parser.prototype.parseAnd = function () {
    let left = this.parseRel();
    while (this.matchKw("and") || this.matchKw("andalso")) {
      left = { type: "bin", op: "&&", left, right: this.parseRel() };
    }
    return left;
  };

  Parser.prototype.parseRel = function () {
    let left = this.parseConcat();
    const t = this.peekText();
    if (this.peekKind() === "op" && ["=", "<>", "<", ">", "<=", ">="].includes(t)) {
      this.i++;
      const op = t === "=" ? "==" : t === "<>" ? "!=" : t;
      left = { type: "bin", op, left, right: this.parseConcat() };
    }
    return left;
  };

  Parser.prototype.parseConcat = function () {
    let left = this.parseAdd();
    while (this.matchOp("&")) left = { type: "bin", op: "+", left, right: this.parseAdd() };
    return left;
  };

  Parser.prototype.parseAdd = function () {
    let left = this.parseMul();
    while (this.matchOp("+") || this.matchOp("-")) {
      const op = this.t[this.i - 1].text;
      left = { type: "bin", op, left, right: this.parseMul() };
    }
    return left;
  };

  Parser.prototype.parseMul = function () {
    let left = this.parseUnary();
    while (this.matchOp("*") || this.matchOp("/") || this.matchKw("mod") || this.matchOp("\\")) {
      const raw = this.t[this.i - 1].text;
      const op = raw === "mod" || raw === "\\" ? "%" : raw;
      left = { type: "bin", op, left, right: this.parseUnary() };
    }
    return left;
  };

  Parser.prototype.parseUnary = function () {
    if (this.matchKw("not") || this.matchOp("-") || this.matchOp("+")) {
      const op = this.t[this.i - 1].text === "not" ? "!" : this.t[this.i - 1].text;
      return { type: "unary", op, expr: this.parseUnary() };
    }
    return this.parsePost();
  };

  Parser.prototype.parsePost = function () {
    let left = this.parsePrimary();
    for (;;) {
      if (this.matchOp(".")) {
        const name = this.id();
        left = { type: "member", obj: left, name };
        continue;
      }
      if (this.matchOp("(")) {
        const args = [];
        this.skipNl();
        if (!this.matchOp(")")) {
          args.push(this.parseExpr());
          while (this.matchOp(",")) {
            this.skipNl();
            args.push(this.parseExpr());
          }
          this.skipNl();
          this.expectOp(")");
        }
        left = { type: "call", callee: left, args };
        continue;
      }
      break;
    }
    return left;
  };

  Parser.prototype.parsePrimary = function () {
    if (this.matchKw("true")) return { type: "lit", value: "true" };
    if (this.matchKw("false")) return { type: "lit", value: "false" };
    if (this.matchKw("nothing")) return { type: "lit", value: "null" };
    if (this.matchKw("addressof")) return { type: "id", name: this.id() };
    if (this.matchKw("new")) {
      if (this.matchKw("with")) {
        this.expectOp("{");
        return this.parseNewWithBody();
      }
      if (this.matchKw("list")) {
        if (this.matchKw("of")) {
          this.expectOp("(");
          this.parseType();
          this.expectOp(")");
        }
        return { type: "array", items: [] };
      }
      this.parseType();
      return { type: "object", props: [] };
    }
    if (this.peekKind() === "num") return { type: "lit", value: this.t[this.i++].text };
    if (this.peekKind() === "str") {
      const s = this.t[this.i++].text;
      return { type: "str", value: s };
    }
    if (this.matchOp("(")) {
      const e = this.parseExpr();
      this.expectOp(")");
      return e;
    }
    if (this.matchOp("{")) {
      const items = [];
      this.skipNl();
      if (!this.matchOp("}")) {
        items.push(this.parseExpr());
        while (this.matchOp(",")) {
          this.skipNl();
          items.push(this.parseExpr());
        }
        this.skipNl();
        this.expectOp("}");
      }
      return { type: "array", items };
    }
    if (this.peekKind() === "id" || this.peekKind() === "kw") {
      return { type: "id", name: this.id() };
    }
    this.fail("I don't understand this bit. Check for a missing quote, comma or End.");
  };

  function jsStr(s) {
    return JSON.stringify(s);
  }

  function emitExpr(e) {
    if (!e) return "undefined";
    switch (e.type) {
      case "lit":
        return e.value;
      case "str":
        return jsStr(e.value);
      case "id":
        return e.name;
      case "unary":
        return "(" + e.op + emitExpr(e.expr) + ")";
      case "bin":
        return "(" + emitExpr(e.left) + " " + e.op + " " + emitExpr(e.right) + ")";
      case "member": {
        const obj = emitExpr(e.obj);
        if (obj === "math" && e.name === "pi") return "Math.PI";
        if (obj === "math") return "Math." + e.name;
        return obj + "." + e.name;
      }
      case "call": {
        const callee = emitExpr(e.callee);
        if (callee === "console.writeline" || callee === "console.write") {
          return "console.log(" + e.args.map(emitExpr).join(", ") + ")";
        }
        if (callee === "nextframe") {
          return "requestAnimationFrame(" + e.args.map(emitExpr).join(", ") + ")";
        }
        if (callee === "rnd") return "Math.random(" + e.args.map(emitExpr).join(", ") + ")";
        if (callee === "int") return "Math.floor(" + e.args.map(emitExpr).join(", ") + ")";
        if (callee === "math.floor") return "Math.floor(" + e.args.map(emitExpr).join(", ") + ")";
        if (callee === "math.random") return "Math.random(" + e.args.map(emitExpr).join(", ") + ")";
        if (e.args.length === 1 && e.callee.type !== "member") {
          return "__get(" + callee + ", " + emitExpr(e.args[0]) + ")";
        }
        return callee + "(" + e.args.map(emitExpr).join(", ") + ")";
      }
      case "array":
        return "__list([" + e.items.map(emitExpr).join(", ") + "])";
      case "object":
        return "({" + e.props.map((p) => e.nameEsc ? "" : p.key + ":" + emitExpr(p.value)).join(",") + "})";
      default:
        return "undefined";
    }
  }

  function emitLvalueSet(target, op, value) {
    const rhs = emitExpr(value);
    if (target.type === "call" && target.args.length === 1) {
      if (op === "=") return "__set(" + emitExpr(target.callee) + ", " + emitExpr(target.args[0]) + ", " + rhs + ")";
      return "__set(" + emitExpr(target.callee) + ", " + emitExpr(target.args[0]) + ", __get(" + emitExpr(target.callee) + ", " + emitExpr(target.args[0]) + ") " + op[0] + " " + rhs + ")";
    }
    const left = emitExpr(target);
    if (op === "=") return left + " = " + rhs;
    return left + " " + op + " " + rhs;
  }

  function emitBlock(stmts) {
    return stmts.map(emitStmt).join("\n");
  }

  function emitStmt(s) {
    const L = "__line=" + s.line + ";";
    switch (s.type) {
      case "dim":
        return L + "var " + s.name + " = " + emitExpr(s.init) + ";";
      case "assign":
        return L + emitLvalueSet(s.target, s.op, s.value) + ";";
      case "exprstmt":
        return L + emitExpr(s.expr) + ";";
      case "return":
        return L + "return " + (s.value ? emitExpr(s.value) : "") + ";";
      case "exit":
        if (s.what === "for" || s.what === "while" || s.what === "do") return L + "break;";
        return L + "return;";
      case "if": {
        let out = L + "if (" + emitExpr(s.cond) + ") {\n" + emitBlock(s.then) + "\n}";
        s.elseIfs.forEach((ei) => {
          out += " else if (" + emitExpr(ei.cond) + ") {\n" + emitBlock(ei.body) + "\n}";
        });
        if (s.else && s.else.length) out += " else {\n" + emitBlock(s.else) + "\n}";
        return out;
      }
      case "for": {
        const st = s.step ? emitExpr(s.step) : "1";
        const n = s.name;
        return (
          L +
          "for (var " +
          n +
          " = " +
          emitExpr(s.from) +
          "; (" +
          st +
          " >= 0 ? " +
          n +
          " <= (" +
          emitExpr(s.to) +
          ") : " +
          n +
          " >= (" +
          emitExpr(s.to) +
          ")); " +
          n +
          " += (" +
          st +
          ")) {\n__lg(" +
          s.line +
          ");\n" +
          emitBlock(s.body) +
          "\n}"
        );
      }
      case "while":
        return L + "while (" + emitExpr(s.cond) + ") {\n__lg(" + s.line + ");\n" + emitBlock(s.body) + "\n}";
      case "func":
        return "function " + s.name + "(" + s.params.join(", ") + ") {\n" + emitBlock(s.body) + "\n}";
      default:
        return "";
    }
  }

  function transpile(src) {
    try {
      const ast = new Parser(tokenize(src)).parseModule();
      const js = emitBlock(ast.body);
      return { ok: true, js };
    } catch (e) {
      return { ok: false, line: e.line || 1, message: e.message || String(e) };
    }
  }

  root.transpileVB = transpile;
  if (typeof module !== "undefined") module.exports = transpile;
})(typeof window !== "undefined" ? window : globalThis);

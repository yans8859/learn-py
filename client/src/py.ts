// A small interpreter for the Python subset taught in this space, up to
// exam level: input/print, if/for/while, lists/strings/dicts/sets,
// functions (defaults, *args, recursion), lambda + sort key, comprehensions
// (nested), f-string/% formatting, try/except, and a virtual file system
// for open/with practice.
// It exists so program problems can be judged in the page with several
// test inputs, and so errors can be explained in plain Chinese.

export interface PyRunError {
  line: number;
  kind: string;
  message: string;
}

export interface PyRunResult {
  ok: boolean;
  output: string;
  error?: PyRunError;
}

class PyFloat {
  constructor(public v: number) {}
}
class PyTuple {
  constructor(public items: Value[]) {}
}
class PyDict {
  map = new Map<string, { key: Value; value: Value }>();
}
class PySet {
  map = new Map<string, Value>();
  constructor(items: Value[] = []) {
    for (const item of items) this.map.set(dictKey(item), item);
  }
}
class PyLambda {
  constructor(
    public params: string[],
    public body: Expr,
    public env: Scope,
  ) {}
}
class PyFile {
  pos = 0;
  closed = false;
  constructor(
    public rt: Runtime,
    public name: string,
    public mode: string,
  ) {}
}
class PyModule {
  constructor(public attrs: Map<string, Value>) {}
}
class PyType {
  constructor(public name: string) {}
}
type BuiltinFn = (args: Value[], kwargs: Map<string, Value>) => Value;
class PyBuiltin {
  constructor(
    public name: string,
    public fn: BuiltinFn,
  ) {}
}
class PyFunction {
  constructor(
    public name: string,
    public params: { name: string; def?: Expr; star?: number; kwOnly?: boolean }[],
    public body: Stmt[],
    public env: Scope,
  ) {}
}

type Value =
  | number
  | string
  | boolean
  | null
  | Value[]
  | PyFloat
  | PyTuple
  | PyDict
  | PyModule
  | PyType
  | PyBuiltin
  | PyFunction
  | PySet
  | PyLambda
  | PyFile;

class Scope {
  vars = new Map<string, Value>();
  globalNames = new Set<string>();
  constructor(public parent?: Scope) {}
  root(): Scope {
    return this.parent ? this.parent.root() : this;
  }
  lookup(name: string): Value | undefined {
    if (this.globalNames.has(name) && this.parent)
      return this.root().vars.get(name);
    if (this.vars.has(name)) return this.vars.get(name);
    return this.parent?.lookup(name);
  }
  set(name: string, value: Value) {
    if (this.globalNames.has(name) && this.parent) {
      this.root().vars.set(name, value);
      return;
    }
    this.vars.set(name, value);
  }
}

class PyError extends Error {
  line = 0;
  constructor(
    public kind: string,
    message: string,
  ) {
    super(message);
  }
}
class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  constructor(public value: Value) {}
}

function err(kind: string, message: string): PyError {
  return new PyError(kind, message);
}

// ---------- value helpers ----------

function typeName(v: Value): string {
  if (v === null) return "NoneType";
  if (typeof v === "boolean") return "bool";
  if (typeof v === "number") return "int";
  if (v instanceof PyFloat) return "float";
  if (typeof v === "string") return "str";
  if (Array.isArray(v)) return "list";
  if (v instanceof PyTuple) return "tuple";
  if (v instanceof PyDict) return "dict";
  if (v instanceof PySet) return "set";
  if (v instanceof PyFile) return "file";
  return "object";
}

function truthy(v: Value): boolean {
  if (v === null || v === false) return false;
  if (typeof v === "number") return v !== 0;
  if (v instanceof PyFloat) return v.v !== 0;
  if (typeof v === "string") return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (v instanceof PyTuple) return v.items.length > 0;
  if (v instanceof PyDict) return v.map.size > 0;
  if (v instanceof PySet) return v.map.size > 0;
  return true;
}

function isNum(v: Value): boolean {
  return typeof v === "number" || v instanceof PyFloat || typeof v === "boolean";
}
function toNum(v: Value): number {
  if (typeof v === "number") return v;
  if (v instanceof PyFloat) return v.v;
  if (typeof v === "boolean") return v ? 1 : 0;
  throw err("TypeError", `不能把 ${typeName(v)} 当数字用`);
}
function isFloatVal(v: Value): boolean {
  return v instanceof PyFloat;
}
function numResult(n: number, asFloat: boolean): Value {
  return asFloat ? new PyFloat(n) : Math.trunc(n) === n ? n : new PyFloat(n);
}

function formatFloat(n: number): string {
  if (Number.isNaN(n)) return "nan";
  if (!Number.isFinite(n)) return n > 0 ? "inf" : "-inf";
  if (Number.isInteger(n) && Math.abs(n) < 1e16) return `${n}.0`;
  return String(n);
}

function pyStr(v: Value): string {
  if (v === null) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (typeof v === "number") return String(v);
  if (v instanceof PyFloat) return formatFloat(v.v);
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return `[${v.map(pyRepr).join(", ")}]`;
  if (v instanceof PyTuple)
    return v.items.length === 1
      ? `(${pyRepr(v.items[0] ?? null)},)`
      : `(${v.items.map(pyRepr).join(", ")})`;
  if (v instanceof PyDict) {
    const parts: string[] = [];
    for (const { key, value } of v.map.values())
      parts.push(`${pyRepr(key)}: ${pyRepr(value)}`);
    return `{${parts.join(", ")}}`;
  }
  if (v instanceof PySet) {
    if (v.map.size === 0) return "set()";
    return `{${[...v.map.values()].map(pyRepr).join(", ")}}`;
  }
  if (v instanceof PyType) return `<class '${v.name}'>`;
  if (v instanceof PyFunction) return `<function ${v.name}>`;
  if (v instanceof PyBuiltin) return `<built-in function ${v.name}>`;
  return String(v);
}
function pyRepr(v: Value): string {
  if (typeof v === "string") return `'${v.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  return pyStr(v);
}

function pyEqual(a: Value, b: Value): boolean {
  if (isNum(a) && isNum(b)) return toNum(a) === toNum(b);
  if (typeof a === "string" && typeof b === "string") return a === b;
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => pyEqual(x, b[i] ?? null));
  if (a instanceof PySet && b instanceof PySet)
    return (
      a.map.size === b.map.size &&
      [...a.map.keys()].every((k) => b.map.has(k))
    );
  if (a instanceof PyDict && b instanceof PyDict)
    return (
      a.map.size === b.map.size &&
      [...a.map.entries()].every(
        ([k, e]) => b.map.has(k) && pyEqual(e.value, b.map.get(k)?.value ?? null),
      )
    );
  if (a instanceof PyTuple && b instanceof PyTuple)
    return (
      a.items.length === b.items.length &&
      a.items.every((x, i) => pyEqual(x, b.items[i] ?? null))
    );
  return a === b;
}

function pyCompare(a: Value, b: Value): number {
  if (isNum(a) && isNum(b)) return toNum(a) - toNum(b);
  if (typeof a === "string" && typeof b === "string")
    return a < b ? -1 : a > b ? 1 : 0;
  if (a instanceof PyTuple && b instanceof PyTuple) {
    const n = Math.min(a.items.length, b.items.length);
    for (let i = 0; i < n; i++) {
      const c = pyCompare(a.items[i] ?? null, b.items[i] ?? null);
      if (c !== 0) return c;
    }
    return a.items.length - b.items.length;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) {
      const c = pyCompare(a[i] ?? null, b[i] ?? null);
      if (c !== 0) return c;
    }
    return a.length - b.length;
  }
  throw err(
    "TypeError",
    `'${typeName(a)}' 和 '${typeName(b)}' 不能直接比大小，先把类型转一致（比如都用 int() 转成数字）`,
  );
}

function iterableItems(v: Value): Value[] {
  if (Array.isArray(v)) return [...v];
  if (v instanceof PyTuple) return [...v.items];
  if (typeof v === "string") return [...v];
  if (v instanceof PyDict) return [...v.map.values()].map((e) => e.key);
  if (v instanceof PySet) return [...v.map.values()];
  throw err("TypeError", `${typeName(v)} 不能用 for 挨个遍历`);
}

function dictKey(v: Value): string {
  return `${typeName(v)}:${pyStr(v)}`;
}

// ---------- tokenizer for expressions ----------

interface Token {
  kind: "num" | "str" | "fstr" | "name" | "op" | "eof";
  text: string;
  num?: number;
  isFloat?: boolean;
}

const OPS = [
  "**=",
  "//=",
  "**",
  "//",
  "<=",
  ">=",
  "==",
  "!=",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "<",
  ">",
  "=",
  "(",
  ")",
  "[",
  "]",
  "{",
  "}",
  ",",
  ":",
  ".",
  ";",
  "&",
  "|",
  "^",
  "~",
  "<<",
  ">>",
];

function tokenize(src: string, line: number): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const syntax = (msg: string) => {
    const e = err("SyntaxError", msg);
    e.line = line;
    return e;
  };
  while (i < src.length) {
    const ch = src[i] ?? "";
    if (ch === " " || ch === "\t") {
      i++;
      continue;
    }
    // f-string
    if ((ch === "f" || ch === "F") && (src[i + 1] === '"' || src[i + 1] === "'")) {
      const quote = src[i + 1] ?? '"';
      let j = i + 2;
      let raw = "";
      while (j < src.length && src[j] !== quote) {
        if (src[j] === "\\" && j + 1 < src.length) {
          raw += src[j] + (src[j + 1] ?? "");
          j += 2;
        } else {
          raw += src[j];
          j++;
        }
      }
      if (j >= src.length) throw syntax("字符串少了结尾的引号");
      tokens.push({ kind: "fstr", text: raw });
      i = j + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      let out = "";
      while (j < src.length && src[j] !== quote) {
        if (src[j] === "\\" && j + 1 < src.length) {
          const esc = src[j + 1] ?? "";
          out +=
            esc === "n" ? "\n" : esc === "t" ? "\t" : esc === "\\" ? "\\" : esc;
          j += 2;
        } else {
          out += src[j];
          j++;
        }
      }
      if (j >= src.length) throw syntax("字符串少了结尾的引号，检查引号是不是成对的");
      tokens.push({ kind: "str", text: out });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] ?? ""))) {
      let j = i;
      let seenDot = false;
      while (j < src.length && /[0-9._]/.test(src[j] ?? "")) {
        if (src[j] === ".") {
          if (seenDot) break;
          seenDot = true;
        }
        j++;
      }
      const text = src.slice(i, j).replace(/_/g, "");
      tokens.push({
        kind: "num",
        text,
        num: Number(text),
        isFloat: seenDot,
      });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j] ?? "")) j++;
      tokens.push({ kind: "name", text: src.slice(i, j) });
      i = j;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) {
      tokens.push({ kind: "op", text: op });
      i += op.length;
      continue;
    }
    throw syntax(`这里有个看不懂的符号「${ch}」，检查是不是打错了`);
  }
  tokens.push({ kind: "eof", text: "" });
  return tokens;
}

// ---------- AST ----------

type Expr =
  | { t: "num"; v: number; isFloat: boolean }
  | { t: "str"; v: string }
  | { t: "fstr"; raw: string }
  | { t: "bool"; v: boolean }
  | { t: "none" }
  | { t: "name"; name: string }
  | { t: "list"; items: Expr[] }
  | { t: "tuple"; items: Expr[] }
  | { t: "dict"; pairs: { k: Expr; v: Expr }[] }
  | { t: "setlit"; items: Expr[] }
  | {
      t: "comp";
      kind: "list" | "set" | "dict";
      elt: Expr;
      elt2?: Expr;
      clauses: { target: string[]; iter: Expr; cond?: Expr }[];
    }
  | { t: "lambda"; params: string[]; body: Expr }
  | { t: "star"; e: Expr }
  | { t: "bin"; op: string; l: Expr; r: Expr }
  | { t: "unary"; op: string; e: Expr }
  | { t: "cmp"; ops: string[]; parts: Expr[] }
  | { t: "cond"; test: Expr; then: Expr; els: Expr }
  | { t: "call"; fn: Expr; args: Expr[]; kwargs: { name: string; v: Expr }[] }
  | { t: "index"; obj: Expr; idx: Expr }
  | { t: "slice"; obj: Expr; lo?: Expr; hi?: Expr; step?: Expr }
  | { t: "attr"; obj: Expr; name: string };

type Target =
  | { t: "name"; name: string }
  | { t: "star"; name: string }
  | { t: "tuple"; items: Target[] }
  | { t: "index"; obj: Expr; idx: Expr };

type Stmt =
  | { t: "expr"; e: Expr; line: number }
  | { t: "assign"; targets: Target[]; value: Expr; line: number }
  | { t: "aug"; target: Target; op: string; value: Expr; line: number }
  | {
      t: "if";
      branches: { test: Expr | null; body: Stmt[] }[];
      line: number;
    }
  | {
      t: "for";
      target: Target;
      iter: Expr;
      body: Stmt[];
      els: Stmt[];
      line: number;
    }
  | { t: "while"; test: Expr; body: Stmt[]; els: Stmt[]; line: number }
  | {
      t: "def";
      name: string;
      params: { name: string; def?: Expr; star?: number; kwOnly?: boolean }[];
      body: Stmt[];
      line: number;
    }
  | {
      t: "try";
      body: Stmt[];
      handlers: { types: string[] | null; name?: string; body: Stmt[] }[];
      els: Stmt[];
      fin: Stmt[];
      line: number;
    }
  | { t: "with"; expr: Expr; target?: string; body: Stmt[]; line: number }
  | { t: "global"; names: string[]; line: number }
  | { t: "return"; value?: Expr; line: number }
  | { t: "break"; line: number }
  | { t: "continue"; line: number }
  | { t: "pass"; line: number }
  | { t: "import"; module: string; names?: string[]; line: number };

// ---------- expression parser ----------

class ExprParser {
  pos = 0;
  constructor(
    public tokens: Token[],
    public line: number,
  ) {}
  peek(): Token {
    return this.tokens[this.pos] ?? { kind: "eof", text: "" };
  }
  next(): Token {
    const tok = this.peek();
    this.pos++;
    return tok;
  }
  atOp(op: string): boolean {
    const tok = this.peek();
    return tok.kind === "op" && tok.text === op;
  }
  atName(name: string): boolean {
    const tok = this.peek();
    return tok.kind === "name" && tok.text === name;
  }
  eatOp(op: string): boolean {
    if (this.atOp(op)) {
      this.pos++;
      return true;
    }
    return false;
  }
  expectOp(op: string, hint: string) {
    if (!this.eatOp(op)) throw this.syntax(hint);
  }
  syntax(msg: string): PyError {
    const e = err("SyntaxError", msg);
    e.line = this.line;
    return e;
  }

  parseExpr(): Expr {
    if (this.atName("lambda")) {
      this.next();
      const params: string[] = [];
      if (!this.atOp(":")) {
        for (;;) {
          const tok = this.next();
          if (tok.kind !== "name") throw this.syntax("lambda 后面要写参数名");
          params.push(tok.text);
          if (!this.eatOp(",")) break;
        }
      }
      this.expectOp(":", "lambda 的写法是 lambda x: 表达式，参数后面要加冒号");
      return { t: "lambda", params, body: this.parseExpr() };
    }
    const first = this.parseOr();
    if (this.atName("if")) {
      this.next();
      const test = this.parseOr();
      if (!this.atName("else")) throw this.syntax("条件表达式少了 else");
      this.next();
      const els = this.parseExpr();
      return { t: "cond", test, then: first, els };
    }
    return first;
  }
  parseOr(): Expr {
    let l = this.parseAnd();
    while (this.atName("or")) {
      this.next();
      l = { t: "bin", op: "or", l, r: this.parseAnd() };
    }
    return l;
  }
  parseAnd(): Expr {
    let l = this.parseNot();
    while (this.atName("and")) {
      this.next();
      l = { t: "bin", op: "and", l, r: this.parseNot() };
    }
    return l;
  }
  parseNot(): Expr {
    if (this.atName("not")) {
      // "not in" is handled in comparisons; a leading not is negation
      this.next();
      return { t: "unary", op: "not", e: this.parseNot() };
    }
    return this.parseCmp();
  }
  parseCmp(): Expr {
    const parts = [this.parseBitOr()];
    const ops: string[] = [];
    for (;;) {
      const tok = this.peek();
      let op: string | null = null;
      if (
        tok.kind === "op" &&
        ["==", "!=", "<", "<=", ">", ">="].includes(tok.text)
      ) {
        op = tok.text;
        this.next();
      } else if (this.atName("in")) {
        op = "in";
        this.next();
      } else if (this.atName("not")) {
        const save = this.pos;
        this.next();
        if (this.atName("in")) {
          this.next();
          op = "not in";
        } else {
          this.pos = save;
        }
      } else if (this.atName("is")) {
        this.next();
        if (this.atName("not")) {
          this.next();
          op = "is not";
        } else op = "is";
      }
      if (!op) break;
      ops.push(op);
      parts.push(this.parseBitOr());
    }
    if (ops.length === 0) return parts[0] as Expr;
    return { t: "cmp", ops, parts };
  }
  parseBitOr(): Expr {
    let l = this.parseBitXor();
    while (this.eatOp("|")) l = { t: "bin", op: "|", l, r: this.parseBitXor() };
    return l;
  }
  parseBitXor(): Expr {
    let l = this.parseBitAnd();
    while (this.eatOp("^")) l = { t: "bin", op: "^", l, r: this.parseBitAnd() };
    return l;
  }
  parseBitAnd(): Expr {
    let l = this.parseShift();
    while (this.eatOp("&")) l = { t: "bin", op: "&", l, r: this.parseShift() };
    return l;
  }
  parseShift(): Expr {
    let l = this.parseAdd();
    for (;;) {
      if (this.eatOp("<<")) l = { t: "bin", op: "<<", l, r: this.parseAdd() };
      else if (this.eatOp(">>")) l = { t: "bin", op: ">>", l, r: this.parseAdd() };
      else break;
    }
    return l;
  }
  parseAdd(): Expr {
    let l = this.parseMul();
    for (;;) {
      if (this.eatOp("+")) l = { t: "bin", op: "+", l, r: this.parseMul() };
      else if (this.eatOp("-"))
        l = { t: "bin", op: "-", l, r: this.parseMul() };
      else break;
    }
    return l;
  }
  parseMul(): Expr {
    let l = this.parseUnary();
    for (;;) {
      let op: string | null = null;
      for (const cand of ["//", "*", "/", "%"]) {
        if (this.atOp(cand)) {
          op = cand;
          this.next();
          break;
        }
      }
      if (!op) break;
      l = { t: "bin", op, l, r: this.parseUnary() };
    }
    return l;
  }
  parseUnary(): Expr {
    if (this.eatOp("-")) return { t: "unary", op: "-", e: this.parseUnary() };
    if (this.eatOp("+")) return this.parseUnary();
    if (this.eatOp("~")) return { t: "unary", op: "~", e: this.parseUnary() };
    return this.parsePower();
  }
  parsePower(): Expr {
    const base = this.parsePostfix();
    if (this.eatOp("**")) {
      return { t: "bin", op: "**", l: base, r: this.parseUnary() };
    }
    return base;
  }
  parsePostfix(): Expr {
    let e = this.parsePrimary();
    for (;;) {
      if (this.eatOp(".")) {
        const nameTok = this.next();
        if (nameTok.kind !== "name")
          throw this.syntax("点号后面应该跟方法名，比如 .split()、.append()");
        e = { t: "attr", obj: e, name: nameTok.text };
      } else if (this.eatOp("[")) {
        // index or slice
        let lo: Expr | undefined;
        if (!this.atOp(":") && !this.atOp("]")) lo = this.parseExpr();
        if (this.eatOp(":")) {
          let hi: Expr | undefined;
          let step: Expr | undefined;
          if (!this.atOp(":") && !this.atOp("]")) hi = this.parseExpr();
          if (this.eatOp(":")) {
            if (!this.atOp("]")) step = this.parseExpr();
          }
          this.expectOp("]", "切片少了右边的 ]");
          e = { t: "slice", obj: e, lo, hi, step };
        } else {
          if (!lo) throw this.syntax("方括号里要写下标，比如 nums[0]");
          this.expectOp("]", "下标少了右边的 ]");
          e = { t: "index", obj: e, idx: lo };
        }
      } else if (this.eatOp("(")) {
        const args: Expr[] = [];
        const kwargs: { name: string; v: Expr }[] = [];
        if (!this.atOp(")")) {
          for (;;) {
            const save = this.pos;
            const tok = this.peek();
            const after = this.tokens[this.pos + 1];
            if (
              tok.kind === "name" &&
              after?.kind === "op" &&
              after.text === "="
            ) {
              this.next();
              this.next();
              kwargs.push({ name: tok.text, v: this.parseExpr() });
            } else {
              this.pos = save;
              if (this.eatOp("*")) args.push({ t: "star", e: this.parseExpr() });
              else {
                const arg = this.parseExpr();
                if (this.atName("for")) {
                  const clauses = this.parseCompClauses();
                  args.push({ t: "comp", kind: "list", elt: arg, clauses });
                } else args.push(arg);
              }
            }
            if (!this.eatOp(",")) break;
            if (this.atOp(")")) break;
          }
        }
        this.expectOp(")", "括号没有配对，少了右边的 )");
        e = { t: "call", fn: e, args, kwargs };
      } else break;
    }
    return e;
  }
  parsePrimary(): Expr {
    const tok = this.next();
    if (tok.kind === "num")
      return { t: "num", v: tok.num ?? 0, isFloat: tok.isFloat ?? false };
    if (tok.kind === "str") {
      // adjacent string literals concatenate
      let v = tok.text;
      while (this.peek().kind === "str") v += this.next().text;
      return { t: "str", v };
    }
    if (tok.kind === "fstr") return { t: "fstr", raw: tok.text };
    if (tok.kind === "name") {
      if (tok.text === "True") return { t: "bool", v: true };
      if (tok.text === "False") return { t: "bool", v: false };
      if (tok.text === "None") return { t: "none" };
      if (["and", "or", "not", "in", "if", "else"].includes(tok.text))
        throw this.syntax(`「${tok.text}」的位置不对，检查这一行写法`);
      return { t: "name", name: tok.text };
    }
    if (tok.kind === "op" && tok.text === "(") {
      if (this.eatOp(")")) return { t: "tuple", items: [] };
      const first = this.parseExpr();
      if (this.atName("for")) {
        const clauses = this.parseCompClauses();
        this.expectOp(")", "生成器表达式少了右边的 )");
        return { t: "comp", kind: "list", elt: first, clauses };
      }
      if (this.eatOp(",")) {
        const items = [first];
        while (!this.atOp(")")) {
          items.push(this.parseExpr());
          if (!this.eatOp(",")) break;
        }
        this.expectOp(")", "括号没有配对，少了右边的 )");
        return { t: "tuple", items };
      }
      this.expectOp(")", "括号没有配对，少了右边的 )");
      return first;
    }
    if (tok.kind === "op" && tok.text === "[") {
      if (this.eatOp("]")) return { t: "list", items: [] };
      const first = this.parseExpr();
      if (this.atName("for")) {
        const clauses = this.parseCompClauses();
        this.expectOp("]", "列表推导式少了右边的 ]");
        return { t: "comp", kind: "list", elt: first, clauses };
      }
      const items = [first];
      while (this.eatOp(",")) {
        if (this.atOp("]")) break;
        items.push(this.parseExpr());
      }
      this.expectOp("]", "列表少了右边的 ]");
      return { t: "list", items };
    }
    if (tok.kind === "op" && tok.text === "{") {
      if (this.eatOp("}")) return { t: "dict", pairs: [] };
      const first = this.parseExpr();
      if (this.atName("for")) {
        const clauses = this.parseCompClauses();
        this.expectOp("}", "集合推导式少了右边的 }");
        return { t: "comp", kind: "set", elt: first, clauses };
      }
      if (this.eatOp(":")) {
        const v0 = this.parseExpr();
        if (this.atName("for")) {
          const clauses = this.parseCompClauses();
          this.expectOp("}", "字典推导式少了右边的 }");
          return { t: "comp", kind: "dict", elt: first, elt2: v0, clauses };
        }
        const pairs: { k: Expr; v: Expr }[] = [{ k: first, v: v0 }];
        while (this.eatOp(",")) {
          if (this.atOp("}")) break;
          const k = this.parseExpr();
          this.expectOp(":", "字典写法是 {键: 值}，中间要用冒号");
          pairs.push({ k, v: this.parseExpr() });
        }
        this.expectOp("}", "字典少了右边的 }");
        return { t: "dict", pairs };
      }
      const items = [first];
      while (this.eatOp(",")) {
        if (this.atOp("}")) break;
        items.push(this.parseExpr());
      }
      this.expectOp("}", "集合少了右边的 }");
      return { t: "setlit", items };
    }
    if (tok.kind === "eof")
      throw this.syntax("这一行还没写完，检查是不是少了东西");
    throw this.syntax(`「${tok.text}」的位置不对，检查这一行写法`);
  }
  parseCompClauses(): { target: string[]; iter: Expr; cond?: Expr }[] {
    const clauses: { target: string[]; iter: Expr; cond?: Expr }[] = [];
    while (this.atName("for")) {
      this.next();
      const target: string[] = [];
      const t1 = this.next();
      if (t1.kind !== "name") throw this.syntax("for 后面要写变量名");
      target.push(t1.text);
      while (this.eatOp(",")) {
        const tn = this.next();
        if (tn.kind !== "name") throw this.syntax("for 后面要写变量名");
        target.push(tn.text);
      }
      if (!this.atName("in")) throw this.syntax("for 后面少了 in");
      this.next();
      const iter = this.parseOr();
      let cond: Expr | undefined;
      if (this.atName("if")) {
        this.next();
        cond = this.parseOr();
      }
      clauses.push({ target, iter, cond });
    }
    return clauses;
  }
  // Parse a comma-separated expression list (for tuple assignment / return)
  parseExprList(): Expr {
    const parseItem = (): Expr => {
      if (this.eatOp("*")) return { t: "star", e: this.parseExpr() };
      return this.parseExpr();
    };
    const first = parseItem();
    if (!this.atOp(",")) return first;
    const items = [first];
    while (this.eatOp(",")) {
      if (this.peek().kind === "eof") break;
      items.push(parseItem());
    }
    return { t: "tuple", items };
  }
  expectEnd() {
    const tok = this.peek();
    if (tok.kind !== "eof")
      throw this.syntax(
        `「${tok.text}」多出来了，检查这一行是不是少了运算符或括号`,
      );
  }
}

function exprToTarget(e: Expr, line: number): Target {
  if (e.t === "name") return { t: "name", name: e.name };
  if (e.t === "star" && e.e.t === "name") return { t: "star", name: e.e.name };
  if (e.t === "tuple")
    return { t: "tuple", items: e.items.map((x) => exprToTarget(x, line)) };
  if (e.t === "index") return { t: "index", obj: e.obj, idx: e.idx };
  const ex = err("SyntaxError", "等号左边应该是变量名，比如 s = 0");
  ex.line = line;
  throw ex;
}

// ---------- statement / block parser ----------

interface LogicalLine {
  indent: number;
  text: string;
  line: number;
}

function stripComment(raw: string): string {
  let quote: string | null = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i] ?? "";
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "#") return raw.slice(0, i);
  }
  return raw;
}

function logicalLines(code: string): LogicalLine[] {
  const out: LogicalLine[] = [];
  const rawLines = code.replace(/\r\n/g, "\n").split("\n");
  // join lines while brackets are unbalanced (simple continuation)
  let buffer: { indent: number; text: string; line: number } | null = null;
  let depth = 0;
  rawLines.forEach((raw, idx) => {
    const noComment = stripComment(raw);
    if (!buffer && noComment.trim() === "") return;
    const expanded = noComment.replace(/\t/g, "    ");
    const indent = expanded.length - expanded.trimStart().length;
    const text = expanded.trim();
    if (!buffer) buffer = { indent, text, line: idx + 1 };
    else buffer.text += " " + text;
    for (const ch of text) {
      if ("([{".includes(ch)) depth++;
      else if (")]}".includes(ch)) depth--;
    }
    if (depth <= 0) {
      depth = 0;
      out.push(buffer);
      buffer = null;
    }
  });
  if (buffer) out.push(buffer);
  return out;
}

class BlockParser {
  pos = 0;
  constructor(public lines: LogicalLine[]) {}
  peek(): LogicalLine | undefined {
    return this.lines[this.pos];
  }
  syntax(line: number, msg: string): PyError {
    const e = err("IndentationError", msg);
    e.line = line;
    return e;
  }

  parseProgram(): Stmt[] {
    const stmts = this.parseBlock(0);
    const rest = this.peek();
    if (rest)
      throw this.syntax(
        rest.line,
        "这一行缩进对不齐：同一层的代码左边空格数要一样，循环/判断里面的代码要多缩进 4 个空格",
      );
    return stmts;
  }

  parseBlock(indent: number): Stmt[] {
    const stmts: Stmt[] = [];
    for (;;) {
      const line = this.peek();
      if (!line || line.indent < indent) break;
      if (line.indent > indent)
        throw this.syntax(
          line.line,
          "这一行缩进太多了：只有 for / while / if / def 冒号下面的代码才需要多缩进 4 个空格",
        );
      stmts.push(...this.parseStatement(indent));
    }
    return stmts;
  }

  parseSuite(parentIndent: number, headerLine: number): Stmt[] {
    const line = this.peek();
    if (!line || line.indent <= parentIndent)
      throw this.syntax(
        headerLine,
        "冒号下面要缩进写代码（多 4 个空格），现在下面没有缩进的代码块",
      );
    return this.parseBlock(line.indent);
  }

  headerExpr(text: string, keyword: string, line: number): Expr {
    let rest = text.slice(keyword.length).trim();
    if (!rest.endsWith(":"))
      throw this.syntax(line, `${keyword} 这一行最后要加冒号「:」`);
    rest = rest.slice(0, -1).trim();
    if (!rest) throw this.syntax(line, `${keyword} 后面少了条件`);
    const parser = new ExprParser(tokenize(rest, line), line);
    const e = parser.parseExpr();
    parser.expectEnd();
    return e;
  }

  parseStatement(indent: number): Stmt[] {
    const line = this.peek() as LogicalLine;
    const text = line.text;
    const kw = /^([A-Za-z_]+)\b/.exec(text)?.[1] ?? "";

    if (kw === "if") {
      this.pos++;
      const branches: { test: Expr | null; body: Stmt[] }[] = [
        {
          test: this.headerExpr(text, "if", line.line),
          body: this.parseSuite(indent, line.line),
        },
      ];
      for (;;) {
        const next = this.peek();
        if (!next || next.indent !== indent) break;
        if (/^elif\b/.test(next.text)) {
          this.pos++;
          branches.push({
            test: this.headerExpr(next.text, "elif", next.line),
            body: this.parseSuite(indent, next.line),
          });
        } else if (/^else\s*:/.test(next.text)) {
          this.pos++;
          branches.push({
            test: null,
            body: this.parseSuite(indent, next.line),
          });
          break;
        } else break;
      }
      return [{ t: "if", branches, line: line.line }];
    }

    if (kw === "for") {
      this.pos++;
      if (!text.endsWith(":"))
        throw this.syntax(line.line, "for 这一行最后要加冒号「:」");
      const inner = text.slice(3, -1).trim();
      const m = /^(.+?)\s+in\s+(.+)$/.exec(inner);
      if (!m)
        throw this.syntax(
          line.line,
          "for 的写法是 for 变量 in 范围: 比如 for i in range(1, n + 1):",
        );
      const targetParser = new ExprParser(tokenize(m[1] ?? "", line.line), line.line);
      const target = exprToTarget(targetParser.parseExprList(), line.line);
      const iterParser = new ExprParser(tokenize(m[2] ?? "", line.line), line.line);
      const iter = iterParser.parseExpr();
      iterParser.expectEnd();
      const body = this.parseSuite(indent, line.line);
      const els = this.parseLoopElse(indent);
      return [{ t: "for", target, iter, body, els, line: line.line }];
    }

    if (kw === "while") {
      this.pos++;
      const test = this.headerExpr(text, "while", line.line);
      const body = this.parseSuite(indent, line.line);
      const els = this.parseLoopElse(indent);
      return [{ t: "while", test, body, els, line: line.line }];
    }

    if (kw === "def") {
      this.pos++;
      const m = /^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)\s*:$/.exec(text);
      if (!m)
        throw this.syntax(
          line.line,
          "函数的写法是 def 函数名(参数): 比如 def add(a, b):，最后别忘冒号",
        );
      const params: { name: string; def?: Expr; star?: number; kwOnly?: boolean }[] = [];
      let seenStar = false;
      const paramText = (m[2] ?? "").trim();
      if (paramText) {
        for (const partRaw of splitTopLevel(paramText)) {
          const part = partRaw.trim();
          if (part.startsWith("**")) {
            params.push({ name: part.slice(2).trim(), star: 2 });
            continue;
          }
          if (part.startsWith("*")) {
            params.push({ name: part.slice(1).trim(), star: 1 });
            seenStar = true;
            continue;
          }
          const eq = part.indexOf("=");
          if (eq >= 0) {
            const p = new ExprParser(
              tokenize(part.slice(eq + 1).trim(), line.line),
              line.line,
            );
            params.push({ name: part.slice(0, eq).trim(), def: p.parseExpr(), kwOnly: seenStar });
          } else params.push({ name: part.trim(), kwOnly: seenStar });
        }
      }
      const body = this.parseSuite(indent, line.line);
      return [{ t: "def", name: m[1] ?? "", params, body, line: line.line }];
    }

    if (kw === "try") {
      this.pos++;
      if (!/^try\s*:$/.test(text))
        throw this.syntax(line.line, "try 这一行就写 try:，最后要加冒号");
      const body = this.parseSuite(indent, line.line);
      const handlers: { types: string[] | null; name?: string; body: Stmt[] }[] = [];
      let els: Stmt[] = [];
      let fin: Stmt[] = [];
      for (;;) {
        const next = this.peek();
        if (!next || next.indent !== indent) break;
        if (/^except\b/.test(next.text)) {
          this.pos++;
          if (!next.text.endsWith(":"))
            throw this.syntax(next.line, "except 这一行最后要加冒号「:」");
          let rest = next.text.slice(6, -1).trim();
          let name: string | undefined;
          const asMatch = /^(.+?)\s+as\s+([A-Za-z_][A-Za-z0-9_]*)$/.exec(rest);
          if (asMatch) {
            rest = (asMatch[1] ?? "").trim();
            name = asMatch[2];
          }
          const types = rest
            ? rest.replace(/[()]/g, "").split(",").map((x) => x.trim()).filter(Boolean)
            : null;
          handlers.push({ types, name, body: this.parseSuite(indent, next.line) });
        } else if (/^else\s*:$/.test(next.text)) {
          this.pos++;
          els = this.parseSuite(indent, next.line);
        } else if (/^finally\s*:$/.test(next.text)) {
          this.pos++;
          fin = this.parseSuite(indent, next.line);
          break;
        } else break;
      }
      if (handlers.length === 0 && fin.length === 0)
        throw this.syntax(line.line, "try 后面要有 except 或 finally，缩进和 try 对齐");
      return [{ t: "try", body, handlers, els, fin, line: line.line }];
    }

    if (kw === "with") {
      this.pos++;
      if (!text.endsWith(":"))
        throw this.syntax(line.line, "with 这一行最后要加冒号「:」");
      let inner = text.slice(4, -1).trim();
      let target: string | undefined;
      const asMatch = /^(.+?)\s+as\s+([A-Za-z_][A-Za-z0-9_]*)$/.exec(inner);
      if (asMatch) {
        inner = (asMatch[1] ?? "").trim();
        target = asMatch[2];
      }
      const parser = new ExprParser(tokenize(inner, line.line), line.line);
      const expr = parser.parseExpr();
      parser.expectEnd();
      const body = this.parseSuite(indent, line.line);
      return [{ t: "with", expr, target, body, line: line.line }];
    }

    if (kw === "elif" || kw === "else")
      throw this.syntax(
        line.line,
        `${kw} 不能单独出现，它要紧跟在 if / for / while 的代码块后面，缩进和它们对齐`,
      );

    this.pos++;
    return splitTopLevel(text, ";").map((part) =>
      this.parseSimple(part.trim(), line.line),
    );
  }

  parseLoopElse(indent: number): Stmt[] {
    const next = this.peek();
    if (next && next.indent === indent && /^else\s*:/.test(next.text)) {
      this.pos++;
      return this.parseSuite(indent, next.line);
    }
    return [];
  }

  parseSimple(text: string, line: number): Stmt {
    if (text === "break") return { t: "break", line };
    if (text === "continue") return { t: "continue", line };
    if (text === "pass") return { t: "pass", line };
    const globalMatch = /^global\s+(.+)$/.exec(text);
    if (globalMatch)
      return {
        t: "global",
        names: (globalMatch[1] ?? "").split(",").map((x) => x.trim()).filter(Boolean),
        line,
      };
    if (/^return\b/.test(text)) {
      const rest = text.slice(6).trim();
      if (!rest) return { t: "return", line };
      const p = new ExprParser(tokenize(rest, line), line);
      const value = p.parseExprList();
      p.expectEnd();
      return { t: "return", value, line };
    }
    const importMatch = /^import\s+([A-Za-z_][A-Za-z0-9_.]*)$/.exec(text);
    if (importMatch)
      return { t: "import", module: importMatch[1] ?? "", line };
    const fromMatch =
      /^from\s+([A-Za-z_][A-Za-z0-9_.]*)\s+import\s+(.+)$/.exec(text);
    if (fromMatch)
      return {
        t: "import",
        module: fromMatch[1] ?? "",
        names: (fromMatch[2] ?? "").split(",").map((s) => s.trim()),
        line,
      };

    const parser = new ExprParser(tokenize(text, line), line);
    const first = parser.parseExprList();
    const tok = parser.peek();
    if (tok.kind === "op" && tok.text === "=") {
      // possibly chained assignment a = b = 1
      const targets = [exprToTarget(first, line)];
      let value: Expr | null = null;
      while (parser.eatOp("=")) {
        const save = parser.pos;
        const candidate = parser.parseExprList();
        if (parser.atOp("=")) {
          targets.push(exprToTarget(candidate, line));
        } else {
          parser.pos = save;
          value = parser.parseExprList();
          break;
        }
      }
      parser.expectEnd();
      if (!value) throw parser.syntax("等号右边少了要赋的值");
      return { t: "assign", targets, value, line };
    }
    if (
      tok.kind === "op" &&
      ["+=", "-=", "*=", "/=", "//=", "%=", "**="].includes(tok.text)
    ) {
      parser.next();
      const value = parser.parseExprList();
      parser.expectEnd();
      return {
        t: "aug",
        target: exprToTarget(first, line),
        op: tok.text.slice(0, -1),
        value,
        line,
      };
    }
    parser.expectEnd();
    return { t: "expr", e: first, line };
  }
}

function splitTopLevel(text: string, sep = ","): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let cur = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? "";
    if (quote) {
      cur += ch;
      if (ch === "\\") cur += text[++i] ?? "";
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if ("([{".includes(ch)) depth++;
    else if (")]}".includes(ch)) depth--;
    else if (ch === sep && depth === 0) {
      parts.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim() !== "" || parts.length === 0) parts.push(cur);
  return parts;
}

// ---------- evaluator ----------

class Runtime {
  output = "";
  steps = 0;
  inputLines: string[];
  inputPos = 0;
  depth = 0;
  files = new Map<string, string>();
  constructor(stdin: string) {
    const normalized = stdin.replace(/\r\n/g, "\n");
    this.inputLines =
      normalized === "" ? [] : normalized.replace(/\n$/, "").split("\n");
  }
  tick() {
    if (++this.steps > 400000)
      throw err(
        "TimeoutError",
        "程序跑太久了，可能是死循环：检查 while 的条件能不能变假、循环里有没有写 i += 1 这类推进语句",
      );
  }
  write(s: string) {
    this.output += s;
    if (this.output.length > 20000)
      throw err("TimeoutError", "输出太多了，检查循环是不是停不下来");
  }
  readInput(): string {
    if (this.inputPos >= this.inputLines.length)
      throw err(
        "EOFError",
        "input() 读不到数据了：题目给几行输入就读几次，检查是不是多读了一次",
      );
    return this.inputLines[this.inputPos++] ?? "";
  }
}

function formatPercent(fmt: string, r: Value): string {
  const values = r instanceof PyTuple ? r.items : [r];
  let idx = 0;
  return fmt.replace(/%([0-9]*)(?:\.(\d+))?([dfs%])/g, (_m, width, prec, kind) => {
    if (kind === "%") return "%";
    const v = values[idx++] ?? null;
    let out: string;
    if (kind === "d") out = String(Math.trunc(toNum(v)));
    else if (kind === "f") out = formatFixed(toNum(v), prec === undefined ? 6 : Number(prec));
    else out = pyStr(v);
    const w = width ? Number(width) : 0;
    if (out.length < w) {
      const pad = width.startsWith("0") && kind !== "s" ? "0" : " ";
      out = pad.repeat(w - out.length) + out;
    }
    return out;
  });
}

function formatFixed(x: number, digits: number): string {
  const rounded = pyRound(x, digits);
  const v = rounded instanceof PyFloat ? rounded.v : toNum(rounded);
  return v.toFixed(digits);
}

function formatSpec(value: Value, spec: string): string {
  const m = /^([<>^])?(0)?(\d*)(?:\.(\d+))?([f%sd])?$/.exec(spec);
  if (!m) return pyStr(value);
  const align = m[1];
  const zero = m[2] === "0";
  const width = m[3] ? Number(m[3]) : 0;
  const prec = m[4] === undefined ? undefined : Number(m[4]);
  const kind = m[5];
  let out: string;
  if (kind === "f") out = formatFixed(toNum(value), prec ?? 6);
  else if (kind === "%") out = formatFixed(toNum(value) * 100, prec ?? 6) + "%";
  else if (kind === "d") out = String(Math.trunc(toNum(value)));
  else if (prec !== undefined && isNum(value)) out = formatFixed(toNum(value), prec);
  else out = pyStr(value);
  if (out.length >= width) return out;
  const padLen = width - out.length;
  if (align === "<") return out + " ".repeat(padLen);
  if (align === "^") {
    const left = Math.floor(padLen / 2);
    return " ".repeat(left) + out + " ".repeat(padLen - left);
  }
  const pad = zero && !align ? "0" : " ";
  if (pad === "0" && out.startsWith("-"))
    return "-" + "0".repeat(padLen) + out.slice(1);
  return pad.repeat(padLen) + out;
}

function binOp(op: string, l: Value, r: Value): Value {
  if (op === "%" && typeof l === "string") return formatPercent(l, r);
  if (l instanceof PySet && r instanceof PySet) {
    if (op === "&")
      return new PySet([...l.map.values()].filter((v) => r.map.has(dictKey(v))));
    if (op === "|") return new PySet([...l.map.values(), ...r.map.values()]);
    if (op === "-")
      return new PySet([...l.map.values()].filter((v) => !r.map.has(dictKey(v))));
    if (op === "^")
      return new PySet([
        ...[...l.map.values()].filter((v) => !r.map.has(dictKey(v))),
        ...[...r.map.values()].filter((v) => !l.map.has(dictKey(v))),
      ]);
  }
  if (op === "|" && l instanceof PyDict && r instanceof PyDict) {
    const d = new PyDict();
    for (const e of l.map.values()) d.map.set(dictKey(e.key), e);
    for (const e of r.map.values()) d.map.set(dictKey(e.key), e);
    return d;
  }
  if (["&", "|", "^", "<<", ">>"].includes(op) && isNum(l) && isNum(r)) {
    const a = Math.trunc(toNum(l));
    const b = Math.trunc(toNum(r));
    return op === "&" ? a & b : op === "|" ? a | b : op === "^" ? a ^ b : op === "<<" ? a << b : a >> b;
  }
  if (op === "+") {
    if (typeof l === "string" && typeof r === "string") return l + r;
    if (Array.isArray(l) && Array.isArray(r)) return [...l, ...r];
    if (typeof l === "string" || typeof r === "string")
      throw err(
        "TypeError",
        "字符串和数字不能直接相加：要么用 int() 把字符串转成数字，要么用 str() 把数字转成字符串",
      );
    if (isNum(l) && isNum(r))
      return numResult(toNum(l) + toNum(r), isFloatVal(l) || isFloatVal(r));
  }
  if (op === "*") {
    if (typeof l === "string" && isNum(r))
      return l.repeat(Math.max(0, Math.trunc(toNum(r))));
    if (typeof r === "string" && isNum(l))
      return r.repeat(Math.max(0, Math.trunc(toNum(l))));
    if (Array.isArray(l) && isNum(r)) {
      const out: Value[] = [];
      for (let i = 0; i < Math.trunc(toNum(r)); i++) out.push(...l);
      return out;
    }
    if (isNum(l) && isNum(r))
      return numResult(toNum(l) * toNum(r), isFloatVal(l) || isFloatVal(r));
  }
  if (isNum(l) && isNum(r)) {
    const a = toNum(l);
    const b = toNum(r);
    const fl = isFloatVal(l) || isFloatVal(r);
    switch (op) {
      case "-":
        return numResult(a - b, fl);
      case "/":
        if (b === 0) throw err("ZeroDivisionError", "除数不能是 0");
        return new PyFloat(a / b);
      case "//":
        if (b === 0) throw err("ZeroDivisionError", "除数不能是 0");
        return numResult(Math.floor(a / b), fl);
      case "%":
        if (b === 0) throw err("ZeroDivisionError", "取余时除数不能是 0");
        return numResult(((a % b) + b) % b, fl);
      case "**": {
        const v = a ** b;
        return fl || !Number.isInteger(v) ? new PyFloat(v) : v;
      }
    }
  }
  throw err(
    "TypeError",
    `'${typeName(l)}' 和 '${typeName(r)}' 不能做 ${op} 运算，检查两边类型是不是弄混了`,
  );
}

function sliceItems<T>(items: T[], lo?: number, hi?: number, step = 1): T[] {
  const n = items.length;
  if (step === 0) throw err("ValueError", "切片的步长不能是 0");
  const norm = (v: number | undefined, def: number) => {
    if (v === undefined) return def;
    return v < 0 ? Math.max(v + n, step > 0 ? 0 : -1) : Math.min(v, step > 0 ? n : n - 1);
  };
  const start = norm(lo, step > 0 ? 0 : n - 1);
  const stop = norm(hi, step > 0 ? n : -1);
  const out: T[] = [];
  if (step > 0) for (let i = start; i < stop; i += step) out.push(items[i] as T);
  else for (let i = start; i > stop; i += step) out.push(items[i] as T);
  return out;
}

function indexInto(obj: Value, idx: Value): Value {
  if (obj instanceof PyDict) {
    const entry = obj.map.get(dictKey(idx));
    if (!entry)
      throw err(
        "KeyError",
        `字典里没有键 ${pyRepr(idx)}，先用 in 判断一下，或者用 d.get(键, 0) 取不到时给默认值`,
      );
    return entry.value;
  }
  if (Array.isArray(obj) || typeof obj === "string" || obj instanceof PyTuple) {
    const items: Value[] =
      typeof obj === "string"
        ? [...obj]
        : obj instanceof PyTuple
          ? obj.items
          : obj;
    if (!isNum(idx))
      throw err("TypeError", "下标必须是整数，比如 nums[0]、s[1]");
    let i = Math.trunc(toNum(idx));
    if (i < 0) i += items.length;
    if (i < 0 || i >= items.length)
      throw err(
        "IndexError",
        `下标越界了：这个${typeof obj === "string" ? "字符串" : "列表"}长度是 ${items.length}，下标只能是 0 到 ${items.length - 1}（或负数从后数）`,
      );
    return items[i] as Value;
  }
  throw err("TypeError", `${typeName(obj)} 不能用方括号取下标`);
}

function assignTarget(
  rt: Runtime,
  scope: Scope,
  target: Target,
  value: Value,
) {
  if (target.t === "name") {
    scope.set(target.name, value);
    return;
  }
  if (target.t === "tuple") {
    const items = iterableItems(value);
    const starIdx = target.items.findIndex((t) => t.t === "star");
    if (starIdx < 0) {
      if (items.length !== target.items.length)
        throw err(
          "ValueError",
          `左边有 ${target.items.length} 个变量，右边却有 ${items.length} 个值，个数要对上`,
        );
      target.items.forEach((t, i) =>
        assignTarget(rt, scope, t, items[i] as Value),
      );
      return;
    }
    const before = target.items.slice(0, starIdx);
    const after = target.items.slice(starIdx + 1);
    if (items.length < before.length + after.length)
      throw err("ValueError", "右边的值太少，拆包个数对不上");
    before.forEach((t, i) => assignTarget(rt, scope, t, items[i] as Value));
    const starTarget = target.items[starIdx] as { t: "star"; name: string };
    scope.set(
      starTarget.name,
      items.slice(before.length, items.length - after.length),
    );
    after.forEach((t, i) =>
      assignTarget(rt, scope, t, items[items.length - after.length + i] as Value),
    );
    return;
  }
  if (target.t !== "index")
    throw err("SyntaxError", "等号左边应该是变量名，比如 s = 0");
  const obj = evalExpr(rt, scope, target.obj);
  const idx = evalExpr(rt, scope, target.idx);
  if (obj instanceof PyDict) {
    obj.map.set(dictKey(idx), { key: idx, value });
    return;
  }
  if (Array.isArray(obj)) {
    if (!isNum(idx)) throw err("TypeError", "下标必须是整数");
    let i = Math.trunc(toNum(idx));
    if (i < 0) i += obj.length;
    if (i < 0 || i >= obj.length)
      throw err(
        "IndexError",
        `下标越界了：列表长度是 ${obj.length}，想在末尾加元素用 append()，不要直接写 nums[${Math.trunc(toNum(idx))}]`,
      );
    obj[i] = value;
    return;
  }
  if (typeof obj === "string")
    throw err(
      "TypeError",
      "字符串不能直接改某个字符，要拼一个新字符串，比如 t = t + ch",
    );
  throw err("TypeError", `${typeName(obj)} 不能这样赋值`);
}

function evalFString(rt: Runtime, scope: Scope, raw: string): string {
  let out = "";
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i] ?? "";
    if (ch === "\\" && i + 1 < raw.length) {
      const esc = raw[i + 1] ?? "";
      out += esc === "n" ? "\n" : esc === "t" ? "\t" : esc;
      i += 2;
    } else if (ch === "{" && raw[i + 1] === "{") {
      out += "{";
      i += 2;
    } else if (ch === "}" && raw[i + 1] === "}") {
      out += "}";
      i += 2;
    } else if (ch === "{") {
      const close = raw.indexOf("}", i);
      if (close < 0) throw err("SyntaxError", "f-string 里 { 没有配对的 }");
      const inner = raw.slice(i + 1, close);
      const colon = inner.lastIndexOf(":");
      let exprText = inner;
      let spec = "";
      if (colon > 0 && /^[<>^0-9.f%sd]*$/.test(inner.slice(colon + 1))) {
        exprText = inner.slice(0, colon);
        spec = inner.slice(colon + 1);
      }
      const parser = new ExprParser(tokenize(exprText, 0), 0);
      const value = evalExpr(rt, scope, parser.parseExpr());
      out += spec ? formatSpec(value, spec) : pyStr(value);
      i = close + 1;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

function evalExpr(rt: Runtime, scope: Scope, e: Expr): Value {
  rt.tick();
  switch (e.t) {
    case "num":
      return e.isFloat ? new PyFloat(e.v) : e.v;
    case "str":
      return e.v;
    case "fstr":
      return evalFString(rt, scope, e.raw);
    case "bool":
      return e.v;
    case "none":
      return null;
    case "name": {
      const v = scope.lookup(e.name);
      if (v === undefined)
        throw err(
          "NameError",
          `变量「${e.name}」还没赋值就用了：检查拼写（大小写也要一致），或者是不是漏了 ${e.name} = ... 这一行`,
        );
      return v;
    }
    case "list":
      return e.items.map((x) => evalExpr(rt, scope, x));
    case "tuple":
      return new PyTuple(e.items.map((x) => evalExpr(rt, scope, x)));
    case "dict": {
      const d = new PyDict();
      for (const p of e.pairs) {
        const k = evalExpr(rt, scope, p.k);
        d.map.set(dictKey(k), { key: k, value: evalExpr(rt, scope, p.v) });
      }
      return d;
    }
    case "setlit":
      return new PySet(e.items.map((x) => evalExpr(rt, scope, x)));
    case "lambda":
      return new PyLambda(e.params, e.body, scope);
    case "star":
      return evalExpr(rt, scope, e.e);
    case "comp": {
      const out: Value[] = [];
      const dict = new PyDict();
      const walk = (clauseIdx: number, current: Scope) => {
        if (clauseIdx >= e.clauses.length) {
          if (e.kind === "dict") {
            const k = evalExpr(rt, current, e.elt);
            dict.map.set(dictKey(k), {
              key: k,
              value: e.elt2 ? evalExpr(rt, current, e.elt2) : null,
            });
          } else out.push(evalExpr(rt, current, e.elt));
          return;
        }
        const clause = e.clauses[clauseIdx] as {
          target: string[];
          iter: Expr;
          cond?: Expr;
        };
        for (const item of iterableItems(evalExpr(rt, current, clause.iter))) {
          rt.tick();
          const child = new Scope(current);
          if (clause.target.length === 1)
            child.set(clause.target[0] ?? "", item);
          else {
            const parts = iterableItems(item);
            clause.target.forEach((name, i) =>
              child.set(name, parts[i] ?? null),
            );
          }
          if (clause.cond && !truthy(evalExpr(rt, child, clause.cond)))
            continue;
          walk(clauseIdx + 1, child);
        }
      };
      walk(0, scope);
      if (e.kind === "set") return new PySet(out);
      if (e.kind === "dict") return dict;
      return out;
    }
    case "unary": {
      const v = evalExpr(rt, scope, e.e);
      if (e.op === "not") return !truthy(v);
      if (e.op === "~") return ~Math.trunc(toNum(v));
      if (!isNum(v))
        throw err("TypeError", `不能对 ${typeName(v)} 取负号`);
      return numResult(-toNum(v), isFloatVal(v));
    }
    case "bin": {
      if (e.op === "and") {
        const l = evalExpr(rt, scope, e.l);
        return truthy(l) ? evalExpr(rt, scope, e.r) : l;
      }
      if (e.op === "or") {
        const l = evalExpr(rt, scope, e.l);
        return truthy(l) ? l : evalExpr(rt, scope, e.r);
      }
      return binOp(
        e.op,
        evalExpr(rt, scope, e.l),
        evalExpr(rt, scope, e.r),
      );
    }
    case "cmp": {
      let left = evalExpr(rt, scope, e.parts[0] as Expr);
      for (let i = 0; i < e.ops.length; i++) {
        const right = evalExpr(rt, scope, e.parts[i + 1] as Expr);
        const op = e.ops[i] ?? "";
        let ok: boolean;
        if (op === "==") ok = pyEqual(left, right);
        else if (op === "!=") ok = !pyEqual(left, right);
        else if (op === "is") ok = left === right || pyEqual(left, right);
        else if (op === "is not") ok = !(left === right || pyEqual(left, right));
        else if (op === "in" || op === "not in") {
          let found: boolean;
          if (typeof right === "string") {
            if (typeof left !== "string")
              throw err("TypeError", "in 左边要是字符串，才能判断是不是子串");
            found = right.includes(left);
          } else if (right instanceof PyDict) {
            found = right.map.has(dictKey(left));
          } else if (right instanceof PySet) {
            found = right.map.has(dictKey(left));
          } else {
            found = iterableItems(right).some((x) => pyEqual(x, left));
          }
          ok = op === "in" ? found : !found;
        } else {
          const c = pyCompare(left, right);
          ok =
            op === "<" ? c < 0 : op === "<=" ? c <= 0 : op === ">" ? c > 0 : c >= 0;
        }
        if (!ok) return false;
        left = right;
      }
      return true;
    }
    case "cond":
      return truthy(evalExpr(rt, scope, e.test))
        ? evalExpr(rt, scope, e.then)
        : evalExpr(rt, scope, e.els);
    case "index":
      return indexInto(
        evalExpr(rt, scope, e.obj),
        evalExpr(rt, scope, e.idx),
      );
    case "slice": {
      const obj = evalExpr(rt, scope, e.obj);
      const num = (x?: Expr) =>
        x === undefined ? undefined : Math.trunc(toNum(evalExpr(rt, scope, x)));
      const lo = num(e.lo);
      const hi = num(e.hi);
      const step = num(e.step) ?? 1;
      if (typeof obj === "string")
        return sliceItems([...obj], lo, hi, step).join("");
      if (Array.isArray(obj)) return sliceItems(obj, lo, hi, step);
      if (obj instanceof PyTuple)
        return new PyTuple(sliceItems(obj.items, lo, hi, step));
      throw err("TypeError", `${typeName(obj)} 不能切片`);
    }
    case "attr": {
      const obj = evalExpr(rt, scope, e.obj);
      return getAttr(rt, obj, e.name);
    }
    case "call": {
      const fn = evalExpr(rt, scope, e.fn);
      const args: Value[] = [];
      for (const a of e.args) {
        if (a.t === "star") args.push(...iterableItems(evalExpr(rt, scope, a.e)));
        else args.push(evalExpr(rt, scope, a));
      }
      const kwargs = new Map<string, Value>();
      for (const k of e.kwargs) kwargs.set(k.name, evalExpr(rt, scope, k.v));
      return callValue(rt, scope, fn, args, kwargs);
    }
  }
}

function sortWithKey(
  rt: Runtime,
  items: Value[],
  kwargs: Map<string, Value>,
): Value[] {
  const reverse = truthy(kwargs.get("reverse") ?? false);
  const keyFn = kwargs.get("key");
  const decorated = items.map((item, i) => ({
    item,
    i,
    key:
      keyFn && keyFn !== null
        ? callValue(rt, new Scope(), keyFn, [item], new Map())
        : item,
  }));
  decorated.sort((a, b) => {
    const c = pyCompare(a.key, b.key);
    if (c !== 0) return reverse ? -c : c;
    return a.i - b.i;
  });
  return decorated.map((d) => d.item);
}

function getAttr(rt: Runtime, obj: Value, name: string): Value {
  if (obj instanceof PyModule) {
    const v = obj.attrs.get(name);
    if (v === undefined)
      throw err("AttributeError", `这个模块里没有「${name}」，检查拼写`);
    return v;
  }
  const method = (fn: BuiltinFn) => new PyBuiltin(name, fn);
  if (typeof obj === "string") {
    switch (name) {
      case "split":
        return method((args) => {
          const sep = args[0];
          if (sep === undefined || sep === null)
            return obj.trim() === "" ? [] : obj.trim().split(/\s+/);
          return obj.split(pyStr(sep));
        });
      case "strip":
        return method(() => obj.trim());
      case "lstrip":
        return method(() => obj.trimStart());
      case "rstrip":
        return method(() => obj.trimEnd());
      case "upper":
        return method(() => obj.toUpperCase());
      case "lower":
        return method(() => obj.toLowerCase());
      case "title":
        return method(() =>
          obj.replace(/\b\w/g, (c) => c.toUpperCase()),
        );
      case "capitalize":
        return method(() => obj.charAt(0).toUpperCase() + obj.slice(1));
      case "count":
        return method((args) => {
          const sub = pyStr(args[0] ?? "");
          if (sub === "") return obj.length + 1;
          return obj.split(sub).length - 1;
        });
      case "replace":
        return method((args) =>
          obj.split(pyStr(args[0] ?? "")).join(pyStr(args[1] ?? "")),
        );
      case "join":
        return method((args) =>
          iterableItems(args[0] ?? []).map(pyStr).join(obj),
        );
      case "find":
        return method((args) => obj.indexOf(pyStr(args[0] ?? "")));
      case "index":
        return method((args) => {
          const i = obj.indexOf(pyStr(args[0] ?? ""));
          if (i < 0) throw err("ValueError", "这个子串在字符串里找不到");
          return i;
        });
      case "startswith":
        return method((args) => obj.startsWith(pyStr(args[0] ?? "")));
      case "endswith":
        return method((args) => obj.endsWith(pyStr(args[0] ?? "")));
      case "isdigit":
        return method(() => /^[0-9]+$/.test(obj));
      case "isalpha":
        return method(() => /^[A-Za-z]+$/.test(obj));
      case "isalnum":
        return method(() => /^[A-Za-z0-9]+$/.test(obj));
      case "splitlines":
        return method(() => (obj === "" ? [] : obj.split(/\r?\n/)));
      case "isupper":
        return method(() => /[A-Z]/.test(obj) && obj === obj.toUpperCase());
      case "islower":
        return method(() => /[a-z]/.test(obj) && obj === obj.toLowerCase());
      case "isspace":
        return method(() => obj.length > 0 && obj.trim() === "");
      case "center":
        return method((args) => {
          const w = Math.trunc(toNum(args[0] ?? 0));
          const fill = args[1] ? pyStr(args[1]).charAt(0) : " ";
          if (obj.length >= w) return obj;
          const left = Math.floor((w - obj.length) / 2);
          return fill.repeat(left) + obj + fill.repeat(w - obj.length - left);
        });
      case "ljust":
        return method((args) => {
          const w = Math.trunc(toNum(args[0] ?? 0));
          const fill = args[1] ? pyStr(args[1]).charAt(0) : " ";
          return obj.length >= w ? obj : obj + fill.repeat(w - obj.length);
        });
      case "rjust":
        return method((args) => {
          const w = Math.trunc(toNum(args[0] ?? 0));
          const fill = args[1] ? pyStr(args[1]).charAt(0) : " ";
          return obj.length >= w ? obj : fill.repeat(w - obj.length) + obj;
        });
      case "format":
        return method((args, kwargs) =>
          obj.replace(/\{(\w*)(?::([^{}]*))?\}/g, (_m, key, spec) => {
            const v =
              key === ""
                ? (args.shift() ?? null)
                : /^\d+$/.test(key)
                  ? (args[Number(key)] ?? null)
                  : (kwargs.get(key) ?? null);
            return spec ? formatSpec(v, spec) : pyStr(v);
          }),
        );
      case "zfill":
        return method((args) =>
          obj.padStart(Math.trunc(toNum(args[0] ?? 0)), "0"),
        );
    }
  }
  if (Array.isArray(obj)) {
    switch (name) {
      case "append":
        return method((args) => {
          obj.push(args[0] ?? null);
          return null;
        });
      case "extend":
        return method((args) => {
          obj.push(...iterableItems(args[0] ?? []));
          return null;
        });
      case "insert":
        return method((args) => {
          let i = Math.trunc(toNum(args[0] ?? 0));
          if (i < 0) i = Math.max(0, obj.length + i);
          obj.splice(Math.min(i, obj.length), 0, args[1] ?? null);
          return null;
        });
      case "pop":
        return method((args) => {
          if (obj.length === 0)
            throw err("IndexError", "列表是空的，pop() 没有东西可取");
          let i =
            args[0] === undefined
              ? obj.length - 1
              : Math.trunc(toNum(args[0]));
          if (i < 0) i += obj.length;
          if (i < 0 || i >= obj.length)
            throw err("IndexError", "pop 的下标越界了");
          return obj.splice(i, 1)[0] ?? null;
        });
      case "remove":
        return method((args) => {
          const i = obj.findIndex((x) => pyEqual(x, args[0] ?? null));
          if (i < 0)
            throw err("ValueError", "列表里没有这个值，remove 不了");
          obj.splice(i, 1);
          return null;
        });
      case "sort":
        return method((_args, kwargs) => {
          const sorted = sortWithKey(rt, [...obj], kwargs);
          obj.length = 0;
          obj.push(...sorted);
          return null;
        });
      case "reverse":
        return method(() => {
          obj.reverse();
          return null;
        });
      case "count":
        return method(
          (args) => obj.filter((x) => pyEqual(x, args[0] ?? null)).length,
        );
      case "index":
        return method((args) => {
          const i = obj.findIndex((x) => pyEqual(x, args[0] ?? null));
          if (i < 0) throw err("ValueError", "列表里找不到这个值");
          return i;
        });
      case "copy":
        return method(() => [...obj]);
      case "clear":
        return method(() => {
          obj.length = 0;
          return null;
        });
    }
  }
  if (obj instanceof PyDict) {
    switch (name) {
      case "get":
        return method((args) => {
          const entry = obj.map.get(dictKey(args[0] ?? null));
          return entry ? entry.value : (args[1] ?? null);
        });
      case "setdefault":
        return method((args) => {
          const k = dictKey(args[0] ?? null);
          const entry = obj.map.get(k);
          if (entry) return entry.value;
          const v = args[1] ?? null;
          obj.map.set(k, { key: args[0] ?? null, value: v });
          return v;
        });
      case "keys":
        return method(() => [...obj.map.values()].map((e) => e.key));
      case "values":
        return method(() => [...obj.map.values()].map((e) => e.value));
      case "items":
        return method(() =>
          [...obj.map.values()].map((e) => new PyTuple([e.key, e.value])),
        );
      case "update":
        return method((args) => {
          const other = args[0];
          if (other instanceof PyDict)
            for (const e of other.map.values())
              obj.map.set(dictKey(e.key), e);
          return null;
        });
      case "pop":
        return method((args) => {
          const k = dictKey(args[0] ?? null);
          const entry = obj.map.get(k);
          if (!entry) {
            if (args[1] !== undefined) return args[1];
            throw err("KeyError", "字典里没有这个键");
          }
          obj.map.delete(k);
          return entry.value;
        });
    }
  }
  if (obj instanceof PySet) {
    switch (name) {
      case "add":
        return method((args) => {
          obj.map.set(dictKey(args[0] ?? null), args[0] ?? null);
          return null;
        });
      case "discard":
        return method((args) => {
          obj.map.delete(dictKey(args[0] ?? null));
          return null;
        });
      case "remove":
        return method((args) => {
          if (!obj.map.delete(dictKey(args[0] ?? null)))
            throw err("KeyError", "集合里没有这个元素");
          return null;
        });
      case "union":
        return method((args) =>
          binOp("|", obj, new PySet(iterableItems(args[0] ?? []))),
        );
      case "intersection":
        return method((args) =>
          binOp("&", obj, new PySet(iterableItems(args[0] ?? []))),
        );
      case "difference":
        return method((args) =>
          binOp("-", obj, new PySet(iterableItems(args[0] ?? []))),
        );
      case "issubset":
        return method((args) => {
          const other = new PySet(iterableItems(args[0] ?? []));
          return [...obj.map.keys()].every((k) => other.map.has(k));
        });
      case "copy":
        return method(() => new PySet([...obj.map.values()]));
      case "clear":
        return method(() => {
          obj.map.clear();
          return null;
        });
    }
  }
  if (obj instanceof PyFile) {
    const content = () => obj.rt.files.get(obj.name) ?? "";
    switch (name) {
      case "read":
        return method(() => {
          const text = content().slice(obj.pos);
          obj.pos = content().length;
          return text;
        });
      case "readlines":
        return method(() => {
          const text = content().slice(obj.pos);
          obj.pos = content().length;
          if (text === "") return [];
          const lines = text.split("\n");
          return lines.map((line, i) =>
            i < lines.length - 1 ? line + "\n" : line,
          ).filter((line) => line !== "");
        });
      case "readline":
        return method(() => {
          const text = content();
          if (obj.pos >= text.length) return "";
          const nl = text.indexOf("\n", obj.pos);
          const end = nl < 0 ? text.length : nl + 1;
          const line = text.slice(obj.pos, end);
          obj.pos = end;
          return line;
        });
      case "write":
        return method((args) => {
          const text = pyStr(args[0] ?? "");
          obj.rt.files.set(obj.name, content() + text);
          return text.length;
        });
      case "writelines":
        return method((args) => {
          const text = iterableItems(args[0] ?? []).map(pyStr).join("");
          obj.rt.files.set(obj.name, content() + text);
          return null;
        });
      case "close":
        return method(() => {
          obj.closed = true;
          return null;
        });
    }
  }
  throw err(
    "AttributeError",
    `${typeName(obj)} 没有「${name}」这个方法，检查拼写（比如 split 不要写成 spilt，sort 不要写成 sirt）`,
  );
}

function callValue(
  rt: Runtime,
  scope: Scope,
  fn: Value,
  args: Value[],
  kwargs: Map<string, Value>,
): Value {
  if (fn instanceof PyBuiltin) return fn.fn(args, kwargs);
  if (fn instanceof PyLambda) {
    const child = new Scope(fn.env);
    fn.params.forEach((name, i) => {
      if (i < args.length) child.set(name, args[i] as Value);
      else if (kwargs.has(name)) child.set(name, kwargs.get(name) as Value);
      else throw err("TypeError", `lambda 少给了参数「${name}」`);
    });
    return evalExpr(rt, child, fn.body);
  }
  if (fn instanceof PyFunction) {
    if (++rt.depth > 200)
      throw err("RecursionError", "函数自己调用自己太多次了，检查递归有没有停下来的条件");
    try {
      const child = new Scope(fn.env);
      const starParam = fn.params.find((x) => x.star === 1);
      const kwParam = fn.params.find((x) => x.star === 2);
      const normal = fn.params.filter((x) => !x.star);
      const positional = normal.filter((x) => !x.kwOnly);
      normal.forEach((param) => {
        const i = positional.indexOf(param);
        if (i >= 0 && i < args.length) child.set(param.name, args[i] as Value);
        else if (kwargs.has(param.name))
          child.set(param.name, kwargs.get(param.name) as Value);
        else if (param.def) child.set(param.name, evalExpr(rt, fn.env, param.def));
        else
          throw err(
            "TypeError",
            `调用 ${fn.name}() 时少给了参数「${param.name}」`,
          );
      });
      if (args.length > positional.length && !starParam)
        throw err(
          "TypeError",
          `${fn.name}() 只需要 ${positional.length} 个参数，你给了 ${args.length} 个`,
        );
      if (starParam)
        child.set(starParam.name, new PyTuple(args.slice(positional.length)));
      if (kwParam) {
        const d = new PyDict();
        for (const [k, v] of kwargs)
          if (!normal.some((x) => x.name === k))
            d.map.set(dictKey(k), { key: k, value: v });
        child.set(kwParam.name, d);
      }
      try {
        execStmts(rt, child, fn.body);
      } catch (signal) {
        if (signal instanceof ReturnSignal) return signal.value;
        throw signal;
      }
      return null;
    } finally {
      rt.depth--;
    }
  }
  void scope;
  throw err(
    "TypeError",
    `${typeName(fn)} 不能当函数调用，检查是不是变量名和函数名弄混了，或者少写了括号`,
  );
}

function pyRound(x: number, ndigits?: number): Value {
  if (ndigits === undefined) {
    // Python rounds half to even
    const floor = Math.floor(x);
    const diff = x - floor;
    if (diff < 0.5) return floor;
    if (diff > 0.5) return floor + 1;
    return floor % 2 === 0 ? floor : floor + 1;
  }
  const factor = 10 ** ndigits;
  const scaled = x * factor;
  const floor = Math.floor(scaled);
  const diff = scaled - floor;
  let rounded: number;
  if (diff < 0.5 - 1e-9) rounded = floor;
  else if (diff > 0.5 + 1e-9) rounded = floor + 1;
  else rounded = floor % 2 === 0 ? floor : floor + 1;
  return new PyFloat(rounded / factor);
}

function makeBuiltins(rt: Runtime, global: Scope): void {
  const add = (name: string, fn: BuiltinFn) =>
    global.set(name, new PyBuiltin(name, fn));

  add("print", (args, kwargs) => {
    const sep = kwargs.has("sep") ? pyStr(kwargs.get("sep") as Value) : " ";
    const end = kwargs.has("end") ? pyStr(kwargs.get("end") as Value) : "\n";
    rt.write(args.map(pyStr).join(sep) + end);
    return null;
  });
  add("input", () => rt.readInput());
  add("int", (args) => {
    const v = args[0] ?? 0;
    if (typeof v === "string") {
      const text = v.trim();
      if (!/^[+-]?[0-9]+$/.test(text))
        throw err(
          "ValueError",
          `int() 没法把「${v}」转成整数：它要是纯数字字符串，比如 int("12")；带小数点的要用 float()`,
        );
      return parseInt(text, 10);
    }
    if (isNum(v)) return Math.trunc(toNum(v));
    throw err("TypeError", `int() 不能转换 ${typeName(v)}`);
  });
  add("float", (args) => {
    const v = args[0] ?? 0;
    if (typeof v === "string") {
      const n = Number(v.trim());
      if (v.trim() === "" || Number.isNaN(n))
        throw err("ValueError", `float() 没法把「${v}」转成小数`);
      return new PyFloat(n);
    }
    if (isNum(v)) return new PyFloat(toNum(v));
    throw err("TypeError", `float() 不能转换 ${typeName(v)}`);
  });
  add("str", (args) => (args.length === 0 ? "" : pyStr(args[0] as Value)));
  add("bool", (args) => truthy(args[0] ?? null));
  add("len", (args) => {
    const v = args[0] ?? null;
    if (typeof v === "string") return [...v].length;
    if (Array.isArray(v)) return v.length;
    if (v instanceof PyTuple) return v.items.length;
    if (v instanceof PyDict) return v.map.size;
    if (v instanceof PySet) return v.map.size;
    throw err("TypeError", `${typeName(v)} 没有长度，len() 只能用在字符串、列表、字典、集合上`);
  });
  add("abs", (args) => {
    const v = args[0] ?? 0;
    return numResult(Math.abs(toNum(v)), isFloatVal(v));
  });
  add("round", (args) =>
    pyRound(
      toNum(args[0] ?? 0),
      args[1] === undefined ? undefined : Math.trunc(toNum(args[1])),
    ),
  );
  add("sorted", (args, kwargs) =>
    sortWithKey(rt, iterableItems(args[0] ?? []), kwargs),
  );
  add("reversed", (args) => iterableItems(args[0] ?? []).reverse());
  add("sum", (args) => {
    let total = 0;
    let fl = false;
    for (const item of iterableItems(args[0] ?? [])) {
      total += toNum(item);
      if (isFloatVal(item)) fl = true;
    }
    if (args[1] !== undefined) total += toNum(args[1]);
    return numResult(total, fl);
  });
  const minMax = (wantMax: boolean): BuiltinFn => (args, kwargs) => {
    const items =
      args.length === 1 ? iterableItems(args[0] as Value) : args;
    if (items.length === 0)
      throw err("ValueError", "空列表没有最大/最小值");
    const keyFn = kwargs.get("key");
    const keyOf = (item: Value) =>
      keyFn && keyFn !== null
        ? callValue(rt, global, keyFn, [item], new Map())
        : item;
    let best = items[0] as Value;
    let bestKey = keyOf(best);
    for (const item of items.slice(1)) {
      const k = keyOf(item);
      const c = pyCompare(k, bestKey);
      if (wantMax ? c > 0 : c < 0) {
        best = item;
        bestKey = k;
      }
    }
    return best;
  };
  add("min", minMax(false));
  add("max", minMax(true));
  add("range", (args) => {
    const nums = args.map((a) => Math.trunc(toNum(a)));
    let start = 0;
    let stop = 0;
    let step = 1;
    if (nums.length === 1) stop = nums[0] ?? 0;
    else if (nums.length >= 2) {
      start = nums[0] ?? 0;
      stop = nums[1] ?? 0;
      step = nums[2] ?? 1;
    }
    if (step === 0) throw err("ValueError", "range 的步长不能是 0");
    const out: Value[] = [];
    if (step > 0) for (let i = start; i < stop; i += step) out.push(i);
    else for (let i = start; i > stop; i += step) out.push(i);
    if (out.length > 100000) throw err("ValueError", "range 范围太大了");
    return out;
  });
  add("list", (args) =>
    args.length === 0 ? [] : iterableItems(args[0] as Value),
  );
  add("tuple", (args) =>
    new PyTuple(args.length === 0 ? [] : iterableItems(args[0] as Value)),
  );
  add("dict", () => new PyDict());
  add("set", (args) =>
    new PySet(args.length ? iterableItems(args[0] as Value) : []),
  );
  add("open", (args) => {
    const name = pyStr(args[0] ?? "");
    const mode = args[1] ? pyStr(args[1]) : "r";
    if (mode.includes("w")) rt.files.set(name, "");
    else if (mode.includes("a") && !rt.files.has(name)) rt.files.set(name, "");
    else if (!rt.files.has(name))
      throw err(
        "FileNotFoundError",
        `找不到文件「${name}」：先用 open("${name}", "w") 写过，或者检查文件名拼写`,
      );
    return new PyFile(rt, name, mode);
  });
  add("enumerate", (args) => {
    const start = args[1] === undefined ? 0 : Math.trunc(toNum(args[1]));
    return iterableItems(args[0] ?? []).map(
      (item, i) => new PyTuple([start + i, item]),
    );
  });
  add("zip", (args) => {
    const lists = args.map((a) => iterableItems(a));
    const n = Math.min(...lists.map((l) => l.length));
    const out: Value[] = [];
    for (let i = 0; i < n; i++)
      out.push(new PyTuple(lists.map((l) => l[i] as Value)));
    return out;
  });
  add("chr", (args) => String.fromCodePoint(Math.trunc(toNum(args[0] ?? 0))));
  add("ord", (args) => {
    const s = pyStr(args[0] ?? "");
    return s.codePointAt(0) ?? 0;
  });
  add("type", (args) => new PyType(typeName(args[0] ?? null)));
  add("eval", (args) => {
    const text = pyStr(args[0] ?? "");
    const parser = new ExprParser(tokenize(text, 0), 0);
    return evalExpr(rt, global, parser.parseExpr());
  });
  add("map", (args) => {
    const fn = args[0] ?? null;
    return iterableItems(args[1] ?? []).map((item) =>
      callValue(rt, global, fn, [item], new Map()),
    );
  });
  add("filter", (args) => {
    const fn = args[0] ?? null;
    return iterableItems(args[1] ?? []).filter((item) =>
      fn === null
        ? truthy(item)
        : truthy(callValue(rt, global, fn, [item], new Map())),
    );
  });
}

function mathModule(): PyModule {
  const gcd = (a: number, b: number): number => {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const attrs = new Map<string, Value>([
    ["pi", new PyFloat(Math.PI)],
    ["e", new PyFloat(Math.E)],
    [
      "gcd",
      new PyBuiltin("gcd", (args) =>
        gcd(toNum(args[0] ?? 0), toNum(args[1] ?? 0)),
      ),
    ],
    [
      "lcm",
      new PyBuiltin("lcm", (args) => {
        const a = Math.trunc(toNum(args[0] ?? 0));
        const b = Math.trunc(toNum(args[1] ?? 0));
        return a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b);
      }),
    ],
    [
      "prod",
      new PyBuiltin("prod", (args) => {
        let total = 1;
        let fl = false;
        for (const item of iterableItems(args[0] ?? [])) {
          total *= toNum(item);
          if (isFloatVal(item)) fl = true;
        }
        return numResult(total, fl);
      }),
    ],
    [
      "sqrt",
      new PyBuiltin("sqrt", (args) => new PyFloat(Math.sqrt(toNum(args[0] ?? 0)))),
    ],
    [
      "floor",
      new PyBuiltin("floor", (args) => Math.floor(toNum(args[0] ?? 0))),
    ],
    [
      "ceil",
      new PyBuiltin("ceil", (args) => Math.ceil(toNum(args[0] ?? 0))),
    ],
    [
      "fabs",
      new PyBuiltin("fabs", (args) =>
        new PyFloat(Math.abs(toNum(args[0] ?? 0))),
      ),
    ],
    [
      "pow",
      new PyBuiltin("pow", (args) =>
        new PyFloat(toNum(args[0] ?? 0) ** toNum(args[1] ?? 0)),
      ),
    ],
  ]);
  return new PyModule(attrs);
}

function execStmts(rt: Runtime, scope: Scope, stmts: Stmt[]) {
  for (const stmt of stmts) {
    rt.tick();
    try {
      execStmt(rt, scope, stmt);
    } catch (e) {
      if (e instanceof PyError && e.line === 0) e.line = stmt.line;
      throw e;
    }
  }
}

function execStmt(rt: Runtime, scope: Scope, stmt: Stmt) {
  switch (stmt.t) {
    case "expr":
      evalExpr(rt, scope, stmt.e);
      return;
    case "assign": {
      const value = evalExpr(rt, scope, stmt.value);
      for (const target of stmt.targets)
        assignTarget(rt, scope, target, value);
      return;
    }
    case "aug": {
      const current =
        stmt.target.t === "name"
          ? evalExpr(rt, scope, { t: "name", name: stmt.target.name })
          : stmt.target.t === "index"
            ? indexInto(
                evalExpr(rt, scope, stmt.target.obj),
                evalExpr(rt, scope, stmt.target.idx),
              )
            : (() => {
                throw err("SyntaxError", "这种写法不能用 += 这类简写");
              })();
      const rhs = evalExpr(rt, scope, stmt.value);
      if (stmt.op === "+" && Array.isArray(current) && Array.isArray(rhs)) {
        current.push(...rhs);
        return;
      }
      if (current instanceof PySet && rhs instanceof PySet && ["|", "&", "-", "^"].includes(stmt.op)) {
        const next = binOp(stmt.op, current, rhs) as PySet;
        current.map = next.map;
        return;
      }
      const next = binOp(stmt.op, current, rhs);
      assignTarget(rt, scope, stmt.target, next);
      return;
    }
    case "if":
      for (const branch of stmt.branches) {
        if (branch.test === null || truthy(evalExpr(rt, scope, branch.test))) {
          execStmts(rt, scope, branch.body);
          return;
        }
      }
      return;
    case "for": {
      const items = iterableItems(evalExpr(rt, scope, stmt.iter));
      let broke = false;
      for (const item of items) {
        rt.tick();
        assignTarget(rt, scope, stmt.target, item);
        try {
          execStmts(rt, scope, stmt.body);
        } catch (signal) {
          if (signal instanceof BreakSignal) {
            broke = true;
            break;
          }
          if (signal instanceof ContinueSignal) continue;
          throw signal;
        }
      }
      if (!broke) execStmts(rt, scope, stmt.els);
      return;
    }
    case "while": {
      let broke = false;
      while (truthy(evalExpr(rt, scope, stmt.test))) {
        rt.tick();
        try {
          execStmts(rt, scope, stmt.body);
        } catch (signal) {
          if (signal instanceof BreakSignal) {
            broke = true;
            break;
          }
          if (signal instanceof ContinueSignal) continue;
          throw signal;
        }
      }
      if (!broke) execStmts(rt, scope, stmt.els);
      return;
    }
    case "def":
      scope.set(
        stmt.name,
        new PyFunction(stmt.name, stmt.params, stmt.body, scope),
      );
      return;
    case "return":
      throw new ReturnSignal(
        stmt.value ? evalExpr(rt, scope, stmt.value) : null,
      );
    case "break":
      throw new BreakSignal();
    case "continue":
      throw new ContinueSignal();
    case "pass":
      return;
    case "global":
      for (const name of stmt.names) scope.globalNames.add(name);
      return;
    case "with": {
      const value = evalExpr(rt, scope, stmt.expr);
      if (stmt.target) scope.set(stmt.target, value);
      try {
        execStmts(rt, scope, stmt.body);
      } finally {
        if (value instanceof PyFile) value.closed = true;
      }
      return;
    }
    case "try": {
      let pending: unknown = null;
      let hasPending = false;
      let failed = false;
      try {
        try {
          execStmts(rt, scope, stmt.body);
        } catch (e) {
          if (e instanceof PyError) {
            const handler = stmt.handlers.find(
              (h) =>
                h.types === null ||
                h.types.includes(e.kind) ||
                h.types.includes("Exception"),
            );
            if (!handler) throw e;
            failed = true;
            if (handler.name) scope.set(handler.name, e.message);
            execStmts(rt, scope, handler.body);
          } else throw e;
        }
        if (!failed && stmt.els.length > 0) execStmts(rt, scope, stmt.els);
      } catch (e) {
        pending = e;
        hasPending = true;
      }
      if (stmt.fin.length > 0) execStmts(rt, scope, stmt.fin);
      if (hasPending) throw pending;
      return;
    }
    case "import": {
      if (stmt.module !== "math")
        throw err(
          "ModuleNotFoundError",
          `这里先只支持 import math，「${stmt.module}」这个模块在刷题里用不上`,
        );
      const mod = mathModule();
      if (stmt.names) {
        for (const name of stmt.names) {
          const v = mod.attrs.get(name);
          if (v === undefined)
            throw err("ImportError", `math 里没有「${name}」，检查拼写`);
          scope.set(name, v);
        }
      } else scope.set("math", mod);
      return;
    }
  }
}

export function runPython(code: string, stdin: string): PyRunResult {
  const rt = new Runtime(stdin);
  try {
    if (code.trim() === "")
      return {
        ok: false,
        output: "",
        error: { line: 1, kind: "Empty", message: "代码还是空的，先写几行再提交" },
      };
    const program = new BlockParser(logicalLines(code)).parseProgram();
    const global = new Scope();
    makeBuiltins(rt, global);
    execStmts(rt, global, program);
    return { ok: true, output: rt.output };
  } catch (e) {
    if (e instanceof PyError)
      return {
        ok: false,
        output: rt.output,
        error: { line: e.line || 1, kind: e.kind, message: e.message },
      };
    if (e instanceof BreakSignal || e instanceof ContinueSignal)
      return {
        ok: false,
        output: rt.output,
        error: {
          line: 1,
          kind: "SyntaxError",
          message: "break / continue 只能写在 for 或 while 循环里面",
        },
      };
    if (e instanceof ReturnSignal)
      return {
        ok: false,
        output: rt.output,
        error: {
          line: 1,
          kind: "SyntaxError",
          message: "return 只能写在 def 函数里面；不在函数里想输出结果用 print()",
        },
      };
    return {
      ok: false,
      output: rt.output,
      error: {
        line: 1,
        kind: "Error",
        message: "程序出错了，检查一下写法再试",
      },
    };
  }
}

export function normalizeOutput(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .trim();
}

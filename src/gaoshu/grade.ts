// 填空判题：数值等价容错。支持分数 1/3、小数 0.3333、pi/π、e、
// sqrt(2)/√2、ln(2)、乘方 ^、隐式乘法 2pi / 3sqrt(2) / (1/2)pi，
// 以及上标 e²/2⁻¹、俗分数 ½、全角数字字母等 Unicode 等价写法。
// 表达式类答案（带 x 的）走 accept 列表归一化精确匹配。

const SUPERSCRIPT: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-',
};
const VULGAR: Record<string, string> = {
  '½': '(1/2)', '¼': '(1/4)', '¾': '(3/4)', '⅓': '(1/3)',
  '⅔': '(2/3)', '⅙': '(1/6)', '⅚': '(5/6)', '⅛': '(1/8)',
};

export function expandUnicodeMath(s: string): string {
  return s
    .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (run) => `^${[...run].map((ch) => SUPERSCRIPT[ch] ?? '').join('')}`)
    .replace(/[½¼¾⅓⅔⅙⅚⅛]/g, (ch) => VULGAR[ch] ?? ch);
}

export function normalizeText(s: string): string {
  return delatex(expandUnicodeMath(s))
    .replace(/\s+/g, '')
    .replace(/\$/g, '')
    .replace(/，/g, ',')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/＋/g, '+')
    .replace(/－/g, '-')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .toLowerCase();
}


// LaTeX 写法归一：\dfrac{1}{2} / \tfrac{1}{2} / \dfrac {1} {2}（带空格）
// / \frac12 / \pi / e^{-1} / 12\pi / \sqrt{2} / \left( \right) 与普通写法
// 1/2 / pi / e^(-1) / 12pi / sqrt(2) 等价判分，考生照题面公式抄也能判对；
// 未约分形（2/4、\dfrac{2}{4}、24pi/2）靠数值等价判对。
export function delatex(s: string): string {
  let out = s;
  for (let i = 0; i < 6; i++) {
    const next = out
      .replace(/\\[dt]?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '(($1)/($2))')
      .replace(/\\[dt]?frac\s*(\d)\s*(\d)/g, '(($1)/($2))')
      .replace(/\\sqrt\s*\{([^{}]+)\}/g, 'sqrt($1)')
      .replace(/\\sqrt\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)');
    if (next === out) break;
    out = next;
  }
  return out
    .replace(/\\pi/g, 'pi')
    .replace(/\\infty/g, 'inf')
    .replace(/\\left|\\right/g, '')
    .replace(/\\[,;:! ]/g, '')
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .replace(/\{([^{}]+)\}/g, '($1)');
}

// 安全数值表达式求值（递归下降，不用 eval）
export function evalNumeric(input: string): number | null {
  let src = delatex(expandUnicodeMath(input))
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\s+/g, '')
    .replace(/\$/g, '')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/＋/g, '+')
    .replace(/－/g, '-')
    .toLowerCase();
  src = src.replace(/sqrt(\d+(?:\.\d+)?)/g, 'sqrt($1)');
  if (!src || src.length > 500 || /\d\s+\d/.test(input)) return null;
  // 百分号
  if (src.endsWith('%')) src = `(${src.slice(0, -1)})/100`;
  let pos = 0;
  const peek = () => src[pos] ?? '';
  function parseExpr(): number {
    let v = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = src[pos++];
      const rhs = parseTerm();
      v = op === '+' ? v + rhs : v - rhs;
    }
    return v;
  }
  function parseTerm(): number {
    let v = parseUnary();
    for (;;) {
      if (peek() === '*' || peek() === '/') {
        const op = src[pos++];
        const rhs = parseUnary();
        v = op === '*' ? v * rhs : v / rhs;
      } else if (peek() === '(' || /[a-z]/.test(peek())) {
        // 隐式乘法：2pi、3sqrt(2)、2(1+1)
        v = v * parseUnary();
      } else break;
    }
    return v;
  }
  // 乘方比一元负号优先，指数从右结合。-2^2 = -4，2^-2 = 1/4。
  function parseUnary(): number {
    if (peek() === '+' || peek() === '-') {
      const negative = src[pos++] === '-';
      const arg = parseUnary();
      return negative ? -arg : arg;
    }
    const v = parseAtom();
    if (peek() !== '^') return v;
    pos++;
    return Math.pow(v, parseUnary());
  }
  function parseAtom(): number {
    if (peek() === '(') {
      pos++;
      const v = parseExpr();
      if (peek() !== ')') throw new Error('paren');
      pos++;
      return v;
    }
    const num = /^[0-9]*\.?[0-9]+/.exec(src.slice(pos));
    if (num) {
      pos += num[0].length;
      return parseFloat(num[0]);
    }
    const word = /^[a-z]+/.exec(src.slice(pos));
    if (word) {
      const w = word[0];
      pos += w.length;
      if (w === 'pi') return Math.PI;
      if (w === 'inf' || w === 'infinity') return Infinity;
      if (w === 'e') return Math.E;
      if (w === 'sqrt' || w === 'ln' || w === 'log' || w === 'exp' || w === 'abs') {
        if (peek() !== '(') throw new Error('fn');
        pos++;
        const v = parseExpr();
        if (peek() !== ')') throw new Error('paren');
        pos++;
        if (w === 'sqrt') return Math.sqrt(v);
        if (w === 'ln') return Math.log(v);
        if (w === 'log') return Math.log10(v);
        if (w === 'exp') return Math.exp(v);
        return Math.abs(v);
      }
      throw new Error('word');
    }
    throw new Error('atom');
  }
  try {
    const v = parseExpr();
    if (pos !== src.length || Number.isNaN(v)) return null;
    return v;
  } catch {
    return null;
  }
}

export function gradeFill(input: string, answer: string, accept?: string[]): boolean {
  const given = input.trim();
  if (!given) return false;
  if (given.length > 500 || /\d\s+\d/.test(given)) return false;
  const norm = normalizeText(given);
  const candidates = [answer, ...(accept ?? [])];
  for (const cand of candidates) {
    if (evalNumeric(cand) === null && normalizeText(cand) === norm) return true;
  }
  const gv = evalNumeric(given);
  if (gv === null) return false;
  for (const cand of candidates) {
    const cv = evalNumeric(cand);
    if (cv === null) continue;
    const tol = Math.max(1e-9, Math.abs(cv) * 2e-4);
    if (gv === cv) return true;
    if (Number.isFinite(gv) && Number.isFinite(cv) && Math.abs(gv - cv) <= tol) return true;
  }
  return false;
}

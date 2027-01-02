// 高数固定模拟卷的共用构造器：题目与刷题题库分开存放，不进关卡进度、
// 不进错题本。每套 20 题 100 分：选择 10×3 + 填空 5×4 + 计算大题
// 5×10（大题手写/打字作答，交卷后对照分步解答自评，与手写综合卷
// 同一套判分方式）。五套共用同一张考点蓝图，题目互不重复。
// verify 是 sympy 验算式「左边|右边」，出题自检用，不展示。
import { r, type Q } from '../gaoshu/data/types';

export { r };

export interface MathPaper {
  id: string;
  title: string;
  focus: string;
  questions: Q[];
}

// 正确答案位置打散：每套 10 道选择，A/B/C/D 各 2~3 个，固定种子洗牌
// 避免 ABCD 循环规律。解析引用选项时用 {{opt:原序号}} 占位（序号是
// 出题顺序的下标），构造时按旋转后的实际位置换成字母，避免解析写
// 「前三项/第四条」与旋转后选项顺序对不上。
function answerTargets(paper: number): number[] {
  const targets: number[] = [];
  for (let i = 0; i < 4; i++) {
    const count = 2 + (i === (paper - 1) % 4 || i === paper % 4 ? 1 : 0);
    for (let k = 0; k < count; k++) targets.push(i);
  }
  let s = (paper * 2246822519) >>> 0;
  for (let i = targets.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((s / 4294967296) * (i + 1));
    const tmp = targets[i] as number;
    targets[i] = targets[j] as number;
    targets[j] = tmp;
  }
  return targets;
}
const TARGETS = [1, 2, 3, 4, 5].map(answerTargets);

// 填空等价写法：判分走 gradeFill 的数值等价（分数/小数/pi/π/e/sqrt/
// LaTeX \frac、\dfrac、e^{-1}、12\pi、带空格与未约分形都能互认），
// 这里再为每道填空显式补齐等价 accept 列表，两科 50 道填空无一遗漏，
// 导出复审时也能逐题核对（每条 accept 都经 gradeFill 实测判对）。
// 生成规则：整数补小数形；分数补 \frac/\dfrac 形、括号形、带空格形、
// 未约分形（分子分母同乘 2）与有限小数形；pi 补 π、\pi、$..\pi$、
// 带空格与显式乘号形，pi 分数另补 \dfrac{\pi}{n} 与未约分形；
// e 的幂补 e^{..}、** 与 exp() 形，e^(-1) 另补 e^{-1} 与 \dfrac{1}{e}；
// n/e 补 \dfrac{n}{e} 与 ne^{-1} 形；文字答案原样保留。
export function equivalentAccepts(answer: string, accept?: string[]): string[] {
  const out = new Set<string>(accept ?? []);
  const add = (s: string) => {
    if (s && s !== answer) out.add(s);
  };
  const frac = /^(-?\d+)\/(\d+)$/.exec(answer);
  if (frac) {
    const a = Number(frac[1]);
    const b = Number(frac[2]);
    add(a < 0 ? `-\\frac{${-a}}{${b}}` : `\\frac{${a}}{${b}}`);
    add(a < 0 ? `-\\dfrac{${-a}}{${b}}` : `\\dfrac{${a}}{${b}}`);
    if (a < 0) add(`\\dfrac{${a}}{${b}}`);
    add(`(${a})/(${b})`);
    add(`${a} / ${b}`);
    // 未约分形：分子分母同乘 2（2/4、\dfrac{2}{4} 与 1/2 等价）
    add(`${2 * a}/${2 * b}`);
    add(`\\dfrac{${2 * a}}{${2 * b}}`);
    // 分母只含因子 2、5 时小数是有限的，补精确小数形（1/2 -> 0.5）
    let d = b;
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    if (d === 1) add(String(a / b));
  } else if (/^-?\d+$/.test(answer)) {
    add(`${answer}.0`);
    if (!answer.startsWith('-') && answer !== '0') add(`+${answer}`);
  }
  if (answer.includes('pi')) {
    add(answer.replace(/pi/g, 'π'));
    add(answer.replace(/(\d)pi/g, '$1*pi'));
    add(answer.replace(/(\d)pi/g, '$1π'));
    // LaTeX 形：12\pi、\pi/4，以及照题面抄的 $12\pi$
    const latexPi = answer.replace(/pi/g, '\\pi');
    add(latexPi);
    add(`$${latexPi}$`);
    // 带空格形：12 pi、pi / 4
    add(answer.replace(/(\d)pi/g, '$1 pi').replace(/\//g, ' / '));
    const piFrac = /^pi\/(\d+)$/.exec(answer);
    if (piFrac) {
      const n = Number(piFrac[1]);
      add(`(1/${n})pi`);
      add(`\\frac{\\pi}{${n}}`);
      add(`\\dfrac{\\pi}{${n}}`);
      // 未约分形：2pi/8 与 pi/4 等价
      add(`2pi/${2 * n}`);
      add(`\\dfrac{2\\pi}{${2 * n}}`);
    }
    const piCoef = /^(\d+)pi$/.exec(answer);
    if (piCoef) {
      // 未约分形：24pi/2 与 12pi 等价
      add(`${2 * Number(piCoef[1])}pi/2`);
      add(`\\dfrac{${2 * Number(piCoef[1])}\\pi}{2}`);
    }
  }
  if (answer === 'e') {
    add('exp(1)');
    add('e^{1}');
  }
  const ePow = /^(\d*)e\^\((-?\d+)\)$/.exec(answer) ?? /^(\d*)e\^(-?\d+)$/.exec(answer);
  if (ePow) {
    const coef = ePow[1] ?? '';
    const exp = ePow[2] ?? '';
    add(`${coef}e**${exp}`);
    add(`${coef}e^{${exp}}`);
    add(coef ? `${coef}*exp(${exp})` : `exp(${exp})`);
    if (coef) {
      add(`${coef}exp(${exp})`);
      add(`${coef} e^${exp}`);
    }
    if (!coef && exp === '-1') {
      add('1/e');
      add('1 / e');
      add('\\dfrac{1}{e}');
      add('$e^{-1}$');
    }
  }
  const overE = /^(\d+)\/e$/.exec(answer);
  if (overE) {
    add(`${overE[1]}e^(-1)`);
    add(`${overE[1]}e^{-1}`);
    add(`\\dfrac{${overE[1]}}{e}`);
    add(`${overE[1]} / e`);
    add(`${overE[1]}*exp(-1)`);
    add(`${overE[1]}exp(-1)`);
  }
  if (out.size === 0) out.add(answer);
  return [...out];
}

export function makeMathHelpers(prefix: string, subjectLabel: string) {
  const id = (paper: number, n: number) => `${prefix}${paper}-${String(n).padStart(2, '0')}`;
  return {
    mc(
      paper: number, n: number, lv: number, kp: string, title: string,
      stem: string, options: string[], answer: number, explain: string, verify?: string,
    ): Q {
      const target = TARGETS[paper - 1]?.[n - 1] ?? answer;
      const rotated = options.slice();
      rotated.splice(target, 0, ...rotated.splice(answer, 1));
      // 解析里的 {{opt:原序号}} 按旋转后的实际位置换成选项字母
      const order = options.map((_, i) => i);
      order.splice(target, 0, ...order.splice(answer, 1));
      const explainAligned = explain.replace(/\{\{opt:(\d)\}\}/g, (_m, d: string) =>
        'ABCD'[order.indexOf(Number(d))] ?? '?',
      );
      return {
        id: id(paper, n), lv, kind: 'choice', title, stem,
        options: rotated, answer: target, explain: explainAligned, kp,
        src: `${subjectLabel}固定卷 ${paper}`, opt: true, verify,
      };
    },
    mf(
      paper: number, n: number, lv: number, kp: string, title: string,
      stem: string, answer: string, explain: string, verify?: string, accept?: string[],
    ): Q {
      return {
        id: id(paper, n), lv, kind: 'fill', title, stem,
        answer, accept: equivalentAccepts(answer, accept), explain, kp,
        src: `${subjectLabel}固定卷 ${paper}`, opt: true, verify,
      };
    },
    mb(
      paper: number, n: number, lv: number, kp: string, title: string,
      stem: string, answer: string, explain: string,
      steps: [number, string][], verify?: string,
    ): Q {
      return {
        id: id(paper, n), lv, kind: 'big', title, stem,
        answer, explain, kp,
        steps: steps.map(([points, text]) => ({ points, text })),
        src: `${subjectLabel}固定卷 ${paper}`, opt: true, verify,
      };
    },
  };
}

export const paperPoints = (q: Q) => (q.kind === 'choice' ? 3 : q.kind === 'fill' ? 4 : 10);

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
// 避免 ABCD 循环规律。解析不引用选项字母，旋转不影响解析。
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
// LaTeX \frac 都能互认），这里再为每道填空显式补齐等价 accept 列表，
// 两科 50 道填空无一遗漏，导出复审时也能逐题核对。
// 生成规则：整数补小数形；分数补 LaTeX 形、括号形与有限小数形；
// pi 补 π 与显式乘号形；e 的幂补 ** 与 exp() 形；文字答案原样保留。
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
    add(`(${a})/(${b})`);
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
    const piFrac = /^pi\/(\d+)$/.exec(answer);
    if (piFrac) {
      add(`(1/${piFrac[1]})pi`);
      add(`\\frac{\\pi}{${piFrac[1]}}`);
    }
  }
  if (answer === 'e') add('exp(1)');
  const ePow = /^(\d*)e\^\((-?\d+)\)$/.exec(answer) ?? /^(\d*)e\^(-?\d+)$/.exec(answer);
  if (ePow) {
    const coef = ePow[1] ?? '';
    const exp = ePow[2] ?? '';
    add(`${coef}e**${exp}`);
    add(coef ? `${coef}*exp(${exp})` : `exp(${exp})`);
    if (coef) add(`${coef}exp(${exp})`);
    if (!coef && exp === '-1') add('1/e');
  }
  const overE = /^(\d+)\/e$/.exec(answer);
  if (overE) {
    add(`${overE[1]}e^(-1)`);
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
      return {
        id: id(paper, n), lv, kind: 'choice', title, stem,
        options: rotated, answer: target, explain, kp,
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

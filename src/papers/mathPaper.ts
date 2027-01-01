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
        answer, accept, explain, kp,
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

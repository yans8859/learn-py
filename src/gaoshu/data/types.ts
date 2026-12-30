// 题库数据结构。题面/选项/解析里 $...$ 是 LaTeX，渲染时走 KaTeX；
// 解析第一行以「套路：」开头，其余每行一步。
export type Kind = "choice" | "fill" | "step" | "big";

export interface Q {
  id: string;
  lv: number;
  kind: Kind;
  title: string;
  stem: string;
  options?: string[];
  /** choice/step: 正确选项下标；fill: 标准答案；big: 最终结论一句话 */
  answer: number | string;
  /** fill 的等价写法（归一化后精确匹配），表达式类答案用 */
  accept?: string[];
  /** big 整道大题的分步标准解答：每步标分值，总分 10，用户逐项自评 */
  steps?: { points: number; text: string }[];
  explain: string;
  kp: string; // 知识点 id
  src: string; // 题型来源标注
  opt?: boolean; // 选做
  /** sympy 验算式 "左边|右边"，出题自检用，不展示 */
  verify?: string;
}

interface Raw {
  title: string;
  stem: string;
  options?: string[];
  answer: number | string;
  accept?: string[];
  steps?: { points: number; text: string }[];
  explain: string;
  kp: string;
  src: string;
  opt?: boolean;
  verify?: string;
}

const counters = new Map<number, number>();
function mk(lv: number, kind: Kind, r: Raw): Q {
  const n = (counters.get(lv) ?? 0) + 1;
  counters.set(lv, n);
  return { id: `g${lv}-${String(n).padStart(2, "0")}`, lv, kind, ...r };
}

export const c = (lv: number, r: Raw) => mk(lv, "choice", r);
export const f = (lv: number, r: Raw) => mk(lv, "fill", r);
export const s = (lv: number, r: Raw) => mk(lv, "step", r);
// 整道大题：id 显式给（不占 mk 计数器，原题 id 永不移位），
// opt 恒为 true —— 不计必做分母、不进模拟考抽题，单独统计完成数。
export const b = (lv: number, id: string, r: Raw): Q => ({
  id, lv, kind: "big", ...r, opt: true,
});

export interface Level {
  lv: number;
  name: string;
  sub: string;
  goal: string;
}

export const LEVELS: Level[] = [
  { lv: 1, name: "极限与连续入门", sub: "等价无穷小 · 洛必达 · 重要极限", goal: "先认型：0/0、∞/∞、1^∞，再选工具" },
  { lv: 2, name: "导数与微分", sub: "求导法则 · 隐函数 · 参数方程", goal: "导数概念题是薄弱区，这关把概念钉死" },
  { lv: 3, name: "导数应用", sub: "极值 · 拐点 · 渐近线 · 零点", goal: "极值拐点没练过，这关多出题补齐" },
  { lv: 4, name: "中值定理", sub: "罗尔 · 拉格朗日 · 柯西 · 证明套路", goal: "证明题先构造辅助函数，再套定理" },
  { lv: 5, name: "不定积分", sub: "换元 · 分部 · 有理函数拆项", goal: "凑微分认得出，+C 不能漏" },
  { lv: 6, name: "定积分计算", sub: "对称性 · 区间再现 · 变上限", goal: "奇偶先行，换元必换限" },
  { lv: 7, name: "定积分应用", sub: "面积 · 体积 · 弧长", goal: "你练得最透的一章，压轴常客保持手感" },
  { lv: 8, name: "反常积分与麦克劳林", sub: "p 标尺 · 六个展开", goal: "近年明显加重的两个点，背熟标尺和展开" },
  { lv: 9, name: "期末综合模拟", sub: "按历年卷结构混排", goal: "客观题拼概念速度，解答题拼套路完整" },
];

// LaTeX 字符串用 r`...` 写，省得双写反斜杠。注意转译器会把模板字面量里的
// 非 ASCII 字符在 raw 部分转成 \uXXXX，String.raw 会原样返回那串字面量，
// 所以这里把 \uXXXX 解码回原字符（LaTeX 里没有 \u 开头的命令，安全）。
export function r(strings: TemplateStringsArray, ...vals: unknown[]): string {
  return String.raw(strings, ...vals).replace(/\\u([0-9a-fA-F]{4})/g, (_, h: string) =>
    String.fromCharCode(parseInt(h, 16)),
  );
}

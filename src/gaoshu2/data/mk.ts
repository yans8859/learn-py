// 高数下题库构造：题型结构与高数上共用（Q），id 前缀 h 与高数上 g 分开，
// 进度按 id 存、两边永不串。$...$ 是 LaTeX，解析第一行「套路：」开头。
import type { Kind, Level, Q } from "../../gaoshu/data/types";
export { r } from "../../gaoshu/data/types";
export type { Q, Level };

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
  return { id: `h${lv}-${String(n).padStart(2, "0")}`, lv, kind, ...r };
}

export const c = (lv: number, r: Raw) => mk(lv, "choice", r);
export const f = (lv: number, r: Raw) => mk(lv, "fill", r);
export const s = (lv: number, r: Raw) => mk(lv, "step", r);
// 整道大题：id 显式给（不占计数器），opt 恒 true，不计必做分母。
export const b = (lv: number, id: string, r: Raw): Q => ({
  id, lv, kind: "big", ...r, opt: true,
});

export const LEVELS2: Level[] = [
  { lv: 1, name: "微分方程", sub: "可分离 · 一阶线性 · 二阶常系数", goal: "先认型再套公式，通解带常数个数等于阶数" },
  { lv: 2, name: "向量与空间解析几何", sub: "数量积向量积 · 平面直线 · 曲面", goal: "法向量和方向向量先抓出来，方程就出来了" },
  { lv: 3, name: "多元函数微分", sub: "偏导 · 全微分 · 梯度 · 极值", goal: "偏导就是把别的变量当常数，其余全是套路" },
  { lv: 4, name: "重积分", sub: "二重积分 · 极坐标 · 三重积分", goal: "先画区域定限，对称和极坐标先想一遍" },
  { lv: 5, name: "曲线积分与曲面积分", sub: "格林 · 高斯 · 斯托克斯", goal: "封闭曲线曲面先想三大公式，别硬算" },
  { lv: 6, name: "级数与幂级数展开", sub: "敛散判别 · 收敛域 · 求和函数", goal: "判别先看通项，幂级数先求半径再查端点" },
];

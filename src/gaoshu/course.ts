// 学科配置：高数上 / 高数下共用同一套界面（App/Practice/Exam），
// 区别只在题库、知识库、关卡和服务端进度表，全部收在这里。
import { api } from "../api";
import type { Subject } from "../sharedSettings";
import { BANK, byId } from "./data/bank";
import { ARTICLES, type Article } from "./data/knowledge";
import { LEVELS, type Level, type Q } from "./data/types";
import { BANK2, byId2 } from "../gaoshu2/data/bank2";
import { ARTICLES2 } from "../gaoshu2/data/knowledge2";
import { LEVELS2 } from "../gaoshu2/data/mk";
import { GAOSHU_PAPERS, gaoshuPaperQuestions } from "../papers/gaoshuPapers";
import { GAOSHU2_PAPERS, gaoshu2PaperQuestions } from "../papers/gaoshu2Papers";
import type { MathPaper } from "../papers/mathPaper";
import type { State } from "./store";

type AttemptArgs = Parameters<typeof api.recordGaoshuAttempt>[0];
type FavArgs = Parameters<typeof api.setGaoshuFavorite>[0];
type ExamArgs = Parameters<typeof api.recordGaoshuExam>[0];
type ImportArgs = Parameters<typeof api.importGaoshuState>[0];

export interface Course {
  subject: Extract<Subject, "gaoshu" | "gaoshu2">;
  label: string;
  bank: Q[];
  byId: Map<string, Q>;
  // 固定模拟卷（每科 5 套）：题目不在 bank 里，关卡进度/错题本/搜索
  // 只认 byId；考试与报告用 examById 查题（题库 + 固定卷）。
  papers: MathPaper[];
  examById: Map<string, Q>;
  articles: Article[];
  levels: Level[];
  heroSubs: string[];
  hues: number[];
  stage: (lv: number) => string;
  cheatId: string;
  cheatDesc: string;
  searchHint: string;
  examSub: string;
  about: string;
  backupApp: string;
  queryKey: string;
  getState: () => Promise<State>;
  recordAttempt: (args: AttemptArgs) => Promise<{ ok: true }>;
  setFavorite: (args: FavArgs) => Promise<{ ok: true }>;
  recordExam: (args: ExamArgs) => Promise<{ ok: true }>;
  reset: () => Promise<{ ok: true }>;
  importState: (args: ImportArgs) => Promise<{ ok: true }>;
}

export const COURSE_UP: Course = {
  subject: "gaoshu",
  label: "高数上",
  bank: BANK,
  byId,
  papers: GAOSHU_PAPERS,
  examById: new Map([...byId, ...gaoshuPaperQuestions.map((q) => [q.id, q] as const)]),
  articles: ARTICLES,
  levels: LEVELS,
  heroSubs: [
    "等价无穷小与洛必达", "求导法则与隐函数", "极值拐点与渐近线",
    "罗尔与拉格朗日", "换元与分部积分", "对称性与区间再现",
    "面积体积与弧长", "p 标尺与六个展开", "按历年卷结构混排",
  ],
  hues: [214, 167, 260, 26, 186, 225, 344, 265, 37],
  stage: (lv) => (lv <= 4 ? "基础篇" : lv < 9 ? "进阶篇" : "实战篇"),
  cheatId: "cheatsheet",
  cheatDesc: "等价无穷小表 · 麦克劳林六展开 · 求导积分表 · p 积分标尺 · 奇偶四句话 · 面积体积弧长公式",
  searchHint: "搜知识点，如 等价无穷小、p 标尺、渐近线…",
  examSub: "随机卷按历年卷结构抽题，另有 5 套固定卷按套记分",
  about:
    "题型依据历年卷（13-14 到 2025-2026 秋季期末 A 卷）整合的 31 类题型，题目为改数字改面的同型题；你平时练过的定积分应用、区间再现、估值夹逼等同类题嵌在对应关里。",
  backupApp: "gao-shu-ling-ji-chu-shua-ti",
  queryKey: "gaoshu-state",
  getState: () => api.getGaoshuState({}),
  recordAttempt: (args) => api.recordGaoshuAttempt(args),
  setFavorite: (args) => api.setGaoshuFavorite(args),
  recordExam: (args) => api.recordGaoshuExam(args),
  reset: () => api.resetGaoshu({}),
  importState: (args) => api.importGaoshuState(args),
};

export const COURSE_DOWN: Course = {
  subject: "gaoshu2",
  label: "高数下",
  bank: BANK2,
  byId: byId2,
  papers: GAOSHU2_PAPERS,
  examById: new Map([...byId2, ...gaoshu2PaperQuestions.map((q) => [q.id, q] as const)]),
  articles: ARTICLES2,
  levels: LEVELS2,
  heroSubs: [
    "可分离与二阶常系数", "法向量与方向向量", "偏导梯度与极值",
    "极坐标与三重积分", "格林高斯斯托克斯", "敛散判别与收敛域",
  ],
  hues: [214, 167, 260, 186, 344, 37],
  stage: (lv) => (lv <= 2 ? "基础篇" : lv <= 4 ? "进阶篇" : "实战篇"),
  cheatId: "cheatsheet2",
  cheatDesc: "微分方程认型 · 梯度方向导数 · 重积分坐标 · 格林高斯斯托克斯 · 级数判别 · 展开式收敛域",
  searchHint: "搜知识点，如 积分因子、梯度、格林公式、收敛域…",
  examSub: "随机卷按期末卷结构抽题，另有 5 套固定卷按套记分",
  about:
    "下册六章：微分方程、向量与空间解析几何、多元函数微分、重积分、曲线积分与曲面积分、级数与幂级数展开（到函数的幂级数展开为止）。题目为按各章常考题型改数字改面的同型题，与高数上防冷门小包的微分方程擦边题不重复；麦克劳林展开在下册按幂级数展开讲清收敛域。",
  backupApp: "gao-shu-xia-ling-ji-chu-shua-ti",
  queryKey: "gaoshu2-state",
  getState: () => api.getGaoshu2State({}),
  recordAttempt: (args) => api.recordGaoshu2Attempt(args),
  setFavorite: (args) => api.setGaoshu2Favorite(args),
  recordExam: (args) => api.recordGaoshu2Exam(args),
  reset: () => api.resetGaoshu2({}),
  importState: (args) => api.importGaoshu2State(args),
};

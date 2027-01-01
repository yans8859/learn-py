import { studyStorage } from '../starlight/storage';
import { bank, byId, examById, shuffle, typeOf } from './bank';
import { PYTHON_PAPERS } from '../papers/pythonPapers';
export const KEY = 'penguin.python.v7';
export const today = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return today(d);
}
export const fresh = () => ({
  version: 7,
  theme: 'clear',
  motion: 'auto',
  mapList: false,
  goal: 5,
  font: 15,
  history: {},
  days: {},
  drafts: {},
  notes: {},
  stars: [],
  seeds: {},
  exam: null,
  report: null,
  // 固定模拟卷历次成绩：[{ paperId, score, date, duration, results }]
  // 与随机模拟考的 report 分开，固定卷交卷不写 history/错题本。
  fixedHistory: [],
});
export function load() {
  try {
    const data = studyStorage.getItem(KEY) || studyStorage.getItem('penguin.python.v6');
    return data ? restore(data) : fresh();
  } catch {
    return fresh();
  }
}
export function record(db, p, ok, help = false, date = Date.now()) {
  const id = p.id,
    old = db.history[id] || { n: 0, wins: 0, misses: 0 },
    day = today(new Date(date));
  const h = {
    n: old.n + 1,
    wins: old.wins + Number(ok),
    misses: old.misses + Number(!ok),
    lastWrong: ok ? old.lastWrong : date,
    streak:
      ok && !help
        ? Math.min(5, (old.streak || 0) + Number(!old.streak || day !== today(new Date(old.date))))
        : 0,
    ok,
    help: ok && help,
    assisted: !!(old.assisted || old.help || (ok && help)),
    date,
  };
  const done = [...new Set([...(db.days[day] || []), id])];
  return { ...db, days: { ...db.days, [day]: done }, history: { ...db.history, [id]: h } };
}
export const isDone = (h) => !!(h?.ok && !h.help);
export const redo = (h) => !!h && !isDone(h);
export const seed = () => 1 + Math.floor(Math.random() * 99999);
// 期末结构（2026-12-31 用户告知）：25 道单选 + 5 道编程，编程五类各一道。
// 编程题按核心考点归入五类，每类抽一道；try/except、文件读写、航站牌
// 格式校验不属于这五类，不进模拟考抽题池（题库本身不动，平时照常刷）。
export const EXAM_CATS = ['基础数据类型', '选择', '循环', '函数', '组合数据类型'];
export const PROGRAM_POOLS = {
  // int/float/str 的基本运算、拆数字、字符串基本处理与格式化
  基础数据类型: [
    'p-two-sum',
    'p-digit-product',
    'p-digit-sum',
    'p-digit-count',
    'p-reverse-string',
    'ice-p3',
    'p-hex-filter',
    'v6-3',
    'p-map-avg2',
    'v6-6',
    'p9-digit-chinese',
  ],
  // if/elif 分段与判断型（回文、素数、在不在）
  选择: ['p-odd-even', 'p-grade', 'v6-1', 'ice-p1', 'p-palindrome', 'p-prime', 'p-find-flag'],
  // for/while 累加、计数、数列与逐字遍历
  循环: [
    'p-sum-n',
    'p-countdown',
    'p-print-line',
    'p-square-sum',
    'p-sum-until-zero',
    'v6-2',
    'p-factorial',
    'p-fib',
    'p-count-positive',
    'ice-p4',
    'p-char-count',
  ],
  // 定义函数、参数、return 与递归（含原题 my_sum / func / makeForm）
  函数: [
    'p-function-sum',
    'p-function-prime',
    'p-func-default-args',
    'p-recursion-fact',
    'p9-my-sum',
    'p9-dot-product',
    'p9-make-form',
  ],
  // 列表、字典、集合、元组式的组合数据处理
  组合数据类型: [
    'p-even-filter',
    'p-avg-filter',
    'p-max-min',
    'p-dict-count',
    'v6-4',
    'p-matrix-row-sum',
    'v6-5',
    'p-comp-squares',
    'p-comp-even-square',
    'p-builtins-stats',
    'p-top3',
    'p-filter-count',
    'p-sort-by-len',
    'p-dedup-sorted',
    'p-join-replace',
    'p-common-set',
    'p-best-student',
    'p-rank-enumerate',
    'v6-7',
    'p-word-freq-sort',
    'ice-p7',
    'p-zip-report',
    'p-matrix-transpose',
    'p-exam-combo',
    'p9-judge-scores',
    'p9-judge-scores-space',
  ],
};
export const catOfProgram = (id) => EXAM_CATS.find((cat) => PROGRAM_POOLS[cat].includes(id)) || null;
// 单选每题 2 分（25×2=50），编程每题 10 分（5×10=50），满分 100。
// 旧版 10 题卷的报告仍按每题 10 分算，历史成绩不缩水。
export function examScore(results) {
  if (results.length !== 30) return results.filter((x) => x.ok).length * 10;
  return results.reduce(
    (sum, x) => sum + (x.ok ? (examById[x.id]?.kind === 'program' ? 10 : 2) : 0),
    0,
  );
}
export function newExam(duration) {
  // 25 道单选：只抽选择题（不含找错/填空），按关卡题量比例分层，
  // 同一考点最多 2 道，避免一张卷子全是字符串方法。
  const pool = bank.filter((p) => !p.optional && typeOf(p) === '选择');
  const byLevel = new Map();
  for (const p of pool) byLevel.set(p.level, [...(byLevel.get(p.level) || []), p]);
  const quotas = [...byLevel.entries()].map(([level, list]) => {
    const exact = (25 * list.length) / pool.length;
    return { level, list: shuffle(list, seed()), n: Math.floor(exact), frac: exact % 1 };
  });
  let left = 25 - quotas.reduce((sum, q) => sum + q.n, 0);
  for (const q of [...quotas].sort((a, b) => b.frac - a.frac)) {
    if (!left) break;
    q.n++;
    left--;
  }
  const picked = [],
    skipped = [],
    patternCount = {};
  for (const q of quotas)
    for (const p of q.list) {
      if (picked.filter((x) => x.level === q.level).length >= q.n) break;
      if ((patternCount[p.patternId] || 0) >= 2) {
        skipped.push(p);
        continue;
      }
      patternCount[p.patternId] = (patternCount[p.patternId] || 0) + 1;
      picked.push(p);
    }
  const rest = shuffle(
    [...skipped, ...pool.filter((x) => !picked.includes(x) && !skipped.includes(x))],
    seed(),
  ).sort((a, b) => Number((patternCount[a.patternId] || 0) >= 2) - Number((patternCount[b.patternId] || 0) >= 2));
  for (const p of rest) {
    if (picked.length >= 25) break;
    if (!picked.includes(p)) {
      patternCount[p.patternId] = (patternCount[p.patternId] || 0) + 1;
      picked.push(p);
    }
  }
  const choices = shuffle(picked.slice(0, 25), seed()).map((p) => p.id);
  const programs = EXAM_CATS.map(
    (cat) =>
      shuffle(
        PROGRAM_POOLS[cat].filter((id) => byId[id]?.kind === 'program' && !byId[id].optional),
        seed(),
      )[0],
  );
  return {
    ids: [...choices, ...programs],
    cats: [...choices.map(() => null), ...EXAM_CATS],
    answers: {},
    duration,
    until: Date.now() + 60000 * duration,
    at: 0,
  };
}
// 固定模拟卷：整套题目固定不变（25 单选 + 5 编程五类各一），与随机
// 抽题的模拟考并存。paperId 标记是哪一套，成绩按套记录在 fixedHistory。
export function newFixedExam(paperId, duration) {
  const paper = PYTHON_PAPERS.find((p) => p.id === paperId);
  if (!paper) return newExam(duration);
  return {
    ids: [...paper.choices.map((q) => q.id), ...paper.programs.map((q) => q.id)],
    cats: [...paper.choices.map(() => null), ...EXAM_CATS],
    answers: {},
    duration,
    until: Date.now() + 60000 * duration,
    at: 0,
    paperId,
  };
}
export function finish(db) {
  const exam = db.exam;
  if (!exam) return db;
  let d = db;
  const results = exam.ids.map((id, i) => {
    const a = exam.answers[id];
    const ok = !!a?.ok;
    // 固定卷题目不在刷题题库里，交卷不写 history/错题本/每日计数，
    // 只记这一套的成绩；随机模拟考照旧逐题记进度。
    if (!exam.paperId) d = record(d, byId[id], ok);
    return { id, ok, answered: !!a, text: a?.text || '', cat: exam.cats?.[i] || catOfProgram(id) };
  });
  const report = {
    results,
    date: Date.now(),
    duration: exam.duration,
    ...(exam.paperId ? { paperId: exam.paperId } : {}),
  };
  if (!exam.paperId) return { ...d, exam: null, report };
  const entry = {
    paperId: exam.paperId,
    score: examScore(results),
    date: report.date,
    duration: exam.duration,
    results,
  };
  return {
    ...d,
    exam: null,
    report,
    fixedHistory: [...(d.fixedHistory || []), entry].slice(-100),
  };
}
function string(v, max = 50000) {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
const valid = (id) => typeof id === 'string' && Object.hasOwn(byId, id);
// 考试/报告里的题目可以是固定卷题目（不在题库 byId 里）；进度、收藏、
// 每日计数仍只认题库题目，固定卷不会混进错题本。
const validExam = (id) => typeof id === 'string' && Object.hasOwn(examById, id);
const validPaper = (id) => PYTHON_PAPERS.some((p) => p.id === id);
const plain = (v) => v && typeof v === 'object' && !Array.isArray(v);
export function restore(text) {
  const src = JSON.parse(text);
  let d = fresh();
  if (Array.isArray(src?.attempts) && ![6, 7].includes(src.version)) {
    let imported = 0;
    for (const a of src.attempts)
      if (valid(a.problemId) && typeof a.correct === 'boolean') {
        d = record(
          d,
          byId[a.problemId],
          a.correct,
          !!a.viewedSolution,
          Date.parse(a.createdAt) || Date.now(),
        );
        imported++;
      }
    if (!imported) throw Error('没有可匹配的作答记录');
    return d;
  }
  if (
    ![6, 7].includes(src?.version) ||
    !plain(src.history) ||
    !plain(src.days) ||
    !plain(src.drafts) ||
    !Array.isArray(src.stars)
  )
    throw Error('文件格式不匹配');
  if (['auto', 'off'].includes(src.motion)) d.motion = src.motion;
  d.mapList = !!src.mapList;
  d.stars = [...new Set(src.stars.filter(valid))];
  if (['clear', 'paper', 'blocks', 'night'].includes(src.theme)) d.theme = src.theme;
  if ([3, 5, 10, 15, 20].includes(src.goal)) d.goal = src.goal;
  if ([14, 15, 16, 18, 20].includes(src.font)) d.font = src.font;
  for (const p of bank) {
    const k = p.id,
      h = src.history[k];
    if (h) {
      if (
        ![h.n, h.wins, h.misses].every((x) => Number.isSafeInteger(x) && x >= 0) ||
        h.n !== h.wins + h.misses ||
        typeof h.ok !== 'boolean' ||
        !Number.isFinite(new Date(h.date).getTime())
      )
        throw Error('进度数据损坏');
      d.history[k] = {
        n: h.n,
        wins: h.wins,
        misses: h.misses,
        lastWrong: Number.isFinite(h.lastWrong)
          ? h.lastWrong
          : h.ok
            ? undefined
            : new Date(h.date).getTime(),
        ok: h.ok,
        date: new Date(h.date).getTime(),
        help: !!h.help,
        assisted: !!(h.assisted || h.help),
        streak: Number.isSafeInteger(h.streak)
          ? Math.max(0, Math.min(5, h.streak))
          : Number(h.ok && !h.help),
      };
    }
    if (typeof src.notes?.[k] === 'string') d.notes[k] = string(src.notes[k], 3000);
    const s = src.seeds?.[k];
    if (Number.isInteger(s) && s >= 0 && s <= 100000) d.seeds[k] = s;
  }
  for (const [k, v] of Object.entries(src.drafts))
    if (k === 'lab' || k === 'lab:input' || validExam(k.split(':')[0])) d.drafts[k] = string(v);
  for (const [k, v] of Object.entries(src.days))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) d.days[k] = [...new Set(v.filter(valid))];
  const e = src.exam;
  // 新卷 30 题；旧版 10 题卷若正考到一半，恢复后照常考完，不丢进度。
  if (
    e &&
    Array.isArray(e.ids) &&
    [10, 30].includes(e.ids.length) &&
    new Set(e.ids).size === e.ids.length &&
    e.ids.every(validExam) &&
    Number.isFinite(e.until) &&
    Number.isInteger(e.at) &&
    e.at >= 0 &&
    e.at < e.ids.length
  ) {
    d.exam = {
      ids: e.ids,
      cats: e.ids.map((id, i) =>
        EXAM_CATS.includes(e.cats?.[i]) ? e.cats[i] : catOfProgram(id),
      ),
      until: e.until,
      duration: Number(e.duration) || 60,
      at: e.at,
      answers: {},
      ...(validPaper(e.paperId) ? { paperId: e.paperId } : {}),
    };
    if (Array.isArray(e.marked)) d.exam.marked = e.ids.filter((id) => e.marked.includes(id));
    for (const id of e.ids)
      if (e.answers?.[id]) {
        const a = e.answers[id];
        d.exam.answers[id] = {
          text: string(a.text),
          ok: a.ok === true,
          choice: Number.isInteger(a.choice) ? a.choice : null,
        };
      }
  }
  const cleanResults = (results) =>
    results.map((r) => ({
      id: r.id,
      ok: !!r.ok,
      answered: !!r.answered,
      text: string(r.text),
      cat: EXAM_CATS.includes(r.cat) ? r.cat : catOfProgram(r.id),
    }));
  if (
    Array.isArray(src.report?.results) &&
    [10, 30].includes(src.report.results.length) &&
    src.report.results.every((r) => validExam(r.id))
  ) {
    d.report = {
      date: Number(src.report.date) || Date.now(),
      duration: Number(src.report.duration) || 60,
      results: cleanResults(src.report.results),
      ...(validPaper(src.report.paperId) ? { paperId: src.report.paperId } : {}),
    };
  }
  if (Array.isArray(src.fixedHistory)) {
    d.fixedHistory = src.fixedHistory
      .filter(
        (h) =>
          validPaper(h?.paperId) &&
          Number.isFinite(h.score) &&
          Array.isArray(h.results) &&
          h.results.length === 30 &&
          h.results.every((r) => validExam(r.id)),
      )
      .slice(-100)
      .map((h) => ({
        paperId: h.paperId,
        score: h.score,
        date: Number(h.date) || Date.now(),
        duration: Number(h.duration) || 60,
        results: cleanResults(h.results),
      }));
  }
  return d;
}
export function download(name, text, mime = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.download = name;
  a.href = url;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

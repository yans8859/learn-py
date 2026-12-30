import { bank, byId, shuffle, typeOf } from './bank';
export const KEY = 'penguin.python.v7';
export const today = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join(
    '-',
  );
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
});
export function load() {
  try {
    const data = localStorage.getItem(KEY) || localStorage.getItem('penguin.python.v6');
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
    date,
  };
  const done = [...new Set([...(db.days[day] || []), id])];
  return { ...db, days: { ...db.days, [day]: done }, history: { ...db.history, [id]: h } };
}
export const isDone = (h) => !!(h?.ok && !h.help);
export const redo = (h) => !!h && !isDone(h);
export const seed = () => 1 + Math.floor(Math.random() * 99999);
// 期末结构卷：25 单选 + 5 编程（五类各一）。编程按考点分池，
// 池大小 基础11/选择7/循环11/函数7/组合26；try/file/判题系统题不入池。
export const EXAM_CATS = ['基础数据类型', '选择', '循环', '函数', '组合数据类型'];
const CAT_PATTERNS = {
  基础数据类型: ['io-basics', 'digit-extract', 'reverse', 'filter-chars'],
  选择: ['branch', 'max-min', 'flag', 'prime'],
  循环: ['for-range', 'input-until-zero', 'while-break', 'count', 'split-int', 'factorial', 'fibonacci'],
  函数: ['function', 'func-adv', 'recursion', 'sort-key-lambda'],
  组合数据类型: [
    'char-count',
    'dict-count',
    'matrix',
    'map-filter',
    'comprehension',
    'builtins',
    'slice-adv',
    'fstring-format',
    'set-ops',
    'str-methods',
    'dict-adv',
    'enumerate-zip',
    'matrix-comp',
  ],
};
export function examCatOf(p) {
  if (p.id === 'p-builtins-stats') return '函数'; // 内置函数统计归函数类
  for (const cat of EXAM_CATS) if (CAT_PATTERNS[cat].includes(p.patternId)) return cat;
  return null;
}
export function newExam(duration) {
  // 单选：只抽必做选择题，按关卡分层轮抽、同考点最多 2 道。
  const pool = bank.filter((p) => !p.optional && typeOf(p) === '选择');
  const byLevel = new Map();
  for (const p of pool) {
    if (!byLevel.has(p.level)) byLevel.set(p.level, []);
    byLevel.get(p.level).push(p);
  }
  for (const [lv, list] of byLevel) byLevel.set(lv, shuffle(list, seed()));
  const picked = [],
    patternCount = {};
  let progressed = true;
  while (picked.length < 25 && progressed) {
    progressed = false;
    for (const lv of [...byLevel.keys()].sort((a, b) => a - b)) {
      if (picked.length >= 25) break;
      const list = byLevel.get(lv);
      const idx = list.findIndex((p) => (patternCount[p.patternId] || 0) < 2);
      if (idx < 0) continue;
      const [p] = list.splice(idx, 1);
      picked.push(p);
      patternCount[p.patternId] = (patternCount[p.patternId] || 0) + 1;
      progressed = true;
    }
  }
  const cats = {};
  const programIds = EXAM_CATS.map((cat) => {
    const options = shuffle(
      bank.filter((p) => !p.optional && p.kind === 'program' && examCatOf(p) === cat),
      seed(),
    );
    cats[options[0].id] = cat;
    return options[0].id;
  });
  return {
    ids: [...picked.map((p) => p.id), ...programIds],
    cats,
    answers: {},
    duration,
    until: Date.now() + 60000 * duration,
    at: 0,
  };
}
export function examScore(results) {
  if (results.length === 30)
    return (
      results.slice(0, 25).filter((x) => x.ok).length * 2 +
      results.slice(25).filter((x) => x.ok).length * 10
    );
  return results.filter((x) => x.ok).length * 10; // 旧版 10 题卷
}
export function finish(db) {
  const exam = db.exam;
  if (!exam) return db;
  let d = db;
  const results = exam.ids.map((id) => {
    const a = exam.answers[id];
    const ok = !!a?.ok;
    d = record(d, byId[id], ok);
    return { id, ok, answered: !!a, text: a?.text || '' };
  });
  return {
    ...d,
    exam: null,
    report: { results, cats: exam.cats || {}, date: Date.now(), duration: exam.duration },
  };
}
function string(v, max = 50000) {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
const valid = (id) => typeof id === 'string' && Object.hasOwn(byId, id);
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
    if (k === 'lab' || k === 'lab:input' || valid(k.split(':')[0])) d.drafts[k] = string(v);
  for (const [k, v] of Object.entries(src.days))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) d.days[k] = [...new Set(v.filter(valid))];
  const e = src.exam;
  if (
    e &&
    Array.isArray(e.ids) &&
    [10, 30].includes(e.ids.length) &&
    new Set(e.ids).size === e.ids.length &&
    e.ids.every(valid) &&
    Number.isFinite(e.until) &&
    Number.isInteger(e.at) &&
    e.at >= 0 &&
    e.at < e.ids.length
  ) {
    d.exam = {
      ids: e.ids,
      cats: plain(e.cats)
        ? Object.fromEntries(
            Object.entries(e.cats).filter(([k, v]) => valid(k) && EXAM_CATS.includes(v)),
          )
        : {},
      until: e.until,
      duration: Number(e.duration) || 60,
      at: e.at,
      answers: {},
    };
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
  if (
    Array.isArray(src.report?.results) &&
    [10, 30].includes(src.report.results.length) &&
    src.report.results.every((r) => valid(r.id))
  ) {
    d.report = {
      date: Number(src.report.date) || Date.now(),
      duration: Number(src.report.duration) || 60,
      cats: plain(src.report.cats)
        ? Object.fromEntries(
            Object.entries(src.report.cats).filter(([k, v]) => valid(k) && EXAM_CATS.includes(v)),
          )
        : {},
      results: src.report.results.map((r) => ({
        id: r.id,
        ok: !!r.ok,
        answered: !!r.answered,
        text: string(r.text),
      })),
    };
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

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
  theme: 'night',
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
export function newExam(duration) {
  const choices = (kind, n) =>
    shuffle(
      bank.filter((p) => !p.optional && typeOf(p) === kind),
      seed(),
    )
      .slice(0, n)
      .map((p) => p.id);
  return {
    ids: [
      ...choices('选择', 5),
      ...choices('找错', 2),
      ...choices('填空', 1),
      ...shuffle(
        bank.filter((p) => !p.optional && p.kind === 'program' && p.level <= 6),
        seed(),
      )
        .slice(0, 1)
        .map((p) => p.id),
      ...shuffle(
        bank.filter((p) => p.strictJudge),
        seed(),
      )
        .slice(0, 1)
        .map((p) => p.id),
    ],
    answers: {},
    duration,
    until: Date.now() + 60000 * duration,
    at: 0,
  };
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
  return { ...d, exam: null, report: { results, date: Date.now(), duration: exam.duration } };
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
    e.ids.length === 10 &&
    new Set(e.ids).size === 10 &&
    e.ids.every(valid) &&
    Number.isFinite(e.until) &&
    Number.isInteger(e.at) &&
    e.at >= 0 &&
    e.at < 10
  ) {
    d.exam = { ids: e.ids, until: e.until, duration: Number(e.duration) || 20, at: e.at, answers: {} };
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
    src.report.results.length === 10 &&
    src.report.results.every((r) => valid(r.id))
  ) {
    d.report = {
      date: Number(src.report.date) || Date.now(),
      duration: Number(src.report.duration) || 20,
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

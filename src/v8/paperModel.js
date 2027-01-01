import { gradeFill } from '../gaoshu/grade';
export const plans = {
  standard: {
    title: '标准卷',
    minutes: 60,
    parts: [
      ['choice', 10, 3],
      ['fill', 5, 4],
      ['step', 5, 10],
    ],
  },
  mixed: {
    title: '手写综合卷',
    minutes: 90,
    parts: [
      ['choice', 8, 3],
      ['fill', 4, 4],
      ['step', 2, 10],
      ['big', 4, 10],
    ],
  },
};
// 固定模拟卷结构：选择 10×3 + 填空 5×4 + 计算大题 5×10 = 100 分，
// 按高校期末卷配比；题目整套固定（course.papers），不从题库抽。
export const FIXED_PLAN = {
  title: '固定卷',
  minutes: 120,
  parts: [
    ['choice', 10, 3],
    ['fill', 5, 4],
    ['big', 5, 10],
  ],
};
export const fixedPoints = (q) => (q.kind === 'choice' ? 3 : q.kind === 'fill' ? 4 : 10);
export function sample(bank, mode) {
  const questions = [];
  for (const [kind, n, points] of plans[mode].parts) {
    const pool = bank.filter((q) => q.kind === kind && (!q.opt || kind === 'big'));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const selected = [],
      levels = new Set();
    const proof = kind === 'big' && pool.find((q) => /证明|求证|试证/.test(q.stem));
    if (proof) {
      selected.push(proof);
      levels.add(proof.lv);
    }
    for (const q of pool)
      if (!levels.has(q.lv) && selected.length < n) {
        selected.push(q);
        levels.add(q.lv);
      }
    for (const q of pool) if (!selected.includes(q) && selected.length < n) selected.push(q);
    for (const q of selected) questions.push({ id: q.id, points });
  }
  return questions;
}
// V7 stores a numeric choice in each report and rotates the right option
// in A–D order. Rebuild that order to display what the learner actually saw.
export function answerForReview(course, item, legacy = false) {
  const q = course.examById.get(item.id);
  const value = String(item.given ?? '');
  if (!value || !q?.options) return { label: value, body: '' };
  if (legacy && /^[0123]$/.test(value)) {
    const idx = course.bank
      .filter((p) => p.options && typeof p.answer === 'number')
      .findIndex((p) => p.id === item.id);
    const options = q.options.slice();
    options.splice(idx % 4, 0, ...options.splice(q.answer, 1));
    return { label: 'ABCD'[Number(value)] + '（原卷）', body: options[Number(value)] };
  }
  return { label: value, body: q.options['ABCD'.indexOf(value)] || '' };
}
export const testKey = (course) => 'sheet:' + course.subject + ':current';
export function newPaper(bank, mode, now = Date.now()) {
  return {
    mode,
    ticket: now + '-' + Math.random().toString(36).slice(2),
    questions: sample(bank, mode),
    answers: {},
    checks: {},
    index: 0,
    started: now,
    until: now + plans[mode].minutes * 60000,
    phase: 'work',
  };
}
export function newFixedPaper(paper, now = Date.now()) {
  return {
    mode: 'fixed',
    paperId: paper.id,
    title: paper.title,
    ticket: now + '-' + Math.random().toString(36).slice(2),
    questions: paper.questions.map((q) => ({ id: q.id, points: fixedPoints(q) })),
    answers: {},
    checks: {},
    index: 0,
    started: now,
    until: now + FIXED_PLAN.minutes * 60000,
    phase: 'work',
  };
}
export function freeze(sheet, now = Date.now()) {
  if (sheet.phase !== 'work') return sheet;
  return {
    ...sheet,
    phase: sheet.mode === 'mixed' || sheet.mode === 'fixed' ? 'mark' : 'ready',
    elapsed: Math.max(0, Math.floor((Math.min(now, sheet.until) - sheet.started) / 1000)),
    index: 0,
  };
}
export function gradeSheet(course, sheet) {
  const items = sheet.questions.map(({ id, points }) => {
    const q = course.examById.get(id),
      raw = sheet.answers[id],
      checks = sheet.checks[id] || [];
    const big = q.kind === 'big',
      given = big ? '' : String(raw ?? '');
    const ok =
      given !== '' &&
      (q.kind === 'fill' ? gradeFill(given, String(q.answer), q.accept) : Number(given) === q.answer);
    const ink = big && (raw?.text?.trim() || raw?.strokes?.some((s) => !s.erase));
    const earned = big
      ? ink
        ? q.steps.reduce((s, t, i) => s + (checks[i] ? t.points : 0), 0)
        : 0
      : ok
        ? points
        : 0;
    const answer = big
      ? ink
        ? '自评 ' + earned + '/10'
        : '未作答'
      : q.kind === 'fill' || given === ''
        ? given
        : 'ABCD'[Number(given)];
    return { id, given: answer, correct: big ? earned >= 8 : ok, earned, points };
  });
  // 固定卷题目不在刷题题库里：只记整卷成绩（按套对比），不写逐题
  // attempts，避免污染正确率/错题本/每日计数。随机卷照旧逐题记。
  const attempts =
    sheet.mode === 'fixed'
      ? []
      : items.map((x) => {
          const q = course.examById.get(x.id);
          return {
            problemId: q.id,
            problemTitle: q.title,
            kind: q.kind,
            answer: x.given,
            correct: x.correct,
            viewedSolution: false,
          };
        });
  const exam = {
    score: items.reduce((s, x) => s + x.earned, 0),
    total: 100,
    questionCount: items.length,
    correctCount: items.filter((x) => x.correct).length,
    secondsUsed: sheet.elapsed,
    detail: JSON.stringify({
      ticket: sheet.ticket,
      mode: sheet.mode,
      ...(sheet.paperId ? { paperId: sheet.paperId, title: sheet.title } : {}),
      items,
    }),
  };
  return { exam, attempts, ticket: sheet.ticket };
}

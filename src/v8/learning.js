import { read, write, mutate, warnStorage } from './storage';
import { todayKey } from '../sharedSettings';

export const labels = { python: 'Python', gaoshu: '高数上', gaoshu2: '高数下' };
export const reasons = [
  '概念没理解',
  '公式或语法',
  '计算失误',
  '审题偏差',
  '思路错误',
  '粗心',
  '完全不会',
];
export const rates = ['完全不会', '有点模糊', '已经会了'];
export const topicOf = (q) => q.kp ?? q.patternId;
export const keyOf = (subject, id) => subject + '.feedback.' + id;
export const historyKey = (subject, id) => 'log:' + subject + ':' + id;
export function logAnswer(subject, id, answer, ok, help, detail = {}) {
  const item = { time: Date.now(), answer: String(answer ?? ''), ok, help, ...detail };
  if (!detail.exam)
    window.dispatchEvent(
      new CustomEvent('polar-answer', { detail: { ...item, subject, id, self: !!detail.draft } }),
    );
  return mutate(historyKey(subject, id), (list) => [item, ...(list || [])]).catch(() => warnStorage());
}
export function dayPlus(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return todayKey(d);
}
export function timeline(attempts) {
  const hs = {};
  for (const a of attempts) {
    const id = a.problemId,
      old = hs[id] ?? { n: 0, wins: 0, misses: 0, streak: 0 };
    const date = Date.parse(a.createdAt) || Date.now(),
      ok = a.correct,
      help = a.viewedSolution;
    const newDay = !old.streak || dayPlus(old.date, 0) !== dayPlus(date, 0);
    hs[id] = {
      n: old.n + 1,
      wins: old.wins + Number(ok),
      misses: old.misses + Number(!ok),
      ok,
      help: ok && help,
      assisted: !!(old.assisted || old.help || (ok && help)),
      date,
      lastWrong: ok ? old.lastWrong : date,
      streak: ok && !help ? Math.min(4, old.streak + Number(newDay)) : 0,
    };
  }
  return hs;
}
export function dueDay(h, assessment) {
  const gap = !h.ok ? 0 : h.help ? 1 : [3, 7, 14, 30][Math.max(0, Math.min(3, (h.streak || 1) - 1))];
  // 记忆反馈只调整当前这一轮。看了解析或做错不能凭自评分跳过独立重做。
  const rate = assessment?.when >= h.date ? assessment.rate : null;
  return dayPlus(
    h.date,
    rate === 0
      ? 0
      : rate === 1
        ? Math.min(1, gap)
        : rate === 2 && h.ok && !h.help
          ? Math.min(30, Math.max(7, gap))
          : gap,
  );
}
// Keep the V8 due dates. A new variant may only fill a spare slot after due questions.
export function schedule(subject, bank, hist, today = todayKey(), lookup = read) {
  const why = {};
  const due = bank
    .filter((q) => hist[q.id])
    .map((q) => {
      const h = hist[q.id],
        assessment = lookup(keyOf(subject, q.id));
      const d = dueDay(h, assessment);
      const cause = reasons.includes(assessment?.reason) ? assessment.reason : '';
      const reason = !h.ok
        ? h.misses > 1
          ? '已错 ' + h.misses + ' 次'
          : '上次答错'
        : h.help
          ? '看过解析，需独立重做'
          : assessment?.when >= h.date && assessment.rate === 0
            ? '标记为完全不会'
            : '间隔复习到期';
      why[q.id] = [reason, cause, d < today ? '已过复习日' : ''].filter(Boolean).join(' · ');
      return { q, d, h };
    })
    .filter((x) => x.d <= today)
    .sort(
      (a, b) =>
        Number(a.h.ok && !a.h.help) - Number(b.h.ok && !b.h.help) ||
        b.h.misses - a.h.misses ||
        a.d.localeCompare(b.d) ||
        a.h.date - b.h.date,
    )
    .map((x) => x.q);
  const list = due.slice(0, 5);
  for (const q of due) {
    if (list.length >= 5) break;
    const h = hist[q.id];
    if (!topicOf(q) || (h.ok && !h.help && !h.misses)) continue;
    const matches = bank.filter((x) => topicOf(x) === topicOf(q) && !hist[x.id] && !list.includes(x));
    const variant = matches.find((x) => x.kind === q.kind) || matches.find((x) => x.kind !== 'big');
    if (variant) {
      why[variant.id] = '同考点变式 · ' + q.title;
      list.push(variant);
    }
  }
  return { due, list, why };
}
export function topics(bank, articles, hist) {
  return articles
    .map((a) => {
      const qs = bank.filter((q) => topicOf(q) === a.id);
      const data = qs.map((q) => hist[q.id]).filter(Boolean);
      const n = data.reduce((t, h) => t + h.n, 0);
      const pct = n ? Math.round((data.reduce((t, h) => t + h.wins, 0) * 100) / n) : null;
      const wrong = data.filter((h) => !h.ok || h.help).length;
      return { a, qs, n, pct, wrong };
    })
    .filter((row) => row.qs.length)
    .sort((x, y) => (x.pct ?? 110) - (y.pct ?? 110) || y.wrong - x.wrong);
}
export function touch(subject, id) {
  write(subject + '.last', id);
}
export function pinKey(subject) {
  return subject + '.pins';
}
export function studyDay(subject) {
  return subject + '.minutes.' + todayKey();
}
export function lastViewed(subject, bank) {
  const last = read(subject + '.last');
  return last ? bank.find((x) => x.id === last) : undefined;
}

import { bank, required } from './bank';
import { today, daysAgo, redo, isDone } from './store';
export const starsFor = (n, max) => (n === max ? 3 : n * 3 >= max * 2 ? 2 : n * 3 >= max ? 1 : 0);
export function awards(db) {
  const rows = required.filter((q) => isDone(db.history[q.id]));
  const levels = Array.from({ length: 9 }, (_, i) => required.filter((q) => q.level === i + 1));
  const count = levels.filter((group) => group.every((p) => isDone(db.history[p.id]))).length;
  const days = Object.keys(db.days).filter((k) => db.days[k].length).length;
  return [
    ['初次启程', '独立答对第一题', rows.length, 1],
    ['修正航线', '独立攻克一道错题', rows.filter((p) => db.history[p.id].misses).length, 1],
    ['代码领航员', '独立通过 5 道编程题', rows.filter((p) => p.kind === 'program').length, 5],
    ['登上冰峰', '完成任意一关', count, 1],
    ['极地常客', '累计学习 7 天', days, 7],
    ['极光探索家', '独立完成全部 9 关', count, 9],
  ];
}
export function reviewPlan(db) {
  const h = db.history;
  const wrong = bank
    .filter((q) => redo(h[q.id]))
    .sort((a, b) => h[b.id].misses - h[a.id].misses || h[a.id].date - h[b.id].date);
  const due = bank
    .filter((q) => {
      const x = h[q.id];
      if (!isDone(x)) return false;
      const gap = [1, 3, 7, 14, 30][Math.max(0, (x.streak || 1) - 1)];
      return today(new Date(x.date)) <= daysAgo(gap);
    })
    .sort((a, b) => h[a.id].date - h[b.id].date);
  return { wrong, due, list: [...wrong, ...due].slice(0, 5) };
}
export function milestone(db, q) {
  if (q.optional || isDone(db.history[q.id])) return null;
  const all = required.filter((p) => p.level === q.level);
  const n = all.filter((p) => isDone(db.history[p.id])).length;
  const a = starsFor(n, all.length),
    b = starsFor(n + 1, all.length);
  if (b === 3) return { text: '第 ' + q.level + ' 关通关 · 三星达成', big: true };
  if (b > a) return { text: '第 ' + q.level + ' 关 · 获得第 ' + b + ' 颗星', big: true };
  const ids = db.days[today()] || [];
  if (ids.length === db.goal - 1 && !ids.includes(q.id))
    return { text: '今日目标达成 · ' + db.goal + ' 题', big: true };
  if (!Object.values(db.history).some(isDone)) return { text: '解锁勋章 · 初次启程', big: false };
  return { text: '', big: false };
}

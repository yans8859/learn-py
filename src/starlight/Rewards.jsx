import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSky } from './Context';
import { Penguin } from './Penguin';
import { grant, awards, badgeDefs, get, put, once } from './model';
import { timeline } from '../v8/learning';
import { todayKey } from '../sharedSettings';
import { chime } from './Audio';

const holidays = {
  '01-01': '新年好',
  '05-01': '劳动节快乐',
  '06-01': '儿童节快乐',
  '10-01': '国庆快乐',
  '12-25': '圣诞快乐',
};
const sharedOnce = (s, k, day) =>
  !['python', 'gaoshu', 'gaoshu2'].some((x) => get(x, 'seen', {})[k] === day) && once(s, k, day);
const typing = () =>
  document.activeElement?.matches('input,textarea,[contenteditable=true]') ||
  document.querySelector('dialog[open]');
export function ShootingStars() {
  return (
    <span className="p-shoot" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} style={{ '--a': i * 51 + 'deg', '--i': i }} />
      ))}
      <b />
      <b />
      <b />
    </span>
  );
}

function dayMap(attempts) {
  const history = {};
  for (const a of attempts) {
    const date = todayKey(new Date(a.createdAt));
    (history[date] ??= new Set()).add(a.problemId);
  }
  return Object.fromEntries(Object.entries(history).map(([d, list]) => [d, list.size]));
}
export function Rewards(props) {
  const { progress, records, dates, bank, goal, count, home } = props;
  const { subject, cfg, hidden, intro, quiet, focus, now } = useSky();
  const muted = hidden || intro || quiet || focus;
  const hist = useMemo(() => progress || timeline(records || []), [progress, records]);
  const days = useMemo(
    () =>
      dates
        ? Object.fromEntries(Object.entries(dates).map(([d, a]) => [d, a.length]))
        : dayMap(records || []),
    [dates, records],
  );
  const levels = useMemo(() => {
    const grouped = {};
    for (const q of bank)
      if (!q.optional && !q.opt) (grouped[q.lv ?? q.level] ??= { req: [] }).req.push(q);
    return Object.values(grouped);
  }, [bank]);
  const day = todayKey(now);
  const live = useRef(),
    pending = useRef(),
    row = useRef(0);
  const [reward, display] = useState(null);
  const available = !muted && cfg.eggs && cfg.companion;
  live.current = { hist, count, available, day };
  useLayoutEffect(() => {
    const answer = ({ detail: d }) => {
      if (d.subject !== subject || d.exam) return;
      const old = live.current;
      const prior = old.hist[d.id];
      pending.current = {
        ...d,
        before: prior?.n || 0,
        countBefore: old.count,
        wasMastered: prior?.ok && !prior.help,
      };
    };
    const hello = () => {
      const { available, day } = live.current;
      if (!available || typing() || !sharedOnce(subject, 'greet', day)) return;
      display({ id: Date.now(), title: '你好呀', action: 'hello', home: true });
    };
    window.addEventListener('polar-answer', answer);
    window.addEventListener('polar-greet', hello);
    return () => {
      window.removeEventListener('polar-answer', answer);
      window.removeEventListener('polar-greet', hello);
    };
  }, [subject]);
  useEffect(() => {
    const previous = get(subject, 'badges', {});
    const { next, fresh } = grant(previous, awards(days, hist, levels));
    const granted = fresh.length && put(subject, 'badges', next);
    const p = pending.current;
    if (!p || !hist[p.id] || hist[p.id].n <= p.before) return;
    pending.current = null;
    if (Date.now() - p.time > 12000) return;
    const level = levels.find((l) => l.req.some((q) => q.id === p.id));
    const passed =
      p.ok && !p.help && !p.wasMastered && level?.req.every((q) => hist[q.id]?.ok && !hist[q.id]?.help);
    row.current = p.ok && !p.help ? row.current + 1 : 0;
    const reached = count >= goal && p.countBefore < goal && sharedOnce(subject, 'goal', day);
    const streak = [3, 5].includes(row.current) && once(subject, 'chain' + row.current, day);
    const complete = granted && fresh.includes(5) && once(subject, 'complete', day);
    if (muted || typing()) return;
    const award = granted && badgeDefs[fresh.at(-1)]?.[0];
    if (granted) chime('medal');
    else if (passed || reached) chime('pass');
    const title = complete
      ? '全部通关，星空已点亮'
      : reached
        ? '今日目标达成'
        : passed
          ? '本关已完成'
          : streak
            ? '连续答对 ' + row.current + ' 题'
            : award
              ? '获得「' + award + '」勋章'
              : '';
    if (!available || !title) return;
    display({
      id: p.time,
      title,
      answer: p.id,
      action: !p.ok ? 'nod' : p.help ? 'good' : 'star',
      complete,
    });
  }, [hist, days, levels, subject, day, goal, count]);
  useEffect(() => {
    if (!home || !available || typing()) return;
    const md = day.slice(5);
    const special =
      cfg.birthday === md
        ? ['birthday', '生日快乐', 'star']
        : holidays[md]
          ? ['holiday', holidays[md], 'wave']
          : now.getHours() >= 23 || now.getHours() < 5
            ? ['midnight', '夜深了，喝口热的', 'drink']
            : null;
    if (special && sharedOnce(subject, special[0], day))
      display({ id: Date.now(), title: special[1], action: special[2], home: true });
  }, [home, available, day, subject, cfg.birthday, now.getHours()]);
  useEffect(() => {
    if (!reward) return;
    if (
      muted ||
      !cfg.eggs ||
      !cfg.companion ||
      (reward.home !== undefined && !home) ||
      (reward.answer && home)
    ) {
      display(null);
      return;
    }
    if (reward.home) window.dispatchEvent(new CustomEvent('polar-scene', { detail: reward }));
    const hide = setTimeout(() => display(null), 4200);
    return () => clearTimeout(hide);
  }, [reward, muted, cfg.eggs, cfg.companion, home]);
  if (!available || !reward) return null;
  const target = reward.home
    ? document.querySelector('.p-hero .p-land')
    : document.querySelector('.p-slot');
  if (!target || (reward.answer && target.dataset.id !== reward.answer)) return null;
  return createPortal(
    <span
      className={
        'p-prize ' + (reward.home ? 'p-prize-home' : '') + (reward.complete ? ' p-sky-won' : '')
      }
      key={reward.id}
      aria-live="polite"
    >
      {(reward.home || reward.action === 'star') && <ShootingStars />}
      {!reward.home && <Penguin action={reward.action} small />}
      <b>{reward.title}</b>
    </span>,
    target,
  );
}

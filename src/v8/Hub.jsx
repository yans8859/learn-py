import { useState, useEffect } from 'react';
import {
  CodeXml,
  Infinity,
  Sigma,
  ChevronRight,
  ChevronLeft,
  Check,
  BarChart3,
  CalendarDays,
  Medal,
  Flame,
  PenTool,
  Braces,
  History,
  Play,
  Settings2,
} from 'lucide-react';
import { Modal } from '../v7/shared';
import { todayKey } from '../sharedSettings';
import { read } from './storage';
import { labels, studyDay, topics, dayPlus, schedule, lastViewed } from './learning';
const icons = { python: CodeXml, gaoshu: Infinity, gaoshu2: Sigma };
export function Switcher({ subject, change }) {
  return (
    <div className="v-switch" aria-label="选择学科" role="group">
      {Object.entries(labels).map(([id, name]) => {
        const Icon = icons[id];
        return (
          <button
            key={id}
            aria-pressed={id === subject}
            onClick={() => {
              if (subject !== id) change(id);
            }}
          >
            <Icon size={18} />
            {name}
          </button>
        );
      })}
    </div>
  );
}
function Calendar({ days, subject }) {
  const [month, move] = useState(0);
  const [date, pick] = useState(todayKey());
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + month);
  const start = (d.getDay() + 6) % 7;
  const len = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const total = read(subject + '.minutes.' + date, 0);
  return (
    <div className="v-calendar">
      <div className="v-flex">
        <button className="icon" aria-label="上个月" onClick={() => move(month - 1)}>
          <ChevronLeft />
        </button>
        <b>
          {d.getFullYear()} 年 {d.getMonth() + 1} 月
        </b>
        <button
          className="icon"
          disabled={month === 0}
          aria-label="下个月"
          onClick={() => move(month + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="v-grid">
        {Array.from('一二三四五六日').map((x) => (
          <small key={x}>{x}</small>
        ))}
        {Array.from({ length: start + len }, (_, i) => {
          if (i < start) return <span key={i} />;
          const key = dayPlus(d, i - start);
          return (
            <button
              key={key}
              disabled={key > todayKey()}
              aria-pressed={key === date}
              className={days[key] ? 'hit' : ''}
              onClick={() => pick(key)}
            >
              {i - start + 1}
            </button>
          );
        })}
      </div>
      <p>
        {date} · {days[date] || 0} 道题 · {Math.floor(total / 60)} 分 {total % 60} 秒
      </p>
      <small>仅统计本机前台使用时长，静置 90 秒后暂停。</small>
    </div>
  );
}
function Analysis({ articles, bank, hist, practice }) {
  const items = topics(bank, articles, hist);
  const [all, set] = useState(false);
  const visible = items.filter((x) => all || x.n);
  return (
    <div className="v-analysis">
      <div className="v-pick">
        <button aria-pressed={!all} onClick={() => set(false)}>
          练过的考点
        </button>
        <button aria-pressed={all} onClick={() => set(true)}>
          所有考点
        </button>
      </div>
      <p>按作答正确率从低到高排列。点考点可开始专项练习。</p>
      {!visible.length && (
        <div className="v-nodata">
          <BarChart3 />
          <b>练过一道题，就会有分析</b>
          <button className="soft" onClick={() => set(true)}>
            按知识点挑题
          </button>
        </div>
      )}
      {visible.map(({ a, qs, n, pct, wrong }) => (
        <button
          className="v-statrow"
          key={a.id}
          onClick={() =>
            practice([...qs].sort((x, y) => Number(!!hist[x.id]?.ok) - Number(!!hist[y.id]?.ok)))
          }
        >
          <span>
            {a.title}
            <small>
              作答 {n} 次 · {wrong} 题待复习 · 共 {qs.length} 题
            </small>
            <i>
              <i
                style={{
                  width: (pct || 0) + '%',
                  background: pct < 60 ? 'var(--bad)' : pct < 80 ? 'var(--gold)' : 'var(--ok)',
                }}
              />
            </i>
          </span>
          <b>{pct === null ? '未练' : pct + '%'}</b>
          <ChevronRight size={16} />
        </button>
      ))}
    </div>
  );
}
export function Dashboard(props) {
  const { bank, articles, hist, subject, days, goal, count, practice, special, settings, medals } = props;
  const [panel, set] = useState('');
  const [seconds, update] = useState(() => read(studyDay(subject), 0));
  useEffect(() => {
    const t = setInterval(() => update(read(studyDay(subject), 0)), 10000);
    return () => clearInterval(t);
  }, [subject]);
  const required = bank.filter((q) => !q.opt && !q.optional);
  const done = (q) => hist[q.id]?.ok && !hist[q.id]?.help;
  const mastered = required.filter(done).length;
  const records = Object.values(hist);
  const tried = records.reduce((t, h) => t + h.n, 0);
  const wins = records.reduce((t, h) => t + h.wins, 0);
  const pct = Math.round((mastered * 100) / required.length);
  const plan = schedule(subject, bank, hist);
  const warm = required.filter((q) => !hist[q.id]);
  const queue = plan.list.length ? plan.list : (warm.length ? warm : required).slice(0, 5);
  const math = subject !== 'python';
  const last = lastViewed(subject, bank);
  const lastGroup = last ? bank.filter((i) => (i.lv ?? i.level) === (last.lv ?? last.level)) : [];
  let offset = days[todayKey()] ? 0 : 1,
    streak = 0;
  while (days[dayPlus(Date.now(), -offset - streak)]) streak++;
  return (
    <>
      <section className="v-metrics panel">
        <div className="v-flex">
          <h2>学习进度</h2>
          <button className="v-streak" onClick={() => set('学习日历')}>
            <Flame size={15} fill="currentColor" />
            连续 {streak} 天
          </button>
          <button aria-label="我的勋章" className="v-medal" onClick={medals}>
            <Medal size={18} />
          </button>
        </div>
        <div className="v-numbers">
          <div className="v-orbit" style={{ '--pct': pct + '%' }}>
            <b>
              {pct}
              <small>%</small>
            </b>
          </div>
          <span>
            <b>
              {mastered}
              <small> / {required.length}</small>
            </b>
            已掌握
          </span>
          <span>
            <b>{tried ? Math.round((wins * 100) / tried) + '%' : '—'}</b>正确率
          </span>
          <span>
            <b>
              {Math.floor(seconds / 60)}
              <small> 分</small>
            </b>
            今日学习
          </span>
        </div>
        <button className="v-goal" onClick={settings}>
          <span>
            每日目标 <Settings2 size={13} />
          </span>
          <i>
            <i style={{ width: Math.min(100, (100 * count) / goal) + '%' }} />
          </i>
          <b>
            {count} / {goal} 题
          </b>
        </button>
        <button className="v-week" onClick={() => set('学习日历')} aria-label="学习日历">
          {Array.from({ length: 7 }, (_, i) => {
            const day = dayPlus(Date.now(), i - 6);
            return (
              <span key={day} className={days[day] ? 'active' : ''}>
                <b>{days[day] ? <Check size={13} /> : Number(day.slice(-2))}</b>
                <small>{i === 6 ? '今天' : '日一二三四五六'[new Date(day + 'T00:00:00').getDay()]}</small>
              </span>
            );
          })}
        </button>
      </section>
      <section className="v-launch">
        <button onClick={() => practice(queue)}>
          <i>
            <History />
          </i>
          <span>
            <b>{plan.list.length ? '今日复习' : '热身练习'}</b>
            <small>
              {plan.list.length ? '到期 ' + plan.due.length + ' 题' : '精选 ' + queue.length + ' 题'}
            </small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={() => set('学情分析')}>
          <i>
            <BarChart3 />
          </i>
          <span>
            <b>学情分析</b>
            <small>考点专项</small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={special}>
          <i>{math ? <PenTool /> : <Braces />}</i>
          <span>
            <b>{math ? '手写大题' : '代码训练'}</b>
            <small>
              {math
                ? bank.filter((q) => q.kind === 'big' && done(q)).length +
                  ' / ' +
                  bank.filter((q) => q.kind === 'big').length +
                  ' 题'
                : '补全与找错'}
            </small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={() => set('学习日历')}>
          <i>
            <CalendarDays />
          </i>
          <span>
            <b>学习日历</b>
            <small>{Math.floor(seconds / 60)} 分钟</small>
          </span>
          <ChevronRight />
        </button>
      </section>
      {last && (
        <button className="v-resume" onClick={() => practice(lastGroup, lastGroup.indexOf(last))}>
          <Play size={14} fill="currentColor" />
          继续上次学习 <span>{last.title}</span>
          <ChevronRight size={16} />
        </button>
      )}
      {panel && (
        <Modal title={panel} close={() => set('')} wide={panel === '学情分析'}>
          {panel === '学习日历' ? (
            <Calendar days={days} subject={subject} />
          ) : (
            <Analysis
              articles={articles}
              bank={bank}
              hist={hist}
              practice={(list) => {
                set('');
                practice(list);
              }}
            />
          )}
        </Modal>
      )}
    </>
  );
}

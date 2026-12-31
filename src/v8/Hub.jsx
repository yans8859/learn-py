import { Medals } from '../starlight/Medals';
import { Planet } from '../starlight/Planet';
import { Trail } from '../starlight/Trail';
import { Landscape } from '../starlight/Scenery';
import { Fold } from '../starlight/Marks';
import { useSky } from '../starlight/Context';
import { CalendarDays } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import {
  CodeXml,
  Infinity,
  Sigma,
  ChevronRight,
  ChevronLeft,
  Check,
  BarChart3,
  Medal, History,
  ArrowRight,
  Star,
  NotebookPen, Flag,
  List
} from 'lucide-react';
import { QuickFind } from '../atlas/QuickFind';
import { ExamMark } from '../atlas/Marks';
import { starsFor } from '../v7/goals';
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
function Calendar({ days, subject, initial }) {
  const [date, pick] = useState(initial);
  const selected = new Date(initial + 'T12:00:00');
  const now = new Date();
  const [month, move] = useState(
    (selected.getFullYear() - now.getFullYear()) * 12 + selected.getMonth() - now.getMonth(),
  );
  function turn(delta) {
    const next = new Date(now.getFullYear(), now.getMonth() + month + delta, 1);
    next.setDate(
      Math.min(Number(date.slice(-2)), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()),
    );
    move(month + delta);
    pick(next > now ? todayKey(now) : todayKey(next));
  }
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + month);
  const start = (d.getDay() + 6) % 7;
  const len = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const total = read(subject + '.minutes.' + date, 0);
  return (
    <div className="v-calendar">
      <div className="v-flex">
        <button className="icon" aria-label="上个月" onClick={() => turn(-1)}>
          <ChevronLeft />
        </button>
        <b>
          {d.getFullYear()} 年 {d.getMonth() + 1} 月
        </b>
        <button className="icon" disabled={month === 0} aria-label="下个月" onClick={() => turn(1)}>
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
              aria-label={key + '，已练 ' + (days[key] || 0) + ' 题'}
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
          <b>完成练习后，这里会显示各考点的正确率</b>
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
const numberOf = (q) => q.lv ?? q.level;
const pad = (n) => String(n).padStart(2, '0');

function Stats({ subject, days, mastered, total, tried, wins, count, goal, settings, showCalendar }) {
  const [seconds, update] = useState(() => read(studyDay(subject), 0));
  useEffect(() => {
    const t = setInterval(() => update(read(studyDay(subject), 0)), 10000);
    return () => clearInterval(t);
  }, [subject]);
  const now = new Date();
  const today = todayKey(now);
  let offset = days[today] ? 0 : 1,
    streak = 0;
  while (days[dayPlus(now, -offset - streak)]) streak++;
  return (
    <section className="v-metrics p-today">
      <div className="p-row">
        <h2>今日学习</h2>
        <button
          className="p-cal"
          aria-label={'学习日历，连续 ' + streak + ' 天'}
          onClick={() => showCalendar(today)}
        >
          <CalendarDays size={18} />
          <span>连续 {streak} 天</span>
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="p-numbers">
        <button className="a-goal" onClick={settings} title="调整三科共用的每日目标">
          <b>
            {count}
            <small> / {goal} 题</small>
          </b>
          <span>每日目标 {count >= goal && <Check size={15} />}</span>
        </button>
        <div title="本科目累计作答正确率">
          <b>{tried ? Math.round((wins * 100) / tried) + '%' : '—'}</b>
          <span>正确率</span>
        </div>
        <div title={Math.floor(seconds / 60) + ' 分 ' + (seconds % 60) + ' 秒'}>
          <b>
            {Math.floor(seconds / 60)}
            <small> 分</small>
          </b>
          <span>学习时长</span>
        </div>
      </div>
      <div
        className="p-track"
        role="progressbar"
        aria-label="三科每日目标"
        aria-valuenow={Math.min(count, goal)}
        aria-valuemin={0}
        aria-valuemax={goal}
      >
        <i style={{ width: Math.min(100, (100 * count) / goal) + '%' }} />
      </div>
      <div className="p-more-stats">
        <span>
          必做已掌握 {mastered} / {total}
        </span>
        <button onClick={() => showCalendar(today)}>
          学习日历
          <ChevronRight size={15} />
        </button>
      </div>
    </section>
  );
}
function Cover({ subject, current, active, start, tried, shortcuts }) {
  const { cfg } = useSky();
  return (
    <section className="p-cover">
      <div className="hero polar p-hero" data-course={subject}>
        <div className="p-hero-text">
          <span>
            <Flag size={16} fill="currentColor" />
            {current ? '第 ' + pad(active.n) + ' 关' : '全部通关'}
          </span>
          <h1 className={active?.name.length > 7 ? 'long' : ''}>{current ? active.name : '山巅相见'}</h1>
          <p>
            {current ? '已完成 ' + active.ma + ' / ' + active.req.length + ' 题' : '必做题已全部掌握'}
          </p>
          <button type="button" className="primary" onClick={start}>
            {current ? (tried ? '继续学习' : '开始闯关') : '随机练习'} <ArrowRight size={18} />
          </button>
        </div>
        <Landscape />
      </div>
      <div className="v-launch p-quick">
        {shortcuts.map(([mark, title, subtitle, action]) => (
          <button type="button" key={mark} onClick={action} title={subtitle}>
            <Fold name={mark} />
            <span>{title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
function RouteList({ levels, current, openLevel, compact, setCompact }) {
  const [preview, setPreview] = useState(null);
  const [map, showMap] = useState(false);
  const { subject } = useSky();
  const timer = useRef(null);
  const held = useRef(false);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);
  return (
    <section className="trail panel p-trail">
      <div className="a-between">
        <h2>闯关路线</h2>
        <button type="button" className="p-link p-map-link" onClick={() => showMap(true)}>
          查看地图
          <ChevronRight size={16} />
        </button>
      </div>
      <div className={'a-route' + (compact ? ' a-compact' : '')}>
        {levels.map((l) => {
          const isActive = current && l.n === numberOf(current),
            checked = l.ma === l.req.length;
          return (
            <button
              type="button"
              key={l.n}
              className={'stop' + (checked ? ' cleared' : '')}
              aria-current={isActive ? 'step' : undefined}
              aria-label={'第 ' + l.n + ' 关 ' + l.name + '，已掌握 ' + l.ma + '/' + l.req.length}
              onPointerDown={() => {
                held.current = false;
                cancel();
                timer.current = setTimeout(() => {
                  held.current = true;
                  setPreview(l);
                }, 560);
              }}
              onPointerUp={cancel}
              onPointerCancel={cancel}
              onPointerLeave={cancel}
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => {
                if (!held.current || !e.detail) openLevel(l.n);
                held.current = false;
              }}
              onKeyDown={(e) => {
                if (e.key === 'F2') {
                  e.preventDefault();
                  setPreview(l);
                }
              }}
            >
              <span className="a-pin">{checked ? <Check /> : pad(l.n)}</span>
              <span className="a-stop-name">
                <b>
                  {l.name}
                  {isActive && <em>当前</em>}
                </b>
                {!compact && <small>{l.sub}</small>}
              </span>
              <span className="a-stars" aria-label={l.starCount + ' 颗星'}>
                {[1, 2, 3].map((i) => (
                  <Star
                    key={i}
                    size={15}
                    fill={l.starCount >= i ? 'currentColor' : 'none'}
                    className={l.starCount >= i ? 'earned' : ''}
                  />
                ))}
              </span>
              <span className="a-ratio">
                <span>
                  <b>{l.ma}</b> / {l.req.length} 题
                </span>
                <i>
                  <i style={{ width: (100 * l.ma) / l.req.length + '%' }} />
                </i>
              </span>
              <ChevronRight className="a-chevron" />
            </button>
          );
        })}
      </div>
      <button type="button" className="p-list-mode p-link" onClick={() => setCompact(!compact)}>
        <List size={16} />
        {compact ? '展开列表' : '紧凑列表'}
      </button>
      {map && (
        <Trail
          {...{ subject, levels, current, openLevel }}
          close={() => showMap(false)}
          goList={() => {
            setCompact(true);
            showMap(false);
          }}
        />
      )}
      {preview && (
        <Modal title={'第 ' + pad(preview.n) + ' 关'} close={() => setPreview(null)}>
          <h3>{preview.name}</h3>
          <p>{preview.desc ?? preview.goal}</p>
          <p>
            {preview.req.length} 道必做
            {preview.items.length > preview.req.length
              ? ' · ' + (preview.items.length - preview.req.length) + ' 道选做'
              : ''}
            {preview.items.some((p) => p.kind === 'program') &&
              ' · 其中 ' + preview.items.filter((p) => p.kind === 'program').length + ' 道编程'}
          </p>
          <button className="primary" onClick={() => openLevel(preview.n)}>
            进入关卡 <ChevronRight />
          </button>
        </Modal>
      )}
    </section>
  );
}
function Extras(props) {
  const {
    notes,
    stars,
    openNotes,
    openStars,
    medals,
    wrong,
    misses,
    starTotal,
    maxStars,
    exam,
    examHint,
    examRunning,
  } = props;
  const numNotes = Object.values(notes).filter(Boolean).length;
  return (
    <aside className="a-side p-extras">
      <section className="panel shortcuts">
        <h2>我的学习</h2>
        {[
          [History, '错题复习', misses + ' 题', wrong],
          [Star, '我的收藏', stars.length + ' 题', openStars],
          [NotebookPen, '我的笔记', numNotes + ' 条', openNotes],
          [Medal, '我的勋章', starTotal + ' / ' + maxStars + ' 星', medals],
        ].map(([Icon, name, value, action]) => (
          <button key={name} type="button" onClick={action} aria-label={name}>
            <Icon aria-hidden="true" />
            {name}
            <small>{value}</small>
            <ChevronRight size={16} />
          </button>
        ))}
      </section>
      <button className="a-exam" type="button" onClick={exam}>
        <span>
          <b>模拟考试</b>
          <small>{examHint}</small>
          <span>
            {examRunning ? '继续考试' : '进入考场'} <ArrowRight size={16} />
          </span>
        </span>
        <ExamMark />
      </button>
    </aside>
  );
}

export function Dashboard(props) {
  const {
    bank,
    articles,
    hist,
    subject,
    days,
    goal,
    count,
    practice,
    special,
    settings,
    levels,
    notes,
    stars,
    onSubjectChange,
    stage,
    wrong,
    compact,
    setCompact,
    openLevel,
    heroSubs,
    openArticle,
  } = props;
  const [panel, set] = useState('');
  useEffect(() => {
    try {
      if (sessionStorage.getItem('polar-show-analysis') === subject) {
        sessionStorage.removeItem('polar-show-analysis');
        set('学情分析');
      }
    } catch {}
  }, [subject]);
  const [date, setDate] = useState(todayKey);
  const showCalendar = (day) => {
    setDate(day);
    set('学习日历');
  };
  const close = () => set('');
  const math = subject !== 'python';
  const required = bank.filter((q) => !q.opt && !q.optional);
  const done = (q) => hist[q.id]?.ok && !hist[q.id]?.help;
  const mastered = required.filter(done).length;
  const records = Object.values(hist);
  const tried = records.reduce((t, h) => t + h.n, 0);
  const wins = records.reduce((t, h) => t + h.wins, 0);
  const misses = bank.filter((q) => hist[q.id] && !done(q)).length;
  const plan = schedule(subject, bank, hist);
  const warm = required.filter((q) => !hist[q.id]);
  const queue = plan.list.length ? plan.list : (warm.length ? warm : required).slice(0, 5);
  const current = required.find((q) => !done(q));
  const allLevels = levels.map((l, i) => {
    const items = bank.filter((q) => numberOf(q) === i + 1);
    const req = required.filter((q) => numberOf(q) === i + 1);
    const ma = req.filter(done).length;
    return { ...l, n: i + 1, items, req, ma, starCount: starsFor(ma, req.length) };
  });
  const last = lastViewed(subject, bank);
  const active = current ? allLevels[numberOf(current) - 1] : null;
  const lastGroup = last ? allLevels[numberOf(last) - 1]?.items : null;
  const big = math ? bank.filter((q) => q.kind === 'big') : [];
  function random() {
    const pending = required.filter((q) => !done(q));
    const pool = pending.length ? pending : required;
    const q = pool[Math.floor(Math.random() * pool.length)];
    const list = math ? allLevels[numberOf(q) - 1].items : bank;
    practice(list, list.indexOf(q));
  }
  const start = current ? () => practice(active.items, active.items.indexOf(current)) : random;
  const shortcuts = [
    [
      'warm',
      plan.list.length ? '今日复习' : '热身练习',
      plan.list.length ? '到期 ' + plan.due.length + ' 题' : '精选 ' + queue.length + ' 题',
      () => practice(queue),
    ],
    [
      math ? 'pen' : 'code',
      math ? '手写大题' : '代码训练',
      math ? big.filter(done).length + ' / ' + big.length + ' 题' : '补全与找错',
      special,
    ],
    ['dice', '随机一题', current ? '未掌握优先' : '全部必做题', random],
    ['chart', '学情分析', '按考点练习', () => set('学情分析')],
  ];
  const empty = panel === '我的笔记' || panel === '我的收藏';
  return (
    <div className="v-home atlas-home p-home">
      <div className="p-subjects">
        <Switcher subject={subject} change={onSubjectChange} />
        <QuickFind {...{ subject, bank, articles, notes, practice, openArticle, levels, current }} />
      </div>
      <Cover {...{ subject, current, active, stage, start, tried, heroSubs, shortcuts }} />
      <Stats
        {...{ subject, days, mastered, tried, wins, count, goal, settings, showCalendar }}
        total={required.length}
      />
      {lastGroup && (
        <button className="a-resume" onClick={() => practice(lastGroup, lastGroup.indexOf(last))}>
          <History size={17} />
          <b>继续上次学习</b>
          <span>
            第 {pad(numberOf(last))} 关 · {last.title}
          </span>
          <ChevronRight size={16} />
        </button>
      )}
      <RouteList levels={allLevels} {...{ current, openLevel, compact, setCompact }} />
      <Extras
        {...props}
        medals={() => set('我的勋章')}
        wrong={wrong}
        misses={misses}
        stars={stars}
        notes={notes}
        openStars={stars.length ? props.openStars : () => set('我的收藏')}
        openNotes={Object.values(notes).some(Boolean) ? props.openNotes : () => set('我的笔记')}
        starTotal={allLevels.reduce((sum, l) => sum + l.starCount, 0)}
        maxStars={levels.length * 3}
      />
      {panel === '学情分析' && (
        <Planet
          {...{ articles, bank, hist, days, mastered, tried, wins, close }}
          total={required.length}
          practice={(list) => {
            close();
            practice(list);
          }}
        >
          <Analysis
            {...{ articles, bank, hist }}
            practice={(list) => {
              close();
              practice(list);
            }}
          />
        </Planet>
      )}
      {panel === '我的勋章' && <Medals close={close} calendar={showCalendar} original={props.medals} />}
      {panel && panel !== '学情分析' && panel !== '我的勋章' && (
        <Modal title={panel} close={close}>
          {panel === '学习日历' ? (
            <Calendar key={date} days={days} subject={subject} initial={date} />
          ) : empty ? (
            <div className="a-none">
              {panel === '我的收藏' ? <Star /> : <NotebookPen />}
              <h3>{panel === '我的收藏' ? '还没有收藏的题目' : '还没有笔记'}</h3>
              <p>
                {panel === '我的收藏'
                  ? '做题时点右上角的星标，就能在这里找到那道题。'
                  : '点答题页右上角的笔记图标，记下思路。'}
              </p>
              <button className="secondary" onClick={start}>
                去练习 <ArrowRight size={15} />
              </button>
            </div>
          ) : null}
        </Modal>
      )}
    </div>
  );
}

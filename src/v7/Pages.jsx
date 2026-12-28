import { useState, useRef, useEffect } from 'react';
import {
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Flag,
  Repeat2,
  Braces,
  Code2,
  BookOpen,
  Terminal,
  Target,
  Layers,
  Boxes,
  Trophy,
  SlidersHorizontal,
  Timer,
  Shuffle,
  Search,
  Check,
  NotebookPen,
  Flame,
  Bookmark,
  ArrowUpRight,
  GraduationCap,
  Play,
  Route,
} from 'lucide-react';
import { bank, required, LEVELS, PATTERNS, typeOf } from './bank';
import { daysAgo, today, isDone, redo, seed } from './store';
import { useApp, Tabs, ProblemRows, types, Top, pad, Text, Blank, Modal } from './shared';
import {
  SUMMARY_SECTIONS as sections,
  summaryShortTitle,
  summaryGroupOf,
  SUMMARY_CATEGORIES as categories,
} from './summary';
import { Sparkles, Medal, Star, MountainSnow, Snowflake, Gem, Rocket } from 'lucide-react';
import { motion } from 'motion/react';
import { Aurora } from './Aurora';
import { awards, starsFor, reviewPlan } from './goals';
import { Bird } from './Art';
import { Penguin3D } from './Penguin3D';
import { Snippet } from './editor';
const motifs = [Terminal, Repeat2, Braces, Target, Layers, Code2, Boxes, GraduationCap, Trophy];
const names = [
  '输入输出与分支',
  '循环与累加器',
  '数字、列表与字符串',
  '计数、最值与判断',
  '综合练习',
  '高效的考试写法',
  '方法、集合与字典',
  '进阶综合',
  '判题实战',
];
const subs = [
  '读写数据与条件判断',
  '用循环处理重复任务',
  '下标与切片',
  '从数据中找规律',
  '函数与二维遍历',
  '推导式与格式化',
  '集合运算与数据配对',
  '递归、文件和异常处理',
  '判题题型与严格判题',
];
const levels = LEVELS.map((l, i) => ({
  ...l,
  name: names[i],
  sub: subs[i],
  Icon: motifs[i],
  items: bank.filter((p) => p.level === l.level),
  req: required.filter((p) => p.level === l.level),
}));
const doneCount = (items, d) => items.filter((p) => isDone(d.history[p.id])).length;
function Ring({ value, max }) {
  const { still } = useApp();
  const pct = Math.round((value * 100) / max);
  return (
    <div className="ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="43" stroke="var(--track)" />
        <motion.circle
          initial={still ? false : { strokeDashoffset: 100 }}
          animate={{ strokeDashoffset: 100 - pct }}
          transition={{ duration: still ? 0 : 1, ease: [0.22, 1, 0.36, 1] }}
          cx="50"
          cy="50"
          r="43"
          stroke="var(--blue)"
          pathLength="100"
          strokeDasharray="100 100"
          style={{ strokeLinecap: value ? 'round' : 'butt' }}
        />
      </svg>
      <b>
        {pct}
        <small>%</small>
      </b>
    </div>
  );
}
function Stats({ onMedals }) {
  const { db, go, settings } = useApp();
  const h = Object.values(db.history),
    solved = doneCount(required, db),
    attempts = h.reduce((a, b) => a + b.n, 0),
    wins = h.reduce((a, b) => a + b.wins, 0);
  const count = db.days[today()]?.length || 0;
  let offset = db.days[today()]?.length ? 0 : 1,
    streak = 0;
  while (db.days[daysAgo(offset + streak)]?.length) streak++;
  return (
    <section className="panel stats">
      <div className="flex">
        <h2>学习进度</h2>
        <div className="row">
          <span className="streak">
            <Flame size={16} fill="#ffae45" />
            连续 {streak} 天
          </span>
          <button className="medalbtn" onClick={onMedals}>
            <Medal size={16} />
            勋章
          </button>
        </div>
      </div>
      <div className="totals">
        <Ring value={solved} max={required.length} />
        <div className="data">
          <b>
            {solved}
            <small> / {required.length}</small>
          </b>
          <small>已掌握</small>
        </div>
        <div className="data">
          <b>{attempts ? Math.round((wins * 100) / attempts) + '%' : '—'}</b>
          <small>正确率</small>
        </div>
      </div>
      <div className="goal">
        <div className="flex">
          <button className="plain" onClick={settings}>
            今日目标 <SlidersHorizontal size={14} />
          </button>
          <b>
            {count} <small>/ {db.goal} 题</small>
          </b>
        </div>
        <div className="bar">
          <i style={{ width: Math.min(100, (count / db.goal) * 100) + '%' }} />
        </div>
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => {
            const date = daysAgo(6 - i),
              n = db.days[date]?.length || 0;
            return (
              <div className={i === 6 ? 'now' : ''} key={i} title={date + ' · ' + n + ' 题'}>
                <span className={n ? 'hit' : ''}>
                  {n ? <Check size={15} /> : new Date(date + 'T00:00:00').getDate()}
                </span>
                <small>
                  {i === 6 ? '今天' : '日一二三四五六'[new Date(date + 'T00:00:00').getDay()]}
                </small>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export function Home() {
  const { db, go, open, setFilters, patch } = useApp();
  const [medals, showMedals] = useState(false),
    plan = reviewPlan(db);
  const candidate = required.find((p) => !isDone(db.history[p.id])),
    next = candidate || bank[0],
    active = levels[next.level - 1];
  const listStyle = db.mapList,
    setStyle = (v) => patch({ mapList: v });
  const [preview, setPreview] = useState(null),
    timer = useRef(),
    held = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const wrong = Object.values(db.history).filter(redo).length;
  const random = () => {
    const pool = required.filter((p) => !isDone(db.history[p.id]));
    open((pool.length ? pool : required)[seed() % (pool.length || required.length)].id, bank);
  };
  function goto(filter) {
    setFilters({ mode: filter, q: '', kind: '全部', level: 0 });
    go('bank');
  }
  return (
    <div className="home">
      <div className="hero polar">
        <Aurora />
        <div className="hero-copy">
          <span className="eyebrow">
            <Flag size={15} fill="currentColor" />
            {candidate
              ? '第 ' +
                pad(next.level) +
                ' 关 · ' +
                (next.level <= 4 ? '基础篇' : next.level < 9 ? '进阶篇' : '实战篇')
              : '已完成全部关卡'}
          </span>
          <h1 className={active.name.length > 7 ? 'long' : ''}>
            {candidate ? active.name : '全关通关！'}
          </h1>
          <p>{candidate ? active.sub : '再来一道随机题，保持手感。'}</p>
          <button
            className="primary"
            onClick={() => (candidate ? open(next.id, active.items) : random())}
          >
            {candidate ? (Object.keys(db.history).length ? '继续学习' : '开始闯关') : '随机练习'}
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
      <Stats onMedals={() => showMedals(true)} />
      {medals && <MedalRoom close={() => showMedals(false)} />}
      {plan.list.length > 0 && (
        <div className="handsetPlan">
          <Plan plan={plan} />
        </div>
      )}
      <div className="trail panel">
        <div className="flex heading">
          <h2>
            闯关路线 <small>共 9 关</small>
          </h2>
          <button className="subtle" onClick={() => setStyle(!listStyle)}>
            {listStyle ? <Route /> : <Layers />}
            {listStyle ? '地图模式' : '紧凑列表'}
          </button>
        </div>
        <div key={String(listStyle)} className={listStyle ? 'flat' : 'path'}>
          {levels.map((l, i) => {
            const Icon = l.Icon,
              n = doneCount(l.req, db),
              cleared = n === l.req.length,
              active = candidate && next.level === l.level;
            const cancel = () => clearTimeout(timer.current);
            return (
              <button
                key={i}
                className={'stop ' + (active ? 'current ' : '') + (cleared ? 'passed' : '')}
                style={{ '--step': i, '--hue': [214, 167, 260, 26, 186, 225, 344, 265, 37][i] }}
                onPointerDown={() => {
                  held.current = false;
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
                  if (!held.current || !e.detail) go('level/' + l.level);
                  held.current = false;
                }}
              >
                <span className="node">{cleared ? <Check /> : <Icon />}</span>
                <span className="trailtext">
                  <span className="stage">
                    第 {pad(l.level)} 关{active && <em>当前</em>}
                  </span>
                  <strong>{l.name}</strong>
                  <small>{l.sub}</small>
                </span>
                <span className="meter">
                  <span className="starset" aria-label={starsFor(n, l.req.length) + ' 颗星'}>
                    {[1, 2, 3].map((k) => (
                      <Star
                        size={14}
                        key={k}
                        className={k <= starsFor(n, l.req.length) ? 'earned' : ''}
                        fill="currentColor"
                      />
                    ))}
                  </span>
                  <span>
                    {n} <span>/ {l.req.length}</span>
                  </span>
                  <span className="bar">
                    <i style={{ width: (100 * n) / l.req.length + '%' }} />
                  </span>
                </span>
                <ChevronRight className="arr" />
              </button>
            );
          })}
        </div>
      </div>
      <aside>
        <Plan plan={plan} />
        <section className="panel examlink">
          <div>
            <span className="eyebrow">
              <Timer size={16} /> 限时挑战
            </span>
            <h2>模拟考试</h2>
            <p>{db.exam ? '上次考试仍在计时' : '10 道混合题 · 交卷看解析'}</p>
            <button className="primary" onClick={() => go(db.exam ? 'test' : 'exam')}>
              {db.exam ? '继续考试' : '进入考场'}
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="clock">
            <Timer size={108} strokeWidth={1.6} />
          </div>
        </section>
        <section className="panel shortcuts">
          <h2>快捷练习</h2>
          {[
            [Shuffle, '随机一题', '未掌握优先', random],
            [Bookmark, '我的收藏', db.stars.length + ' 题', () => goto('已收藏')],
            [
              NotebookPen,
              '我的笔记',
              Object.values(db.notes).filter(Boolean).length + ' 条',
              () => goto('有笔记'),
            ],
            [HistoryIcon, '错题复习', wrong + ' 题', () => go('review')],
          ].map(([I, n, t, f], i) => (
            <button className={'link' + i} key={n} onClick={f}>
              <span className={'tile c' + i}>
                <I />
              </span>
              {n}
              <small>{t}</small>
              <ChevronRight size={16} />
            </button>
          ))}
        </section>
        <div className="sidefoot">Python 3.12 · 极光版 V7</div>
      </aside>
      {preview && (
        <Modal title={'第 ' + pad(preview.level) + ' 关'} close={() => setPreview(null)}>
          <h3>{preview.name}</h3>
          <p>{preview.desc}</p>
          <p>
            {preview.req.length} 道必做
            {preview.items.length > preview.req.length
              ? ' · ' + (preview.items.length - preview.req.length) + ' 道选做'
              : ''}{' '}
            · 其中 {preview.items.filter((p) => p.kind === 'program').length} 道编程
          </p>
          <button className="primary" onClick={() => go('level/' + preview.level)}>
            进入关卡 <ChevronRight />
          </button>
        </Modal>
      )}
    </div>
  );
}
function Plan({ plan }) {
  const { open } = useApp(),
    available = !!plan.list.length;
  const pick = () => {
    const list = available ? plan.list : bank.slice(0, 5);
    open(list[0].id, list);
  };
  return (
    <button className="panel plan" onClick={pick}>
      <span className="tile">
        <Sparkles />
      </span>
      <span>
        <b>{available ? '今日复习' : '热身练习'}</b>
        <small>
          {available
            ? '错题 ' + plan.wrong.length + ' 道 · 回顾 ' + plan.due.length + ' 道'
            : '从基础开始，练习 5 道题'}
        </small>
      </span>
      <span className="planGo">
        {available ? '练 ' + plan.list.length + ' 题' : '开始'} <ChevronRight />
      </span>
    </button>
  );
}
function MedalRoom({ close }) {
  const { db } = useApp();
  const items = awards(db);
  return (
    <Modal title="我的勋章" close={close}>
      <div className="medalIntro">
        <div className="starset">
          {[1, 2, 3].map((n) => (
            <Star className="earned" size={20} key={n} fill="currentColor" />
          ))}
        </div>
        <p>
          每关独立完成三分之一、三分之二和全部题目时，各点亮一颗星。当前共获得{' '}
          <b>{levels.reduce((s, l) => s + starsFor(doneCount(l.req, db), l.req.length), 0)} / 27</b>{' '}
          颗星。
        </p>
      </div>
      <div className="awardGrid">
        {items.map(([name, note, current, max], i) => {
          const Icon = [Rocket, Snowflake, Terminal, MountainSnow, Gem, Trophy][i];
          return (
            <div key={name} className={current >= max ? 'unlocked' : ''}>
              <span>
                <Icon />
              </span>
              <b>{name}</b>
              <small>{note}</small>
              <em>{current >= max ? '已点亮' : current + ' / ' + max}</em>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
function Weaknesses({ scope }) {
  const { open } = useApp();
  const groups = PATTERNS.map((p) => ({ ...p, qs: scope.filter((q) => q.patternId === p.id) }))
    .filter((p) => p.qs.length)
    .sort((a, b) => b.qs.length - a.qs.length);
  return (
    <div className="focusgroups">
      <b>
        <Target />
        薄弱知识点
      </b>
      {groups.slice(0, 3).map((g) => (
        <button className="soft" key={g.id} onClick={() => open(g.qs[0].id, g.qs)}>
          {g.title} · {g.qs.length} 题 <ArrowRight size={14} />
        </button>
      ))}
    </div>
  );
}
function HistoryIcon() {
  return <Repeat2 />;
}
export function Library({ level, review }) {
  const { db, filters, setFilters, open, go, pattern, perGroup, still } = useApp();
  const l = levels[level - 1],
    scope = l ? l.items : review ? bank.filter((p) => redo(db.history[p.id])) : bank;
  const group = review ? 'review' : String(level);
  const [local, setLocal] = useState(
    perGroup.current[group] || { mode: '全部状态', q: '', kind: '全部', level: 0 },
  );
  useEffect(() => {
    if (level || review) perGroup.current[group] = local;
  }, [local]);
  const [f, update] = level || review ? [local, setLocal] : [filters, setFilters];
  const change = (v) => update((prev) => ({ ...prev, ...v }));
  const modes = review
    ? ['全部状态', '需复习', '待独立完成']
    : ['全部状态', '未开始', '已掌握', '需复习', '待独立完成', '已收藏', '有笔记'];
  const list = scope.filter((p) => {
    const h = db.history[p.id];
    return (
      (!f.level || p.level === f.level) &&
      (f.kind === '全部' || typeOf(p) === f.kind) &&
      (f.mode === '全部状态' ||
        {
          未开始: !h,
          已掌握: isDone(h),
          需复习: h && !h.ok,
          待独立完成: h?.help,
          已收藏: db.stars.includes(p.id),
          有笔记: db.notes[p.id],
        }[f.mode]) &&
      [p.title, p.prompt, p.code, p.tag, db.notes[p.id]]
        .join(' ')
        .toLowerCase()
        .includes(f.q.trim().toLowerCase())
    );
  });
  if (review) list.sort((a, b) => db.history[b.id].date - db.history[a.id].date);
  const next = list.find((p) => !isDone(db.history[p.id])) || list[0];
  const patterns = l ? PATTERNS.filter((p) => p.level === level) : [];
  return (
    <div className={'narrow library ' + (l ? 'levelpage' : '')}>
      {l && <Top label="返回地图" />}
      <div className="pageTitle">
        <div>
          {l && <span className="eyebrow">第 {pad(level)} 关</span>}
          <h1>{l ? l.name : review ? '错题本' : '全部题库'}</h1>
          <p>
            {l
              ? l.desc
              : review
                ? '独立答对后自动移出'
                : levels.length +
                  ' 关 · ' +
                  required.length +
                  ' 道必做 · ' +
                  (bank.length - required.length) +
                  ' 道选做'}
          </p>
        </div>
        {next && (
          <button className="primary" onClick={() => open(next.id, list)}>
            <Play size={16} fill="currentColor" />
            {review ? '开始复习' : l ? '练习本关' : '开始练习'}
          </button>
        )}
      </div>
      {l && (
        <div className="chips">
          <span>
            <BookOpen size={16} /> 刷前预习
          </span>
          {patterns.map((p) => (
            <button key={p.id} onClick={() => pattern(p.id)}>
              {p.title}
            </button>
          ))}
        </div>
      )}
      {review && scope.length > 0 && <Weaknesses scope={scope} />}
      {review && !scope.length ? (
        <div className="panel empty">
          <Penguin3D still={still} fallback={<Bird className="largeBird" />} />
          <h2>暂时没有错题</h2>
          <p>答错或参考解法后才做对的题会收在这里。</p>
          <button className="secondary" onClick={() => go('bank')}>
            去题库练习
          </button>
        </div>
      ) : (
        <div className="panel listbox">
          <div className="filters">
            <label className="search">
              <Search />
              <input
                type="search"
                value={f.q}
                placeholder={l ? '搜索本关题目' : '搜索题目、代码或笔记'}
                onChange={(e) => change({ q: e.target.value })}
              />
            </label>
            {!l && (
              <select
                aria-label="关卡"
                value={f.level}
                onChange={(e) => change({ level: +e.target.value })}
              >
                <option value={0}>全部关卡</option>
                {levels.map((z) => (
                  <option value={z.level} key={z.level}>
                    第 {z.level} 关
                  </option>
                ))}
              </select>
            )}
            <select aria-label="状态" value={f.mode} onChange={(e) => change({ mode: e.target.value })}>
              {modes.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="flex">
            <Tabs items={['全部', ...types]} value={f.kind} change={(kind) => change({ kind })} />
            <small>{list.length} 题</small>
          </div>
          {list.length ? (
            <ProblemRows list={list} />
          ) : (
            <Blank
              action={
                <button
                  className="secondary"
                  onClick={() => change({ mode: '全部状态', level: 0, q: '', kind: '全部' })}
                >
                  清空筛选
                </button>
              }
            >
              没找到符合条件的题目
            </Blank>
          )}
        </div>
      )}
    </div>
  );
}
export function Knowledge() {
  const { pattern, db, perGroup } = useApp(),
    saved = perGroup.current.knowledge || {},
    [term, set] = useState(saved.term || ''),
    [mode, switcher] = useState(saved.mode || '速记'),
    [tab, choose] = useState(saved.tab || '全部'),
    [level, pick] = useState(saved.level || 0),
    [expanded, expand] = useState(saved.expanded || []);
  const labels = ['全部', '基础', '考试', '进阶', '识读', '避坑'];
  useEffect(() => {
    perGroup.current.knowledge = { term, mode, tab, level, expanded };
  }, [term, mode, tab, level, expanded]);
  const toggle = (id, on) => expand((x) => (on ? [...new Set([...x, id])] : x.filter((e) => e !== id)));
  const contains = (s) => s.toLowerCase().includes(term.trim().toLowerCase());
  const list = sections.filter(
    (s) =>
      (tab === '全部' || summaryGroupOf(s.title) === categories.find((x) => x.label === tab)?.key) &&
      contains(
        [
          s.title,
          ...s.points,
          ...PATTERNS.filter((p) => s.patternIds.includes(p.id)).map((p) => p.title),
        ].join(' '),
      ),
  );
  return (
    <div className="narrow">
      <div className="pageTitle">
        <div>
          <h1>知识库</h1>
          <p>
            {sections.length} 篇速记 · {PATTERNS.length} 个知识点详解
          </p>
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            value={term}
            placeholder="搜索知识点或语法"
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <div className="kinds">
        {['速记', '知识点'].map((m, i) => (
          <button key={m} onClick={() => switcher(m)} aria-pressed={mode === m}>
            {i ? <Layers /> : <BookOpen />}
            {m}
            <small>{i ? PATTERNS.length : sections.length}</small>
          </button>
        ))}
      </div>
      {mode === '速记' ? (
        <>
          <div className="kfilters">
            <Tabs
              items={labels}
              value={labels[categories.findIndex((c) => c.label === tab)]}
              change={(x) => choose(categories[labels.indexOf(x)].label)}
            />
          </div>
          <div className="articles">
            {list.map((s) => (
              <details
                className="panel article"
                key={s.title}
                open={expanded.includes(s.title)}
                onToggle={(e) => toggle(s.title, e.currentTarget.open)}
              >
                <summary>
                  <BookOpen />
                  {summaryShortTitle(s.title)}
                  <ChevronDown />
                </summary>
                <ul>
                  {s.points.map((x, i) => (
                    <li key={i}>
                      <Text>{x}</Text>
                    </li>
                  ))}
                </ul>
                <div className="chips">
                  {s.patternIds.map((id) => (
                    <button key={id} onClick={() => pattern(id)}>
                      {PATTERNS.find((p) => p.id === id)?.title}
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              </details>
            ))}
          </div>
          {!list.length && <Blank>没有匹配的速记</Blank>}
          {term && (
            <button className="plain marked" onClick={() => switcher('知识点')}>
              在知识点中搜索 <ArrowRight />
            </button>
          )}
        </>
      ) : (
        <>
          <div className="indexfilter">
            <span>按关卡浏览</span>
            <select aria-label="按关卡浏览" value={level} onChange={(e) => pick(+e.target.value)}>
              <option value="0">全部关卡</option>
              {levels.map((l) => (
                <option key={l.level} value={l.level}>
                  {pad(l.level)} · {l.name}
                </option>
              ))}
            </select>
          </div>
          {levels.map((l) => {
            const items = PATTERNS.filter(
              (p) =>
                p.level === l.level &&
                (!level || p.level === level) &&
                contains([p.title, p.oneLiner, p.code, p.pitfall, p.examCode].join(' ')),
            );
            if (!items.length) return null;
            return (
              <div className="panel topic" key={l.level}>
                <h3>
                  <l.Icon /> {pad(l.level)}　{l.name}
                </h3>
                {items.map((p) => {
                  const group = bank.filter((q) => q.patternId === p.id);
                  return (
                    <button key={p.id} onClick={() => pattern(p.id)}>
                      <span>{p.title}</span>
                      <small>
                        {doneCount(group, db)} / {group.length} 题
                      </small>
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
            );
          })}
          <div className="noTopic">
            <Blank
              action={
                <button
                  className="secondary"
                  onClick={() => {
                    pick(0);
                    set('');
                  }}
                >
                  清空筛选
                </button>
              }
            >
              没有匹配的知识点
            </Blank>
          </div>
        </>
      )}
    </div>
  );
}
export function Pattern({ id, close }) {
  const p = PATTERNS.find((p) => p.id === id),
    { open, route } = useApp();
  const [code, setCode] = useState('原理版'),
    related = bank.filter((q) => q.patternId === id);
  return (
    <Modal title={p.title} close={close} wide>
      <p>{p.oneLiner}</p>
      {p.examCode && <Tabs items={['原理版', '考试版']} value={code} change={setCode} />}
      <Snippet code={code === '考试版' ? p.examCode : p.code} />
      {code === '考试版' && <p>{p.compressNote}</p>}
      <h3>{p.example}</h3>
      <ol>
        {p.steps.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ol>
      <div className="hint">{p.pitfall}</div>
      {related.length > 0 && route !== 'practice' && (
        <button
          className="secondary"
          onClick={() => {
            close();
            open(related[0].id, related);
          }}
        >
          练习相关题目 · {related.length} 题 <ArrowRight />
        </button>
      )}
    </Modal>
  );
}

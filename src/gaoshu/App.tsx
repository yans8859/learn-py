import { Backup, clearExtras } from '../v8/Backup';
import { Dashboard, Switcher } from '../v8/Hub';
import { MathScene } from '../v8/MathScene';
import { timeline } from '../v8/learning';
import { BookmarkToggle, Bookmarks, ReviewSummary, ReadingPrefs } from '../v8/Toolkit';
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  Book,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  Compass,
  Flag,
  History,
  Infinity as InfinityIcon,
  Layers,
  LayoutGrid,
  ListChecks,
  ListOrdered,
  Moon,
  Mountain,
  NotebookPen,
  NotebookTabs,
  PenLine,
  Play,
  Route,
  Scale,
  Search,
  Settings,
  Shapes,
  Sigma,
  Sparkles,
  Star,
  Sun,
  Timer,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type { Course } from './course';
import type { Q } from './data/types';
import { ExamHome, ExamRun } from './Exam';
import { Practice } from './Practice';
import {
  deriveStatus,
  KIND_LABEL,
  levelStat,
  overall,
  STATUS_LABEL,
  type State,
  type Status,
} from './store';
import { Tex } from './Tex';
import { Bird } from '../v7/Art';
import { Modal, Tabs } from '../v7/shared';
import {
  patchShared,
  readShared,
  todayKey,
  type SharedSettings,
  type Subject,
  type ThemeId,
} from '../sharedSettings';

// 高数上/高数下与 Python 同款版式：顶栏（企鹅刷题+模拟考+设置）、极光大卡、
// 学习进度、今日复习、闯关路线、底栏五页，类名直接复用 v7.css；
// 底栏第五个 Python 是实验室、高数没有实验室，放模拟考（顶部也有入口）。
// 两门高数共用这套界面，题库/知识库/进度表由 course 配置区分。
type Tab = 'home' | 'bank' | 'knowledge' | 'review' | 'exam';
type Route =
  | { name: Tab }
  | { name: 'level'; lv: number }
  | { name: 'practice'; ids: string[]; start: number }
  | { name: 'article'; id: string }
  | { name: 'examRun' };

const TABS: { id: Tab; label: string; icon: typeof Compass }[] = [
  { id: 'home', label: '学习地图', icon: Compass },
  { id: 'bank', label: '题库', icon: LayoutGrid },
  { id: 'knowledge', label: '知识库', icon: BookOpen },
  { id: 'review', label: '错题本', icon: NotebookTabs },
  { id: 'exam', label: '模拟考', icon: Timer },
];

const LEVEL_ICONS_UP = [
  InfinityIcon,
  TrendingUp,
  Mountain,
  Scale,
  Sigma,
  Layers,
  Shapes,
  Sparkles,
  Trophy,
];
const LEVEL_ICONS_DOWN = [Sigma, Shapes, Mountain, Layers, Route, InfinityIcon];
const KIND_ICONS = { choice: ListChecks, fill: PenLine, step: ListOrdered, big: NotebookPen } as const;
const pad = (n: number) => String(n).padStart(2, '0');

function StarSet({ n }: { n: number }) {
  return (
    <span className="starset" aria-label={`${n} 颗星`}>
      {[1, 2, 3].map((k) => (
        <Star size={14} key={k} className={k <= n ? 'earned' : ''} fill="currentColor" />
      ))}
    </span>
  );
}

function QuestionRow({
  q,
  st,
  starred,
  onClick,
}: {
  q: Q;
  st: Status;
  starred?: boolean;
  onClick: () => void;
}) {
  const Icon = KIND_ICONS[q.kind];
  const tile = q.kind === 'choice' ? 'c0' : q.kind === 'fill' ? 'c1' : q.kind === 'big' ? 'c3' : 'c2';
  return (
    <button type="button" onClick={onClick} className="qrow" aria-label={`${q.title} ${STATUS_LABEL[st]}`}>
      <span className={`tile ${tile}`}>
        <Icon />
      </span>
      <span className="qname">
        <b>
          {q.title}
          {starred && (
            <>
              {' '}
              <Star size={13} className="gold" fill="currentColor" />
            </>
          )}
        </b>
        <small>
          第 {pad(q.lv)} 关 · {KIND_LABEL[q.kind]}
          {q.kind === 'big' ? ' · 整道手写 10 分' : q.opt ? ' · 选做' : ''} · {q.src}
        </small>
      </span>
      <span
        className={`status ${st === 'done' ? 'ok' : st === 'wrong' ? 'bad' : st === 'pending' ? 'gold' : ''}`}
      >
        {st === 'done' && <CircleCheck />}
        {st === 'wrong' && <CircleX />}
        {st === 'pending' && <History />}
        {st === 'new' ? '未开始' : STATUS_LABEL[st]}
      </span>
      <ChevronRight className="fade" />
    </button>
  );
}

export function GaoshuApp({
  course,
  onSubjectChange,
  othersToday,
}: {
  course: Course;
  onSubjectChange: (subject: Subject) => void;
  // 每日目标三门共用计数：另外两门今天刷过的题数由 SubjectApp 算好传入
  othersToday: number;
}) {
  const queryClient = useQueryClient();
  const stateQuery = useQuery({ queryKey: [course.queryKey], queryFn: course.getState });
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [settingsOpen, setSettingsOpen] = useState(false);
  // 共用设置（主题/动态效果/每日目标/字号）与 Python 那边同一份
  const [shared, setShared] = useState<SharedSettings>(readShared);
  const patch = (delta: Partial<SharedSettings>) => {
    patchShared(delta);
    setShared((prev) => ({ ...prev, ...delta }));
  };
  useEffect(() => {
    document.documentElement.dataset.theme = shared.theme;
    document.documentElement.dataset.motion = shared.motion === 'off' ? 'off' : 'on';
    document.documentElement.dataset.route = route.name;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        shared.theme === 'night'
          ? '#080f20'
          : shared.theme === 'paper'
            ? '#f5f1e9'
            : shared.theme === 'blocks'
              ? '#eff9f5'
              : '#f3f6fb',
      );
    }
  }, [shared.theme, shared.motion, route.name]);

  const state: State = stateQuery.data ?? { attempts: [], favorites: [], exams: [] };
  const status = useMemo(() => deriveStatus(state.attempts), [state.attempts]);
  const stats = useMemo(
    () => overall(state.attempts, status, course.bank),
    [state.attempts, status, course.bank],
  );
  const todayCount = useMemo(() => {
    const today = todayKey();
    const mine = new Set(
      state.attempts.filter((a) => todayKey(new Date(a.createdAt)) === today).map((a) => a.problemId),
    ).size;
    return mine + othersToday;
  }, [state.attempts, othersToday]);
  const starred = useMemo(
    () => new Set(state.favorites.filter((f) => f.starred).map((f) => f.problemId)),
    [state.favorites],
  );

  // 历史栈模型：底栏五页互相切换只 replace、不压栈；关卡/题目/文章/模拟考是
  // 钻取层，push 一层，返回逐层退回。
  function go(next: Route, replace = false) {
    setRoute(next);
    try {
      if (replace) history.replaceState({ route: next }, '');
      else history.pushState({ route: next }, '');
    } catch {
      /* 宿主不支持时忽略 */
    }
    window.scrollTo(0, 0);
  }
  function goTab(tab: Tab) {
    go({ name: tab }, true);
  }
  useEffect(() => {
    try {
      history.replaceState({ route: { name: 'home' } }, '');
    } catch {
      /* ignore */
    }
    const onPop = (e: PopStateEvent) => {
      const r = (e.state as { route?: Route } | null)?.route;
      setRoute(r ?? { name: 'home' });
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  function back() {
    try {
      history.back();
    } catch {
      goTab('home');
    }
  }

  const activeTab: Tab = TABS.some((t) => t.id === route.name)
    ? (route.name as Tab)
    : route.name === 'examRun'
      ? 'exam'
      : 'home';
  const immersive = route.name === 'practice' || route.name === 'examRun';
  const navButtons = TABS.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      type="button"
      aria-label={label}
      aria-current={activeTab === id ? 'page' : undefined}
      onClick={() => goTab(id)}
    >
      {activeTab === id && <span className="navlight" aria-hidden="true" />}
      <Icon />
      <span>{label}</span>
      {id === 'review' && stats.wrong + stats.pending > 0 && <i />}
    </button>
  ));

  return (
    <div
      className="gaoshu-root min-h-screen"
      data-theme={shared.theme}
      data-motion={shared.motion === 'off' ? 'off' : 'on'}
      style={{ '--gs-font': `${shared.font}px` } as React.CSSProperties}
    >
      {!immersive && (
        <header className="topbar">
          <div className="wrap">
            <button
              type="button"
              className="brand"
              aria-label={`企鹅刷题 ${course.label} 学习地图`}
              onClick={() => goTab('home')}
            >
              <Bird />
              企鹅刷题<span>{course.label}</span>
            </button>
            <nav aria-label="主导航">{navButtons}</nav>
            <div className="tools">
              <button type="button" className="examtop" onClick={() => goTab('exam')}>
                <Timer />
                <span>模拟考</span>
              </button>
              <button
                type="button"
                className="icon"
                aria-label="设置"
                title="设置"
                onClick={() => setSettingsOpen(true)}
              >
                <Settings />
              </button>
            </div>
          </div>
        </header>
      )}
      <main className="wrap page">
        {stateQuery.isError && stateQuery.data && (
          <p role="status" className="v-warn">
            显示上次保存的进度。
            <button className="subtle" onClick={() => stateQuery.refetch()}>
              重新同步
            </button>
          </p>
        )}
        {stateQuery.isPending ? (
          <div className="py-16 text-center text-sm text-[var(--dim)]">加载进度中…</div>
        ) : stateQuery.isError && !stateQuery.data ? (
          <div className="py-16 text-center text-sm">
            <p className="text-[var(--bad)]">暂时无法读取学习进度，请重试。</p>
            <button type="button" onClick={() => stateQuery.refetch()} className="primary mt-3 px-4">
              重试
            </button>
          </div>
        ) : route.name === 'home' ? (
          <HomePage
            onSubjectChange={onSubjectChange}
            course={course}
            state={state}
            status={status}
            stats={stats}
            goal={shared.goal}
            todayCount={todayCount}
            onLevel={(lv) => go({ name: 'level', lv })}
            onPractice={(ids, start) => go({ name: 'practice', ids, start })}
            onExam={() => goTab('exam')}
            onReview={() => goTab('review')}
            onSettings={() => setSettingsOpen(true)}
          />
        ) : route.name === 'level' ? (
          <LevelPage
            course={course}
            lv={route.lv}
            status={status}
            starred={starred}
            onBack={back}
            onPractice={(ids, start) => go({ name: 'practice', ids, start })}
          />
        ) : route.name === 'practice' ? (
          <Practice
            key={route.ids.join(',') + route.start}
            onPractice={(ids) => go({ name: 'practice', ids, start: 0 })}
            course={course}
            ids={route.ids}
            start={route.start}
            state={state}
            status={status}
            onBack={back}
            onOpenArticle={(id) => go({ name: 'article', id })}
          />
        ) : route.name === 'bank' ? (
          <BankPage
            course={course}
            status={status}
            starred={starred}
            onPractice={(ids, start) => go({ name: 'practice', ids, start })}
          />
        ) : route.name === 'knowledge' ? (
          <KnowledgePage course={course} onOpen={(id) => go({ name: 'article', id })} />
        ) : route.name === 'article' ? (
          <ArticlePage course={course} id={route.id} onBack={back} />
        ) : route.name === 'review' ? (
          <ReviewPage
            state={state}
            course={course}
            status={status}
            starred={starred}
            onPractice={(ids, start) => go({ name: 'practice', ids, start })}
          />
        ) : route.name === 'exam' ? (
          <ExamHome course={course} state={state} onStart={() => go({ name: 'examRun' })} />
        ) : (
          <ExamRun course={course} onExit={back} />
        )}
      </main>

      {!immersive && (
        <nav className="mobile" aria-label="主导航">
          {navButtons}
        </nav>
      )}

      {settingsOpen && (
        <SettingsModal
          course={course}
          shared={shared}
          onPatch={patch}
          onSubjectChange={onSubjectChange}
          onClose={() => setSettingsOpen(false)}
          onChanged={() => queryClient.invalidateQueries({ queryKey: [course.queryKey] })}
        />
      )}
    </div>
  );
}

function HomePage({
  onSubjectChange,
  course,
  state,
  status,
  stats,
  goal,
  todayCount,
  onLevel,
  onPractice,
  onExam,
  onReview,
  onSettings,
}: {
  onSubjectChange: (subject: Subject) => void;
  course: Course;
  state: State;
  goal: number;
  todayCount: number;
  status: Map<string, Status>;
  stats: ReturnType<typeof overall>;
  onLevel: (lv: number) => void;
  onPractice: (ids: string[], start: number) => void;
  onExam: () => void;
  onReview: () => void;
  onSettings: () => void;
}) {
  const [medals, showMedals] = useState(false);
  const [listStyle, setListStyle] = useState(false);
  const nextQ = course.bank.find((q) => !q.opt && status.get(q.id) !== 'done');
  const active = course.levels[(nextQ?.lv ?? course.levels.length) - 1] ?? course.levels[0]!;
  const totalStars = course.levels.reduce((s, l) => s + levelStat(l.lv, status, course.bank).stars, 0);
  const wrongQs = course.bank.filter((q) => status.get(q.id) === 'wrong');
  const pendingQs = course.bank.filter((q) => status.get(q.id) === 'pending');
  const hist = timeline(state.attempts);
  const warmQueue = course.bank.filter((q) => !q.opt && status.get(q.id) !== 'done').slice(0, 5);
  const bigQs = course.bank.filter((q) => q.kind === 'big');

  const notes = state.favorites.filter((f) => f.note && course.byId.has(f.problemId));
  const saved = state.favorites.filter((f) => f.starred && course.byId.has(f.problemId));
  const bigNext = bigQs.findIndex((q) => status.get(q.id) !== 'done');

  // 连续天数与近 7 天：按本门作答日期算（每日目标计数三门共用）
  const days = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const a of state.attempts) {
      const key = todayKey(new Date(a.createdAt));
      if (!map.has(key)) map.set(key, new Set());
      map.get(key)!.add(a.problemId);
    }
    return map;
  }, [state.attempts]);
  return (
    <div className="home v-home">
      <Switcher subject={course.subject} change={onSubjectChange} />
      <div className="hero polar">
        <MathScene surface={course.subject === 'gaoshu2'} />
        <div className="hero-copy">
          <span className="eyebrow">
            <Flag size={15} fill="currentColor" />
            {nextQ ? `第 ${pad(active.lv)} 关 · ${course.stage(active.lv)}` : '已完成全部关卡'}
          </span>
          <h1 className={active.name.length > 7 ? 'long' : ''}>{nextQ ? active.name : '全关通关！'}</h1>
          <p>{nextQ ? course.heroSubs[active.lv - 1] : '再来一道随机题，保持手感。'}</p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              if (nextQ) {
                const ids = course.bank.filter((q) => q.lv === nextQ.lv).map((q) => q.id);
                onPractice(ids, ids.indexOf(nextQ.id));
              } else {
                const all = warmQueue.length ? warmQueue : course.bank.filter((q) => !q.opt);
                onPractice(
                  all.map((q) => q.id),
                  Math.floor(Math.random() * all.length),
                );
              }
            }}
          >
            {nextQ ? (stats.tried ? '继续学习' : '开始闯关') : '随机练习'}
            <ArrowRight size={19} />
          </button>
        </div>
      </div>

      <Dashboard
        subject={course.subject}
        articles={course.articles}
        bank={course.bank}
        hist={hist}
        days={Object.fromEntries([...days].map(([k, v]) => [k, v.size]))}
        goal={goal}
        count={todayCount}
        settings={onSettings}
        medals={() => showMedals(true)}
        practice={(list: Q[], i = 0) =>
          onPractice(
            list.map((q) => q.id),
            i,
          )
        }
        special={() =>
          onPractice(
            bigQs.map((q) => q.id),
            Math.max(0, bigNext),
          )
        }
      />
      {medals && (
        <Modal title="我的勋章" close={() => showMedals(false)}>
          <div className="medalIntro">
            <StarSet n={3} />
            <p>
              每关独立完成三分之一、三分之二和全部题目时，各点亮一颗星。当前共获得{' '}
              <b>
                {totalStars} / {course.levels.length * 3}
              </b>{' '}
              颗星。
            </p>
          </div>
        </Modal>
      )}
      <div className="trail panel">
        <div className="flex heading">
          <h2>
            闯关路线 <small>共 {course.levels.length} 关</small>
          </h2>
          <button type="button" className="subtle" onClick={() => setListStyle(!listStyle)}>
            {listStyle ? <Route /> : <Layers />}
            {listStyle ? '地图模式' : '紧凑列表'}
          </button>
        </div>
        <div key={String(listStyle)} className={listStyle ? 'flat' : 'path'}>
          {course.levels.map((level, i) => {
            const s = levelStat(level.lv, status, course.bank);
            const cleared = s.done === s.required;
            const isCurrent = nextQ?.lv === level.lv;
            const Icon = (course.subject === 'gaoshu2' ? LEVEL_ICONS_DOWN : LEVEL_ICONS_UP)[i] ?? Trophy;
            return (
              <button
                key={level.lv}
                type="button"
                className={`stop ${isCurrent ? 'current ' : ''}${cleared ? 'passed' : ''}`}
                style={{ '--step': i, '--hue': course.hues[i] } as React.CSSProperties}
                aria-label={`第 ${level.lv} 关 ${level.name}，已对 ${s.done}/${s.required}`}
                onClick={() => onLevel(level.lv)}
              >
                <span className="node">{cleared ? <Check /> : <Icon />}</span>
                <span className="trailtext">
                  <span className="stage">
                    第 {pad(level.lv)} 关{isCurrent && <em>当前</em>}
                  </span>
                  <strong>{level.name}</strong>
                  <small>{level.sub}</small>
                </span>
                <span className="meter">
                  <StarSet n={s.stars} />
                  <span>
                    {s.done} <span>/ {s.required}</span>
                  </span>
                  <span className="bar">
                    <i style={{ width: (s.required ? (100 * s.done) / s.required : 0) + '%' }} />
                  </span>
                </span>
                <ChevronRight className="arr" />
              </button>
            );
          })}
        </div>
      </div>

      <aside>
        <section className="panel examlink">
          <div>
            <span className="eyebrow">
              <Timer size={16} /> 限时挑战
            </span>
            <h2>模拟考试</h2>
            <p>
              {state.exams.length
                ? `已考 ${state.exams.length} 次 · 最高 ${Math.max(...state.exams.map((e) => e.score))} 分`
                : '标准卷 · 手写综合卷'}
            </p>
            <button type="button" className="primary" onClick={onExam}>
              进入考场 <ArrowRight size={16} />
            </button>
          </div>
          <div className="clock">
            <Timer size={108} strokeWidth={1.6} />
          </div>
        </section>
        <section className="panel shortcuts">
          <h2>快捷练习</h2>
          <button type="button" className="link0" onClick={onReview}>
            <span className="tile c0">
              <History />
            </span>
            错题复习
            <small>{wrongQs.length + pendingQs.length} 题</small>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="link1"
            onClick={() => {
              const pool = course.bank.filter((q) => !q.opt && status.get(q.id) !== 'done');
              const pick = pool[Math.floor(Math.random() * pool.length)] ?? course.bank[0]!;
              const ids = course.bank.filter((q) => q.lv === pick.lv).map((q) => q.id);
              onPractice(ids, ids.indexOf(pick.id));
            }}
          >
            <span className="tile c1">
              <Sparkles />
            </span>
            随机一题
            <small>未掌握优先</small>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="link2"
            disabled={!saved.length}
            onClick={() =>
              onPractice(
                saved.map((q) => q.problemId),
                0,
              )
            }
          >
            <span className="tile c2">
              <Star />
            </span>
            我的收藏<small>{saved.length} 题</small>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="link3"
            disabled={!notes.length}
            onClick={() =>
              onPractice(
                notes.map((q) => q.problemId),
                0,
              )
            }
          >
            <span className="tile c3">
              <NotebookPen />
            </span>
            我的笔记<small>{notes.length} 条</small>
            <ChevronRight size={16} />
          </button>
        </section>
        <div className="sidefoot">{course.label} · 企鹅刷题 V8</div>
      </aside>
    </div>
  );
}

function LevelPage({
  course,
  lv,
  status,
  starred,
  onBack,
  onPractice,
}: {
  course: Course;
  lv: number;
  status: Map<string, Status>;
  starred: Set<string>;
  onBack: () => void;
  onPractice: (ids: string[], start: number) => void;
}) {
  const level = course.levels.find((l) => l.lv === lv) ?? course.levels[0]!;
  const qs = course.bank.filter((q) => q.lv === lv);
  const s = levelStat(lv, status, course.bank);
  const firstUndone = qs.findIndex((q) => status.get(q.id) !== 'done');
  return (
    <div className="narrow">
      <div className="toolbar">
        <button type="button" className="back" onClick={onBack}>
          <ArrowLeft /> 返回
        </button>
        <StarSet n={s.stars} />
      </div>
      <div className="pageTitle">
        <div>
          <span className="eyebrow">第 {pad(lv)} 关</span>
          <h1>{level.name}</h1>
          <p>
            {level.goal} · 已对 {s.done}/{s.required} 必做 · 共 {s.total} 题（含整道大题{' '}
            {qs.filter((q) => q.kind === 'big').length} 道，在本关末尾）
          </p>
        </div>
        <button
          type="button"
          className="primary"
          onClick={() =>
            onPractice(
              qs.map((q) => q.id),
              Math.max(0, firstUndone),
            )
          }
        >
          <Play size={16} /> {firstUndone === -1 ? '再刷一遍' : s.done === 0 ? '开始本关' : '继续本关'}
        </button>
      </div>
      <section className="panel listbox">
        <div className="questions">
          {qs.map((q, i) => (
            <QuestionRow
              key={q.id}
              q={q}
              st={status.get(q.id) ?? 'new'}
              starred={starred.has(q.id)}
              onClick={() =>
                onPractice(
                  qs.map((x) => x.id),
                  i,
                )
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function BankPage({
  course,
  status,
  starred,
  onPractice,
}: {
  course: Course;
  status: Map<string, Status>;
  starred: Set<string>;
  onPractice: (ids: string[], start: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | Status | 'starred'>('all');
  const [kind, setKind] = useState<'all' | Q['kind']>('all');
  const [lv, setLv] = useState(0);
  const list = course.bank.filter((q) => {
    if (kind !== 'all' && q.kind !== kind) return false;
    if (lv && q.lv !== lv) return false;
    if (filter === 'starred' && !starred.has(q.id)) return false;
    if (filter !== 'all' && filter !== 'starred' && (status.get(q.id) ?? 'new') !== filter) return false;
    if (query && !`${q.title}${q.src}${q.stem}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });
  const chips: { id: typeof filter; label: string }[] = [
    { id: 'all', label: '全部' },
    { id: 'new', label: '未做' },
    { id: 'done', label: '已对' },
    { id: 'wrong', label: '错题' },
    { id: 'pending', label: '待独立' },
    { id: 'starred', label: '收藏' },
  ];
  return (
    <div className="narrow">
      <div className="pageTitle">
        <div>
          <h1>题库</h1>
          <p>
            共 {course.bank.length} 题 · 必做 {course.bank.filter((q) => !q.opt).length} · 选做{' '}
            {course.bank.filter((q) => q.opt && q.kind !== 'big').length} · 整道大题{' '}
            {course.bank.filter((q) => q.kind === 'big').length}
          </p>
        </div>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="搜索题目"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜题名、题型…"
          />
        </label>
      </div>
      <section className="panel listbox">
        <div className="flex filters">
          <div className="tabs" role="group" aria-label="按状态筛选">
            {chips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                aria-pressed={filter === chip.id}
                className={filter === chip.id ? 'active' : ''}
                onClick={() => setFilter(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <select aria-label="按关卡筛选" value={lv} onChange={(e) => setLv(Number(e.target.value))}>
            <option value={0}>全部关卡</option>
            {course.levels.map((l) => (
              <option key={l.lv} value={l.lv}>
                第 {l.lv} 关
              </option>
            ))}
          </select>
        </div>
        <div className="tabs" role="group" aria-label="按题型筛选">
          {(
            [
              { id: 'all', label: '全部题型' },
              { id: 'choice', label: '选择' },
              { id: 'fill', label: '填空' },
              { id: 'step', label: '步骤' },
              { id: 'big', label: '大题' },
            ] as { id: typeof kind; label: string }[]
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={kind === chip.id}
              className={kind === chip.id ? 'active' : ''}
              onClick={() => setKind(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <small>共 {list.length} 题</small>
        <div className="questions">
          {list.map((q, i) => (
            <QuestionRow
              key={q.id}
              q={q}
              st={status.get(q.id) ?? 'new'}
              starred={starred.has(q.id)}
              onClick={() =>
                onPractice(
                  list.map((x) => x.id),
                  i,
                )
              }
            />
          ))}
          {list.length === 0 && (
            <div className="empty">
              <p>没有符合的题目，换个筛选试试。</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function KnowledgePage({ course, onOpen }: { course: Course; onOpen: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const list = course.articles.filter(
    (a) => !query || `${a.title}${a.tags}${a.body}`.toLowerCase().includes(query.toLowerCase()),
  );
  const cheat = list.find((a) => a.id === course.cheatId);
  return (
    <div className="narrow">
      <div className="pageTitle">
        <div>
          <h1>知识库</h1>
          <p>共 {course.articles.length} 篇 · 先看基础，再刷题</p>
        </div>
        <label className="search">
          <Search size={16} />
          <input
            aria-label="搜索知识点"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={course.searchHint}
          />
        </label>
      </div>
      <Bookmarks subject={course.subject} articles={course.articles} open={onOpen} />
      {cheat && (
        <button
          type="button"
          onClick={() => onOpen(cheat.id)}
          aria-label="速记一页"
          className="panel plan"
        >
          <span className="tile">
            <Sparkles />
          </span>
          <span>
            <b>速记一页（考前看这些）</b>
            <small>{course.cheatDesc}</small>
          </span>
          <span className="planGo">
            打开 <ChevronRight />
          </span>
        </button>
      )}
      {course.levels.map((level) => {
        const arts = list.filter((a) => a.lv === level.lv);
        if (!arts.length) return null;
        return (
          <section key={level.lv} className="panel topic">
            <h3>
              第 {pad(level.lv)} 关 · {level.name}
            </h3>
            {arts.map((a) => (
              <button key={a.id} type="button" onClick={() => onOpen(a.id)} aria-label={a.title}>
                {a.title}
                <small>{course.bank.filter((q) => q.kp === a.id).length} 题</small>
                <ChevronRight size={16} />
              </button>
            ))}
          </section>
        );
      })}
      {list.length === 0 && (
        <div className="empty">
          <p>没搜到，换个词试试。</p>
        </div>
      )}
    </div>
  );
}

function ArticlePage({ course, id, onBack }: { course: Course; id: string; onBack: () => void }) {
  const article = course.articles.find((a) => a.id === id);
  if (!article) return null;
  return (
    <div className="narrow">
      <div className="toolbar">
        <button type="button" className="back" onClick={onBack}>
          <ArrowLeft /> 返回
        </button>
      </div>
      <section className="panel statement">
        <BookmarkToggle subject={course.subject} id={id} />
        <h1>{article.title}</h1>
        <div className="overflow-x-auto">
          <Tex text={article.body} />
        </div>
      </section>
    </div>
  );
}

function ReviewPage({
  state,
  course,
  status,
  starred,
  onPractice,
}: {
  state: State;
  course: Course;
  status: Map<string, Status>;
  starred: Set<string>;
  onPractice: (ids: string[], start: number) => void;
}) {
  const wrong = course.bank.filter((q) => status.get(q.id) === 'wrong');
  const pending = course.bank.filter((q) => status.get(q.id) === 'pending');
  const queue = [...wrong, ...pending];
  return (
    <div className="narrow">
      <ReviewSummary
        subject={course.subject}
        hist={timeline(state.attempts)}
        bank={course.bank}
        practice={(list: Q[]) =>
          onPractice(
            list.map((q) => q.id),
            0,
          )
        }
      />
      <div className="pageTitle">
        <div>
          <h1>错题本</h1>
          <p>做错的题自动进来。看过解析做对记为「待独立完成」，之后不看解析独立做对才移出。</p>
        </div>
        {queue.length > 0 && (
          <button
            type="button"
            className="primary"
            onClick={() =>
              onPractice(
                queue.map((q) => q.id),
                0,
              )
            }
          >
            <Play size={16} /> 开始重练（{queue.length} 题）
          </button>
        )}
      </div>
      {queue.length === 0 ? (
        <section className="panel empty">
          <p>错题本是空的，去地图继续刷。</p>
        </section>
      ) : (
        <section className="panel listbox">
          {wrong.length > 0 && (
            <>
              <h3 className="blocktitle">错题（{wrong.length}）</h3>
              <div className="questions">
                {wrong.map((q, i) => (
                  <QuestionRow
                    key={q.id}
                    q={q}
                    st="wrong"
                    starred={starred.has(q.id)}
                    onClick={() =>
                      onPractice(
                        queue.map((x) => x.id),
                        i,
                      )
                    }
                  />
                ))}
              </div>
            </>
          )}
          {pending.length > 0 && (
            <>
              <h3 className="blocktitle">待独立完成（{pending.length}）</h3>
              <div className="questions">
                {pending.map((q, i) => (
                  <QuestionRow
                    key={q.id}
                    q={q}
                    st="pending"
                    starred={starred.has(q.id)}
                    onClick={() =>
                      onPractice(
                        queue.map((x) => x.id),
                        wrong.length + i,
                      )
                    }
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

const THEMES: { id: ThemeId; label: string; icon: typeof Sun }[] = [
  { id: 'clear', label: '清爽', icon: Sun },
  { id: 'blocks', label: '积木', icon: Blocks },
  { id: 'paper', label: '纸墨', icon: Book },
  { id: 'night', label: '极光', icon: Moon },
];

function SettingsModal({
  course,
  shared,
  onPatch,
  onSubjectChange,
  onClose,
  onChanged,
}: {
  course: Course;

  shared: SharedSettings;
  onPatch: (delta: Partial<SharedSettings>) => void;
  onSubjectChange: (subject: Subject) => void;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState('');

  const reset = useMutation({
    mutationFn: async () => {
      await course.reset();
      await clearExtras(course.subject);
    },
    onSuccess: () => {
      onChanged();
      setMessage('进度已重置。');
      setConfirmReset(false);
    },
    onError: () => setMessage('重置失败，再试一次。'),
  });
  return (
    <Modal title="学习设置" close={onClose}>
      <h3>学什么</h3>
      <Tabs
        items={['Python', '高数上', '高数下']}
        value={course.label}
        name="学什么"
        change={(name: string) =>
          onSubjectChange(name === '高数上' ? 'gaoshu' : name === '高数下' ? 'gaoshu2' : 'python')
        }
      />
      <h3>界面主题</h3>
      <div className="swatches">
        {THEMES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={shared.theme === id}
            className={`theme-${id}${shared.theme === id ? ' chosen' : ''}`}
            onClick={() => onPatch({ theme: id })}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <div className="prefmotion">
        <div>
          <h3>动态效果</h3>
          <small>跟随系统的减少动态效果设置</small>
        </div>
        <button
          type="button"
          role="switch"
          aria-label="动态效果"
          aria-checked={shared.motion !== 'off'}
          className="switch"
          onClick={() => onPatch({ motion: shared.motion === 'off' ? 'auto' : 'off' })}
        >
          <span />
        </button>
      </div>
      <h3>每日目标</h3>
      <Tabs
        items={['3 题', '5 题', '10 题', '15 题', '20 题']}
        value={`${shared.goal} 题`}
        name="每日目标"
        change={(s: string) => onPatch({ goal: parseInt(s) })}
      />
      <p>Python、高数上、高数下共用计数，三门刷的题一起算。</p>
      <h3>代码编辑器字号</h3>
      <Tabs
        items={['14', '15', '16', '18', '20']}
        value={String(shared.font)}
        name="代码编辑器字号"
        change={(s: string) => onPatch({ font: Number(s) })}
      />
      <p>Python 编辑器使用这个字号。</p>
      <ReadingPrefs />
      <h3>复习安排</h3>
      <p>
        错题当天重练，参考解析后答对的题次日重做。独立答对后按 3、7、14、30 天回顾，每次最多 5 题。
        独立答对才移出错题本。
      </p>
      <Backup subject={course.subject} />
      <div className="row actions">
        <button type="button" className="plain bad" onClick={() => setConfirmReset(true)}>
          重置
        </button>
      </div>
      {confirmReset && (
        <div className="hint">
          <p>
            确定重置？{course.label}
            的作答记录、错题本、收藏笔记、模拟考成绩全部清空，不能恢复。另外两门的进度不受影响。
          </p>
          <div className="row">
            <button type="button" className="secondary" onClick={() => setConfirmReset(false)}>
              取消
            </button>
            <button
              type="button"
              className="primary"
              disabled={reset.isPending}
              onClick={() => reset.mutate()}
            >
              确定重置
            </button>
          </div>
        </div>
      )}
      {message && (
        <p className="bad" role="status">
          {message}
        </p>
      )}
      <details className="about">
        <summary>题型来源</summary>
        <p>{course.about}</p>
      </details>
    </Modal>
  );
}

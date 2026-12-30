import { clearExtras } from '../v8/Backup';
import { Dashboard } from '../v8/Hub';
import { Catalog, ClearDesk } from '../atlas/Catalog';
import { Header } from '../atlas/Shell';
import { read, write } from '../v8/storage';
import { timeline } from '../v8/learning';
import { BookmarkToggle, Bookmarks, ReviewSummary } from '../v8/Toolkit';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  CircleCheck,
  CircleX,
  History,
  ListChecks,
  ListOrdered,
  NotebookPen,
  PenLine,
  Play,
  Search,
  Star,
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
import { Modal } from '../v7/shared';
import { StudyPreferences } from '../atlas/Preferences';
import {
  patchShared,
  readShared,
  todayKey,
  type SharedSettings,
  type Subject,
  type ThemeId,
} from '../sharedSettings';

// 上、下册复用目录、导航和答题组件，练习记录仍按科目隔离。
type Tab = 'home' | 'bank' | 'knowledge' | 'review' | 'written' | 'exam';
type Route =
  | { name: Tab }
  | { name: 'level'; lv: number }
  | { name: 'practice'; ids: string[]; start: number; from?: Tab }
  | { name: 'article'; id: string }
  | { name: 'examRun' };

const emptyFilter = { q: '', mode: '全部状态', level: 0, kind: '全部', page: 1 };
type Filter = typeof emptyFilter;
const TABS: Tab[] = ['home', 'bank', 'knowledge', 'review', 'written', 'exam'];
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
    <button
      type="button"
      onClick={onClick}
      className="qrow"
      aria-label={`${q.title} ${STATUS_LABEL[st]}`}
    >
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
  const [bankFilter, setBankFilter] = useState(emptyFilter);
  const [writtenFilter, setWrittenFilter] = useState(emptyFilter);
  const [articleTerm, setArticleTerm] = useState('');
  const [reading, setReading] = useState<string | null>(null);
  const article =
    reading && route.name === 'practice' ? course.articles.find((a) => a.id === reading) : null;
  const restoreY = useRef(0);
  useLayoutEffect(() => {
    window.scrollTo(0, restoreY.current);
  }, [route]);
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
        getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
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
    if (next.name === 'practice') next = { ...next, from: activeTab };
    setReading(null);
    restoreY.current = 0;
    setRoute(next);
    try {
      const nextState = { route: next, subject: course.subject };
      if (replace) history.replaceState(nextState, '');
      else {
        history.replaceState(
          { ...history.state, route, subject: course.subject, top: window.scrollY },
          '',
        );
        history.pushState(nextState, '');
      }
    } catch {
      /* 宿主不支持时忽略 */
    }
    window.scrollTo(0, 0);
  }
  function goTab(tab: Tab) {
    if (tab === route.name) {
      if (tab === 'bank') setBankFilter(emptyFilter);
      if (tab === 'written') setWrittenFilter(emptyFilter);
      if (tab === 'knowledge') setArticleTerm('');
    }
    go({ name: tab }, true);
  }
  useEffect(() => {
    try {
      history.scrollRestoration = 'manual';
      history.replaceState({ route: { name: 'home' }, subject: course.subject }, '');
    } catch {
      /* ignore */
    }
    const onPop = (e: PopStateEvent) => {
      setReading(null);
      const entry = e.state?.subject === course.subject ? e.state : null;
      restoreY.current = entry?.top ?? 0;
      setRoute(entry?.route ?? { name: 'home' });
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

  const activeTab: Tab = TABS.includes(route.name as Tab)
    ? (route.name as Tab)
    : route.name === 'examRun'
      ? 'exam'
      : route.name === 'article'
        ? 'knowledge'
        : route.name === 'practice'
          ? (route.from ?? 'home')
          : 'home';
  const immersive = route.name === 'examRun';
  return (
    <div
      className="gaoshu-root min-h-screen"
      data-theme={shared.theme}
      data-motion={shared.motion === 'off' ? 'off' : 'on'}
      style={{ '--gs-font': `${shared.font}px` } as React.CSSProperties}
    >
      <Header
        subject={course.subject}
        current={activeTab}
        navigate={goTab}
        review={stats.wrong + stats.pending}
        theme={shared.theme}
        setTheme={(theme: ThemeId) => patch({ theme })}
        exam={() => goTab('exam')}
        settings={() => setSettingsOpen(true)}
        immersive={immersive}
      >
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
              goal={shared.goal}
              todayCount={todayCount}
              onLevel={(lv) => go({ name: 'level', lv })}
              onPractice={(ids, start) => go({ name: 'practice', ids, start })}
              onExam={() => goTab('exam')}
              onArticle={(id) => go({ name: 'article', id })}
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
              onOpenArticle={setReading}
            />
          ) : route.name === 'bank' || route.name === 'written' ? (
            <BankPage
              key={route.name}
              written={route.name === 'written'}
              value={route.name === 'written' ? writtenFilter : bankFilter}
              update={route.name === 'written' ? setWrittenFilter : setBankFilter}
              notes={Object.fromEntries(state.favorites.map((f) => [f.problemId, f.note ?? '']))}
              course={course}
              status={status}
              starred={starred}
              onPractice={(ids, start) => go({ name: 'practice', ids, start })}
            />
          ) : route.name === 'knowledge' ? (
            <KnowledgePage
              course={course}
              query={articleTerm}
              setQuery={setArticleTerm}
              onOpen={(id) => go({ name: 'article', id })}
            />
          ) : route.name === 'article' ? (
            <ArticlePage course={course} id={route.id} onBack={back} />
          ) : route.name === 'review' ? (
            <ReviewPage
              toBank={() => {
                setBankFilter(emptyFilter);
                goTab('bank');
              }}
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
      </Header>

      {article && (
        <Modal title={article.title} close={() => setReading(null)} wide>
          <BookmarkToggle subject={course.subject} id={article.id} />
          <div className="reading-body">
            <Tex text={article.body} />
          </div>
        </Modal>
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
  goal,
  todayCount,
  onLevel,
  onPractice,
  onExam,
  onArticle,
  onReview,
  onSettings,
}: {
  onSubjectChange: (subject: Subject) => void;
  course: Course;
  state: State;
  goal: number;
  todayCount: number;
  status: Map<string, Status>;
  onLevel: (lv: number) => void;
  onPractice: (ids: string[], start: number) => void;
  onExam: () => void;
  onArticle: (id: string) => void;
  onReview: () => void;
  onSettings: () => void;
}) {
  const [medals, showMedals] = useState(false);
  const [listStyle, setListStyle] = useState(() => read(course.subject + '.compact') === true);
  const totalStars = course.levels.reduce((s, l) => s + levelStat(l.lv, status, course.bank).stars, 0);
  const hist = timeline(state.attempts);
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
    <>
      <Dashboard
        subject={course.subject}
        onSubjectChange={onSubjectChange}
        levels={course.levels}
        heroSubs={course.heroSubs}
        stage={course.stage}
        openLevel={onLevel}
        openArticle={onArticle}
        compact={listStyle}
        setCompact={(value: boolean) => {
          setListStyle(value);
          write(course.subject + '.compact', value);
        }}
        notes={Object.fromEntries(notes.map((f) => [f.problemId, f.note]))}
        stars={saved.map((f) => f.problemId)}
        openStars={() =>
          onPractice(
            saved.map((f) => f.problemId),
            0,
          )
        }
        openNotes={() =>
          onPractice(
            notes.map((f) => f.problemId),
            0,
          )
        }
        wrong={onReview}
        exam={onExam}
        examHint={
          state.exams.length
            ? `已考 ${state.exams.length} 次 · 最高 ${Math.max(...state.exams.map((e) => e.score))} 分`
            : '标准卷 · 手写综合卷'
        }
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
    </>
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
  written,
  course,
  status,
  starred,
  value,
  update,
  notes,
  onPractice,
}: {
  written: boolean;
  course: Course;
  status: Map<string, Status>;
  starred: Set<string>;
  value: Filter;
  update: (value: Filter) => void;
  notes: Record<string, string>;
  onPractice: (ids: string[], start: number) => void;
}) {
  const all = written ? course.bank.filter((q) => q.kind === 'big') : course.bank;
  const term = value.q.trim().toLowerCase();
  const modes = ['全部状态', '未做', '已对', '错题', '待独立完成', '已收藏', '有笔记'];
  const list = all.filter((q) => {
    if (value.level && q.lv !== value.level) return false;
    if (value.kind !== '全部' && KIND_LABEL[q.kind] !== value.kind) return false;
    if (value.mode === '已收藏' && !starred.has(q.id)) return false;
    if (value.mode === '有笔记' && !notes[q.id]) return false;
    if (
      !['全部状态', '已收藏', '有笔记'].includes(value.mode) &&
      STATUS_LABEL[status.get(q.id) ?? 'new'] !== value.mode
    )
      return false;
    return !term || [q.title, q.src, q.stem, notes[q.id]].join(' ').toLowerCase().includes(term);
  });
  const ids = list.map((q) => q.id);
  const first = Math.max(
    0,
    list.findIndex((q) => status.get(q.id) !== 'done'),
  );
  return (
    <div className="narrow library catalog-page">
      <div className="pageTitle">
        <div>
          <h1>
            {course.label} {written ? '大题练习' : '题库'}
          </h1>
          {written ? (
            <p>共 {all.length} 道大题 · 支持手写和打字</p>
          ) : (
            <p>
              {all.filter((q) => !q.opt).length} 道必做 ·{' '}
              {all.filter((q) => q.opt && q.kind !== 'big').length} 道选做 ·{' '}
              {all.filter((q) => q.kind === 'big').length} 道大题
            </p>
          )}
        </div>
        {list.length > 0 && (
          <button type="button" className="primary" onClick={() => onPractice(ids, first)}>
            <Play size={16} fill="currentColor" />
            开始练习
          </button>
        )}
      </div>
      <Catalog
        levels={course.levels}
        modes={modes}
        kinds={written ? null : Object.values(KIND_LABEL)}
        all={all}
        list={list}
        value={value}
        change={(patch: Partial<Filter>) => update({ ...value, ...patch })}
        placeholder="搜索题目、公式或笔记"
        clear={() => update(emptyFilter)}
        side
        renderRows={(rows: Q[], offset: number) => (
          <div className="questions">
            {rows.map((q, i) => (
              <QuestionRow
                key={q.id}
                q={q}
                st={status.get(q.id) ?? 'new'}
                starred={starred.has(q.id)}
                onClick={() => onPractice(ids, offset + i)}
              />
            ))}
          </div>
        )}
      />
    </div>
  );
}

function KnowledgePage({
  course,
  onOpen,
  query,
  setQuery,
}: {
  course: Course;
  onOpen: (id: string) => void;
  query: string;
  setQuery: (q: string) => void;
}) {
  const list = course.articles.filter(
    (a) => !query || `${a.title}${a.tags}${a.body}`.toLowerCase().includes(query.toLowerCase()),
  );
  const cheat = list.find((a) => a.id === course.cheatId);
  return (
    <div className="narrow">
      <div className="pageTitle">
        <div>
          <h1>{course.label} 知识库</h1>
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
            <BookOpen />
          </span>
          <span>
            <b>考前速记</b>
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
  toBank,
  state,
  course,
  status,
  starred,
  onPractice,
}: {
  toBank: () => void;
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
    <div className="narrow review-page">
      <div className="pageTitle">
        <div>
          <h1>错题本</h1>
          <p>独立答对后自动移出</p>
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
      {queue.length === 0 ? (
        <ClearDesk go={toBank} />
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
    <StudyPreferences
      subject={course.subject}
      settings={shared}
      patch={onPatch}
      onSubjectChange={onSubjectChange}
      close={onClose}
    >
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
    </StudyPreferences>
  );
}

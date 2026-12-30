import { Backup, clearExtras } from '../v8/Backup';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { NavGlow, stopParty } from './Aurora';
import { ReadingPrefs } from '../v8/Toolkit';
import { api } from '../api';
import licensesUrl from './licenses.txt?url';
import auroraUrl from './aurora-img';
import {
  BookOpen,
  NotebookTabs,
  SquareTerminal,
  Timer,
  Sun,
  Moon,
  Blocks,
  Book,
  Settings,
  Compass,
  LayoutGrid,
} from 'lucide-react';
import { logAnswer } from '../v8/learning';
import { KEY, load, fresh, finish, redo, record } from './store';
import { bank, byId } from './bank';
import { Bird } from './Art';
import { Context, useApp, Modal, Tabs } from './shared';
import { Home, Library, Knowledge, Pattern } from './Pages';
import { Practice, ExamStart, Exam, Report } from './Practice';
const nav = [
  ['home', '学习地图', Compass],
  ['bank', '题库', LayoutGrid],
  ['knowledge', '知识库', BookOpen],
  ['review', '错题本', NotebookTabs],
  ['lab', '实验室', SquareTerminal],
];
const defaults = { q: '', mode: '全部状态', kind: '全部', level: 0 };
// 历史栈模型：底栏五页是栈底，互相切换只 replace、不压栈，宿主返回键
// 在底栏页一次就退出空间；关卡/题目/模拟考是钻取层，push 一层，返回
// 逐层退回（题目→题单→地图）。模拟考三页互相 replace，不叠层。
const TAB_ROUTES = new Set(['home', 'bank', 'knowledge', 'review', 'lab']);
const EXAM_ROUTES = new Set(['exam', 'test', 'result']);
// 极光背景图走打包资源路径，CSS 里用 var(--aurora-img) 引用
document.documentElement.style.setProperty(
  '--aurora-img',
  'url("' + new URL(auroraUrl, document.baseURI).href + '")',
);
// 服务端进度同步：attempts 是空间数据库里的作答流水。V7 本地记录由
// store.load() 从 V6 记录转换；SYNC_KEY 沿用 V6 的键，记已反映到本地的
// 服务端条数，避免把已迁移的 attempts 再叠加一遍。新提交双写回服务端，
// 导入备份/重置整包替换时 suppressSync 打开，不把整包记录写回服务端。
const SYNC_KEY = 'penguin.python.v6.serverSynced';
let suppressSync = false;
function syncedCount() {
  try {
    return Math.max(0, parseInt(localStorage.getItem(SYNC_KEY)) || 0);
  } catch {
    return 0;
  }
}
function setSyncedCount(n) {
  try {
    localStorage.setItem(SYNC_KEY, String(n));
  } catch {}
}
function Preferences({ close }) {
  const { db, update, patch, toast, go, onSubjectChange } = useApp();
  const [prompt, set] = useState(null),
    [lic, show] = useState(false);
  const themes = [
    ['clear', '清爽', Sun],
    ['blocks', '积木', Blocks],
    ['paper', '纸墨', Book],
    ['night', '极光', Moon],
  ];
  return (
    <Modal title="学习设置" close={close}>
      <h3>学什么</h3>
      <Tabs
        items={['Python', '高数上', '高数下']}
        value="Python"
        name="学什么"
        change={(name) =>
          onSubjectChange(name === '高数上' ? 'gaoshu' : name === '高数下' ? 'gaoshu2' : 'python')
        }
      />
      <h3>界面主题</h3>
      <div className="swatches">
        {themes.map(([id, label, I]) => (
          <button
            className={'theme-' + id + (db.theme === id ? ' chosen' : '')}
            key={id}
            aria-pressed={db.theme === id}
            onClick={() => patch({ theme: id })}
          >
            <I />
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
          role="switch"
          aria-label="动态效果"
          aria-checked={db.motion !== 'off'}
          className="switch"
          onClick={() => patch({ motion: db.motion === 'off' ? 'auto' : 'off' })}
        >
          <span />
        </button>
      </div>
      <h3>每日目标</h3>
      <Tabs
        items={['3 题', '5 题', '10 题', '15 题', '20 题']}
        value={db.goal + ' 题'}
        change={(s) => patch({ goal: parseInt(s) })}
      />
      <p>Python、高数上、高数下共用计数，三门刷的题一起算。</p>
      <h3>编辑器字号</h3>
      <Tabs
        items={['14', '15', '16', '18', '20']}
        value={'' + db.font}
        change={(s) => patch({ font: +s })}
      />
      <ReadingPrefs />
      <h3>复习安排</h3>
      <p>
        错题当天重练，参考解析后答对的题次日重做。独立答对后，按 3、7、14、30
        天的间隔安排回顾。同一天多次答对只推进一次。
      </p>
      <Backup subject="python" />
      <div className="row actions">
        <button
          className="plain bad"
          onClick={() =>
            set({
              label:
                '将清空 Python 学习记录、草稿和笔记。' +
                (window.__PENGUIN_OFFLINE__ ? '' : '同时清空平台的 Python 作答记录。') +
                '高数上和高数下的进度不受影响。建议先导出备份。',
              data: fresh(),
              reset: true,
            })
          }
        >
          重置
        </button>
      </div>
      {prompt && (
        <div className="hint">
          <p>{prompt.label}</p>
          <div className="row">
            <button className="secondary" onClick={() => set(null)}>
              取消
            </button>
            <button
              className="primary"
              onClick={() => {
                void clearExtras('python').catch(() => toast('本机历史未能清除'));
                suppressSync = true;
                update(prompt.data);
                suppressSync = false;
                if (prompt.reset)
                  api
                    .resetProgress()
                    .then(() => setSyncedCount(0))
                    .catch(() => toast('空间里的作答流水没清掉，请稍后再试'));
                go('home', true);
                close();
                toast('记录已更新');
              }}
            >
              确认替换
            </button>
          </div>
        </div>
      )}
      <details
        className="about"
        onToggle={(e) => {
          if (e.currentTarget.open && !lic)
            fetch(licensesUrl)
              .then((r) => r.text())
              .then(show)
              .catch(() => show('许可文本加载失败。'));
        }}
      >
        <summary>企鹅刷题 V8 · 极光版 · 运行说明及许可</summary>
        <p>
          Python 3.12.7 / Pyodide
          0.27.7。仅支持随包附带的标准库。学习判题忽略行尾空格和制表符，严格判题保留空格。两种模式均允许一个输出末尾换行。每次限时
          5 秒，单组最多输出 24,000 个字符。
        </p>
        {lic && <pre>{lic}</pre>}
      </details>
    </Modal>
  );
}
export function App({ onSubjectChange, gaoshuToday = 0 }) {
  const [db, rawUpdate] = useState(load),
    [modal, show] = useState(null),
    [pid, pattern] = useState(null),
    [notice, msg] = useState(''),
    [bad, warn] = useState(false);
  const [reduced, reduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const still = reduced || db.motion === 'off';
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)'),
      refresh = () => reduce(mq.matches);
    mq.addEventListener('change', refresh);
    history.scrollRestoration = 'manual';
    return () => mq.removeEventListener('change', refresh);
  }, []);
  const [filters, setFilters] = useState(defaults),
    [loc, locate] = useState(location.hash.slice(1) || 'home');
  const perGroup = useRef({}),
    watch = useRef(),
    scroller = useRef({}),
    prev = useRef(loc),
    scope = useRef([]),
    origin = useRef('home'),
    // 自己记一份历史栈（entries + 当前位置），切底栏页时靠它退回栈底；
    // pending 是退回途中要落到的底栏页，popstate 时完成 replace。
    stack = useRef(null);
  if (!stack.current) stack.current = { entries: [loc], index: 0, pending: null };
  const [route, arg] = loc.split('/'),
    settings = () => show('settings');
  const patch = (delta) => update((s) => ({ ...s, ...delta }));
  const toast = (text) => {
    msg(text);
    clearTimeout(watch.current);
    watch.current = setTimeout(() => msg(''), 2350);
  };
  // 新提交双写服务端：history 里某题次数 +1 就是一次新作答
  //（模拟考交卷是 10 道题各 +1）。导入/重置整包替换不走这里。
  const dbRef = useRef(db);
  dbRef.current = db;
  const update = (arg) => {
    const prev = dbRef.current;
    const next = typeof arg === 'function' ? arg(prev) : arg;
    if (next === prev) return;
    if (prev.exam && !next.exam && next.report && prev.report !== next.report) {
      for (const a of next.report.results)
        void logAnswer('python', a.id, a.text, a.ok, false, { exam: true });
    }
    dbRef.current = next;
    rawUpdate(next);
    if (suppressSync || window.__PENGUIN_OFFLINE__) return;
    for (const [id, h] of Object.entries(next.history)) {
      if (h.n !== (prev.history[id]?.n || 0) + 1 || !byId[id]) continue;
      api
        .recordAttempt({
          problemId: id,
          problemTitle: byId[id].title,
          kind: byId[id].kind === 'program' ? 'program' : 'choice',
          correct: !!h.ok,
          answer: '',
          viewedSolution: !!h.help,
        })
        .then(() => setSyncedCount(syncedCount() + 1))
        .catch(() => toast('进度同步失败，本地已保存'));
    }
  };
  // 打开时迁移/补齐服务端 attempts（旧版进度 + 其他设备的新作答）
  useEffect(() => {
    if (window.__PENGUIN_OFFLINE__) return;
    let alive = true;
    api
      .getProgress()
      .then(({ attempts }) => {
        if (!alive) return;
        const from = syncedCount();
        if (attempts.length < from) setSyncedCount(attempts.length);
        const incoming = attempts.slice(from).filter((a) => byId[a.problemId]);
        if (attempts.length > from) setSyncedCount(attempts.length);
        if (!incoming.length) return;
        let d = dbRef.current;
        for (const a of incoming)
          d = record(
            d,
            byId[a.problemId],
            a.correct,
            a.viewedSolution,
            Date.parse(a.createdAt) || Date.now(),
          );
        dbRef.current = d;
        rawUpdate(d);
        toast('已同步 ' + incoming.length + ' 条作答记录');
      })
      .catch(() => {
        if (alive) toast('进度同步失败，本地记录不受影响');
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function go(next, replace = false) {
    show(null);
    pattern(null);
    if (next === loc) {
      window.scrollTo(0, 0);
      return;
    }
    msg('');
    scroller.current[loc] = window.scrollY;
    const st = stack.current,
      nextRoute = next.split('/')[0];
    if (TAB_ROUTES.has(nextRoute)) {
      // 底栏页不压栈：在钻取层里点底栏，先退回栈底再 replace 成目标页，
      // 这样无论切多少次页，宿主返回键都是一次退出，不逐页倒退。
      if (st.index > 0) {
        if (!st.pending) history.go(-st.index);
        st.pending = next;
        return;
      }
      history.replaceState(null, '', '#' + next);
      st.entries = [next];
      st.index = 0;
      locate(next);
      return;
    }
    if (st.pending) return;
    const swap = replace || (EXAM_ROUTES.has(route) && EXAM_ROUTES.has(nextRoute));
    if (swap) {
      history.replaceState(null, '', '#' + next);
      st.entries[st.index] = next;
    } else {
      history.pushState(null, '', '#' + next);
      st.entries = st.entries.slice(0, st.index + 1);
      st.entries.push(next);
      st.index++;
    }
    locate(next);
  }
  function back() {
    const st = stack.current;
    if (st.index > 0) {
      show(null);
      pattern(null);
      msg('');
      history.back();
    } else go(route === 'practice' ? origin.current || 'home' : 'home', true);
  }
  function open(id, list, replace = false) {
    if (route !== 'practice') origin.current = loc;
    scope.current = list.map((p) => p.id || p);
    go('practice/' + id, replace);
  }
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = db.theme;
    root.dataset.route = route === 'training' ? 'lab' : route;
    root.dataset.motion = still ? 'off' : 'on';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (still) stopParty();
    if (prev.current !== loc) {
      window.scrollTo(0, route === 'practice' || route === 'test' ? 0 : scroller.current[loc] || 0);
      prev.current = loc;
    }
  }, [loc, db.theme, still]);
  useEffect(() => {
    const change = () => {
      const st = stack.current;
      msg('');
      scroller.current[prev.current] = window.scrollY;
      show(null);
      pattern(null);
      if (st.pending) {
        // 切底栏页时退回栈底的那一步到了：把栈底 replace 成目标页
        const next = st.pending;
        st.pending = null;
        history.replaceState(null, '', '#' + next);
        st.entries = [next];
        st.index = 0;
        locate(next);
        return;
      }
      const hash = location.hash.slice(1) || 'home';
      if (st.entries[st.index - 1] === hash) st.index--;
      else if (st.entries[st.index + 1] === hash) st.index++;
      else {
        st.entries = [hash];
        st.index = 0;
      }
      locate(hash);
    };
    window.addEventListener('popstate', change);
    return () => window.removeEventListener('popstate', change);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      warn(false);
    } catch {
      warn(true);
    }
  }, [db]);
  useEffect(() => {
    if (!db.exam) return;
    const check = () => {
      if (Date.now() >= db.exam.until) {
        update(finish);
        go('result', true);
        toast('考试时间到，已自动交卷');
      }
    };
    const timer = setInterval(check, 450);
    check();
    return () => clearInterval(timer);
  }, [db.exam?.until, loc]);
  const ctx = {
    db,
    still,
    update,
    perGroup,
    patch,
    filters,
    setFilters,
    route,
    back,
    go,
    open,
    settings,
    onSubjectChange,
    gaoshuToday,
    toast,
    pattern,
    scope: scope.current,
  };
  let view = <Home />;
  if (route === 'level' && +arg > 0 && +arg <= 9 && Number.isInteger(+arg))
    view = <Library level={+arg} />;
  if (route === 'bank') view = <Library />;
  if (route === 'review') view = <Library review />;
  if (route === 'knowledge') view = <Knowledge />;
  if (route === 'practice' && Object.hasOwn(byId, arg))
    view = <Practice key={arg + '-' + (db.seeds[arg] || 0)} id={arg} />;
  if (route === 'lab' || route === 'training') view = <Practice lab />;
  if (route === 'exam') view = <ExamStart />;
  if (route === 'test') view = db.exam ? <Exam /> : db.report ? <Report /> : <ExamStart />;
  if (route === 'result') view = db.report ? <Report /> : <ExamStart />;
  const current =
    route === 'training' ? 'lab' : route === 'practice' ? origin.current.split('/')[0] : route;
  const top = (slot) =>
    nav.map(([path, label, I]) => (
      <button
        key={path}
        aria-current={path === current || (path === 'home' && current === 'level') ? 'page' : undefined}
        onClick={() => {
          if (path === 'bank' && route === 'bank') setFilters(defaults);
          go(path);
        }}
      >
        {(path === current || (path === 'home' && current === 'level')) && (
          <NavGlow slot={slot} still={still} />
        )}
        <I />
        <span>{label}</span>
        {path === 'review' && Object.values(db.history).some(redo) && <i />}
      </button>
    ));
  return (
    <Context.Provider value={ctx}>
      <header className="topbar">
        <div className="wrap">
          <button className="brand" onClick={() => go('home')}>
            <Bird />
            企鹅刷题<span>Python</span>
          </button>
          <nav>{top('top')}</nav>
          <div className="tools">
            <button
              className={'examtop ' + (db.exam ? 'running' : '')}
              onClick={() => go(db.exam ? 'test' : 'exam')}
            >
              <Timer />
              <span>{db.exam ? '续考' : '模拟考'}</span>
            </button>
            <button className="icon" onClick={settings} aria-label="设置" title="设置">
              <Settings />
            </button>
          </div>
        </div>
      </header>
      {bad && (
        <div className="warn" role="alert">
          浏览器无法保存当前进度，请在设置里导出备份。
        </div>
      )}
      <main className={'wrap page route-' + (route === 'training' ? 'lab' : route)} key={loc}>
        {view}
      </main>
      <nav className="mobile">{top('bottom')}</nav>
      {modal && <Preferences close={() => show(null)} />}
      {pid && <Pattern id={pid} close={() => pattern(null)} />}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </Context.Provider>
  );
}

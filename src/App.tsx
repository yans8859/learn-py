import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
  LEVELS,
  PATTERNS,
  PROBLEMS,
  patternById,
  problemsForPattern,
  type ChoiceProblem,
  type Pattern,
  type Problem,
  type ProgramProblem,
} from "./data";
import { normalizeOutput, runPython } from "./py";

type Attempt = ApiResponse<typeof api, "getProgress">["attempts"][number];

interface ProblemStatus {
  attempts: number;
  lastCorrect: boolean;
  everCorrect: boolean;
  lastAt: string;
}

type Route =
  | { type: "home" }
  | {
      type: "pattern";
      id: string;
      returnProblemId?: string;
      returnSeed?: number;
    }
  | { type: "problem"; id: string; seed: number };

type Tab = "practice" | "patterns" | "summary" | "wrong";

type StyleName = "clear" | "block" | "paper";
const STYLE_KEY = "learn-py:style:v1";
const STYLES: { key: StyleName; label: string }[] = [
  { key: "clear", label: "清爽" },
  { key: "block", label: "积木" },
  { key: "paper", label: "纸墨" },
];
function loadStyle(): StyleName {
  try {
    const v = localStorage.getItem(STYLE_KEY);
    return v === "block" || v === "paper" ? v : "clear";
  } catch {
    return "clear";
  }
}

function buildStatus(attempts: Attempt[]): Map<string, ProblemStatus> {
  const map = new Map<string, ProblemStatus>();
  for (const a of attempts) {
    const prev = map.get(a.problemId);
    map.set(a.problemId, {
      attempts: (prev?.attempts ?? 0) + 1,
      lastCorrect: a.correct,
      everCorrect: (prev?.everCorrect ?? false) || a.correct,
      lastAt: a.createdAt,
    });
  }
  return map;
}

export function App() {
  const queryClient = useQueryClient();
  const progress = useQuery({
    queryKey: ["progress"],
    queryFn: () => api.getProgress({}),
  });
  const [style, setStyle] = useState<StyleName>(loadStyle);
  useEffect(() => {
    document.documentElement.dataset.style = style;
    try {
      localStorage.setItem(STYLE_KEY, style);
    } catch {
      /* 本地存储不可用时只在本次会话生效 */
    }
  }, [style]);
  const [tab, setTab] = useState<Tab>("practice");
  const scrollByTab = useRef<Partial<Record<Tab, number>>>({});
  const switchTab = (next: Tab) => {
    scrollByTab.current[tab] = window.scrollY;
    setTab(next);
    setRoute({ type: "home" });
    requestAnimationFrame(() =>
      window.scrollTo({ top: scrollByTab.current[next] ?? 0 }),
    );
  };
  const [route, setRoute] = useState<Route>({ type: "home" });
  const [saveError, setSaveError] = useState("");

  const record = useMutation({
    mutationFn: (args: {
      problem: Problem;
      correct: boolean;
      answer: string;
      viewedSolution: boolean;
    }) =>
      api.recordAttempt({
        problemId: args.problem.id,
        problemTitle: args.problem.title,
        kind: args.problem.kind,
        correct: args.correct,
        answer: args.answer,
        viewedSolution: args.viewedSolution,
      }),
    onSuccess: () => {
      setSaveError("");
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
    onError: () =>
      setSaveError("这次成绩没保存上，浏览器本地存储可能已满或被禁用。"),
  });

  const attempts = progress.data?.attempts ?? [];
  const status = useMemo(() => buildStatus(attempts), [attempts]);
  const mastered = PROBLEMS.filter((p) => status.get(p.id)?.lastCorrect);
  const wrong = PROBLEMS.filter((p) => {
    const s = status.get(p.id);
    return s && !s.lastCorrect;
  });
  const correctAttempts = attempts.filter((a) => a.correct).length;
  const accuracy =
    attempts.length > 0
      ? Math.round((correctAttempts / attempts.length) * 100)
      : null;
  const streak = (() => {
    const days = new Set(
      attempts.map((a) => new Date(a.createdAt).toDateString()),
    );
    let n = 0;
    const d = new Date();
    if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
    while (days.has(d.toDateString())) {
      n += 1;
      d.setDate(d.getDate() - 1);
    }
    return n;
  })();
  const nextProblem =
    PROBLEMS.find((p) => !status.get(p.id)?.lastCorrect) ?? PROBLEMS[0];

  const openProblem = (id: string, seed = 0) =>
    setRoute({ type: "problem", id, seed });
  const openPattern = (
    id: string,
    returnProblemId?: string,
    returnSeed?: number,
  ) => setRoute({ type: "pattern", id, returnProblemId, returnSeed });
  const openWrongRedo = (id: string) =>
    openProblem(id, Math.floor(Math.random() * 100000) + 1);

  const currentProblem =
    route.type === "problem"
      ? PROBLEMS.find((p) => p.id === route.id)
      : undefined;
  const currentPattern =
    route.type === "pattern" ? patternById(route.id) : undefined;
  const currentSeed = route.type === "problem" ? route.seed : 0;
  const returnProblem =
    route.type === "pattern" && route.returnProblemId
      ? PROBLEMS.find((p) => p.id === route.returnProblemId)
      : undefined;
  const returnSeed = route.type === "pattern" ? (route.returnSeed ?? 0) : 0;

  return (
    <div className="app-shell min-h-screen text-[var(--text)]">
      {/* Top safe-area spacer for notched phones (0 on desktop). */}
      <div
        aria-hidden="true"
        className="sticky top-0 z-20"
        style={{ height: "env(safe-area-inset-top)" }}
      />
      <main key={`${tab}-${route.type}`} className="page-in mx-auto w-full max-w-3xl px-4 pb-[calc(96px+env(safe-area-inset-bottom))]">
        {route.type === "problem" && currentProblem ? (
          <ProblemView
            key={`${currentProblem.id}-${route.seed}`}
            problem={currentProblem}
            seed={route.seed}
            status={status.get(currentProblem.id)}
            levelDone={
              PROBLEMS.filter(
                (x) =>
                  x.level === currentProblem.level &&
                  status.get(x.id)?.lastCorrect,
              ).length
            }
            levelTotal={
              PROBLEMS.filter((x) => x.level === currentProblem.level).length
            }
            saveError={saveError}
            onBack={() => setRoute({ type: "home" })}
            onOpenPattern={(id) =>
              openPattern(id, currentProblem.id, currentSeed)
            }
            onNext={(id) => openProblem(id)}
            onRedoVariant={() => openWrongRedo(currentProblem.id)}
            onRecord={(correct, answer, viewedSolution) =>
              record.mutate({
                problem: currentProblem,
                correct,
                answer,
                viewedSolution,
              })
            }
          />
        ) : route.type === "pattern" && currentPattern ? (
          <PatternView
            pattern={currentPattern}
            status={status}
            returnProblem={returnProblem}
            onBack={() =>
              returnProblem
                ? openProblem(returnProblem.id, returnSeed)
                : setRoute({ type: "home" })
            }
            onOpenProblem={openProblem}
            onOpenPattern={(id) =>
              openPattern(id, returnProblem?.id, returnSeed)
            }
          />
        ) : (
          <>
            {tab === "practice" && (
            <Hero
              style={style}
              onStyle={setStyle}
              masteredCount={mastered.length}
              total={PROBLEMS.length}
              accuracy={accuracy}
              wrongCount={wrong.length}
              streak={streak}
              status={status}
              onContinue={() => nextProblem && openProblem(nextProblem.id)}
              onWrong={() => switchTab("wrong")}
            />
            )}
            {progress.isError && (
              <p className="mt-3 rounded-[var(--radius)] bg-[var(--bad-bg)] px-4 py-3 text-sm text-[var(--bad)]">
                进度没加载出来，先刷新一下页面再试。
              </p>
            )}
            {tab === "practice" && (
              <PracticeList
                status={status}
                onOpen={openProblem}
                onOpenPattern={(id) => openPattern(id)}
              />
            )}
            {tab === "patterns" && (
              <PatternList
                status={status}
                onOpen={(id) => openPattern(id)}
              />
            )}
            {tab === "summary" && (
              <SummaryView onOpenPattern={(id) => openPattern(id)} />
            )}
            {tab === "wrong" && (
              <WrongBook
                wrong={wrong}
                mastered={mastered}
                status={status}
                onRedo={openWrongRedo}
                onOpen={openProblem}
                onOpenPattern={(id) => openPattern(id)}
                onReset={() =>
                  api
                    .resetProgress({})
                    .then(() =>
                      queryClient.invalidateQueries({
                        queryKey: ["progress"],
                      }),
                    )
                    .catch(() =>
                      setSaveError("清空进度失败，浏览器本地存储可能被禁用。"),
                    )
                }
              />
            )}
            {saveError && (
              <p role="status" className="mt-3 text-sm text-[var(--bad)]">
                {saveError}
              </p>
            )}
          </>
        )}
      </main>

      <nav
        aria-label="主导航"
        className="nav-mask pointer-events-none fixed inset-x-0 bottom-0 z-10 px-2 pb-safe sm:px-3"
      >
        <div className="glass-nav pointer-events-auto relative mx-auto mb-2 grid max-w-3xl grid-cols-4 gap-0 p-1">
          <span
            aria-hidden="true"
            className="nav-slider selected-pill absolute bottom-1 left-1 top-1 rounded-full"
            style={{
              width: "calc((100% - 8px) / 4)",
              transform: `translateX(${["practice", "patterns", "summary", "wrong"].indexOf(tab) * 100}%)`,
              opacity: route.type === "home" ? 1 : 0,
            }}
          />
          {(
            [
              { key: "practice", label: "刷题", icon: "practice" },
              { key: "patterns", label: "先学基础", icon: "book" },
              { key: "summary", label: "知识点总结", icon: "list" },
              { key: "wrong", label: "错题本", icon: "wrong" },
            ] as { key: Tab; label: string; icon: string }[]
          ).map((item) => {
            const active = tab === item.key && route.type === "home";
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => switchTab(item.key)}
                className={`relative z-[1] flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-xs leading-4 ${
                  active
                    ? "font-bold text-[var(--text)]"
                    : "font-medium text-[var(--dim)]"
                }`}
              >
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
                {item.key === "wrong" && wrong.length > 0 && (
                  <span className="absolute right-2 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--bad)] px-1 text-xs font-bold text-white">
                    {wrong.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function NavIcon({ name }: { name: string }) {
  const common = {
    width: 16, height: 16, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const, "aria-hidden": true,
  };
  if (name === "book")
    return (<svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>);
  if (name === "list")
    return (<svg {...common}><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></svg>);
  if (name === "wrong")
    return (<svg {...common}><path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /><path d="m9.5 8.5 5 5M14.5 8.5l-5 5" /></svg>);
  return (<svg {...common}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>);
}

function Confetti() {
  const pieces = [
    ["8%", "#2563eb", "-18px", "200deg"], ["20%", "#16a34a", "10px", "-160deg"],
    ["34%", "#f59e0b", "-8px", "260deg"], ["48%", "#ec4899", "16px", "180deg"],
    ["62%", "#2563eb", "-14px", "-220deg"], ["76%", "#16a34a", "8px", "240deg"],
    ["88%", "#f59e0b", "-10px", "-180deg"],
  ] as const;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      {pieces.map(([left, bg, cx, cr], i) => (
        <span key={i} className="confetti-piece" style={{ left, background: bg, animationDelay: `${i * 45}ms`, ["--cx" as string]: cx, ["--cr" as string]: cr }} />
      ))}
    </span>
  );
}

/** 全站展开/收起：简单高度过渡（见 theme.css .expandable）。 */
function Expandable(props: { open: boolean; children: ReactNode }) {
  return (
    <div
      className={`expandable ${props.open ? "open" : ""}`}
      aria-hidden={!props.open}
    >
      <div className="expandable-inner">{props.children}</div>
    </div>
  );
}

/** 数字滚动：从旧值滚到新值，240ms 内完成，reduced-motion 直接到位。 */
function NumberTicker({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const from = prev.current;
    prev.current = value;
    if (from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 240);
      setShown(Math.round(from + (value - from) * t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown}</>;
}

/**
 * 胶囊滑块单选：分类 chips / 判题双档 / 风格切换共用。
 * 滑块实测按钮位置后弹簧平移（240ms），按钮本身透明底。
 */
function SlidingChips<T extends string>(props: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  ariaLabel: string;
  equal?: boolean;
  scrollable?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef(new Map<T, HTMLButtonElement>());
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const measure = () => {
    const btn = btnRefs.current.get(props.value);
    if (!btn) return;
    const next = { left: btn.offsetLeft, top: btn.offsetTop, width: btn.offsetWidth, height: btn.offsetHeight };
    setBox((prev) =>
      prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
        ? prev
        : next,
    );
    const wrap = wrapRef.current;
    if (wrap && props.scrollable) {
      const viewLeft = wrap.scrollLeft;
      const viewRight = viewLeft + wrap.clientWidth;
      if (next.left < viewLeft || next.left + next.width > viewRight) {
        wrap.scrollTo({ left: Math.max(0, next.left - 8), behavior: "smooth" });
      }
    }
  };
  useLayoutEffect(measure);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });
  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label={props.ariaLabel}
      className={`relative ${props.scrollable ? "overflow-x-auto pb-1" : ""}`}
    >
      <div className={`relative flex flex-wrap gap-2 ${props.scrollable ? "w-max flex-nowrap" : ""}`}>
        {box && (
          <span
            aria-hidden="true"
            className="capsule-slider selected-pill absolute rounded-full"
            style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
          />
        )}
        {props.options.map((o) => {
          const active = props.value === o.key;
          return (
            <button
              key={o.key}
              ref={(el) => {
                if (el) btnRefs.current.set(o.key, el);
                else btnRefs.current.delete(o.key);
              }}
              type="button"
              aria-pressed={active}
              onClick={() => props.onChange(o.key)}
              className={`chip-btn relative z-[1] min-h-11 shrink-0 rounded-full px-4 py-2 text-sm ${
                props.equal ? "flex-1" : ""
              } ${active ? "is-selected font-bold text-[var(--text)]" : "text-[var(--dim)]"}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Hero(props: {
  style: StyleName;
  onStyle: (s: StyleName) => void;
  masteredCount: number;
  total: number;
  accuracy: number | null;
  wrongCount: number;
  streak: number;
  status: Map<string, ProblemStatus>;
  onContinue: () => void;
  onWrong: () => void;
}) {
  const pct =
    props.total > 0 ? Math.round((props.masteredCount / props.total) * 100) : 0;
  const today = new Date().toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const continueRef = useRef<HTMLButtonElement>(null);
  const goContinue = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      props.onContinue();
      return;
    }
    setLeaving(true);
    continueRef.current?.animate(
      [
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.06)", opacity: 0.85 },
      ],
      { duration: 240, easing: "cubic-bezier(0.22,0.8,0.32,1)", fill: "forwards" },
    );
    window.setTimeout(props.onContinue, 220);
  };
  return (
    <section className="mt-4" aria-label="刷题数据">
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-baseline gap-3">
          <h1 className="text-lg font-bold tracking-tight">Python 零基础刷题</h1>
          <p className="shrink-0 text-xs text-[var(--dim)]">{today}</p>
        </div>
        <button
          type="button"
          aria-label="设置"
          aria-expanded={settingsOpen}
          onClick={() => setSettingsOpen((v) => !v)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>
      </div>
      <Expandable open={settingsOpen}>
        <div className="mt-2 flex items-center gap-3 px-1">
          <span className="shrink-0 text-xs font-bold text-[var(--dim)]">风格</span>
          <div className="min-w-0 flex-1">
            <SlidingChips
              ariaLabel="界面风格"
              options={STYLES}
              value={props.style}
              onChange={props.onStyle}
              equal
            />
          </div>
        </div>
      </Expandable>
      {/* 单张无描边进度卡：统计全并进来，只靠底色深浅区分 */}
      <div className="progress-card mt-3 p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--dim)]">已做对</p>
            <p className="reward-num mt-1 text-[32px] font-extrabold leading-none tracking-tight">
              <NumberTicker value={props.masteredCount} />
              <span className="text-sm font-medium text-[var(--dim)]">
                {" "}/ {props.total} 题
              </span>
            </p>
          </div>
          <p className="text-sm font-bold">{pct}%</p>
        </div>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-alt)]"
          role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
          aria-label="刷题进度"
        >
          <div className="progress-fill h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--border)] pt-3 text-center">
          <div>
            <p className="text-sm font-bold">{props.accuracy === null ? "—" : `${props.accuracy}%`}</p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">答对率</p>
          </div>
          <button
            type="button"
            onClick={props.onWrong}
            className="rounded-[var(--radius)]"
            aria-label={`待攻克错题 ${props.wrongCount} 道，打开错题本`}
          >
            <p className="text-sm font-bold"><NumberTicker value={props.wrongCount} /> 道</p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">待攻克</p>
          </button>
          <div>
            <p className="text-sm font-bold"><NumberTicker value={props.streak} /> 天</p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">连续刷题</p>
          </div>
        </div>
      </div>
      {/* 一屏唯一实心大色块 */}
      <button
        ref={continueRef}
        type="button"
        disabled={leaving}
        onClick={goContinue}
        className="btn-black mt-3 min-h-12 w-full px-5 py-3 text-sm font-bold"
      >
        继续刷题
      </button>
    </section>
  );
}

function StatusChip({ status }: { status?: ProblemStatus }) {
  if (!status)
    return (
      <span className="shrink-0 rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-xs text-[var(--dim)]">
        未做
      </span>
    );
  if (status.lastCorrect)
    return (
      <span className="shrink-0 rounded-full bg-[var(--good-bg)] px-2 py-0.5 text-xs font-medium text-[var(--good)]">
        已做对{status.attempts > 1 ? ` · ${status.attempts} 次` : ""}
      </span>
    );
  return (
    <span className="shrink-0 rounded-full bg-[var(--bad-bg)] px-2 py-0.5 text-xs font-medium text-[var(--bad)]">
      待攻克{status.attempts > 1 ? ` · ${status.attempts} 次` : ""}
    </span>
  );
}

function ProblemRow(props: {
  problem: Problem;
  index?: number;
  status?: ProblemStatus;
  onOpen: (id: string) => void;
  onOpenPattern?: (id: string) => void;
}) {
  const p = props.problem;
  return (
    <div className="card-sm px-3 py-3" data-index={props.index ?? 0}>
      <button
        type="button"
        onClick={() => props.onOpen(p.id)}
        className="flex w-full items-center gap-3 text-left"
      >
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
            p.kind === "choice"
              ? "bg-[var(--surface-alt)] text-[var(--accent)]"
              : "bg-[var(--text)] text-[var(--bg)]"
          }`}
          aria-hidden="true"
        >
          {p.kind === "choice" ? "选" : "</>"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{p.title}</span>
          <span className="block text-xs leading-[1.6] text-[var(--dim)]">
            {p.stage} · {p.kind === "choice" ? "选择题" : "程序题"} ·{" "}
            {patternById(p.patternId)?.title}
          </span>
        </span>
        <StatusChip status={props.status} />
      </button>
      {props.onOpenPattern && (
        <button
          type="button"
          onClick={() => props.onOpenPattern?.(p.patternId)}
          className="ml-10 mt-1 min-h-11 text-xs font-medium text-[var(--accent)]"
        >
          先看基础：{patternById(p.patternId)?.title} ›
        </button>
      )}
    </div>
  );
}

/** 关卡小球闯关地图：蜿蜒路线、外圈进度环、点球 FLIP 长成卡片、长按预览。 */
function LevelMap(props: {
  status: Map<string, ProblemStatus>;
  selected: number;
  currentLevel: number;
  onSelect: (level: number) => void;
  onStart: (level: number) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const ballRefs = useRef(new Map<number, HTMLButtonElement>());
  const cardRef = useRef<HTMLDivElement>(null);
  const pressTimer = useRef<number | undefined>(undefined);
  const longPressed = useRef(false);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stats = LEVELS.map((l) => {
    const all = PROBLEMS.filter((x) => x.level === l.level);
    const done = all.filter((x) => props.status.get(x.id)?.lastCorrect).length;
    return { level: l, all, done, finished: all.length > 0 && done === all.length };
  });

  // 进页自动滚到当前关小球
  useEffect(() => {
    const el = ballRefs.current.get(props.currentLevel);
    if (!el) return;
    const t = window.setTimeout(() => {
      el.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
    }, 350);
    return () => window.clearTimeout(t);
    // 只在挂载时滚一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FLIP：卡片从小球位置长出来，只动 transform/opacity
  useLayoutEffect(() => {
    if (open === null || reduced) return;
    const card = cardRef.current;
    const ball = ballRefs.current.get(open);
    if (!card || !ball) return;
    const b = ball.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (c.left + c.width / 2);
    const dy = b.top + b.height / 2 - (c.top + c.height / 2);
    const scale = Math.max(0.12, b.width / c.width);
    card.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.4 },
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
      ],
      { duration: 350, easing: "cubic-bezier(0.34, 1.3, 0.64, 1)" },
    );
  }, [open, reduced]);

  const closeCard = () => {
    const card = cardRef.current;
    if (!card || reduced || open === null) {
      setOpen(null);
      return;
    }
    const ball = ballRefs.current.get(open);
    if (!ball) {
      setOpen(null);
      return;
    }
    const b = ball.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (c.left + c.width / 2);
    const dy = b.top + b.height / 2 - (c.top + c.height / 2);
    const scale = Math.max(0.12, b.width / c.width);
    const anim = card.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.4 },
      ],
      { duration: 280, easing: "cubic-bezier(0.22, 0.8, 0.32, 1)", fill: "forwards" },
    );
    anim.onfinish = () => setOpen(null);
  };

  // 蜿蜒坐标：横向在 24% / 50% / 76% 之间摆动
  const xs = [24, 50, 76, 50];
  const pos = stats.map((_, i) => ({ x: xs[i % 4] as number, y: 56 + i * 104 }));
  const height = 56 + (stats.length - 1) * 104 + 72;
  const openStat = open !== null ? stats[open - 1] : undefined;

  return (
    <div className="relative mt-2" style={{ height }} aria-label="关卡闯关地图">
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
      >
        {pos.slice(0, -1).map((a, i) => {
          const b = pos[i + 1] as { x: number; y: number };
          const lit = stats[i]?.finished;
          return (
            <path
              key={i}
              d={`M ${a.x} ${a.y} C ${a.x} ${a.y + 52}, ${b.x} ${b.y - 52}, ${b.x} ${b.y}`}
              fill="none"
              stroke={lit ? "var(--accent)" : "var(--border-strong)"}
              strokeWidth={lit ? 1.6 : 1.2}
              strokeDasharray={lit ? undefined : "3 3"}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {stats.map(({ level: l, all, done, finished }, i) => {
        const p = pos[i] as { x: number; y: number };
        const isCurrent = l.level === props.currentLevel && !finished;
        const size = isCurrent ? 68 : 56;
        const pct = all.length ? done / all.length : 0;
        const r = 30;
        const circ = 2 * Math.PI * r;
        const nextUnlocked = finished && l.level < 9;
        return (
          <div
            key={l.level}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${p.x}%`, top: p.y, width: 132 }}
          >
            <button
              ref={(el) => {
                if (el) ballRefs.current.set(l.level, el);
                else ballRefs.current.delete(l.level);
              }}
              type="button"
              aria-label={`第 ${l.level} 关 ${l.title}，已做对 ${done}/${all.length}${isCurrent ? "，当前关" : ""}${finished ? "，本关完成" : ""}`}
              aria-pressed={props.selected === l.level}
              onPointerDown={() => {
                longPressed.current = false;
                window.clearTimeout(pressTimer.current);
                pressTimer.current = window.setTimeout(() => {
                  longPressed.current = true;
                  setPreview(l.level);
                }, 500);
              }}
              onPointerUp={() => window.clearTimeout(pressTimer.current)}
              onPointerLeave={() => window.clearTimeout(pressTimer.current)}
              onClick={() => {
                if (longPressed.current) return;
                setPreview(null);
                setOpen(l.level);
              }}
              className={`level-ball relative shrink-0 rounded-full ${isCurrent ? "ball-breathe" : ""} ${finished ? "ball-halo" : ""}`}
              style={{ width: size, height: size }}
            >
              <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="34" cy="34" r={r} fill="var(--surface)" stroke="var(--surface-alt)" strokeWidth="5" />
                {done > 0 && (
                  <circle
                    cx="34" cy="34" r={r} fill="none"
                    stroke="var(--accent)" strokeWidth="5" strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={circ * (1 - pct)}
                    className="ring-fill"
                  />
                )}
              </svg>
              <span
                aria-hidden="true"
                className={`absolute inset-0 flex items-center justify-center text-base font-bold ${
                  finished
                    ? "text-[var(--accent)]"
                    : isCurrent
                      ? "text-[var(--accent)]"
                      : "text-[var(--dim)]"
                }`}
              >
                {finished ? "✓" : l.level}
              </span>
            </button>
            <p className="mt-1 text-center text-xs font-medium leading-[1.6]">
              {l.title}
            </p>
            <p className="text-center font-mono text-xs leading-[1.6] text-[var(--dim)]">
              {done}/{all.length}
              {isCurrent ? " · 当前关" : ""}
              {nextUnlocked ? " · 下一关已解锁" : ""}
            </p>
            {preview === l.level && (
              <div
                role="status"
                className="feedback-in absolute left-1/2 top-full z-20 mt-1 w-56 -translate-x-1/2 rounded-[var(--radius)] bg-[var(--surface)] p-3 text-left shadow-lg ring-1 ring-[var(--border)]"
              >
                <p className="text-xs font-bold">
                  第 {l.level} 关 · 还剩 {all.length - done} 题
                </p>
                <p className="mt-1 text-xs leading-[1.6] text-[var(--dim)]">{l.desc}</p>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="mt-1 min-h-11 text-xs font-medium text-[var(--accent)]"
                >
                  知道了
                </button>
              </div>
            )}
          </div>
        );
      })}
      {openStat && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`第 ${openStat.level.level} 关 ${openStat.level.title}`}
          onClick={closeCard}
        >
          <span aria-hidden="true" className="absolute inset-0 bg-black/35" />
          <div
            ref={cardRef}
            className={`card relative w-full max-w-sm p-4 ${reduced ? "feedback-in" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs leading-[1.6] text-[var(--dim)]">
              第 {openStat.level.level} 关
              {openStat.finished ? " · 本关完成" : ""}
            </p>
            <h3 className="mt-1 text-lg font-bold">{openStat.level.title}</h3>
            <p className="mt-2 text-sm leading-[1.6] text-[var(--dim)]">
              {openStat.level.desc}
            </p>
            <p className="mt-2 text-xs leading-[1.6] text-[var(--dim)]">
              知识点：
              {PATTERNS.filter((x) => x.level === openStat.level.level)
                .map((x) => x.title)
                .join("、")}
            </p>
            <p className="mt-3 text-sm font-bold">
              已做对 {openStat.done}/{openStat.all.length}
              <span className="ml-2 text-xs font-medium text-[var(--dim)]">
                还剩 {openStat.all.length - openStat.done} 题
              </span>
            </p>
            {openStat.done > 0 && (
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                <div
                  className="progress-fill h-full rounded-full bg-[var(--accent)]"
                  style={{
                    width: `${Math.round((openStat.done / openStat.all.length) * 100)}%`,
                  }}
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(null);
                props.onStart(openStat.level.level);
              }}
              className="btn-black mt-4 min-h-12 w-full px-5 py-3 text-sm font-bold"
            >
              开始刷题
            </button>
            <button
              type="button"
              onClick={() => {
                props.onSelect(openStat.level.level);
                setOpen(null);
              }}
              className="mt-1 min-h-11 w-full text-xs font-medium text-[var(--accent)]"
            >
              只看本关题单
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PracticeList(props: {
  status: Map<string, ProblemStatus>;
  onOpen: (id: string) => void;
  onOpenPattern: (id: string) => void;
}) {
  const [level, setLevel] = useState(0);
  const [kind, setKind] = useState<"all" | "choice" | "program">("all");
  const filtered = PROBLEMS.filter(
    (p) =>
      (level === 0 || p.level === level) &&
      (kind === "all" || p.kind === kind),
  );
  const currentLevel =
    LEVELS.find((l) => {
      const all = PROBLEMS.filter((x) => x.level === l.level);
      return all.some((x) => !props.status.get(x.id)?.lastCorrect);
    })?.level ?? 9;
  return (
    <section className="mt-6">
      <h2 className="font-sans tracking-tight text-lg font-bold">闯关地图</h2>
      <p className="mt-1 text-xs leading-[1.6] text-[var(--dim)]">
        点小球看本关，长按预览知识点。
      </p>
      <LevelMap
        status={props.status}
        selected={level}
        currentLevel={currentLevel}
        onSelect={(lv) => setLevel(lv)}
        onStart={(lv) => {
          const first =
            PROBLEMS.find(
              (x) => x.level === lv && !props.status.get(x.id)?.lastCorrect,
            ) ?? PROBLEMS.find((x) => x.level === lv);
          if (first) props.onOpen(first.id);
        }}
      />
      <div className="mt-4">
        <SlidingChips
          ariaLabel="按关卡筛选"
          options={[
            { key: "0", label: "全部关卡" },
            ...LEVELS.map((l) => ({ key: String(l.level), label: `第${l.level}关` })),
          ]}
          value={String(level)}
          onChange={(k) => setLevel(Number(k))}
        />
      </div>
      <div className="mt-2">
        <SlidingChips
          ariaLabel="按题型筛选"
          options={[
            { key: "all", label: "全部题型" },
            { key: "choice", label: "选择题" },
            { key: "program", label: "程序题" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </div>
      {LEVELS.filter((l) => level === 0 || l.level === level).map((l) => {
        const items = filtered.filter((p) => p.level === l.level);
        if (items.length === 0) return null;
        const done = items.filter(
          (p) => props.status.get(p.id)?.lastCorrect,
        ).length;
        return (
          <div key={l.level} className="mt-6">
            <h3 className="flex flex-wrap items-center gap-2 text-sm font-bold">
              第 {l.level} 关 · {l.title}
              <span className="text-sm font-normal text-[var(--dim)]">
                {done}/{items.length} 已做对
              </span>
              {(() => {
                const all = PROBLEMS.filter((p) => p.level === l.level);
                const allDone = all.filter((p) => props.status.get(p.id)?.lastCorrect).length;
                return all.length > 0 && allDone === all.length ? (
                  <span className="pop rounded-full bg-[var(--good-bg)] px-2 py-0.5 text-xs font-bold text-[var(--good)]">本关完成</span>
                ) : null;
              })()}
            </h3>
            {(() => {
              const all = PROBLEMS.filter((p) => p.level === l.level);
              const allDone = all.filter((p) => props.status.get(p.id)?.lastCorrect).length;
              const pct = all.length ? Math.round((allDone / all.length) * 100) : 0;
              if (allDone === 0) return null;
              return (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`第${l.level}关进度`}>
                  <div className="progress-fill h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                </div>
              );
            })()}
            <p className="mt-1 text-xs text-[var(--dim)]">{l.desc}</p>
            <div className="info-panel mt-3 px-1 py-3">
              <p className="text-sm font-bold">
                刷本关前先看（{PATTERNS.filter((x) => x.level === l.level).length}{" "}
                个基础）
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {PATTERNS.filter((x) => x.level === l.level).map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => props.onOpenPattern(x.id)}
                    className="chip-btn card-sm min-h-11 rounded-full px-4 py-2 text-xs font-medium text-[var(--accent)]"
                  >
                    {x.title} ›
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid gap-2">
              {items.map((p, i) => (
                <ProblemRow
                  key={p.id}
                  index={i}
                  problem={p}
                  status={props.status.get(p.id)}
                  onOpen={props.onOpen}
                  onOpenPattern={props.onOpenPattern}
                />
              ))}
            </div>
          </div>
        );
      })}
      {filtered.length === 0 && (
        <p className="mt-6 text-sm text-[var(--dim)]">这个筛选下没有题目。</p>
      )}
    </section>
  );
}

function PatternList(props: {
  status: Map<string, ProblemStatus>;
  onOpen: (id: string) => void;
}) {
  return (
    <section className="mt-4">
      <h2 className="font-sans tracking-tight text-lg font-bold">套路讲解：原理版＋考试版</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        按依赖顺序排：前五关地基，后三关考试写法专项。每个套路先原理版看懂逻辑，再考试版记压缩写法，最后点下面的题练。
      </p>
      {LEVELS.map((l) => {
        const patterns = PATTERNS.filter((p) => p.level === l.level);
        return (
          <div key={l.level} className="mt-6">
            <h3 className="text-base font-bold">
              第 {l.level} 关 · {l.title}
            </h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {patterns.map((pattern, pi) => {
                const related = problemsForPattern(pattern.id);
                const done = related.filter(
                  (p) => props.status.get(p.id)?.lastCorrect,
                ).length;
                return (
                  <button
                    key={pattern.id}
                    type="button"
                    onClick={() => props.onOpen(pattern.id)}
                    data-index={pi}
                    className="card-sm px-4 py-3 text-left"
                  >
                    <span className="block text-base font-bold">
                      {pattern.title}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm text-[var(--dim)]">
                      {pattern.oneLiner}
                    </span>
                    <span className="mt-2 block text-xs text-[var(--dim)]">
                      对应 {related.length} 道题 · 已做对 {done}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}

interface SummarySection {
  title: string;
  points: string[];
  patternIds: string[];
}

// 一页看完的知识点总结：基础地基 + 考试写法两梯队（map/推导式/f-string/lambda/集合/字符串方法/字典进阶，及函数进阶/异常/文件/递归/拷贝），修饰器与生成器各一条认得出就行（不出题），最后 PEP 8 规范。
// 每条一句话，`反引号` 里是代码；每节末尾能点进对应的详细基础讲解。
const SUMMARY_SECTIONS: SummarySection[] = [
  {
    title: "输入输出",
    points: [
      "`input()` 读进来永远是字符串，算数前先 `int()` 或 `float()` 转换",
      "`print(a, b)` 两个值之间自动加空格；`print(x, end=\"\")` 不换行；`sep` 改分隔符",
      "`round(x, 1)` 保留一位小数；`len(s)` 是长度",
      "变量名：字母或下划线开头，不能数字开头，不能用 `for`、`if` 这类关键字",
    ],
    patternIds: ["io-basics"],
  },
  {
    title: "运算符",
    points: [
      "`/` 真除法（结果是小数），`//` 整除（只要商），`%` 取余，`**` 乘方",
      "比较：`==` 等于、`!=` 不等于、`>=`、`<=`；注意一个 `=` 是赋值，两个 `==` 才是判断相等",
      "逻辑：`and` 两个都真、`or` 有一个真、`not` 取反",
      "`x += 1` 就是 `x = x + 1`；`x *= 2`、`x //= 10` 同理",
    ],
    patternIds: ["io-basics", "digit-extract"],
  },
  {
    title: "分支 if / elif / else",
    points: [
      "条件后面加冒号，下一行缩进 4 格，缩进决定这行归谁管",
      "`elif` 从上往下判断，命中一个就跳过后面所有分支，顺序不能乱写",
      "闰年判断：`y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)`",
      "奇偶判断：`n % 2 == 0` 是偶数",
    ],
    patternIds: ["branch"],
  },
  {
    title: "循环 for / while",
    points: [
      "`for i in range(1, n + 1)` 取 1 到 n：range 右边取不到，所以要写 n+1",
      "`range(5)` 是 0、1、2、3、4；`range(1, 10, 2)` 步长 2，取 1、3、5、7、9",
      "`while 条件:` 自己控制停，循环里记得更新变量，不然死循环",
      "`break` 立刻跳出整个循环，`continue` 只跳过这一轮",
      "不知道输入几个数、以 0 结束：`while True:` 读入，读到 0 就 `break`",
    ],
    patternIds: ["for-range", "while-break", "input-until-zero"],
  },
  {
    title: "累加、计数、求最值",
    points: [
      "累加：`s = 0` 开始，每轮 `s += x`；累乘：`p = 1` 开始，每轮 `p *= x`，初值不能写反",
      "计数：`count = 0`，满足条件就 `count += 1`；求和加的是 x 本身，计数加的是 1，别混",
      "求最大值：先拿第一个当擂主 `m = nums[0]`，谁比它大谁上位；初值别写 0，全是负数就错了",
      "求最小值把 `>` 换成 `<`，其余一样",
    ],
    patternIds: ["accumulator", "count", "max-min"],
  },
  {
    title: "拆数字与标志位",
    points: [
      "`n % 10` 取最后一位，`n //= 10` 砍掉最后一位，`while n > 0` 循环提取每一位",
      "各位乘积初值 1、各位之和初值 0，提取一位处理一位",
      "标志位：先假设成立 `flag = True`，发现反例改成 `False` 并 `break`，循环后再看 flag",
      "素数、回文、查找一个数在不在，都是 flag + break 这个骨架",
    ],
    patternIds: ["digit-extract", "flag", "prime"],
  },
  {
    title: "字符串",
    points: [
      "逐字遍历：`for ch in s:`，ch 依次是每个字符",
      "拼接：`t += ch` 往后拼是原样复制，`t = ch + t` 往前拼是反转",
      "筛字符：区间判断 `if \"0\" <= ch <= \"9\"`，字母同理 `\"A\" <= ch <= \"Z\"`",
      "下标：`s[0]` 第一个，`s[-1]` 最后一个，`s[::-1]` 整个反转",
      "回文判断：反转后和原来相等就是回文",
    ],
    patternIds: ["reverse", "filter-chars", "char-count"],
  },
  {
    title: "列表",
    points: [
      "一行多个数原理版：`input().split()` 切成字符串列表再逐个 `int()`；考试版一行 `list(map(int, input().split()))`，见下面考试写法一",
      "`nums.append(x)` 往尾巴加一个；`len(nums)` 是个数",
      "`nums.sort()` 原地排好、不返回新东西（打印它是 None）；`sorted(nums)` 返回排好的新列表，原来的不动",
      "两种遍历：`for x in nums` 直接取值；`for i in range(len(nums))` 取下标，要改元素或看相邻两个时用下标",
      "二维列表：外层过每一行，内层过行里每个数；内层 print 带 `end=\" \"`，外层结束补空 print 换行",
    ],
    patternIds: ["split-int", "index-traverse", "sort-sorted", "matrix"],
  },
  {
    title: "字典计数",
    points: [
      "计数一行：`d[x] = d.get(x, 0) + 1`，没出现过就从 0 开始加",
      "遍历：`for k in d:` 拿到键再 `d[k]` 取值；考试版 `for k, v in d.items():` 一起拿，见字典进阶",
      "按首次出现顺序输出，遍历字典就是这个顺序",
    ],
    patternIds: ["dict-count"],
  },
  {
    title: "函数",
    points: [
      "`def f(a):` 定义函数，括号里是参数，函数体要缩进",
      "`return` 把结果交回去给调用处；`print` 只是显示，不交结果",
      "没写 return 的函数返回 `None`；`print(f(x))` 打印 None 多半是忘了 return",
    ],
    patternIds: ["function"],
  },
  {
    title: "类型与 eval（选择题常考）",
    points: [
      "序列类型：列表、元组、字符串（有序、能用下标）；集合、字典不是序列",
      "`eval(\"1+2\")` 把字符串当表达式算，得 3",
      "整数除法结果类型：`7 / 2` 是 3.5，`7 // 2` 是 3，`7 % 2` 是 1",
      "字符串加数字会报错，先转换再算",
    ],
    patternIds: ["io-basics", "index-traverse"],
  },
  {
    title: "高频题骨架",
    points: [
      "阶乘：`s = 1`，`for i in range(1, n + 1): s *= i`",
      "判断素数：2 到 n-1 挨个试除，能整除就 flag=False 并 break",
      "斐波那契：`a, b = b, a + b` 一行同时更新，先算右边再赋值",
      "辗转相除求最大公约数：`while y != 0: x, y = y, x % y`，不用 import math",
      "最小公倍数 = 两数乘积 // 最大公约数",
      "冒泡排序：相邻两个比大小，大的往后换，一轮下来最大的沉到最后，共跑 n-1 趟",
      "交换两个变量：`a, b = b, a`",
    ],
    patternIds: ["factorial", "prime", "fibonacci", "gcd-lcm", "bubble"],
  },
  {
    title: "考试写法一：map / filter 读入（第一梯队）",
    points: [
      "读一行整数标配：`nums = list(map(int, input().split()))`——split 切开、map 逐个 int、list 装成列表",
      "读小数把 int 换 float；读两个数拆包不用 list：`a, b = map(int, input().split())`",
      "map 第一个参数写函数名 `int` 不加括号；map 结果不套 `list()` 打印的是对象不是列表",
      "筛选：`list(filter(lambda x: x % 2 == 0, nums))` 留偶数；lambda 是没名字的小函数",
      "sum/sorted/max 直接吃 map 不用 list：`sum(map(int, input().split()))`",
    ],
    patternIds: ["map-filter", "split-int"],
  },
  {
    title: "考试写法二：列表推导式（第一梯队）",
    points: [
      "骨架：`[表达式 for 变量 in 列表 if 条件]`，从 for 读起：先遍历、再筛选、最后变换",
      "筛选变换：`[x * 2 for x in nums if x > 6]`；纯变换：`[x ** 2 for x in range(1, n + 1)]`",
      "嵌套一层摊平矩阵：`[x for row in a for x in row]`，左边的 for 是外层",
      "计数：`len([x for x in nums if x > 0])` 或 `sum(1 for x in nums if x > 0)`",
      "生成器写法省内存：`sum(x ** 2 for x in range(1, n + 1))`、`\"\".join(ch for ch in s if 条件)`",
    ],
    patternIds: ["comprehension"],
  },
  {
    title: "考试写法三：f-string 格式化（第一梯队）",
    points: [
      "保留小数：`f\"{avg:.1f}\"` 一位、`f\"{avg:.2f}\"` 两位，末尾自动补 0；round 补不了 0",
      "百分号：`f\"{0.856:.1%}\"` 得 85.6%；对齐：`f\"{5:>3}\"` 右对齐、`f\"{5:<3}\"` 左对齐、补零 `f\"{5:03d}\"` 得 005",
      "大括号里放任意表达式：`f\"{name}: {score:.1f}\"`、`f\"{max(nums)}\"`",
      "老式 % 格式化认读：`\"%.1f\" % avg`、`\"%d\" % n`，和 f-string 等价，自己写用 f-string",
      "f 不能漏，漏了原样打印大括号；:.1f 的点不能漏，:1f 是宽度不是小数位",
    ],
    patternIds: ["fstring-format", "io-basics"],
  },
  {
    title: "考试写法四：内置函数与 sorted 的 key（第一梯队）",
    points: [
      "统计标配：`sum(nums)` 求和、`max/min` 最值、`len` 个数、均值 `sum(nums) / len(nums)`",
      "排序：`sorted(nums)` 升序新列表、`sorted(nums, reverse=True)` 降序、`nums.sort()` 原地排返回 None",
      "按什么排用 key+lambda：`sorted(words, key=lambda w: len(w))` 按长度，`key=abs` 按绝对值",
      "多关键字 key 返回元组：`sorted(scores, key=lambda x: (-x[1], x[0]))` 先分数降序、同分按名字",
      "降序同分保序用负号 `-x[1]`，不用 reverse=True（reverse 会把同分顺序也翻）",
      "变量名别叫 sum/max/list，会遮住内置函数",
    ],
    patternIds: ["builtins", "sort-key-lambda", "sort-sorted"],
  },
  {
    title: "考试写法五：切片（第一梯队）",
    points: [
      "骨架 `s[起:止:步长]` 左闭右开：`s[1:4]` 取下标 1、2、3；省略就是默认头/尾/步长 1",
      "反转 `s[::-1]`，隔一个取 `s[::2]`，最后三个 `s[-3:]`，去掉最后一个 `s[:-1]`",
      "取前几名：`sorted(nums, reverse=True)[:3]`；复制列表 `nums[:]`",
      "切片越界不报错自动截尾，下标越界报 IndexError，区别常考",
    ],
    patternIds: ["slice-adv", "reverse"],
  },
  {
    title: "考试写法六：集合与去重（第一梯队）",
    points: [
      "去重：`len(set(nums))` 不同值个数，`sorted(set(nums))` 去重后排序输出（集合无序别直接打印）",
      "交并差：`a & b` 都有的、`a | b` 合并去重、`a - b` a 独有的、`a ^ b` 只在一边的",
      "判断在不在：`x in s`；有重复判断：`len(set(nums)) < len(nums)`",
      "空集合写 `set()`，`{}` 是空字典；集合没有下标，s[0] 报错",
    ],
    patternIds: ["set-ops"],
  },
  {
    title: "考试写法七：字符串方法（第一梯队）",
    points: [
      "切与连：`s.split()` 按空白切、`s.split(',')` 按逗号切；`'-'.join(列表)` 连接符在前，数字先 `map(str, ...)`",
      "换与数：`s.replace('旧', '新')`、`s.count('a')` 数次数（不重叠）",
      "找位置：`s.find('x')` 找不到返回 -1，`s.index('x')` 找不到报错；`startswith/endswith` 判断开头结尾",
      "清理与大小写：`s.strip()` 去两端空白、`upper()/lower()`；方法都返回新串，必须 `s = s.strip()` 接住",
      "链式调用：`s.strip().lower().split()` 从左往右一步步变",
    ],
    patternIds: ["str-methods", "filter-chars"],
  },
  {
    title: "考试写法八：字典进阶与拆包（第一梯队）",
    points: [
      "计数：`d[x] = d.get(x, 0) + 1`；遍历键值一起拿：`for k, v in d.items():`",
      "按值排序：`sorted(d.items(), key=lambda x: -x[1])` 次数降序、同次保首次顺序（词频题标配）",
      "按值找键：`max(d, key=d.get)` 最高分的人；平均值 `sum(d.values()) / len(d)`",
      "keys/values/items 不是列表，要下标先套 list()；遍历时不能边遍历边增删键",
      "元组拆包：`a, b = b, a` 交换，`name, score = input().split()`，`x, *rest = 列表` 星号收剩余",
      "enumerate 带下标：`for i, x in enumerate(nums, 1)` 名次从 1；zip 并行：`for name, score in zip(names, scores)`，按最短截断",
    ],
    patternIds: ["dict-adv", "enumerate-zip", "dict-count"],
  },
  {
    title: "进阶一：函数默认参数 / *args / 作用域（第二梯队）",
    points: [
      "默认参数：`def f(a, b=10)`，调用 f(5) 用默认；关键字参数 `f(b=20, a=5)` 按名字对号",
      "*args 收任意多个成元组：`def total(*args): return sum(args)`；调用拆列表 `total(*nums)`",
      "多返回值是元组：`return mx, mn`，调用处 `mx, mn = f()` 拆包接",
      "局部变量只在函数里活，函数里赋值不影响外面；改全局先 `global x` 声明，只读不用",
      "默认参数是列表的坑：`def f(a=[])` 多次调用共用同一列表，选择题经典",
    ],
    patternIds: ["func-adv", "function"],
  },
  {
    title: "进阶二：异常 try / except（第二梯队）",
    points: [
      "骨架：`try:` 放可能出错的代码，`except ValueError:` 接转换失败，`finally:` 无论如何都执行",
      "输入容错标配：while True 里 try 转 int、成功 break、except 提示重试",
      "错误配对：转换失败 ValueError、除零 ZeroDivisionError、下标越界 IndexError、没键 KeyError、没文件 FileNotFoundError",
      "except 只接写明的那种；具体的写前面，Exception 写最后",
    ],
    patternIds: ["try-except", "errors"],
  },
  {
    title: "进阶三：文件读写（第二梯队）",
    points: [
      "用 with 自动关文件：`with open('data.txt') as f:` 读，`with open('data.txt', 'w') as f:` 写",
      "模式：'r' 读（不存在报错）、'w' 清空重写、'a' 追加；中文加 `encoding='utf-8'`",
      "读法：`f.read()` 全文一个字符串，`f.readlines()` 按行成列表（每行带换行，处理前 strip）",
      "写数字先 str() 或 f-string；词频统计 = read + split + 字典计数 + 按值排序",
    ],
    patternIds: ["file-io"],
  },
  {
    title: "进阶四：递归与二维推导（第二梯队）",
    points: [
      "递归先写出口：`if n <= 1: return 1`，再缩小调用 `return n * fact(n - 1)`；没出口报 RecursionError",
      "读递归从最小 n 往上推；fib 递归指数爆炸，循环版更快",
      "矩阵转置：`[[row[i] for row in a] for i in range(列数)]`；每行和 `[sum(row) for row in a]`",
      "读矩阵一行：`[list(map(int, input().split())) for _ in range(n)]`",
      "建矩阵用 `[[0] * 3 for _ in range(2)]`，别用 `[[0] * 3] * 2`（行是同一引用）",
    ],
    patternIds: ["recursion", "matrix-comp", "matrix"],
  },
  {
    title: "进阶五：浅拷贝、is 与 ==、eval（第二梯队）",
    points: [
      "`b = a` 是贴标签不是复制，改 b 就是改 a；真复制 `a[:]` 或 `a.copy()`，只复制最外层叫浅拷贝",
      "嵌套列表浅拷贝内层还共享：`b = a[:]` 后 `b[0].append(9)`，a 也变",
      "`==` 比值，`is` 比是不是同一个对象；判断 None 用 `x is None`，别拿 is 比数字",
      "`eval('1+2')` 把字符串当表达式算得 3；序列类型是列表/元组/字符串，集合字典不是序列",
      "分界原则：能一行写完的统计/筛选/排序用压缩写法；要状态累积的（辗转相除、拆数字、标志位）还是循环骨架",
    ],
    patternIds: ["copy-is", "io-basics"],
  },
  {
    title: "认得出就行一：修饰器 @（不用练）",
    points: [
      "要点：不改原函数代码、给函数加功能；`@deco` 写在函数定义上面，等价于 `f = deco(f)`，调用 f 时先跑外层 wrapper、再调原函数",
      "最小例子：`def deco(f):` 里套 `def wrapper(): print('开始'); return f()` 并 `return wrapper`，再在 `def b(): print('hi')` 上面写 `@deco`，`b()` 先打印开始、再打印 hi",
      "选择题陷阱：wrapper 漏了 `return f()` 结果变 `None`，外层漏了 `return wrapper` 函数本身变 `None`；看输出先看 wrapper 里先 print 什么",
      "认读补充：`from functools import wraps` 后在 wrapper 上写 `@wraps(f)` 能保住原函数名 `f.__name__`；叠两个修饰器时离函数最近的先套，`@a` 在上、`@b` 在下等价于 `f = a(b(f))`，执行时 a 的外层先跑",
    ],
    patternIds: [],
  },
  {
    title: "认得出就行二：生成器 yield（不用练）",
    points: [
      "要点：函数里有 `yield` 就是生成器，调用时不立刻执行，for 遍历时才逐个产出；`yield` 是暂停后继续，`return` 是直接结束、且 return 的值遍历时拿不到",
      "最小例子：`def gen(): yield 1; yield 2`，`g = gen()` 这一步什么都不打印，`for x in g: print(x)` 才依次打印 1、2",
      "选择题陷阱：生成器只能走一遍、走完就空，同一个 g 第二次遍历没东西；想再来一遍要重新 `g = gen()`",
      "认读补充：小括号的生成器表达式也是惰性求值、边用边算，`sum(x * x for x in range(4))` 得 14，不先生成整个列表",
    ],
    patternIds: [],
  },
  {
    title: "常见报错怎么看",
    points: [
      "`NameError`：名字没定义或拼错了，先查拼写（spilt、sirt 这种）",
      "`TypeError`：类型不对，多半是字符串和数字直接相加，先 int() 转换",
      "`IndexError`：下标越界，列表长度是 n，下标只能到 n-1",
      "`IndentationError`：缩进错了，检查冒号下一行有没有缩进、同一块缩进是否一致",
      "报错先看最后一行说的是什么，再看行号指的那一行",
    ],
    patternIds: ["errors"],
  },
  {
    title: "判题系统避坑（严格判题）",
    points: [
      "`input()` 不带提示词：`input('请输入')` 的提示会进输出，严格比对直接错，判题一律裸 `input()`",
      "输出对齐示例：示例几行就输出几行，空格分隔还是换行、保留几位小数，照示例抄格式；末尾多一个空格也算错",
      "高频拼写逐个默念核对：`isdigit`（不是 indigit）、`endswith`、`strip`、`split`、`remove`、`discard`、`print`、`def`、`elif`、`return`",
      "冒号与缩进：`def`/`if`/`elif`/`else`/`for`/`while` 行尾加冒号；`elif` 必须带条件，`else` 不带",
      "变量名一致：定义时叫 `word` 后面就不能写 `w`；函数名大小写照题目抄",
      "先看输入格式再写读入：单个数 / 空格分隔一行 / 逗号或分号分隔 / 两行 / 哨兵词结束，五种读法不同",
      "分支覆盖自查：每个 if 分支、每个特殊情况（哨兵词、不规则、空结果）至少拿一个样例走一遍，拼写错当场暴露",
      "盲判自查顺序（只知对错不知输入输出时）：先查拼写 → 再查输入格式 → 再查输出格式 → 最后才怀疑算法，不要先猜格式乱改",
    ],
    patternIds: ["judge-practice"],
  },
  {
    title: "代码规范 PEP 8（不是错，是好看）",
    points: [
      "PEP 8 是 Python 官方的写法规范：不遵守大多也能跑，但写规范了更好读、改卷看着也舒服",
      "运算符两边加空格：好 `x = a + b`，难看 `x=a+b`",
      "逗号后面加空格、冒号前面不加：好 `print(a, b)` 和 `if x > 0:`，难看 `print(a,b)` 和 `if x > 0 :`",
      "括号里面不加空格，函数名和括号之间也不加：好 `print(x)`、`len(s)`，难看 `print( x )`、`len (s)`",
      "缩进每层 4 个空格，不用 Tab、更不能空格和 Tab 混用（混用会直接报错），同一层必须对齐",
      "变量和函数名用小写加下划线：好 `student_name`、`is_prime`，难看 `StudentName`、`a1b2`",
      "名字要表意：好 `total`、`count`、`avg`，少用看不懂的 `s`、`x`、`a`（循环变量 `i`、`j` 例外）；常量全大写 `PI = 3.14`",
      "一行别太长（官方建议不超过 79 个字符，太长就拆）；函数和函数之间空两行，函数内部逻辑分段空一行，文件最后留一个空行",
      "判断空列表直接写 `if nums:`，不用写 `if len(nums) > 0:`（考试可以不用，知道就行）",
      "判断是不是 None 写 `x is None`，不写 `x == None`；布尔判断直接写 `if flag:`，不写 `if flag == True:`",
      "一行只写一条语句，别用分号把几句挤一行：好分两行写 `a = 1` 和 `b = 2`，难看 `a = 1; b = 2`",
      "注释用 `#`，和代码之间空两格、注释内容前加一个空格：`x = 1  # 计数器`",
      "最该先改的三样：变量名拼写全程统一（别一会儿 `nums` 一会儿 `num`）、运算符两边加空格、缩进全程 4 空格对齐；做到这三样，代码立刻像样，报错也少一半",
    ],
    patternIds: ["io-basics", "errors"],
  },
];

function SummaryText({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code
            key={i}
            className="rounded bg-[var(--surface-alt)] px-1 py-0.5 font-mono text-[13px] text-[var(--accent)]"
          >
            {part}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

const SUMMARY_CATEGORIES = [
  { name: "基础", from: 0, to: 12 },
  { name: "考试写法", from: 12, to: 20 },
  { name: "进阶", from: 20, to: 25 },
  { name: "认得出", from: 25, to: 27 },
  { name: "避坑与规范", from: 27, to: 30 },
] as const;

function summaryCategoryOf(index: number): string {
  return (
    SUMMARY_CATEGORIES.find((c) => index >= c.from && index < c.to)?.name ??
    "基础"
  );
}

function SummaryView(props: { onOpenPattern: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("全部");
  const [tocOpen, setTocOpen] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(flashTimer.current), []);
  const q = query.trim().toLowerCase();
  const sections = SUMMARY_SECTIONS.map((section, index) => ({
    ...section,
    index,
    category: summaryCategoryOf(index),
    points:
      q === "" || section.title.toLowerCase().includes(q)
        ? section.points
        : section.points.filter((pt) => pt.toLowerCase().includes(q)),
  })).filter(
    (section) =>
      section.points.length > 0 &&
      (category === "全部" || section.category === category),
  );
  const totalPoints = SUMMARY_SECTIONS.reduce(
    (sum, sec) => sum + sec.points.length,
    0,
  );
  const jumpTo = (index: number) => {
    setTocOpen(false);
    setQuery("");
    setCategory("全部");
    setFlash(index);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), 1600);
    window.setTimeout(() => {
      document
        .getElementById(`summary-section-${index}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };
  return (
    <section className="mt-4">
      <h1 className="font-sans text-lg font-bold tracking-tight">
        知识点总结（基础＋考试写法＋判题避坑）
      </h1>
      <p className="mt-1 text-xs text-[var(--dim)]">
        考试范围内的全部基础，一页看完：{SUMMARY_SECTIONS.length} 节、{totalPoints}{" "}
        条，含一节「判题系统避坑」。点目录直达任意一节，或用搜索全局找；有对应套路的节末尾能点进详细讲解。
      </p>
      <div className="sticky top-[env(safe-area-inset-top)] z-10 -mx-4 mt-3 bg-[var(--bg)]/90 px-4 py-2 backdrop-blur-md">
        <div className="flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim() !== "") setCategory("全部");
            }}
            placeholder="搜知识点，比如 map、推导式、lambda、集合"
            aria-label="搜知识点"
            className="card-sm min-h-11 min-w-0 flex-1 rounded-full px-4 py-2 text-base outline-none ring-[var(--accent)] focus:ring-2"
          />
          <button
            type="button"
            aria-expanded={tocOpen}
            onClick={() => setTocOpen((v) => !v)}
            className={`chip-btn min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
              tocOpen ? "is-selected selected-pill" : "card-sm"
            }`}
          >
            目录
          </button>
        </div>
        <div className="mt-2">
          <SlidingChips
            ariaLabel="按分类筛选"
            scrollable
            options={[
              { key: "全部", label: `全部 ${SUMMARY_SECTIONS.length}` },
              ...SUMMARY_CATEGORIES.map((c) => ({
                key: c.name as string,
                label: `${c.name} ${c.to - c.from}`,
              })),
            ]}
            value={category}
            onChange={setCategory}
          />
        </div>
        <Expandable open={tocOpen}>
          <div className="info-panel mt-2 max-h-[55vh] overflow-y-auto bg-[var(--bg)] px-1 py-3">
            {SUMMARY_CATEGORIES.map((c) => (
              <div key={c.name} className="mb-4 last:mb-0">
                <p className="px-1 py-1 text-xs font-bold text-[var(--dim)]">
                  {c.name}（{c.to - c.from} 节）
                </p>
                <div className="mt-1 divide-y divide-[var(--border)]">
                  {SUMMARY_SECTIONS.slice(c.from, c.to).map((sec, i) => {
                    const index = c.from + i;
                    return (
                      <button
                        key={sec.title}
                        type="button"
                        onClick={() => jumpTo(index)}
                        className="flex min-h-11 w-full items-center gap-3 px-1 py-2 text-left text-xs"
                      >
                        <span className="w-8 shrink-0 text-left font-mono text-xs text-[var(--dim)]">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">{sec.title}</span>
                        <span aria-hidden="true" className="text-[var(--dim)]">›</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Expandable>
      </div>
      {sections.length === 0 && (
        <p className="card mt-4 px-4 py-6 text-center text-sm text-[var(--dim)]">
          没搜到「{query}」，换个词试试，比如循环、字典、报错。
        </p>
      )}
      {sections.map((section, si) => (
        <div
          key={section.title}
          id={`summary-section-${section.index}`}
          data-index={si}
          className={`info-panel mt-3 scroll-mt-40 px-1 py-4 ${
            flash === section.index ? "section-flash" : ""
          }`}
        >
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="font-mono text-xs font-medium text-[var(--dim)]">
              {section.index + 1}
            </span>
            {section.title}
            <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--dim)]">
              {section.category}
            </span>
          </h2>
          <ul className="mt-3 grid gap-2">
            {section.points.map((point, i) => (
              <li key={i} className="flex gap-3 text-sm leading-[1.6]">
                <span className="w-8 shrink-0 text-left font-mono text-xs leading-[1.6] text-[var(--dim)]">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <SummaryText text={point} />
                </span>
              </li>
            ))}
          </ul>
          {section.patternIds.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
              {section.patternIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => props.onOpenPattern(id)}
                  className="chip-btn card-sm min-h-11 rounded-full px-4 py-2 text-xs font-medium text-[var(--accent)]"
                >
                  详细讲解：{patternById(id)?.title} ›
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

const PY_KEYWORDS = new Set([
  "def", "return", "if", "elif", "else", "for", "while", "in", "not", "and",
  "or", "import", "from", "class", "try", "except", "finally", "with", "as",
  "break", "continue", "pass", "lambda", "yield", "global", "True", "False",
  "None", "is",
]);
const PY_BUILTINS = new Set([
  "print", "input", "int", "float", "str", "len", "list", "dict", "set",
  "tuple", "range", "sum", "max", "min", "sorted", "abs", "round", "map",
  "filter", "enumerate", "zip", "type", "eval",
]);

function highlightLine(line: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re =
    /(#[^\n]*)|((?:f|F)?"(?:[^"\\]|\\.)*"|(?:f|F)?'(?:[^'\\]|\\.)*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z0-9_]*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) nodes.push(line.slice(last, m.index));
    const [tok, com, str, num, word] = m;
    const cls = com
      ? "tok-com"
      : str
        ? "tok-str"
        : num
          ? "tok-num"
          : word && PY_KEYWORDS.has(word)
            ? "tok-kw"
            : word && PY_BUILTINS.has(word)
              ? "tok-builtin"
              : undefined;
    nodes.push(
      cls ? (
        <span key={`${keyPrefix}-${k++}`} className={cls}>
          {tok}
        </span>
      ) : (
        tok
      ),
    );
    last = m.index + tok.length;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return nodes;
}

function CodeBlock(props: { code: string; lineNumbers?: boolean }) {
  const lines = props.code.split("\n");
  return (
    <div className="overflow-x-auto rounded-[var(--radius)] bg-[var(--code-bg)] px-4 py-3">
      <pre className="font-mono text-sm leading-6 text-[var(--code-text)]">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            {props.lineNumbers && (
              <span className="w-8 shrink-0 select-none pr-3 text-right text-white/35">
                {i + 1}
              </span>
            )}
            <code className="whitespace-pre">
              {line ? highlightLine(line, `l${i}`) : " "}
            </code>
          </div>
        ))}
      </pre>
    </div>
  );
}

function PatternView(props: {
  pattern: Pattern;
  status: Map<string, ProblemStatus>;
  returnProblem?: Problem;
  onBack: () => void;
  onOpenProblem: (id: string) => void;
  onOpenPattern: (id: string) => void;
}) {
  const pattern = props.pattern;
  const related = problemsForPattern(pattern.id);
  const idx = PATTERNS.findIndex((p) => p.id === pattern.id);
  const prev = idx > 0 ? PATTERNS[idx - 1] : undefined;
  const next = idx < PATTERNS.length - 1 ? PATTERNS[idx + 1] : undefined;
  return (
    <section className="pt-4">
      <button
        type="button"
        onClick={props.onBack}
        className="min-h-11 text-sm font-medium text-[var(--accent)]"
      >
        {props.returnProblem ? "← 回去做题" : "← 返回"}
      </button>
      <p className="mt-2 text-sm text-[var(--dim)]">
        套路讲解 · 第 {pattern.level} 关 · {idx + 1} / {PATTERNS.length}
      </p>
      <h1 className="mt-1 font-sans tracking-tight text-2xl font-bold">{pattern.title}</h1>
      <p className="mt-2 text-base leading-7">{pattern.oneLiner}</p>
      <div className="mt-4">
        {pattern.examCode && (
          <p className="mb-1.5 text-sm font-bold text-[var(--dim)]">
            原理版（先看懂逻辑）
          </p>
        )}
        <CodeBlock code={pattern.code} />
      </div>
      {pattern.examCode && (
        <div className="mt-4">
          <p className="mb-1.5 text-sm font-bold text-[var(--accent)]">
            考试版（压缩写法，正式答题写这个）
          </p>
          <CodeBlock code={pattern.examCode} />
          {pattern.compressNote && (
            <p className="mt-2 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 py-3 text-sm leading-6">
              <span className="font-bold">压缩在哪一步：</span>
              {pattern.compressNote.replace(/^压缩在[^：]*：/, "")}
            </p>
          )}
        </div>
      )}
      <h2 className="mt-6 text-base font-bold">{pattern.example}</h2>
      <ol className="mt-2 grid gap-2">
        {pattern.steps.map((step, i) => (
          <li
            key={i}
            className="card-sm flex gap-3 px-4 py-3"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-xs font-bold text-[var(--on-accent)]">
              {i + 1}
            </span>
            <span className="text-sm leading-6">{step}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-[var(--radius)] bg-[var(--bad-bg)] px-4 py-3">
        <p className="text-sm font-bold text-[var(--bad)]">常见坑</p>
        <p className="mt-1 text-sm leading-6">{pattern.pitfall}</p>
      </div>
      {props.returnProblem && (
        <button
          type="button"
          onClick={props.onBack}
          className="mt-5 min-h-12 w-full btn-black px-5 py-3 text-base font-bold"
        >
          看懂了，回去做这道题：{props.returnProblem.title}
        </button>
      )}
      {related.length > 0 && (
        <>
          <h2 className="mt-6 text-base font-bold">看完练这些题</h2>
          <div className="mt-3 grid gap-2">
            {related.map((p) => (
              <ProblemRow
                key={p.id}
                problem={p}
                status={props.status.get(p.id)}
                onOpen={props.onOpenProblem}
              />
            ))}
          </div>
        </>
      )}
      <div className="mt-6 flex gap-2">
        {prev && (
          <button
            type="button"
            onClick={() => props.onOpenPattern(prev.id)}
            className="card-sm min-h-11 flex-1 rounded-full px-3 py-2 text-sm"
          >
            ← {prev.title}
          </button>
        )}
        {next && (
          <button
            type="button"
            onClick={() => props.onOpenPattern(next.id)}
            className="min-h-11 flex-1 btn-black px-3 py-2 text-sm font-bold"
          >
            {next.title} →
          </button>
        )}
      </div>
    </section>
  );
}

function WrongBook(props: {
  wrong: Problem[];
  mastered: Problem[];
  status: Map<string, ProblemStatus>;
  onRedo: (id: string) => void;
  onOpen: (id: string) => void;
  onOpenPattern: (id: string) => void;
  onReset: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [openExplainId, setOpenExplainId] = useState<string | null>(null);
  return (
    <section className="mt-5">
      <h2 className="font-sans tracking-tight text-xl font-bold">错题本</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">
        做错的题自动收进来。重做时换数字、换选项顺序，不背原题答案，做对了就移出。
      </p>
      {props.wrong.length === 0 ? (
        <div className="card mt-4 px-4 py-6 text-center">
          <p className="text-base font-medium">错题本是空的</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {props.mastered.length > 0
              ? `已经攻克 ${props.mastered.length} 道题，继续保持。`
              : "去刷题区做几道，错的会自动收进来。"}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-2">
          {props.wrong.map((p) => {
            const s = props.status.get(p.id);
            return (
              <div key={p.id} className="info-panel px-1 py-3">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 text-base font-medium">
                    {p.title}
                  </span>
                  <StatusChip status={s} />
                </div>
                <p className="mt-1 text-xs text-[var(--dim)]">
                  第 {p.level} 关 · {p.kind === "choice" ? "选择题" : "程序题"} ·
                  套路：{patternById(p.patternId)?.title}
                  {s &&
                    ` · 最近一次 ${new Date(s.lastAt).toLocaleString("zh-CN", {
                      month: "numeric",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}`}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => props.onOpenPattern(p.patternId)}
                    className="min-h-11 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-medium text-[var(--accent)]"
                  >
                    先看基础
                  </button>
                  <button
                    type="button"
                    aria-expanded={openExplainId === p.id}
                    onClick={() =>
                      setOpenExplainId(openExplainId === p.id ? null : p.id)
                    }
                    className="min-h-11 rounded-full bg-[var(--surface-alt)] px-4 py-2 text-sm font-medium text-[var(--accent)]"
                  >
                    {openExplainId === p.id ? "收起解析" : "看解析"}
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onRedo(p.id)}
                    className="btn-black min-h-11 flex-1 px-4 py-2 text-sm font-bold"
                  >
                    {p.kind === "program" ? "换个数字重做" : "打乱选项重做"}
                  </button>
                </div>
                <Expandable open={openExplainId === p.id}>
                  <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 py-3">
                    {p.kind === "choice" ? (
                      <>
                        <p className="text-sm font-bold text-[var(--good)]">
                          正确答案：{"ABCD"[p.answer]}. {p.options[p.answer]}
                        </p>
                        <p className="mt-1 text-sm leading-6">{p.explanation}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-bold">提示</p>
                        <p className="mt-1 text-sm leading-6">{p.hint}</p>
                        <p className="mt-3 text-sm font-bold">逐步讲解</p>
                        <ol className="mt-1 grid gap-1.5">
                          {p.steps.map((step, i) => (
                            <li key={i} className="flex gap-2 text-sm">
                              <span className="font-mono text-xs font-bold text-[var(--accent)]">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                  </div>
                </Expandable>
              </div>
            );
          })}
        </div>
      )}
      {props.mastered.length > 0 && (
        <>
          <h3 className="mt-6 text-base font-bold">
            已攻克 {props.mastered.length} 道
          </h3>
          <div className="mt-3 grid gap-2">
            {props.mastered.map((p) => (
              <ProblemRow
                key={p.id}
                problem={p}
                status={props.status.get(p.id)}
                onOpen={props.onOpen}
                onOpenPattern={props.onOpenPattern}
              />
            ))}
          </div>
        </>
      )}
      <div className="mt-8 border-t border-[var(--border)] pt-4">
        <Expandable open={confirmReset}>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                props.onReset();
                setConfirmReset(false);
              }}
              className="min-h-11 flex-1 rounded-full bg-[var(--bad)] px-4 py-2 text-sm font-medium text-white"
            >
              确认清空全部进度
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="card-sm min-h-11 flex-1 rounded-full px-4 py-2 text-sm"
            >
              取消
            </button>
          </div>
        </Expandable>
        {!confirmReset && (
          <button
            type="button"
            aria-expanded={confirmReset}
            onClick={() => setConfirmReset(true)}
            className="min-h-11 text-sm text-[var(--dim)]"
          >
            清空全部进度，重新开始
          </button>
        )}
      </div>
    </section>
  );
}

function BasicsCard(props: {
  pattern: Pattern;
  defaultExpanded: boolean;
  onOpenPattern: () => void;
}) {
  const [expanded, setExpanded] = useState(props.defaultExpanded);
  const [showSteps, setShowSteps] = useState(false);
  const pattern = props.pattern;
  return (
    <section aria-label={`先看基础：${pattern.title}`} className="mt-2">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="min-h-11 text-xs font-medium text-[var(--accent)]"
      >
        先看基础：{pattern.title} {expanded ? "收起" : "›"}
      </button>
      <Expandable open={expanded}>
        <div className="card p-4">
      <p className="text-sm leading-[1.6]">{pattern.oneLiner}</p>
          <div className="mt-3">
            <CodeBlock code={pattern.code} />
          </div>
          <button
            type="button"
            aria-expanded={showSteps}
            onClick={() => setShowSteps(!showSteps)}
            className="mt-3 min-h-11 text-sm font-medium text-[var(--accent)]"
          >
            {showSteps ? "收起逐步讲解" : `看具体数字怎么走：${pattern.example}`}
          </button>
          <Expandable open={showSteps}>
            <ol className="mt-2 grid gap-2">
              {pattern.steps.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-3 rounded-[var(--radius)] bg-[var(--surface-alt)] px-3 py-2"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-xs font-bold text-[var(--on-accent)]">
                    {i + 1}
                  </span>
                  <span className="text-sm leading-6">{step}</span>
                </li>
              ))}
            </ol>
          </Expandable>
          <div className="mt-3 rounded-[var(--radius)] bg-[var(--bad-bg)] px-3 py-2">
            <p className="text-sm leading-6">
              <span className="font-bold text-[var(--bad)]">常见坑：</span>
              {pattern.pitfall}
            </p>
          </div>
          <button
            type="button"
            onClick={props.onOpenPattern}
            className="mt-3 min-h-11 text-sm font-medium text-[var(--accent)]"
          >
            打开完整基础讲解，看完能直接回来做这道题 ›
          </button>
        </div>
      </Expandable>
    </section>
  );
}

/** 答对光点：从屏幕中下部飞进本关进度环。 */
function FlyDot(props: { targetRef: RefObject<HTMLSpanElement | null> }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const dot = ref.current;
    const target = props.targetRef.current;
    if (!dot || !target) return;
    const t = target.getBoundingClientRect();
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight * 0.72;
    const endX = t.left + 16;
    const endY = t.top + 16;
    dot.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(1)`, opacity: 1 },
        {
          transform: `translate(${(startX + endX) / 2}px, ${Math.min(startY, endY) - 80}px) scale(1.3)`,
          opacity: 1,
          offset: 0.55,
        },
        { transform: `translate(${endX}px, ${endY}px) scale(0.4)`, opacity: 0.2 },
      ],
      { duration: 620, easing: "cubic-bezier(0.22, 0.8, 0.32, 1)", fill: "forwards" },
    );
  }, [props.targetRef]);
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
      style={{ boxShadow: "0 0 12px var(--accent)" }}
    />
  );
}

function ProblemView(props: {
  problem: Problem;
  seed: number;
  status?: ProblemStatus;
  levelDone: number;
  levelTotal: number;
  saveError: string;
  onBack: () => void;
  onOpenPattern: (id: string) => void;
  onNext: (id: string) => void;
  onRedoVariant: () => void;
  onRecord: (correct: boolean, answer: string, viewedSolution: boolean) => void;
}) {
  const p = props.problem;
  const idx = PROBLEMS.findIndex((x) => x.id === p.id);
  const next = idx < PROBLEMS.length - 1 ? PROBLEMS[idx + 1] : undefined;
  const pattern = patternById(p.patternId);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [fly, setFly] = useState(0);
  const [jump, setJump] = useState(0);
  const handleRecord = (
    correct: boolean,
    answer: string,
    viewedSolution: boolean,
  ) => {
    props.onRecord(correct, answer, viewedSolution);
    if (!correct) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setJump((n) => n + 1);
      return;
    }
    setFly((n) => n + 1);
    window.setTimeout(() => setJump((n) => n + 1), 620);
  };
  const ringR = 13;
  const ringCirc = 2 * Math.PI * ringR;
  const ringPct = props.levelTotal
    ? Math.min(1, (props.levelDone + (jump > 0 ? 0 : 0)) / props.levelTotal)
    : 0;
  return (
    <section className="pt-4">
      {fly > 0 && (
        <FlyDot key={fly} targetRef={ringRef} />
      )}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={props.onBack}
          className="min-h-11 text-sm font-medium text-[var(--accent)]"
        >
          ← 返回题单
        </button>
        <span
          ref={ringRef}
          className="flex items-center gap-2"
          aria-label={`本关进度 ${props.levelDone}/${props.levelTotal}`}
        >
          <svg viewBox="0 0 32 32" className="h-8 w-8 -rotate-90" aria-hidden="true">
            <circle cx="16" cy="16" r={ringR} fill="none" stroke="var(--surface-alt)" strokeWidth="4" />
            {props.levelDone > 0 && (
              <circle
                cx="16" cy="16" r={ringR} fill="none" stroke="var(--accent)"
                strokeWidth="4" strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringCirc * (1 - ringPct)}
                className="ring-fill"
              />
            )}
          </svg>
          <span
            key={jump}
            className={`font-mono text-xs text-[var(--dim)] ${jump > 0 ? "num-jump" : ""}`}
          >
            {props.levelDone}/{props.levelTotal}
          </span>
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-xs text-[var(--dim)]">
          第 {p.level} 关 · {p.stage} · {p.kind === "choice" ? "选择题" : "程序题"}
        </span>
        <StatusChip status={props.status} />
        {props.seed > 0 && (
          <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-medium text-[var(--on-accent)]">
            {p.kind === "program" ? "变式重做 · 换了数字" : "变式重做 · 选项已打乱"}
          </span>
        )}
      </div>
      <h1 className="mt-2 font-sans tracking-tight text-2xl font-bold">{p.title}</h1>
      {pattern && (
        <BasicsCard
          pattern={pattern}
          defaultExpanded={false}
          onOpenPattern={() => props.onOpenPattern(pattern.id)}
        />
      )}
      {p.kind === "choice" ? (
        <ChoiceView
          problem={p}
          seed={props.seed}
          onRecord={handleRecord}
          onRedoVariant={props.onRedoVariant}
        />
      ) : (
        <ProgramView
          problem={p}
          seed={props.seed}
          onRecord={handleRecord}
          onRedoVariant={props.onRedoVariant}
        />
      )}
      {props.saveError && (
        <p role="status" className="mt-3 text-sm text-[var(--bad)]">
          {props.saveError}
        </p>
      )}
      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={props.onBack}
          className="card-sm min-h-11 flex-1 rounded-full px-3 py-2 text-sm"
        >
          回题单
        </button>
        {next && (
          <button
            type="button"
            onClick={() => props.onNext(next.id)}
            className="min-h-11 flex-1 btn-black px-3 py-2 text-sm font-bold"
          >
            下一题：{next.title} →
          </button>
        )}
      </div>
    </section>
  );
}

function shuffledOptions(problem: ChoiceProblem, seed: number) {
  const order = problem.options.map((_, i) => i);
  if (seed > 0) {
    let s = seed * 2654435761 % 4294967296;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = order[i] as number;
      order[i] = order[j] as number;
      order[j] = tmp;
    }
  }
  return order;
}

function ChoiceView(props: {
  problem: ChoiceProblem;
  seed: number;
  onRecord: (correct: boolean, answer: string, viewedSolution: boolean) => void;
  onRedoVariant: () => void;
}) {
  const p = props.problem;
  const [round, setRound] = useState(0);
  const order = useMemo(
    () => shuffledOptions(p, props.seed + round * 7919),
    [p, props.seed, round],
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const correct = selected !== null && order[selected] === p.answer;

  return (
    <div className="mt-3">
      <p className="text-base leading-7">{p.prompt}</p>
      {p.code && (
        <div className="mt-3">
          <CodeBlock code={p.code} />
        </div>
      )}
      <div className="mt-4 grid gap-2" role="radiogroup" aria-label="选项">
        {order.map((optionIdx, displayIdx) => {
          const isSelected = selected === displayIdx;
          const isAnswer = optionIdx === p.answer;
          let cls = "card-sm";
          if (submitted && isAnswer)
            cls = "is-selected bg-[var(--good-bg)] ring-2 ring-[var(--good)]";
          else if (submitted && isSelected && !isAnswer)
            cls = "shake bg-[var(--bad-bg)] ring-2 ring-[var(--bad)]";
          else if (isSelected) cls = "is-selected selected-pill";
          return (
            <button
              key={displayIdx}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={submitted}
              onClick={() => setSelected(displayIdx)}
              className={`option-btn flex min-h-12 items-center gap-3 rounded-[var(--radius)] px-4 py-3 text-left text-base ${cls}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] font-mono text-sm font-bold">
                {"ABCD"[displayIdx]}
              </span>
              <span className="flex-1">{p.options[optionIdx]}</span>
              {submitted && isAnswer && (
                <span className="font-bold text-[var(--good)]">✓</span>
              )}
              {submitted && isSelected && !isAnswer && (
                <span className="font-bold text-[var(--bad)]">✗</span>
              )}
            </button>
          );
        })}
      </div>
      {!submitted ? (
        <button
          type="button"
          disabled={selected === null}
          onClick={() => {
            setSubmitted(true);
            props.onRecord(correct, p.options[order[selected ?? 0] ?? 0] ?? "", false);
          }}
          className="btn-black mt-4 min-h-12 w-full px-5 py-3 text-base font-bold disabled:opacity-40"
        >
          {selected === null ? "先选一个选项" : "提交答案"}
        </button>
      ) : (
        <div
          className={`feedback-in relative mt-4 overflow-hidden rounded-[var(--radius)] px-4 py-3 ${
            correct ? "pop bg-[var(--good-bg)]" : "shake bg-[var(--bad-bg)]"
          }`}
          role="status"
        >
          {correct && <Confetti />}
          <p
            className={`text-base font-bold ${
              correct ? "text-[var(--good)]" : "text-[var(--bad)]"
            }`}
          >
            {correct ? "答对了" : "答错了，已收进错题本"}
          </p>
          <Expandable open={submitted}>
            <p className="mt-1 text-sm leading-[1.6]">{p.explanation}</p>
          </Expandable>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setSubmitted(false);
                setRound((r) => r + 1);
              }}
              className="card-sm min-h-11 flex-1 rounded-full px-3 py-2 text-sm font-medium"
            >
              打乱选项再做一次
            </button>
            {!correct && (
              <button
                type="button"
                onClick={props.onRedoVariant}
                className="min-h-11 flex-1 btn-black px-3 py-2 text-sm font-bold"
              >
                换个问法重做
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface JudgeResult {
  input: string;
  expected: string;
  actual: string;
  ok: boolean;
  errorLine?: number;
  errorKind?: string;
  errorMessage?: string;
}

// 严格判题：只去末尾换行，其余逐字符相等（空格、行内格式都算）
function strictNormalize(s: string): string {
  return s.replace(/\r\n/g, "\n").replace(/\n+$/, "");
}
function firstDiffIndex(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i;
  return a.length === b.length ? -1 : n;
}
function showChar(c: string | undefined): string {
  if (c === undefined) return "（没有了）";
  if (c === " ") return "空格";
  if (c === "\n") return "换行";
  if (c === "\t") return "制表符";
  return `「${c}」`;
}

function ProgramView(props: {
  problem: ProgramProblem;
  seed: number;
  onRecord: (correct: boolean, answer: string, viewedSolution: boolean) => void;
  onRedoVariant: () => void;
}) {
  const p = props.problem;
  const variantData =
    props.seed > 0 && p.variant ? p.variant(props.seed) : null;
  const sampleInput = variantData?.sampleInput ?? p.sampleInput;
  const sampleOutput = variantData?.sampleOutput ?? p.sampleOutput;
  const tests = variantData?.tests ?? p.tests;

  const [code, setCode] = useState(p.starter ?? "");
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [viewedSolution, setViewedSolution] = useState(false);
  const [results, setResults] = useState<JudgeResult[] | null>(null);
  const [judgeMode, setJudgeMode] = useState<"learn" | "blind">("learn");
  const [judged, setJudged] = useState(false);
  const [sampleResult, setSampleResult] = useState<JudgeResult | null>(null);
  const [runCount, setRunCount] = useState(0);

  const runOne = (input: string, expected: string): JudgeResult => {
    const r = runPython(code, input);
    if (!r.ok)
      return {
        input,
        expected,
        actual: r.output,
        ok: false,
        errorLine: r.error?.line,
        errorKind: r.error?.kind,
        errorMessage: r.error?.message,
      };
    return {
      input,
      expected,
      actual: r.output,
      ok: p.strict
        ? strictNormalize(r.output) === strictNormalize(expected)
        : normalizeOutput(r.output) === normalizeOutput(expected),
    };
  };

  const allPass = results !== null && results.every((r) => r.ok);
  const firstFail = results?.find((r) => !r.ok);

  return (
    <div className="mt-3">
      <p className="text-base leading-7">{p.prompt}</p>
      {p.strict && (
        <div className="mt-3">
          <SlidingChips
            ariaLabel="判题模式"
            equal
            options={[
              { key: "learn", label: "学习档（看差异）" },
              { key: "blind", label: "模拟档（盲判，只报对错）" },
            ]}
            value={judgeMode}
            onChange={setJudgeMode}
          />
        </div>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="card-sm px-4 py-3">
          <p className="text-xs font-bold text-[var(--dim)]">样例输入</p>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-sm leading-6">
            {sampleInput || "（无输入）"}
          </pre>
        </div>
        <div className="card-sm px-4 py-3">
          <p className="text-xs font-bold text-[var(--dim)]">样例输出</p>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-sm leading-6">
            {sampleOutput || "（空）"}
          </pre>
        </div>
      </div>

      <CodeEditor code={code} onChange={setCode} />

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setRunCount((n) => n + 1);
            setSampleResult(runOne(sampleInput, sampleOutput));
            setResults(null);
            setJudged(false);
          }}
          className="card-sm min-h-12 flex-1 rounded-full px-4 py-3 text-base font-medium"
        >
          运行样例
        </button>
        <button
          type="button"
          onClick={() => {
            setRunCount((n) => n + 1);
            const judgedResults = tests.map((t) => runOne(t.input, t.output));
            setResults(judgedResults);
            setSampleResult(null);
            setJudged(true);
            props.onRecord(
              judgedResults.every((r) => r.ok),
              code,
              viewedSolution,
            );
          }}
          className="min-h-12 flex-[2] btn-black px-4 py-3 text-base font-bold"
        >
          提交判题（{tests.length} 组测试）
        </button>
      </div>

      {sampleResult && (
        <div
          className={`feedback-in relative mt-3 overflow-hidden rounded-[var(--radius)] px-4 py-3 ${
            sampleResult.ok ? "pop bg-[var(--good-bg)]" : "shake bg-[var(--bad-bg)]"
          }`}
          role="status"
        >
          {sampleResult.ok && <Confetti key={runCount} />}
          <p className="text-sm font-bold">
            {sampleResult.ok
              ? "样例通过，可以提交判题了"
              : sampleResult.errorMessage
                ? `运行出错（第 ${sampleResult.errorLine} 行 · ${sampleResult.errorKind}）`
                : "样例输出和期望不一致"}
          </p>
          {sampleResult.errorMessage ? (
            <p className="mt-1 text-sm leading-6">{sampleResult.errorMessage}</p>
          ) : (
            !sampleResult.ok && (
              <p className="mt-1 whitespace-pre-wrap font-mono text-sm leading-6">
                你的输出：{sampleResult.actual || "（没有输出）"}
                {"\n"}期望输出：{sampleResult.expected || "（空）"}
              </p>
            )
          )}
        </div>
      )}

      {judged && results && (
        <div
          className={`feedback-in relative mt-3 overflow-hidden rounded-[var(--radius)] px-4 py-3 ${
            allPass ? "pop bg-[var(--good-bg)]" : "shake bg-[var(--bad-bg)]"
          }`}
          role="status"
        >
          {allPass && <Confetti key={runCount} />}
          <p
            className={`text-base font-bold ${
              allPass ? "text-[var(--good)]" : "text-[var(--bad)]"
            }`}
          >
            {allPass
              ? `全部通过（${results.length}/${results.length}）`
              : `通过 ${results.filter((r) => r.ok).length}/${results.length} 组，已收进错题本`}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {results.map((r, i) => (
              <span
                key={i}
                className={`rounded-full px-2 py-0.5 font-mono text-xs ${
                  r.ok
                    ? "bg-[var(--good)] text-white"
                    : "bg-[var(--bad)] text-white"
                }`}
              >
                测试{i + 1} {r.ok ? "✓" : "✗"}
              </span>
            ))}
          </div>
          {p.strict && judgeMode === "blind" && (
            <ul className="mt-2 grid gap-1 text-sm leading-6">
              {results.map((r, i) => (
                <li key={i} className={r.ok ? "text-[var(--good)]" : "text-[var(--bad)]"}>
                  第{i + 1}/{results.length}条 运行结果{r.ok ? "正确" : "错误"}
                </li>
              ))}
              {!allPass && (
                <li className="mt-1 text-[var(--dim)]">
                  盲判不给输入输出。按顺序自查：先拼写 → 再输入格式 → 再输出格式 → 最后算法。查不出来切学习档看差异。
                </li>
              )}
            </ul>
          )}
          {firstFail && !(p.strict && judgeMode === "blind") && (
            <div className="mt-3 text-sm leading-6">
              {firstFail.errorMessage ? (
                <>
                  <p className="font-bold">
                    错在哪一步：第 {firstFail.errorLine} 行 · {firstFail.errorKind}
                  </p>
                  <p>{firstFail.errorMessage}</p>
                </>
              ) : (
                <>
                  <p className="font-bold">第一组没通过的测试对照：</p>
                  <pre className="mt-1 whitespace-pre-wrap font-mono text-sm leading-6">
                    输入：{firstFail.input || "（无）"}
                    {"\n"}你的输出：{firstFail.actual || "（没有输出）"}
                    {"\n"}期望输出：{firstFail.expected || "（空）"}
                  </pre>
                  {p.strict &&
                    (() => {
                      const a = strictNormalize(firstFail.actual);
                      const b = strictNormalize(firstFail.expected);
                      const d = firstDiffIndex(a, b);
                      return d >= 0 ? (
                        <p className="mt-1">
                          第一个不同在第 {d + 1} 个字符：你的是 {showChar(a[d])}，期望的是 {showChar(b[d])}。严格判题逐字符比对，空格和换行都算。
                        </p>
                      ) : null;
                    })()}
                </>
              )}
              <p className="mt-2 font-bold">对照检查这几步套路有没有用错：</p>
              <ul className="mt-1 list-disc pl-5">
                {p.pitfalls.map((pitfall, i) => (
                  <li key={i}>{pitfall}</li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSolution(true);
                    setViewedSolution(true);
                  }}
                  className="card-sm min-h-11 flex-1 rounded-full px-3 py-2 text-sm font-medium"
                >
                  逐行对照参考解法
                </button>
                <button
                  type="button"
                  onClick={props.onRedoVariant}
                  className="min-h-11 flex-1 btn-black px-3 py-2 text-sm font-bold"
                >
                  换个数字再练
                </button>
              </div>
            </div>
          )}
          {allPass && (
            <div className="mt-2">
              <p className="text-sm leading-6">
                {viewedSolution
                  ? "这次看了参考解法才通过，去换个数字再练一遍，独立做对才算真会。"
                  : "独立做对了。想巩固的话换个数字再练一遍。"}
              </p>
              <button
                type="button"
                onClick={props.onRedoVariant}
                className="mt-2 card-sm min-h-11 rounded-full px-4 py-2 text-sm font-medium"
              >
                换个数字再练
              </button>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          aria-expanded={showHint}
          onClick={() => setShowHint((v) => !v)}
          className="card-sm min-h-11 flex-1 rounded-full px-3 py-2 text-sm"
        >
          {showHint ? "收起提示" : "看提示"}
        </button>
        <button
          type="button"
          aria-expanded={showSolution}
          onClick={() => {
            setShowSolution((v) => !v);
            setViewedSolution(true);
          }}
          className="card-sm min-h-11 flex-1 rounded-full px-3 py-2 text-sm"
        >
          {showSolution ? "收起参考解法" : "看参考解法（考试版＋原理版）"}
        </button>
      </div>
      <Expandable open={showHint}>
        <p className="mt-2 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 py-3 text-sm leading-6">
          {p.hint}
        </p>
      </Expandable>
      <Expandable open={showSolution}>
        <div className="mt-3">
          <p className="mb-1.5 text-sm font-bold text-[var(--accent)]">
            考试版（压缩写法）
          </p>
          <CodeBlock code={p.solution} lineNumbers />
          {p.principleSolution && (
            <>
              <p className="mb-1.5 mt-4 text-sm font-bold text-[var(--dim)]">
                原理版对照（同一逻辑展开成基础循环）
              </p>
              <CodeBlock code={p.principleSolution} lineNumbers />
            </>
          )}
          <h3 className="mt-4 text-base font-bold">逐行对照讲解</h3>
          <ol className="mt-2 grid gap-2">
            {p.steps.map((step, i) => (
              <li
                key={i}
                className="card-sm flex gap-3 px-4 py-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-xs font-bold text-[var(--on-accent)]">
                  {i + 1}
                </span>
                <span className="text-sm leading-6">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Expandable>
    </div>
  );
}

const SYMBOLS = [
  { label: "缩进", insert: "    " },
  { label: ":", insert: ":" },
  { label: "(", insert: "(" },
  { label: ")", insert: ")" },
  { label: "[", insert: "[" },
  { label: "]", insert: "]" },
  { label: "=", insert: "=" },
  { label: "==", insert: "==" },
  { label: "%", insert: "%" },
  { label: "//", insert: "//" },
  { label: "+=", insert: "+=" },
  { label: '"', insert: '"' },
  { label: ",", insert: "," },
  { label: ".", insert: "." },
  { label: "<", insert: "<" },
  { label: ">", insert: ">" },
  { label: "_", insert: "_" },
];

function CodeEditor(props: { code: string; onChange: (code: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lineCount = Math.max(props.code.split("\n").length, 8);

  const insertAtCursor = (text: string) => {
    const el = ref.current;
    if (!el) {
      props.onChange(props.code + text);
      return;
    }
    const start = el.selectionStart ?? props.code.length;
    const end = el.selectionEnd ?? start;
    const next = props.code.slice(0, start) + text + props.code.slice(end);
    props.onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = start + text.length;
      el.selectionEnd = start + text.length;
    });
  };

  return (
    <div className="mt-4">
      <div className="flex overflow-hidden rounded-[var(--radius)] bg-[var(--code-bg)]">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="max-h-80 select-none overflow-hidden px-2 py-3 text-right font-mono text-sm leading-6 text-white/35"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={ref}
          aria-label="代码编辑区"
          value={props.code}
          onChange={(e) => props.onChange(e.target.value)}
          onScroll={(e) => {
            if (gutterRef.current)
              gutterRef.current.scrollTop = e.currentTarget.scrollTop;
          }}
          onKeyDown={(e) => {
            if (e.key === "Tab") {
              e.preventDefault();
              insertAtCursor("    ");
            } else if (e.key === "Enter") {
              const el = e.currentTarget;
              const start = el.selectionStart ?? 0;
              const before = props.code.slice(0, start);
              const currentLine = before.split("\n").pop() ?? "";
              const indent = /^ */.exec(currentLine)?.[0] ?? "";
              const extra = currentLine.trimEnd().endsWith(":") ? "    " : "";
              if (indent || extra) {
                e.preventDefault();
                insertAtCursor("\n" + indent + extra);
              }
            }
          }}
          placeholder={"在这里写你的代码\n比如：\nn = int(input())\nprint(n)"}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={10}
          className="max-h-80 min-h-56 w-full resize-y bg-transparent px-2 py-3 font-mono text-sm leading-6 text-[var(--code-text)] outline-none placeholder:text-white/30"
        />
      </div>
      <div
        className="mt-2 flex flex-wrap gap-1.5"
        role="group"
        aria-label="常用符号"
      >
        {SYMBOLS.map((s) => (
          <button
            key={s.label}
            type="button"
            aria-label={`插入${s.label}`}
            onClick={() => insertAtCursor(s.insert)}
            className="card-sm min-h-11 min-w-11 rounded-full px-2 py-1 font-mono text-sm"
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

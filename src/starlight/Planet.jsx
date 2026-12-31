import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { Panel } from './Panel';
import { Penguin } from './Penguin';
import { useSky } from './Context';
import { get } from './model';
import { Sheet, StarPaper, PaperDefs } from './Scenery';
import { dayPlus, labels, topics, studyDay } from '../v8/learning';
import { read, entries } from '../v8/storage';
import { todayKey } from '../sharedSettings';

const TAU = Math.PI * 2;
const wrap = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
function World({ points, pick, active }) {
  const { still, hidden, low, cfg } = useSky();
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''),
    fiber = 'globe' + id;
  const row = useRef(),
    stage = useRef(),
    dashes = useRef(),
    layer = useRef();
  const move = useRef({
    angle: 0,
    drag: null,
    moved: false,
    focused: false,
    hover: false,
    visible: true,
  });
  const repaint = useRef(() => {});
  const fixed = still || low;
  useLayoutEffect(() => {
    const model = move.current;
    let frame = 0,
      last = null;
    const render = () => {
      const path = [];
      const angle = model.angle;
      const nodes = row.current?.children;
      if (!nodes) return;
      for (let i = 0; i < points.length; i++) {
        const pos = wrap(angle + ((i - 2) * TAU) / points.length);
        const depth = Math.cos(pos);
        const isFront = depth > 0.025;
        const x = 156 + Math.sin(pos) * 81.5;
        const y = 121 - (x - 156) * 0.24 + [8, -6, 4, -9, 2, -9, 6, -7, 5, -5][i];
        const el = nodes[i];
        el.hidden = !isFront;
        if (isFront) {
          el.style.left = (x / 312) * 100 + '%';
          el.style.top = (y / 235) * 100 + '%';
          path.push([x, y]);
        }
      }
      path.sort((a, b) => a[0] - b[0]);
      dashes.current?.setAttribute('d', 'M' + path.map((p) => p.join(' ')).join('L'));
      layer.current?.setAttribute(
        'transform',
        'translate(' + ((-((angle % TAU) + TAU) % TAU) / TAU) * 240 + ' 0)',
      );
    };
    repaint.current = render;
    const tick = (t) => {
      frame = 0;
      if (!model.visible || fixed || hidden || document.hidden || active) return;
      if (!model.drag && !model.hover && !model.focused && (last === null || t - last > 48)) {
        if (last !== null) model.angle = wrap(model.angle + Math.min(85, t - last) * 0.000069);
        render();
        last = t;
      }
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      model.visible = entry.isIntersecting;
      last = null;
      cancelAnimationFrame(frame);
      if (model.visible) tick(performance.now());
    });
    observer.observe(stage.current);
    render();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [points, active, fixed, hidden]);
  const start = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const m = move.current;
    m.moved = false;
    m.drag = { x: e.clientX, y: e.clientY, a: m.angle };
  };
  const drag = (e) => {
    const m = move.current;
    if (!m.drag || fixed || active || !e.isPrimary) return;
    const dx = e.clientX - m.drag.x,
      dy = e.clientY - m.drag.y;
    if (!m.moved && Math.abs(dx) < 7) return;
    if (!m.moved && Math.abs(dx) < Math.abs(dy)) {
      m.drag = null;
      return;
    }
    if (!m.moved) e.currentTarget.setPointerCapture(e.pointerId);
    m.moved = true;
    m.angle = wrap(m.drag.a + (dx * 4) / e.currentTarget.offsetWidth);
    repaint.current();
  };
  const end = () => {
    move.current.drag = null;
  };
  return (
    <div
      className="p-orbit"
      ref={stage}
      role="group"
      aria-label="学习星球，点按节点查看对应知识点"
      onPointerDown={start}
      onPointerMove={drag}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') move.current.hover = true;
      }}
      onPointerLeave={() => (move.current.hover = false)}
      onFocus={() => (move.current.focused = true)}
      onBlur={() => (move.current.focused = false)}
      onClickCapture={(e) => {
        if (e.detail && move.current.moved) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      <svg viewBox="0 0 312 235" className="p-sphere" aria-hidden="true">
        <defs>
          <PaperDefs id={fiber} />
          <clipPath id={id + 'round'}>
            <circle cx="156" cy="128" r="91" />
          </clipPath>
          <radialGradient id={id + 'sea'} cx=".31" cy=".24" r=".84">
            <stop stopColor="#527dc4" />
            <stop offset=".46" stopColor="#2c5096" />
            <stop offset=".86" stopColor="#203f80" />
            <stop offset="1" stopColor="#142d60" />
          </radialGradient>
          <linearGradient id={id + 'snow'} x2="0.5" y2="1">
            <stop stopColor="#fffef8" />
            <stop offset=".63" stopColor="#f1f4fd" />
            <stop offset="1" stopColor="#afc7ee" />
          </linearGradient>
          <linearGradient id={id + 'ring'}>
            <stop stopColor="#b8bac7" />
            <stop offset=".4" stopColor="#fffefa" />
            <stop offset=".9" stopColor="#f0ede5" />
            <stop offset="1" stopColor="#cbc8c9" />
          </linearGradient>
        </defs>
        <path d="M32 165C21 123 265 48 280 86" fill="none" stroke="#c6c7d4" strokeWidth="6" />
        <path
          d="M22 226Q82 190 165 225Q217 198 288 223Q233 212 158 232Q91 209 22 226"
          fill={'url(#' + id + 'snow)'}
          opacity=".95"
        />
        <circle className="p-globe-shadow" cx="156" cy="128" r="91" fill={'url(#' + id + 'sea)'} />
        <g clipPath={'url(#' + id + 'round)'}>
          <circle
            cx="156"
            cy="128"
            r="91"
            fill={'url(#' + fiber + ')'}
            opacity=".23"
            style={{ mixBlendMode: 'soft-light' }}
          />
          <g ref={layer}>
            {[-1, 0, 1, 2].map((n) => (
              <g key={n} transform={'translate(' + n * 240 + ' 0)'}>
                <Sheet
                  d="M2 9H245V62Q234 61 220 58L214 69L200 62L185 77L177 69Q159 68 156 78Q150 91 138 81L123 92L114 86L105 95L97 88L73 102L56 100L43 76L23 80L13 65L2 66Z"
                  tone="#96b3e4"
                  fiber={fiber}
                  alpha={0.44}
                />
                <Sheet
                  d="M1 8H245V52L209 60L204 53L182 67L161 58L153 68L140 72L133 65L122 73L110 68L96 79L88 76L67 88L42 69L27 70L1 59Z"
                  tone={'url(#' + id + 'snow)'}
                  fiber={fiber}
                />
                <Sheet
                  d="M78 195L105 168L124 177L144 159L162 170L173 166L215 200L168 179L158 185L144 174L126 191L102 182Z"
                  tone="#bbceeb"
                  fiber={fiber}
                />
                <Sheet
                  d="M78 188L105 165L121 171L144 154L162 165L173 160L216 194L169 173L161 180L144 169L128 184L104 176Z"
                  tone="#f4f6ff"
                  fiber={fiber}
                />
                <Sheet
                  d="M191 133L213 120L227 123L240 114V154L222 158L213 149L202 151L196 167L182 161L180 148Z"
                  tone={'url(#' + id + 'snow)'}
                  fiber={fiber}
                />
                <Sheet
                  d="M37 143L40 174L17 188L3 159L0 154V114L8 118L12 132Z"
                  tone={'url(#' + id + 'snow)'}
                  fiber={fiber}
                />
              </g>
            ))}
          </g>
          <path ref={dashes} fill="none" stroke="#fbf6ef" strokeWidth="1.5" strokeDasharray="5 4" />
        </g>
        <path
          d="M32 164C39 198 286 127 280 86"
          fill="none"
          stroke={'url(#' + id + 'ring)'}
          strokeWidth="5.4"
          className="p-edge"
        />
        <StarPaper x={208} y={73} r={11} animate />
      </svg>
      {cfg.companion && <Penguin action="side" small className="p-pilot" />}
      <div className="p-nodes" ref={row}>
        {points.map((r, i) => (
          <button
            key={r.a.id}
            className={'p-node ' + (r.wrong ? 'gold' : r.mastered ? 'known' : 'new')}
            onClick={(e) => pick(r, e.currentTarget)}
            aria-pressed={active === r.a.id}
            aria-label={
              r.a.title +
              '，' +
              (r.wrong ? '待复习' : r.mastered ? '已掌握 ' + r.mastered + ' 题' : '尚未练习')
            }
            title={r.a.title}
          >
            <i />
          </button>
        ))}
      </div>
    </div>
  );
}
function Week({ days }) {
  const now = new Date(),
    week = Array.from({ length: 7 }, (_, i) => dayPlus(now, i - 6));
  const max = Math.max(1, ...week.map((d) => days[d] || 0));
  return (
    <section className="p-week">
      <h3>近 7 天练习量</h3>
      <div className="p-bars">
        {week.map((date, i) => {
          const n = days[date] || 0;
          return (
            <div key={date} aria-label={date + '，练习 ' + n + ' 题'}>
              <div>
                <i style={{ height: Math.max(n ? 5 : 1, Math.round((72 * n) / max)) + 'px' }}>
                  <b>
                    {n}
                    {i === 6 ? ' 题' : ''}
                  </b>
                </i>
              </div>
              <span>{'日一二三四五六'[new Date(date + 'T12:00:00').getDay()]}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function Planet({
  bank,
  articles,
  hist,
  practice,
  days,
  close,
  mastered,
  total,
  tried,
  wins,
  children,
}) {
  const { subject, change, still } = useSky();
  const body = useRef(null),
    anchor = useRef(),
    go = useRef();
  const [id, select] = useState(null),
    [logs, save] = useState(null);
  const data = useMemo(
    () =>
      topics(bank, articles, hist).map((r) => ({
        ...r,
        mastered: r.qs.filter((q) => hist[q.id]?.ok && !hist[q.id]?.help).length,
      })),
    [articles, bank, hist],
  );
  const points = useMemo(() => data.slice(0, 10), [data]);
  // Keep the selected content in the grid while it retracts. Inert hides it
  // from both the tab order and the accessibility tree as soon as it closes.
  const [lastId, retain] = useState(null);
  useEffect(() => {
    if (id != null || still) {
      retain(id);
      return;
    }
    const done = setTimeout(() => retain(null), 390);
    return () => clearTimeout(done);
  }, [id, still]);
  const d = data.find((r) => r.a.id === (id ?? lastId));
  const pick = (r, button) => {
    anchor.current = button;
    select(r.a.id);
    requestAnimationFrame(() => go.current?.focus({ preventScroll: true }));
  };
  const leave = () => {
    select(null);
    anchor.current?.focus({ preventScroll: true });
  };
  const prefix = 'log:' + subject + ':';
  const [broken, error] = useState(false);
  useEffect(() => {
    let current = true;
    entries(prefix)
      .then((all) => {
        if (current) save(all);
      })
      .catch(() => {
        if (current) error(true);
      });
    return () => {
      current = false;
    };
  }, [subject]);
  const stats = useMemo(() => {
    const count = { manual: 0, help: 0, own: 0, ok: 0 };
    if (logs)
      for (const q of bank) {
        for (const entry of logs[prefix + q.id] || []) {
          if (q.kind === 'big' || entry.draft) count.manual++;
          else if (entry.help) count.help++;
          else {
            count.own++;
            if (entry.ok) count.ok++;
          }
        }
      }
    return count;
  }, [logs, bank, prefix]);
  const dates = new Set(Array.from({ length: 7 }, (_, i) => dayPlus(new Date(), -i)));
  const recent =
    d && logs
      ? d.qs.reduce(
          (n, q) =>
            n + (logs[prefix + q.id] || []).filter((l) => dates.has(todayKey(new Date(l.time)))).length,
          0,
        )
      : 0;
  const cards = Object.values(get(subject, 'cards', {}));
  const train = (r) =>
    practice(
      [...r.qs].sort(
        (a, b) =>
          Number(!!hist[a.id]?.ok && !hist[a.id]?.help) - Number(!!hist[b.id]?.ok && !hist[b.id]?.help),
      ),
    );
  const recommendation = data.find((r) => r.wrong);
  return (
    <Panel
      title="学情分析"
      extra="p-planet"
      screenRef={body}
      close={close}
      action={
        <label className="p-switch-course">
          {labels[subject]}
          <ChevronDown size={15} />
          <select
            aria-label="切换学科学情"
            value={subject}
            onChange={(e) => {
              try {
                sessionStorage.setItem('polar-show-analysis', e.target.value);
              } catch {}
              change(e.target.value);
            }}
          >
            {Object.entries(labels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      }
    >
      <World {...{ points, pick }} active={id} />
      <div className="p-key">
        <span>已掌握</span>
        <span>待复习</span>
        <span>未练</span>
      </div>
      <div className={'p-inline' + (id != null ? ' open' : '')} inert={id == null}>
        <div>
          {d && (
            <section className="p-detail">
              <button className="p-collapse" ref={go} onClick={leave} aria-label="收起知识点">
                <ChevronUp size={20} />
              </button>
              <h3>{d.a.title}</h3>
              <p>
                掌握 {d.mastered} / {d.qs.length} 题 · 待复习 {d.wrong} 题<br />
                {!logs
                  ? '读取作答明细中'
                  : !recent && d.n && !d.qs.some((q) => logs[prefix + q.id]?.length)
                    ? '旧记录没有逐次明细'
                    : '近 7 天作答 ' + recent + ' 次'}
              </p>
              <button className="p-link" onClick={() => train(d)}>
                专项练习 <ArrowRight size={16} />
              </button>
            </section>
          )}
        </div>
      </div>
      <div className="p-numbers">
        <div>
          <b>
            {mastered}
            <small> / {total}</small>
          </b>
          <span>必做已掌握</span>
        </div>
        <div>
          <b>{tried ? Math.round((wins / tried) * 100) + '%' : '—'}</b>
          <span>作答正确率</span>
        </div>
        <div>
          <b>
            {Math.floor(read(studyDay(subject), 0) / 60)}
            <small> 分</small>
          </b>
          <span>今日学习</span>
        </div>
      </div>
      <Week days={days} />
      {recommendation ? (
        <div className="p-tutor">
          <svg viewBox="0 0 48 48" width="33" aria-hidden="true">
            <StarPaper x={24} y={24} />
          </svg>
          <div>
            <small>建议复习 · {recommendation.wrong} 题待巩固</small>
            <b>{recommendation.a.title}</b>
          </div>
          <button className="primary" onClick={() => train(recommendation)}>
            去练习
            <ChevronRight size={15} />
          </button>
        </div>
      ) : (
        <p>
          {tried ? '目前没有需要独立重做的题。' : '还没有作答记录。点空心节点，选一个知识点开始练习。'}
        </p>
      )}
      <details className="p-split">
        <summary>
          查看统计明细 <ChevronDown size={16} />
        </summary>
        {broken ? (
          <p>无法读取本机的逐次记录。</p>
        ) : (
          <p>
            独立作答 {stats.own} 次，答对 {stats.ok} 次<br />
            参考解析 {stats.help} 次 · 大题自评 {stats.manual} 次<br />
            速记自评 {cards.length} 张，其中已掌握 {cards.filter((x) => x.level > 0).length} 张。
          </p>
        )}
        <p>
          作答正确率按本科目历次判分计算，含参考后答对和大题自评。每日题量按题目去重。速记不计入成绩，旧备份没有的逐次明细不作推算。
        </p>
      </details>
      <h3>考点列表</h3>
      {children}
    </Panel>
  );
}

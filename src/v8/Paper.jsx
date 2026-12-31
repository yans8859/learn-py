import { studyStorage } from '../starlight/storage';
import { useLayoutEffect, useEffect, useState, useRef } from 'react';
import {
  PenLine,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Hand,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Keyboard,
  Scan,
} from 'lucide-react';
import { storeItem, fetchItem, warnStorage } from './storage';
import { MathKeys } from './MathKeys';
import { Tex } from '../gaoshu/Tex';
export const blankPage = () => ({ strokes: [], text: '', mode: 'hand', paper: 'grid' });
export function hasInk(d) {
  return !!d && (d.text?.trim().length > 0 || d.strokes?.some((x) => !x.erase && x.pts.length));
}
/**
 * @typedef {{strokes: Array<{w:number,pts:Array<[number, number]>,erase?:boolean}>, text:string, mode:string, paper?:string}} Draft
 * @returns {[Draft | null, (page: Draft) => void]}
 */
export function usePage(k, oldKey) {
  const [page, set] = useState(null);
  useEffect(() => {
    let live = true;
    fetchItem(k)
      .then((v) => {
        if (!live) return;
        let prev;
        if (!v && oldKey)
          try {
            prev = JSON.parse(studyStorage.getItem(oldKey));
          } catch {}
        set(v || prev || blankPage());
      })
      .catch(() => {
        if (live) {
          warnStorage();
          set(blankPage());
        }
      });
    return () => {
      live = false;
    };
  }, [k]);
  function update(page) {
    set(page);
    storeItem(k, page).catch(() => warnStorage('草稿保存失败，请检查本机空间。'));
  }
  return [page, update];
}
function drawStroke(ctx, s, width) {
  if (!s?.pts?.length) return;
  ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
  ctx.lineWidth = ((s.w || 3) * width) / 480;
  ctx.beginPath();
  const [x, y] = s.pts[0];
  if (s.pts.length === 1) {
    ctx.arc(x * width, y * width, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.moveTo(x * width, y * width);
  for (const [x, y] of s.pts.slice(1)) ctx.lineTo(x * width, y * width);
  ctx.stroke();
}
const defaultView = () => ({ x: 0, y: 0, z: 1 });
function Canvas({ page, update, mode, size, view, setView, resetRedo, locked }) {
  const el = useRef(null),
    hands = useRef(new Map()),
    ink = useRef(null),
    frame = useRef(0);
  const state = useRef({ view, page });
  state.current = { view, page };
  const redraw = () => {
    const c = el.current;
    if (!c) return;
    const { view: v, page: d } = state.current;
    const w = c.clientWidth,
      h = c.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * ratio) || c.height !== Math.round(h * ratio)) {
      c.width = Math.round(w * ratio);
      c.height = Math.round(h * ratio);
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(ratio * v.z, 0, 0, ratio * v.z, v.x * ratio, v.y * ratio);
    ctx.strokeStyle = ctx.fillStyle = getComputedStyle(c).color;
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const s of d.strokes) drawStroke(ctx, s, w);
    drawStroke(ctx, ink.current, w);
  };
  function schedule() {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(redraw);
  }
  useLayoutEffect(() => {
    redraw();
    const ro = new ResizeObserver(redraw);
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [page, view]);
  const pos = (e) => {
    const b = el.current.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  const world = ([x, y]) => {
    const { x: a, y: b, z } = state.current.view,
      s = z * el.current.clientWidth;
    return [(x - a) / s, (y - b) / s].map((x) => Math.round(x * 100000) / 100000);
  };
  const midpoint = ([a, b]) => [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
  ];
  function down(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hands.current.set(e.pointerId, pos(e));
    if (hands.current.size > 1) {
      ink.current = null;
      schedule();
      return;
    }
    if (!locked && mode !== 'hand')
      ink.current = { w: mode === 'erase' ? 24 : size, erase: mode === 'erase', pts: [world(pos(e))] };
    schedule();
  }
  function move(e) {
    const points = hands.current,
      old = points.get(e.pointerId);
    if (!old) return;
    const prev = Array.from(points.values()),
      xy = pos(e);
    points.set(e.pointerId, xy);
    const v = state.current.view;
    if (points.size > 1) {
      const [x, y, d] = midpoint(prev),
        [a, b, l] = midpoint([...points.values()]);
      const z = Math.min(5, Math.max(0.35, (v.z * l) / d));
      const next = { x: a - ((x - v.x) * z) / v.z, y: b - ((y - v.y) * z) / v.z, z };
      state.current.view = next;
      setView(next);
      return;
    }
    if (locked || mode === 'hand') {
      const next = { ...v, x: v.x + xy[0] - old[0], y: v.y + xy[1] - old[1] };
      state.current.view = next;
      setView(next);
      return;
    }
    if (!ink.current) return;
    const pts = ink.current.pts,
      p = world(xy),
      last = pts[pts.length - 1];
    if (Math.hypot(last[0] - p[0], last[1] - p[1]) > 0.0008) {
      pts.push(p);
      schedule();
    }
  }
  function up(e) {
    hands.current.delete(e.pointerId);
    const current = ink.current;
    ink.current = null;
    if (current && e.type !== 'pointercancel') {
      resetRedo();
      update({ ...page, strokes: [...page.strokes, current] });
    }
    schedule();
  }
  return (
    <canvas
      ref={el}
      className={'v-paper ' + (page.paper || 'grid')}
      style={{
        backgroundPosition: view.x + 'px ' + view.y + 'px',
        backgroundSize: 28 * view.z + 'px ' + 28 * view.z + 'px',
        cursor: locked || mode === 'hand' ? 'grab' : 'crosshair',
      }}
      aria-label="手写板，在这里写完整过程"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    />
  );
}
export function Paper(props) {
  const { page, update, locked = false, stem } = props;
  const [tool, select] = useState('pen'),
    [size, weight] = useState(3),
    [redo, undo] = useState([]);
  const [full, expand] = useState(false),
    [ask, clear] = useState(false);
  const [view, setView] = useState(defaultView);
  const input = useRef();
  const holder = useRef();
  useEffect(() => {
    if (!full) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (e) => {
      if (e.key === 'Escape') expand(false);
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener('keydown', close);
    };
  }, [full]);
  if (!page) return <p>正在读取草稿…</p>;
  const hand = page.mode !== 'type',
    n = page.strokes.length;
  const patch = (delta) => update({ ...page, ...delta });
  function zoom(f) {
    const c = holder.current.querySelector('canvas');
    setView((v) => {
      const z = Math.min(5, Math.max(0.35, v.z * f)),
        x = c.clientWidth / 2,
        y = c.clientHeight / 2;
      return { x: x - ((x - v.x) * z) / v.z, y: y - ((y - v.y) * z) / v.z, z };
    });
  }
  const btn = (Icon, label, action, active = false, disabled = false) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={action}
      disabled={disabled}
    >
      <Icon size={17} />
    </button>
  );
  return (
    <div ref={holder} className={'v-sheet ' + (full ? 'v-max' : '') + (locked ? ' v-proof' : '')}>
      {full && stem && (
        <div className="v-formula">
          <Tex text={stem} />
        </div>
      )}
      <div className="v-tools">
        {!locked && (
          <button className="v-type" onClick={() => patch({ mode: hand ? 'type' : 'hand' })}>
            {hand ? <Keyboard size={16} /> : <PenLine size={16} />}
            {hand ? '打字' : '手写'}
          </button>
        )}
        {hand && !locked && (
          <>
            {btn(PenLine, '画笔', () => select('pen'), tool === 'pen')}
            {btn(Eraser, '橡皮', () => select('erase'), tool === 'erase')}
            {btn(Hand, '移动画纸', () => select('hand'), tool === 'hand')}
            {btn(
              Undo2,
              '撤销一笔',
              () => {
                undo([page.strokes[n - 1], ...redo]);
                patch({ strokes: page.strokes.slice(0, -1) });
              },
              false,
              !n,
            )}
            {btn(
              Redo2,
              '重做一笔',
              () => {
                patch({ strokes: [...page.strokes, redo[0]] });
                undo(redo.slice(1));
              },
              false,
              !redo.length,
            )}
            {btn(Trash2, '清空手写板', () => clear(!ask), ask, !n && !page.text)}
          </>
        )}
        {btn(full ? Minimize2 : Maximize2, full ? '退出全屏' : '全屏书写', () => expand(!full))}
      </div>
      {ask && !locked && (
        <div className="v-flex">
          <b>要清除笔迹和文字吗？</b>
          <button className="plain" onClick={() => clear(false)}>
            取消
          </button>
          <button
            className="plain bad"
            onClick={() => {
              clear(false);
              undo([]);
              update(blankPage());
              setView(defaultView());
            }}
          >
            确认清空
          </button>
        </div>
      )}
      {hand ? (
        <>
          <div className="v-tools v-zoom">
            {!locked && (
              <>
                <select
                  aria-label="纸张"
                  value={page.paper || 'grid'}
                  onChange={(e) => patch({ paper: e.target.value })}
                >
                  <option value="grid">方格</option>
                  <option value="lines">横线</option>
                  <option value="blank">空白</option>
                </select>
                <select
                  aria-label="笔粗细"
                  value={size}
                  onChange={(e) => {
                    weight(+e.target.value);
                    select('pen');
                  }}
                >
                  <option value="2">细笔</option>
                  <option value="3">中笔</option>
                  <option value="5">粗笔</option>
                </select>
              </>
            )}
            {btn(ZoomOut, '缩小', () => zoom(1 / 1.25))}
            <small>{Math.round(view.z * 100)}%</small>
            {btn(ZoomIn, '放大', () => zoom(1.25))}
            {btn(Scan, '回到原点', () => setView(defaultView()))}
          </div>
          <Canvas
            {...{ page, update, mode: tool, size, view, setView, locked }}
            resetRedo={() => undo([])}
          />
          <small>{locked ? '拖动画纸查看完整作答' : '双指缩放或平移，点手掌可单指拖动续写'}</small>
        </>
      ) : locked ? (
        <pre>{page.text || '未填写文字'}</pre>
      ) : (
        <>
          <textarea
            aria-label="打字作答区"
            ref={input}
            value={page.text}
            onChange={(e) => patch({ text: e.target.value })}
            maxLength={50000}
            placeholder="写下每一步推导，可用下方键盘插入符号。"
            rows={10}
          />
          <MathKeys value={page.text} input={input} change={(text) => patch({ text })} />
        </>
      )}
      {locked && hand && page.text && <pre>{page.text}</pre>}
      {locked && !hand && page.strokes.length > 0 && (
        <details>
          <summary>另有手写过程</summary>
          <Paper page={{ ...page, text: '', mode: 'hand' }} locked />
        </details>
      )}
    </div>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPainter } from './actor';
import { useSky } from './Context';

const durations = { wave: 2.8, hello: 3.72, book: 4.88, star: 3.96, nod: 1.23, good: 1.27 };
export function Penguin({
  action = 'idle',
  token = 0,
  back = false,
  paused = false,
  wear,
  full = false,
  small = false,
  still = false,
  flip = false,
  label,
  hidden = true,
  className = '',
  onEnd,
}) {
  const env = useSky();
  const { cfg } = env;
  const canvas = useRef(null),
    live = useRef({}),
    player = useRef(null);
  const outfit = wear || cfg;
  live.current = {
    action,
    token,
    back,
    full,
    outfit,
    onEnd,
    stopped: env.still || still,
    sleep: env.hidden || paused,
    small: small || env.low,
    intensity: cfg.intensity,
  };
  useLayoutEffect(() => {
    const art = canvas.current,
      paint = createPainter(art);
    let mode = 'idle',
      base = 'idle',
      key = '',
      last = null,
      transition,
      prev,
      raf = 0,
      t = 0,
      start = 0,
      visible = true,
      blocked = false;
    const loop = (stamp) => {
      raf = 0;
      const { stopped, sleep, small, intensity } = live.current;
      if (stopped || sleep || blocked || document.hidden || !visible) return;
      const fps = small ? 12 : intensity === 1 ? 20 : intensity === 3 ? 50 : 34;
      if (last == null || stamp - last >= 1000 / fps - 0.7) {
        if (last != null) t += Math.max(0, Math.min(0.1, (stamp - last) * 0.001));
        last = stamp;
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    const draw = () => {
      const { outfit, back, stopped, onEnd } = live.current;
      if (!art.width) return;
      if (t - start >= durations[mode]) {
        mode = base;
        start = t;
        transition = prev;
        onEnd?.();
      }
      prev = paint(t, mode, start, transition, { ...outfit, crop: !full, back, staticFrame: stopped });
      const phase = (t - start) % 14;
      const a =
        mode === 'auto'
          ? phase < 0.34
            ? 'idle'
            : phase < 3.1
              ? 'wave'
              : phase < 3.42
                ? 'idle'
                : phase < 8.22
                  ? 'book'
                  : phase < 8.66
                    ? 'idle'
                    : phase < 12.58
                      ? 'star'
                      : 'idle'
          : mode;
      if (art.dataset.pose !== a) art.dataset.pose = a;
      if (t - start > 0.31) transition = null;
    };
    const refresh = () => {
      const p = live.current;
      const next = p.action + '/' + p.token;
      if (next !== key) {
        key = next;
        mode = p.action;
        transition = prev;
        start = t;
        base = p.back ? 'idle' : p.action === 'nod' || p.action === 'good' ? 'read' : 'idle';
      }
      const width = Math.max(
        1,
        Math.min(
          full ? 1536 : 950,
          Math.ceil(art.clientWidth * Math.min(devicePixelRatio || 1, p.small ? 1.5 : 2.5)),
        ),
      );
      if (width !== art.width) {
        art.width = width;
        art.height = Math.round(width * (full ? 2 / 3 : 780 / 950));
      }
      cancelAnimationFrame(raf);
      last = null;
      if (!document.hidden && visible && !blocked && (!p.sleep || !prev)) {
        draw();
        if (!p.stopped && !p.sleep) raf = requestAnimationFrame(loop);
      }
    };
    player.current = refresh;
    const ro = new ResizeObserver(refresh);
    const io = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting;
      refresh();
    });
    ro.observe(art);
    io.observe(art);
    // A modal can obscure a canvas while IntersectionObserver still considers it visible.
    const covered = () => {
      const dialogs = [...document.querySelectorAll('dialog[open]')];
      const top = dialogs.at(-1);
      const value = !!top && !top.contains(art);
      if (blocked !== value) {
        blocked = value;
        refresh();
      }
    };
    const modals = new MutationObserver(covered);
    modals.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    });
    covered();
    document.addEventListener('visibilitychange', refresh);
    refresh();
    return () => {
      modals.disconnect();
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', refresh);
      player.current = null;
    };
  }, [full]);
  useLayoutEffect(() => {
    player.current?.();
  }, [
    action,
    token,
    paused,
    env.hidden,
    env.still,
    still,
    outfit.scarf,
    outfit.cap,
    outfit.item,
    env.low,
    cfg.intensity,
    back,
  ]);
  return (
    <canvas
      ref={canvas}
      className={'p-bird ' + (full ? 'p-full ' : '') + (flip ? 'p-flip ' : '') + className}
      role={hidden ? undefined : 'img'}
      aria-label={label}
      aria-hidden={hidden}
    />
  );
}

export function Reader({ subject, id, mode = 'read', className = '' }) {
  const { cfg, quiet, focus } = useSky();
  const [reaction, set] = useState(null);
  useEffect(() => {
    const react = ({ detail: d }) => {
      if (d.subject === subject && (!id || id === d.id) && !d.exam)
        set({ action: d.ok ? 'good' : 'nod', token: d.time });
    };
    window.addEventListener('polar-answer', react);
    return () => window.removeEventListener('polar-answer', react);
  }, [id, subject]);
  if (!cfg.companion || quiet || focus) return null;
  return (
    <span className={'p-reader ' + className}>
      <span className="p-ice" />
      <Penguin small action={reaction?.action || mode} token={reaction?.token} />
      {id && <span className="p-slot" data-id={id} />}
    </span>
  );
}

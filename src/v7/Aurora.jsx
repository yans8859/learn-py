import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { useApp } from './shared';
export function Aurora() {
  const { still } = useApp(),
    canvas = useRef(),
    interact = useRef();
  useEffect(() => {
    const c = canvas.current;
    if (!c || still) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let w = 1,
      h = 1,
      raf = 0,
      last = -100,
      visible = true;
    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    const obs = new ResizeObserver(resize);
    obs.observe(c);
    resize();
    const dots = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 0.618033) % 1,
      y: (i * 0.39283) % 1,
      r: i % 6 === 0 ? 1.48 : 0.58 + (i % 4) * 0.15,
      s: i % 2 === 0 ? 1 : 0,
    }));
    let shower = [],
      clock = 0;
    interact.current = () => {
      for (let i = 0; i < 24; i++) {
        let a = (Math.PI * 2 * i) / 24,
          v = 50 + Math.random() * 90;
        shower.push({ x: w * 0.79, y: h * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 54, t: 0 });
      }
      shower = shower.slice(-60);
    };
    function spark(x, y, r, a, color = '#ddffff') {
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (r > 1.4) {
        ctx.fillRect(x - 0.45, y - r * 3, 0.9, r * 6);
        ctx.fillRect(x - r * 2.1, y - 0.45, r * 4.2, 0.9);
      }
    }
    function draw(ms) {
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(draw);
      const delta = (ms - last) / 1000;
      if (delta < 1 / 31) return;
      last = ms;
      const dt = Math.min(delta, 0.06);
      clock += dt;
      const t = clock;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const x = w * (0.55 + 0.11 * Math.sin(t * 0.6 + i * 2)),
          y = h * (0.19 + 0.08 * Math.cos(t * 0.78 + i));
        const glow = ctx.createRadialGradient(x, y, 0, x, y, w * 0.19);
        glow.addColorStop(0, i ? '#7b45ff38' : '#00ffc944');
        glow.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.65 + 0.32 * Math.sin(t + i);
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
      }
      for (const [i, d] of dots.entries()) {
        const y = (d.y * h + d.s * t * (6 + (i % 8))) % h,
          x = w * d.x + Math.cos(t * 0.7 + i) * d.s * 9;
        if (
          (x < w * 0.42 && y > h * 0.1 && y < h * 0.9) ||
          (x > w * 0.64 && x < w * 0.9 && y > h * 0.29 && y < h * 0.53)
        )
          continue;
        spark(x, y, d.r, 0.48 + 0.38 * Math.cos(t * (1.1 + d.r) + i));
      }
      const p = ((t + 0.04) % 5.4) / 1.36;
      if (p < 1) {
        const x = w * (0.7 - 0.38 * p),
          y = h * (0.03 + 0.46 * p),
          dx = w * 0.16,
          dy = -h * 0.194;
        const grad = ctx.createLinearGradient(x, y, x + dx, y + dy);
        grad.addColorStop(0, '#dbffff');
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.45;
        ctx.globalAlpha = Math.sin(Math.PI * p);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
        spark(x, y, 1.65, Math.sin(Math.PI * p));
      }
      shower = shower.filter((d) => d.t < 0.86);
      for (const v of shower) {
        v.t += dt;
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        v.vy += 170 * dt;
        spark(v.x, v.y, 1.8, Math.max(0, 1 - v.t / 0.86), '#95fff8');
      }
      ctx.globalAlpha = 1;
    }
    const start = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(c);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      obs.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', start);
      interact.current = null;
    };
  }, [still]);
  return (
    <>
      <canvas className="sky" ref={canvas} aria-hidden="true" />
      {!still && (
        <button
          aria-label="点亮极光"
          title="点亮极光"
          className="touchsky"
          onClick={() => interact.current?.()}
        />
      )}
    </>
  );
}
export function NavGlow({ slot, still }) {
  return still ? (
    <span className="navlight" />
  ) : (
    <motion.span
      aria-hidden="true"
      className="navlight"
      layoutId={'light-' + slot}
      transition={{ type: 'spring', stiffness: 440, damping: 34, mass: 0.82 }}
    />
  );
}
export function celebrate(big = false) {
  if (
    document.documentElement.dataset.motion === 'off' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const opts = {
    disableForReducedMotion: true,
    colors: ['#45eddb', '#60a7ff', '#a792ff', '#fdbe5d', '#ffffff'],
    shapes: ['star', 'circle'],
    ticks: big ? 120 : 54,
    scalar: big ? 0.95 : 0.74,
    gravity: 1.08,
    decay: 0.922,
    spread: big ? 72 : 90,
    zIndex: 48,
  };
  if (big)
    for (const side of [0, 1])
      confetti({
        ...opts,
        particleCount: 49,
        angle: side ? 126 : 54,
        startVelocity: 41,
        origin: { x: side, y: 0.67 },
      });
  else confetti({ ...opts, particleCount: 18, startVelocity: 20, origin: { x: 0.5, y: 0.78 } });
}
export const stopParty = () => confetti.reset();

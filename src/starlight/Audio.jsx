import { useEffect, useLayoutEffect, useRef } from 'react';
import { useSky } from './Context';
import piano from './piano';

const clamp = (n) => Math.min(1, Math.max(0, n));
const cues = {
  press: [[740, 0, 0.045, 0.04]],
  page: [
    [420, 0, 0.085, 0.06],
    [615, 0.042, 0.065, 0.045],
  ],
  right: [
    [610, 0, 0.1, 0.11],
    [915, 0.072, 0.17, 0.09],
  ],
  wrong: [
    [352, 0, 0.15, 0.07],
    [300, 0.09, 0.14, 0.04],
  ],
  medal: [
    [659, 0, 0.13, 0.1],
    [872, 0.09, 0.16, 0.085],
    [1318, 0.2, 0.25, 0.05],
  ],
  pass: [
    [480, 0, 0.14, 0.09],
    [720, 0.08, 0.14, 0.07],
    [960, 0.16, 0.26, 0.08],
  ],
};
function effects(cx, target, cue, level) {
  const notes = cues[cue] || cues.press;
  for (const [frequency, delay, duration, volume] of notes) {
    const osc = cx.createOscillator(),
      g = cx.createGain(),
      time = cx.currentTime + delay;
    osc.type = 'sine';
    osc.frequency.value = frequency;
    if (cue === 'press') osc.frequency.exponentialRampToValueAtTime(468, time + 0.04);
    g.gain.setValueAtTime(0.00001, time);
    g.gain.linearRampToValueAtTime(Math.max(0.00002, level * volume), time + 0.009);
    g.gain.exponentialRampToValueAtTime(0.00001, time + duration);
    osc.connect(g);
    g.connect(target);
    osc.start(time);
    osc.stop(time + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }
}
function field(cx, kind) {
  // Filtered, enveloped random sources. The second channel is decorrelated.
  const rate = 24000,
    seconds = 12,
    n = seconds * rate,
    b = cx.createBuffer(2, n, rate);
  for (let ch = 0; ch < 2; ch++) {
    let low = 0,
      brown = 0,
      mid = 0,
      crackle = 0,
      drop = 0,
      hz = 0;
    const out = b.getChannelData(ch);
    for (let i = 0; i < n; i++) {
      const t = i / rate,
        omega = (t * Math.PI * 2) / seconds;
      const x = Math.random() * 2 - 1;
      brown = 0.968 * brown + 0.032 * x;
      low = 0.987 * low + 0.013 * x;
      mid = 0.72 * mid + 0.28 * x;
      let v = 0;
      if (kind === 'wind')
        v =
          (brown * 0.8 + low * 0.72) *
          (0.62 + 0.2 * Math.sin(omega * 2 + 0.2 * ch) + 0.15 * Math.cos(omega * 3));
      else if (kind === 'sea')
        v =
          (mid * 0.36 + brown * 1.1 + low * 0.8) *
          (0.12 +
            0.65 * Math.pow((1 + Math.sin(omega * 2 + 0.12 * ch)) / 2, 1.7) +
            0.09 * Math.cos(omega * 3));
      else if (kind === 'rain') {
        if (Math.random() < 0.0013) {
          drop = Math.random() * 0.21;
          hz = 540 + Math.random() * 3600;
        }
        drop *= 0.992;
        v = mid * 0.24 + (x - mid) * 0.1 + brown * 0.24 + drop * Math.sin(t * 2 * Math.PI * hz);
      } else if (kind === 'fire') {
        if (Math.random() < 0.00045) crackle = 0.16 + Math.random() * 0.57;
        crackle *= 0.994;
        v = low * 0.94 + brown * 0.4 + crackle * (x * 0.6 + mid);
      } else v = (mid * 0.28 + x * 0.04 + low * 0.27) * 0.76;
      out[i] = v * clamp(Math.min(i, n - 1 - i) / 190);
    }
  }
  return b;
}
function environmentSound() {
  let cx = null,
    mix,
    fx,
    bg,
    current = null,
    requested = '',
    generation = 0,
    settings,
    quiet = true,
    locked = true,
    pianoBuffer;
  const enabled = () => !quiet && settings && settings.ambience && settings.volume > 0;
  const stop = () => {
    ++generation;
    requested = '';
    if (current) {
      try {
        current.stop();
      } catch {}
      current.disconnect();
      current = null;
    }
  };
  const apply = async () => {
    if (!cx) return;
    if (!enabled() || settings.track !== requested) stop();
    if (quiet || (!settings.ambience && !settings.fx)) {
      mix.gain.value = 0;
      if (cx.state === 'running') cx.suspend().catch(() => {});
      return;
    }
    mix.gain.value = 1;
    fx.gain.setTargetAtTime(settings.fx ? settings.fxVolume / 100 : 0, cx.currentTime, 0.01);
    bg.gain.setTargetAtTime(
      (settings.volume / 100) * (settings.track === 'piano' ? 1.32 : 0.36),
      cx.currentTime,
      0.065,
    );
    if (cx.state === 'suspended' && !locked) cx.resume().catch(() => {});
    if (!enabled() || requested === settings.track || locked) return;
    requested = settings.track;
    const ticket = ++generation;
    try {
      let buffer;
      if (requested === 'piano') {
        if (!pianoBuffer) {
          if (piano.startsWith('data:')) {
            const raw = atob(piano.slice(piano.indexOf(',') + 1));
            const a = new Uint8Array(raw.length);
            for (let i = 0; i < a.length; i++) a[i] = raw.charCodeAt(i);
            pianoBuffer = cx.decodeAudioData(a.buffer);
          } else {
            pianoBuffer = fetch(piano)
              .then((r) => {
                if (!r.ok) throw Error('audio');
                return r.arrayBuffer();
              })
              .then((b) => cx.decodeAudioData(b));
          }
        }
        buffer = await pianoBuffer;
      } else buffer = field(cx, requested);
      if (ticket !== generation || !enabled() || !cx) return;
      current = cx.createBufferSource();
      current.loop = true;
      current.buffer = buffer;
      current.connect(bg);
      current.start();
    } catch {
      if (requested === 'piano') pianoBuffer = null;
      if (ticket === generation) {
        stop();
        window.dispatchEvent(
          new CustomEvent('study-warning', {
            detail: '设备暂时无法播放这段环境音，可以切换到其他声音。',
          }),
        );
      }
    }
  };
  function unlock() {
    if (quiet || !settings || (!settings.fx && !settings.ambience)) return;
    try {
      if (!cx) {
        cx = new AudioContext({ latencyHint: 'interactive' });
        mix = cx.createGain();
        mix.connect(cx.destination);
        fx = cx.createGain();
        fx.connect(mix);
        bg = cx.createGain();
        bg.gain.value = 0;
        bg.connect(mix);
      }
      locked = false;
      if (cx.state !== 'running')
        cx.resume().catch(() => {
          locked = true;
        });
      apply();
    } catch {}
  }
  return {
    setup(cfg, muted) {
      settings = cfg;
      quiet = muted;
      if (navigator.userActivation?.isActive) unlock();
      apply();
    },
    unlock,
    cue(name) {
      if (!quiet && cx && settings?.fx && settings.fxVolume > 0 && cx.state === 'running')
        effects(cx, fx, name, 1);
    },
    freeze() {
      quiet = true;
      stop();
      if (cx) {
        mix.gain.value = 0;
        cx.suspend()
          .then(() => {
            if (cx && !quiet && !locked && (enabled() || settings?.fx)) return cx.resume();
          })
          .catch(() => {});
      }
    },
    destroy() {
      stop();
      cx?.close().catch(() => {});
      cx = null;
      pianoBuffer = null;
    },
  };
}
export const chime = (cue) => window.dispatchEvent(new CustomEvent('polar-sound', { detail: cue }));
export function AudioLayer() {
  const { cfg, quiet, hidden, focus, intro } = useSky();
  const engine = useRef(),
    foreground = useRef(true);
  if (!engine.current) engine.current = environmentSound();
  useLayoutEffect(() => {
    engine.current.setup(cfg, quiet || hidden || focus || intro);
  }, [cfg, quiet, hidden, focus, intro]);
  useEffect(() => {
    const sound = engine.current;
    const activate = (e) => {
      if (!e.isTrusted || e.repeat) return;
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      sound.unlock();
    };
    const cue = (e) => sound.cue(e.detail);
    const answer = (e) => sound.cue(e.detail.ok ? 'right' : 'wrong');
    const click = (e) => {
      if (!e.isTrusted || document.documentElement.dataset.silent === 'true') return;
      const button = e.target.closest('button');
      if (
        !button ||
        button.disabled ||
        button.matches('.submit,.runbar .primary,.p-answer,.choiceBar .primary') ||
        button.closest('.symbolbar,.p-deck')
      )
        return;
      sound.cue(button.closest('.mobile,.p-subjects,.topbar nav') ? 'page' : 'press');
    };
    const paused = () => sound.freeze();
    const restore = () =>
      sound.setup(cfg, quiet || document.hidden || !foreground.current || focus || intro);
    const watch = (e) => {
      if (e.type === 'polar-foreground') foreground.current = e.detail !== false;
      if (document.hidden || !foreground.current) paused();
      else restore();
    };
    const listeners = [
      ['click', click],
      ['keydown', activate],
      ['pointerup', activate],
      ['polar-sound', cue],
      ['polar-answer', answer],
      ['polar-foreground', watch],
      ['pagehide', paused],
      ['pageshow', restore],
    ];
    for (const [key, fn] of listeners) window.addEventListener(key, fn, true);
    document.addEventListener('visibilitychange', watch);
    return () => {
      for (const [key, fn] of listeners) window.removeEventListener(key, fn, true);
      document.removeEventListener('visibilitychange', watch);
    };
  }, [cfg, quiet, focus, intro]);
  useEffect(() => () => engine.current.destroy(), []);
  return null;
}

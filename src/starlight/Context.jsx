import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react';
import { environment, normalize, settingsKey, localGet, localSet } from './model';
import { paperFiber } from './actor';
import { readShared } from '../sharedSettings';

const Ctx = createContext(null);
export const useSky = () => useContext(Ctx);
export function SkyProvider({ subject, change, children }) {
  const [cfg, set] = useState(() =>
    normalize(localGet(settingsKey), localGet('penguin.python.v7') ? readShared() : {}),
  );
  const [intro, setIntro] = useState(() => !localGet('penguin.v9.landed', false));
  const [quiet, silence] = useState(false);
  const [hidden, hide] = useState(document.hidden);
  const [reduce, reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [now, setNow] = useState(() => new Date());
  const low =
    !!(navigator.deviceMemory && navigator.deviceMemory <= 2) || navigator.hardwareConcurrency <= 2;
  const current = environment(cfg, now);
  const [focus, setFocus] = useState(false);
  const still = quiet || cfg.paused || !cfg.intensity || reduce || cfg.power || focus;
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    const native = ({ detail }) => {
      visible = !!detail;
      check();
    };
    const check = () => {
      reduced(mq.matches);
      hide(document.hidden || !visible);
      if (!document.hidden) setNow(new Date());
    };
    window.addEventListener('polar-foreground', native);
    const observer = new MutationObserver(() =>
      setFocus(document.documentElement.classList.contains('v-focused')),
    );
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    mq.addEventListener('change', check);
    document.addEventListener('visibilitychange', check);
    const timer = setInterval(() => {
      if (!document.hidden) setNow(new Date());
    }, 30000);
    return () => {
      window.removeEventListener('polar-foreground', native);
      clearInterval(timer);
      mq.removeEventListener('change', check);
      document.removeEventListener('visibilitychange', check);
      observer.disconnect();
    };
  }, []);
  useLayoutEffect(() => {
    const el = document.documentElement;
    el.classList.add('starlight');
    if (!localGet(settingsKey)) localSet(settingsKey, cfg);
    el.style.setProperty('--fiber', 'url(' + paperFiber().toDataURL('image/webp', 0.8) + ')');
  }, []);
  useLayoutEffect(() => {
    const el = document.documentElement;
    el.dataset.quality = still ? 0 : low ? 1 : cfg.intensity;
    el.dataset.silent = String(quiet || hidden || intro || focus);
    el.dataset.sky = current.scene;
    el.dataset.power = String(!!(low || cfg.power));
    el.dataset.sleep = String(hidden);
  }, [current.scene, current.dark, quiet, hidden, still, cfg.intensity, low, cfg.power, intro, focus]);
  const patch = (delta) =>
    set((prev) => {
      const value = normalize({ ...prev, ...delta });
      localSet(settingsKey, value);
      return value;
    });
  const land = () => {
    localSet('penguin.v9.landed', true);
    setIntro(false);
  };
  return (
    <Ctx.Provider
      value={{
        cfg,
        patch,
        subject,
        change,
        now,
        ...current,
        still,
        quiet,
        silence,
        reduce,
        hidden,
        low,
        focus,
        intro,
        land,
        preview: () => setIntro(true),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
export function useDisplay(theme, motion, inExam) {
  const { dark, still, silence } = useSky();
  useLayoutEffect(() => {
    silence(!!inExam);
    return () => silence(false);
  }, [inExam]);
  const tone = dark ? 'night' : theme === 'night' ? 'clear' : theme;
  const freeze = still || motion === 'off' || inExam;
  useLayoutEffect(() => {
    const el = document.documentElement;
    el.dataset.appearance = theme;
    el.dataset.theme = tone;
    el.dataset.motion = freeze ? 'off' : 'on';
  }, [tone, freeze, theme]);
  return { tone, freeze };
}

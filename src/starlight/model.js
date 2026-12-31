import { studyStorage } from './storage';
// V9 additions live beside V8, never replace or reinterpret the original grade book.
export const settingsKey = 'penguin.v9.options';
export const defaults = Object.freeze({
  version: 1,
  light: 'auto',
  intensity: 2,
  power: false,
  companion: true,
  eggs: true,
  weather: true,
  scene: 'auto',
  scarf: 0,
  cap: 0,
  item: 0,
  birthday: '',
  fx: false,
  fxVolume: 32,
  ambience: false,
  track: 'wind',
  volume: 24,
  paused: false,
});
export const weatherNames = {
  auto: '跟随时间',
  dawn: '晨曦',
  day: '晴昼',
  sunset: '晚霞',
  night: '星夜',
};
export const tracks = {
  wind: '极地微风',
  rain: '雨声',
  fire: '篝火',
  sea: '海浪',
  piano: '钢琴',
  noise: '轻柔底噪',
};
export const strength = ['关闭', '轻柔', '精致', '梦幻'];
export function isBirthday(s) {
  if (!/^\d{2}-\d{2}$/.test(s)) return false;
  const [m, d] = s.split('-').map(Number);
  return m > 0 && m <= 12 && d > 0 && d <= new Date(2000, m, 0).getDate();
}
const options = {
  light: ['auto', 'day', 'night'],
  scene: Object.keys(weatherNames),
  track: Object.keys(tracks),
  intensity: [0, 1, 2, 3],
  scarf: [0, 1, 2],
  cap: [0, 1, 2],
  item: [0, 1, 2],
};
export function normalize(data = {}, shared = {}) {
  const init = { ...defaults };
  if (!data || data.version !== 1) {
    if (shared.theme === 'night') init.light = 'night';
    else if (shared.theme) init.light = 'day';
    if (shared.motion === 'off') init.intensity = 0;
    return init;
  }
  for (const [k, v] of Object.entries(init)) {
    const a = data[k];
    if (
      options[k]
        ? options[k].includes(a)
        : typeof v === 'boolean'
          ? typeof a === 'boolean'
          : k === 'birthday'
            ? isBirthday(a)
            : k === 'version'
              ? a === 1
              : Number.isFinite(a) && a >= 0 && a <= 100
    )
      init[k] = a;
  }
  return init;
}
export function localGet(key, alt = null) {
  try {
    return JSON.parse(studyStorage.getItem(key) || 'null') ?? alt;
  } catch {
    return alt;
  }
}
export function localSet(key, value) {
  try {
    if (value == null) studyStorage.removeItem(key);
    else studyStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    window.dispatchEvent(
      new CustomEvent('study-warning', { detail: '保存失败，请检查本机空间并导出备份。' }),
    );
    return false;
  }
}
export const courseKey = (s, k) => 'penguin.v9.' + s + '.' + k;
export const get = (s, k, alt) => localGet(courseKey(s, k), alt);
export const put = (s, k, v) => localSet(courseKey(s, k), v);
export function environment(cfg, now) {
  const h = now.getHours();
  const natural = h < 5 || h >= 20 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'sunset';
  const dark = cfg.light === 'night' || (cfg.light === 'auto' && natural === 'night');
  const scene =
    cfg.scene === 'auto' ? (dark ? 'night' : natural === 'night' ? 'day' : natural) : cfg.scene;
  const weather = !cfg.weather
    ? 'clear'
    : scene === 'night'
      ? 'aurora'
      : (now.getDate() + Math.trunc(h / 3)) % 3 === 0
        ? 'snow'
        : scene === 'day'
          ? 'clear'
          : 'cloud';
  return { dark, scene, weather };
}
export function once(s, k, day) {
  const seen = get(s, 'seen', {});
  if (seen[k] === day) return false;
  return put(s, 'seen', { ...seen, [k]: day });
}
export function flashRate(previous, yes, day) {
  const level = yes
    ? Math.min(4, (previous?.level || 0) + Number(previous?.day !== day || !previous.level))
    : 0;
  const due = new Date(day + 'T12:00:00');
  due.setDate(due.getDate() + [1, 3, 7, 14, 30][level]);
  return {
    day,
    level,
    due: [
      due.getFullYear(),
      String(due.getMonth() + 1).padStart(2, '0'),
      String(due.getDate()).padStart(2, '0'),
    ].join('-'),
  };
}
export function flashStack(cards, scores, day) {
  const due = cards.filter((a) => !scores[a.id] || scores[a.id].due <= day);
  return due
    .sort((a, b) => (scores[a.id]?.due || '9999').localeCompare(scores[b.id]?.due || '9999'))
    .slice(0, 10);
}
export function fling(distance, speed, width) {
  return Math.abs(distance) > Math.max(44, width * 0.25) ||
    (Math.abs(distance) > 30 && Math.abs(speed) > 0.52)
    ? distance > 0
      ? 1
      : -1
    : 0;
}
export function chain(days, today) {
  const dt = new Date(today + 'T12:00:00');
  if (!days[today]) dt.setDate(dt.getDate() - 1);
  let i = 0;
  while (i < 50000) {
    const key = [
      dt.getFullYear(),
      String(dt.getMonth() + 1).padStart(2, '0'),
      String(dt.getDate()).padStart(2, '0'),
    ].join('-');
    if (!days[key]) break;
    dt.setDate(dt.getDate() - 1);
    i++;
  }
  return i;
}
export const badgeDefs = [
  ['启程', '第一次完成一道练习'],
  ['第一题', '第一次独立答对'],
  ['七日同行', '连续学习 7 天'],
  ['探索者', '独立完成任意一关的必做题'],
  ['百题达成', '累计独立掌握 100 道题'],
  ['登顶', '独立完成这门课全部必做题'],
];
// For imported records without the original date only save the earliest verifiable evidence.
export function awards(days, hist, levels) {
  const times = Object.keys(days)
    .filter((k) => days[k] > 0)
    .sort();
  const won = (h) => h?.ok && !h.help;
  const stamp = (h) => (h?.date ? new Date(h.date) : null);
  const formatted = (d) =>
    d && Number.isFinite(+d)
      ? [
          d.getFullYear(),
          String(d.getMonth() + 1).padStart(2, '0'),
          String(d.getDate()).padStart(2, '0'),
        ].join('-')
      : '';
  const dates = Object.values(hist)
    .filter(won)
    .map((h) => formatted(stamp(h)))
    .filter(Boolean)
    .sort();
  const cleared = levels
    .filter((l) => l.req.length && l.req.every((q) => won(hist[q.id])))
    .map((l) =>
      l.req
        .map((q) => formatted(stamp(hist[q.id])))
        .sort()
        .at(-1),
    )
    .sort();
  const seven = times.find(
    (k, i) => i >= 6 && (Date.parse(k) - Date.parse(times[i - 6])) / 86400000 === 6,
  );
  return [
    times[0] || dates[0],
    dates[0],
    seven,
    cleared[0],
    dates[99],
    levels.length && cleared.length === levels.length ? cleared.at(-1) : null,
  ].map((d) => d || null);
}
export function grant(previous, dates) {
  const next = { ...previous },
    fresh = [];
  dates.forEach((day, i) => {
    if (day && !next[i]) {
      next[i] = day;
      fresh.push(i);
    }
  });
  return { next, fresh };
}
// Preserve the bank text. Break only at sentence boundaries outside TeX
// and Markdown, so the same expressions remain selectable and readable.
export function explainSteps(text) {
  const parts = [];
  const source = text.replace(/^套路[：:]\s*/, '').trim();
  for (const line of source.split(/\n/).filter((x) => x.trim())) {
    let math = false,
      strong = false,
      cut = 0;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '$' && line[i - 1] !== '\\') math = !math;
      if (!math && line.startsWith('**', i)) {
        strong = !strong;
        i++;
        continue;
      }
      if (math || strong || i === line.length - 1) continue;
      const rest = line.slice(i + 1);
      if (
        (c === '：' && /^\s*\$[^$]+\$[。.]?$/.test(rest)) ||
        (c === '。' &&
          rest.trim().length >= 5 &&
          line.slice(cut, i).length >= 8 &&
          !/^[」”）》]/.test(rest))
      ) {
        parts.push(line.slice(cut, i + 1));
        cut = i + 1;
      }
    }
    if (cut < line.length) parts.push(line.slice(cut));
  }
  return parts;
}

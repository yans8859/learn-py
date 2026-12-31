import { studyStorage } from './storage';
// V8 still owns the envelope and the original question records. The new fields are optional.
import { courseKey, defaults, normalize, localGet, settingsKey, get } from './model';
import { decks } from './cards';
const known = new Set([
  'goal',
  'chain3',
  'chain5',
  'greet',
  'midnight',
  'holiday',
  'birthday',
  'complete',
  'level',
]);
const object = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const date = (v) =>
  typeof v === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(v) &&
  !Number.isNaN(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 10) === v;
export function courseBundle(s) {
  return {
    version: 1,
    cards: get(s, 'cards', {}),
    badges: get(s, 'badges', {}),
    seen: get(s, 'seen', {}),
  };
}
export function validBundle(s, b) {
  if (
    !object(b) ||
    b.version !== 1 ||
    Object.keys(b).some((k) => !['version', 'cards', 'badges', 'seen'].includes(k))
  )
    return false;
  if (!object(b.cards) || !object(b.badges) || !object(b.seen)) return false;
  const allowed = new Set(decks[s].map((q) => q.id));
  return (
    Object.entries(b.cards).every(
      ([id, c]) =>
        allowed.has(id) &&
        object(c) &&
        Object.keys(c).every((k) => ['level', 'day', 'due'].includes(k)) &&
        Number.isInteger(c.level) &&
        c.level >= 0 &&
        c.level <= 4 &&
        date(c.day) &&
        date(c.due) &&
        c.due >= c.day,
    ) &&
    Object.entries(b.badges).every(([k, d]) => /^[0-5]$/.test(k) && date(d)) &&
    Object.entries(b.seen).every(([k, d]) => known.has(k) && date(d))
  );
}
export function installBundle(s, b) {
  for (const k of ['cards', 'badges', 'seen'])
    studyStorage.setItem(courseKey(s, k), JSON.stringify(b[k]));
}
export function exportOptions() {
  const cfg = normalize(localGet(settingsKey));
  // Birthdays are opt-in for this device and are never part of a shared file.
  delete cfg.birthday;
  return cfg;
}
export function validOptions(x) {
  if (!object(x) || x.version !== 1 || Object.hasOwn(x, 'birthday')) return false;
  const repaired = normalize(x);
  return Object.keys(x).every((k) => Object.hasOwn(defaults, k) && x[k] === repaired[k]);
}
export function applyOptions(x, python) {
  const own = normalize(localGet(settingsKey));
  if (x) studyStorage.setItem(settingsKey, JSON.stringify({ ...normalize(x), birthday: own.birthday }));
  else if (python) {
    const legacy = normalize(null, python);
    studyStorage.setItem(
      settingsKey,
      JSON.stringify({ ...own, light: legacy.light, intensity: legacy.intensity }),
    );
  }
}
export function saveTransient(ids) {
  // Keep private, device-only fields locally for failure recovery. Never serialize into backup files.
  const records = [
    'penguin.python.v6.serverSynced',
    settingsKey,
    'penguin.v8.sizes',
    ...ids.map((s) => courseKey(s, 'location')),
  ].map((k) => [k, studyStorage.getItem(k)]);
  return () => {
    for (const [k, v] of records) {
      if (v == null) studyStorage.removeItem(k);
      else studyStorage.setItem(k, v);
    }
  };
}

import { studyStorage } from './starlight/storage';
// 三门课共用的设置：学什么（Python / 高数上 / 高数下）+ 主题、动态效果、每日目标、
// 编辑器字号。主题等四项存在 Python 的本地记录（penguin.python.v7）里，
// 高数这边读写同一份，切回 Python 立刻生效；学什么单独记，下次打开
// 停在上次那门课。三门课的进度/错题本/收藏/模拟考互不共用。
export type Subject = 'python' | 'gaoshu' | 'gaoshu2';
export type ThemeId = 'clear' | 'blocks' | 'paper' | 'night';

const SUBJECT_KEY = 'penguin.subject';
const PY_KEY = 'penguin.python.v7';
const PY_KEY_V6 = 'penguin.python.v6';

export function loadSubject(): Subject {
  try {
    const v = studyStorage.getItem(SUBJECT_KEY);
    return v === 'gaoshu' || v === 'gaoshu2' ? v : 'python';
  } catch {
    return 'python';
  }
}

export function saveSubject(subject: Subject) {
  try {
    studyStorage.setItem(SUBJECT_KEY, subject);
  } catch {
    window.dispatchEvent(
      new CustomEvent('study-warning', { detail: '本机无法记住学科选择，请检查存储空间。' }),
    );
  }
}

export interface SharedSettings {
  theme: ThemeId;
  motion: 'auto' | 'off';
  goal: number;
  font: number;
}

const DEFAULTS: SharedSettings = { theme: 'clear', motion: 'auto', goal: 5, font: 15 };

function readPyRecord(): Record<string, unknown> | null {
  try {
    const raw = studyStorage.getItem(PY_KEY) || studyStorage.getItem(PY_KEY_V6);
    if (!raw) return null;
    const data = JSON.parse(raw) as unknown;
    return data && typeof data === 'object' && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function readShared(): SharedSettings {
  const rec = readPyRecord();
  if (!rec) return { ...DEFAULTS };
  return {
    theme: (['clear', 'blocks', 'paper', 'night'].includes(rec.theme as string)
      ? rec.theme
      : DEFAULTS.theme) as ThemeId,
    motion: rec.motion === 'off' ? 'off' : 'auto',
    goal: [3, 5, 10, 15, 20].includes(rec.goal as number) ? (rec.goal as number) : DEFAULTS.goal,
    font: [14, 15, 16, 18, 20].includes(rec.font as number) ? (rec.font as number) : DEFAULTS.font,
  };
}

// 只改设置四项，其余 Python 记录原样保留；本地还没有记录时补一份
// 完整的空记录（Python 那边 restore() 能直接读，服务端进度会再同步进来）。
export function patchShared(delta: Partial<SharedSettings>) {
  try {
    const rec = readPyRecord() ?? {
      version: 7,
      theme: DEFAULTS.theme,
      motion: DEFAULTS.motion,
      mapList: false,
      goal: DEFAULTS.goal,
      font: DEFAULTS.font,
      history: {},
      days: {},
      drafts: {},
      notes: {},
      stars: [],
      seeds: {},
      exam: null,
      report: null,
    };
    studyStorage.setItem(PY_KEY, JSON.stringify({ ...rec, ...delta }));
  } catch {
    window.dispatchEvent(
      new CustomEvent('study-warning', { detail: '本机无法保存设置，请导出备份后检查存储空间。' }),
    );
  }
}

export function todayKey(d = new Date()): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

// Python 今天刷过的题数（每日目标两边共用计数，高数首页要加上这份）。
export function pythonTodayCount(): number {
  const rec = readPyRecord();
  const days = rec?.days as Record<string, unknown> | undefined;
  const list = days?.[todayKey()];
  return Array.isArray(list) ? list.length : 0;
}

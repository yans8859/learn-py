import { BANK } from './data/bank';
import type { Q } from './data/types';
import type { ApiResponse } from '../api';
import type { api } from '../api';

export type State = ApiResponse<typeof api, 'getGaoshuState'>;
export type Attempt = State['attempts'][number];

// 每题状态：new 未做 / done 已独立做对 / wrong 错题本 /
// pending 待独立完成（看过解法后做对，还没独立做对）
export type Status = 'new' | 'done' | 'wrong' | 'pending';

export function deriveStatus(attempts: Attempt[]): Map<string, Status> {
  const map = new Map<string, Status>();
  for (const a of attempts) {
    if (!a.correct) {
      map.set(a.problemId, 'wrong');
    } else {
      map.set(a.problemId, a.viewedSolution ? 'pending' : 'done');
    }
  }
  return map;
}

export interface LevelStat {
  total: number;
  required: number;
  done: number;
  wrong: number;
  pending: number;
  stars: number;
}

export function levelStat(lv: number, status: Map<string, Status>, bank: Q[] = BANK): LevelStat {
  const qs = bank.filter((q) => q.lv === lv);
  const required = qs.filter((q) => !q.opt);
  const done = required.filter((q) => status.get(q.id) === 'done').length;
  const wrong = qs.filter((q) => status.get(q.id) === 'wrong').length;
  const pending = qs.filter((q) => status.get(q.id) === 'pending').length;
  const ratio = required.length ? done / required.length : 0;
  const stars = ratio >= 1 ? 3 : ratio >= 2 / 3 ? 2 : ratio >= 1 / 3 ? 1 : 0;
  return { total: qs.length, required: required.length, done, wrong, pending, stars };
}

export function overall(attempts: Attempt[], status: Map<string, Status>, bank: Q[] = BANK) {
  const required = bank.filter((q) => !q.opt);
  const done = required.filter((q) => status.get(q.id) === 'done').length;
  const wrong = bank.filter((q) => status.get(q.id) === 'wrong').length;
  const pending = bank.filter((q) => status.get(q.id) === 'pending').length;
  const tried = new Set(attempts.map((a) => a.problemId)).size;
  const correctAttempts = attempts.filter((a) => a.correct).length;
  const accuracy = attempts.length ? Math.round((correctAttempts / attempts.length) * 100) : null;
  return { done, required: required.length, wrong, pending, tried, accuracy, attempts: attempts.length };
}

export const KIND_LABEL: Record<string, string> = {
  choice: '选择',
  fill: '填空',
  step: '步骤',
  big: '大题',
};

export const STATUS_LABEL: Record<Status, string> = {
  new: '未做',
  done: '已对',
  wrong: '错题',
  pending: '待独立完成',
};

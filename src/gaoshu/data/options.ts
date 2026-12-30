import type { Q } from './types';

// 固定种子打散正确位置，重开题目时次序稳定；每个位置的次数最多相差一次。
export function arrangeOptions(raw: Q[], seed: number): Q[] {
  const targets = raw
    .filter((q) => q.options?.length === 4 && typeof q.answer === 'number')
    .map((_, i) => i % 4);
  for (let i = targets.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [targets[i], targets[j]] = [targets[j]!, targets[i]!];
  }
  let n = 0;
  return raw.map((q) => {
    if (q.options?.length !== 4 || typeof q.answer !== 'number') return q;
    const options = q.options.slice();
    const answer = targets[n++]!;
    options.splice(answer, 0, ...options.splice(q.answer, 1));
    return { ...q, options, answer };
  });
}

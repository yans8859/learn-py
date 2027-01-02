import { PROBLEMS, LEVELS, PATTERNS, type Problem } from './data';
import { polar, refine } from './polar';
import { extra } from './new';
import { gapProblems } from './gaps';
import { upgrade } from './upgrades';
import { pythonPaperById } from '../papers/pythonPapers';
export { LEVELS, PATTERNS };
for (const p of PROBLEMS) if (p.kind === 'program') upgrade(p);

// 选做题（2026-12-28 审查降级）：浅拷贝四件套只留 c-copy-is、b6-8 必做，
// 冒泡与 gcd/lcm 降选做。id 不变、进度保留，只是不计入必做进度，
// 排在本关必做题之后（第 8 关综合题仍是全关最后一道）。
const OPTIONAL = new Set([
  'q6-8',
  'm6-8',
  'c-bubble-passes',
  'p-bubble',
  'p-gcd',
  'p-lcm',
  // 2027-01-02「看报错三步」配套小题：新增即选做，必做分母仍 202。
  'c-tb-syntax',
  'c-tb-name',
  'c-tb-type',
  'c-tb-value',
]);

// 第 9 关显式顺序：原题程序题打头，紧跟同类找错/默写；
// 后面按考点把选择、找错、默写交错排，航站牌挑战收尾。
const LEVEL9_ORDER = [
  'p9-my-sum',
  'p9-dot-product',
  'p9-make-form',
  'f9-endwith',
  'f9-have-had',
  'm9-endswith',
  'p9-digit-chinese',
  'f9-indigit',
  'm9-isdigit',
  'p9-judge-scores',
  'p9-judge-scores-space',
  'q6-9',
  'b6-9',
  'm6-9',
  'c9-set-symdiff',
  'c9-remove-discard',
  'm9-discard',
  'c9-dict-keys-values',
  'c9-min-key',
  'm9-remove',
  'c9-str-chain',
  'c9-find-index',
  'm9-find',
  'm9-index',
  'c9-str-immutable',
  'f9-strip-no-paren',
  'm9-strip',
  'm9-upper',
  'c9-slice-step',
  'c9-list-slice',
  'c9-insert',
  'm9-insert',
  'c9-split-list',
  'f9-split-sum',
  'm9-split',
  'c9-keyword',
  'c9-param-arg',
  'f9-def-colon',
  'f9-var-name',
  'f9-elif-no-cond',
  'f9-input-prompt',
  'f9-prin',
  'v6-9',
];
const LEVEL9_INDEX = new Map(LEVEL9_ORDER.map((id, i) => [id, i]));
const STAGE_ORDER: Record<string, number> = { 引导: 0, 变式: 1, 混排: 2 };
const PATTERN_INDEX = new Map(PATTERNS.map((p, i) => [p.id, i]));
// eval-convert 是后补的知识点（原挂 io-basics，点「知识点」看不到 eval 讲解）。
// 排序时与 io-basics 同位，c-eval 在第 1 关的位置不变，不打乱已排好的题序。
PATTERN_INDEX.set('eval-convert', PATTERN_INDEX.get('io-basics') ?? 0);

// 关内顺序：必做在前、选做在后；必做内按 stage 引导→变式→混排，
// 同 stage 按考点（pattern）顺序，追加题（q6/b6/m6/v6/ice/缺口题）
// 因此插回对应考点旁，不再堆在关末。第 8 关综合题固定全关最后。
function orderKey(p: Problem, seq: number): number[] {
  if (p.level === 9) return [9, LEVEL9_INDEX.get(p.id) ?? 999, seq];
  return [
    p.level,
    p.id === 'p-exam-combo' ? 2 : OPTIONAL.has(p.id) ? 1 : 0,
    STAGE_ORDER[p.stage] ?? 1,
    PATTERN_INDEX.get(p.patternId) ?? 999,
    seq,
  ];
}

const assembled = [...PROBLEMS, ...extra, ...polar, ...gapProblems].map(refine);
const ordered = assembled
  .map((p, seq) => ({ p, key: orderKey(p, seq) }))
  .sort((a, b) => {
    for (let i = 0; i < a.key.length; i++) {
      const d = (a.key[i] ?? 0) - (b.key[i] ?? 0);
      if (d) return d;
    }
    return 0;
  })
  .map(({ p }) =>
    OPTIONAL.has(p.id) ? { ...p, optional: true, tag: p.tag ? p.tag + ' · 选做' : '选做' } : p,
  );

// 答案位置打散：原来选择/找错正确答案 B 占 58%，刷久了会蒙 B。
// 四个选项的题把选项整体旋转，让正确答案落到指定位置（干扰项相对
// 顺序不变）；选项数不是 4 的找错题是「第 N 行」自然顺序，保持不动，
// 其分布由其余题补偿。目标分布 A/B/C/D 均匀，分配顺序用固定种子
// 洗牌，避免按题序出现 ABCD 循环的规律。解析里没有引用选项字母，
// 旋转不影响解析；题号不变，进度不受影响。
function balanceAnswers(list: Problem[]): Problem[] {
  const isChoice = (p: Problem) => p.kind === 'choice' && !p.fillAnswer;
  const total = list.filter(isChoice).length;
  const fixed = [0, 0, 0, 0];
  for (const p of list)
    if (isChoice(p) && p.kind === 'choice' && p.options.length !== 4)
      fixed[p.answer] = (fixed[p.answer] ?? 0) + 1;
  const targets: number[] = [];
  for (let i = 0; i < 4; i++) {
    const want = Math.floor(total / 4) + (i < total % 4 ? 1 : 0) - (fixed[i] ?? 0);
    for (let k = 0; k < want; k++) targets.push(i);
  }
  const shuffled = shuffle(targets, 1);
  let next = 0;
  return list.map((p) => {
    if (!isChoice(p) || p.kind !== 'choice' || p.options.length !== 4) return p;
    const target = shuffled[next++] ?? p.answer;
    const shift = (target - p.answer + 4) % 4;
    if (!shift) return p;
    const options = p.options.map((_, i) => p.options[(i - shift + 4) % 4] as string);
    return { ...p, options, answer: target };
  });
}

export const bank = balanceAnswers(ordered);
export const required = bank.filter((p) => !p.optional);
export const byId = Object.fromEntries(bank.map((p) => [p.id, p]));
// 固定模拟卷的题目单独存放（papers/pythonPapers），不进 bank：关卡进度、
// 题库列表、错题本都只认 bank。考试与报告页用 examById 查题，固定卷
// 题目也能渲染判题，但不会污染进度数据。
export const examById: Record<string, Problem> = { ...byId, ...pythonPaperById };
export const typeOf = (q: any) =>
  q.kind === 'program' ? '编程' : q.fillAnswer ? '填空' : q.codeLineNumbers ? '找错' : '选择';
export const named: Record<string, any[]> = {
  'p-function-sum': ['total', [11], {}, 66],
  'p-function-prime': ['is_prime', [25], {}, false],
  'p-func-default-args': ['total', [1, 2, -1], { scale: 3 }, 6],
  'p-recursion-fact': ['fact', [6], {}, 720],
  'p9-my-sum': ['my_sum', [12], {}, 30],
  'p9-dot-product': [
    'func',
    [
      [2, 3],
      [-1, 5],
    ],
    {},
    13,
  ],
  'p9-make-form': ['makeForm', ['study'], {}, 'studies'],
};
export function submission(p: any) {
  return p.tests.map((t: any, i: number) => ({
    ...t,
    emptyLine: true,
    check: i === 0 ? named[p.id] : null,
    file: p.id === 'p-file-wordcount' ? 'data.txt' : undefined,
  }));
}
export function version(q: any, seed: number) {
  if (!seed || !q.variant) return q;
  const v = q.variant(seed);
  return {
    ...q,
    ...v,
    tests: [...v.tests, ...q.tests.slice(-2)].filter(
      (t, i, all) => all.findIndex((z) => z.input === t.input) === i,
    ),
  };
}
export function shuffle<T>(list: T[], seed = 1) {
  const xs = [...list];
  let s = seed >>> 0;
  for (let i = xs.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((s / 4294967296) * (i + 1));
    const tmp = xs[i] as T;
    xs[i] = xs[j] as T;
    xs[j] = tmp;
  }
  return xs;
}
export function grade(q: any, value: string | number) {
  if (q.fillAnswer) {
    const raw = String(value).trim();
    return (q.id.startsWith('m9-') ? raw.replace(/^\./, '').replace(/\(\)$/, '') : raw) === q.fillAnswer;
  }
  return Number.isInteger(value) && value === q.answer;
}

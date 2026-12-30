import type { Q } from './types';
import { lv1 } from './lv1';
import { lv2 } from './lv2';
import { lv3 } from './lv3';
import { lv4 } from './lv4';
import { lv5 } from './lv5';
import { lv6 } from './lv6';
import { lv7 } from './lv7';
import { lv8 } from './lv8';
import { lv9 } from './lv9';
import { cold } from './cold';
import { big } from './big';

// cold 是防冷门选做包、big 是整道大题，都最后导入：题目按 lv 出现在
// 对应关卡末尾，原题 id 不变。选项位置在下面统一打散。
// 大题按关卡排（每关 4 道挨在一起），从大题入口顺刷逐关推进。
const BIG_SORTED = [...big].sort((a, b) => a.lv - b.lv || a.id.localeCompare(b.id));
const RAW: Q[] = [
  ...lv1,
  ...lv2,
  ...lv3,
  ...lv4,
  ...lv5,
  ...lv6,
  ...lv7,
  ...lv8,
  ...lv9,
  ...cold,
  ...BIG_SORTED,
];

import { arrangeOptions } from './options';
export const BANK: Q[] = arrangeOptions(RAW, 32120);

export const byId = new Map(BANK.map((q) => [q.id, q]));
export const byLevel = (lv: number) => BANK.filter((q) => q.lv === lv);

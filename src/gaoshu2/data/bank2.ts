import type { Q } from '../../gaoshu/data/types';
import { lv1 } from './lv1';
import { lv2 } from './lv2';
import { lv3 } from './lv3';
import { lv4 } from './lv4';
import { lv5 } from './lv5';
import { lv6 } from './lv6';
import { big2 } from './big2';

// 大题按关卡排（每关 4 道挨在一起），从大题入口顺刷逐关推进。
const BIG_SORTED = [...big2].sort((a, b) => a.lv - b.lv || a.id.localeCompare(b.id));
const RAW: Q[] = [...lv1, ...lv2, ...lv3, ...lv4, ...lv5, ...lv6, ...BIG_SORTED];

import { arrangeOptions } from '../../gaoshu/data/options';
export const BANK2: Q[] = arrangeOptions(RAW, 826121);

export const byId2 = new Map(BANK2.map((q) => [q.id, q]));

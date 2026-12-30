import type { Problem, ProgramProblem } from './data';
export const extra: Problem[] = [];
function theory(
  level: number,
  patternId: string,
  single: [string, string, string[], number, string],
  bug: [string, string, number, string],
  fill: [string, string, string, string],
  // 三道题默认同挂一个知识点；个别题考的其实是别的考点时单独改挂，
  // 保证点「知识点」打开的文章真讲到这道题（2026-12-28 逐题核对）。
  overrides?: { q?: string; b?: string; m?: string },
) {
  const common = { level, patternId, kind: 'choice' as const, stage: '变式' as const };
  const [title, code, options, answer, explanation] = single;
  extra.push({
    ...common,
    patternId: overrides?.q ?? patternId,
    id: 'q6-' + level,
    title,
    prompt: '阅读代码，选择正确的运行结果。',
    code,
    options,
    answer,
    explanation,
  });
  const [name, example, line, note] = bug;
  extra.push({
    ...common,
    patternId: overrides?.b ?? patternId,
    id: 'b6-' + level,
    title: name,
    prompt: '哪一行需要修改才能实现题目要求？',
    tag: '找错题',
    codeLineNumbers: true,
    code: example,
    options: example.split('\n').map((_, i) => '第 ' + (i + 1) + ' 行'),
    answer: line - 1,
    explanation: note,
  });
  const [sub, text, word, why] = fill;
  extra.push({
    ...common,
    patternId: overrides?.m ?? patternId,
    id: 'm6-' + level,
    title: sub,
    prompt: text,
    tag: '填空题',
    fillAnswer: word,
    options: [],
    answer: 0,
    explanation: why,
  });
}
theory(
  1,
  'io-basics',
  [
    '区分拼接和加法',
    'x = "08"\nprint(x + "2", int(x) + 2)',
    ['10 10', '082 10', '82 10', '报错'],
    1,
    '字符串相加保留原字符。int("08") 得到整数 8，接着加 2。',
  ],
  [
    '让满 60 分也及格',
    's = int(input())\nif s > 60:\n    print("及格")\nelse:\n    print("未及格")',
    2,
    '门槛包含 60，写成 if s >= 60:。测试时记得试 59、60 和 61。',
  ],
  [
    '控制分隔符',
    '补全 print("A", "B", ___="-")，让它输出 A-B。',
    'sep',
    'sep 控制多个值之间的分隔符。end 只影响结尾。',
  ],
  { b: 'branch' },
);
theory(
  2,
  'for-range',
  [
    '负步长的终点',
    'print(list(range(7, 1, -2)))',
    ['[7, 5, 3, 1]', '[1, 3, 5, 7]', '[7, 5, 3]', '[]'],
    2,
    '步长 -2 时，下一项等于下界 1 就停止。',
  ],
  [
    '只累加偶数',
    's = 0\nfor i in range(1, 7):\n    if i % 2 == 1:\n        s += i\nprint(s)',
    3,
    '余数要等于 0。修正后累加 2、4、6，结果为 12。',
  ],
  [
    '跳过本轮',
    '哪一个关键字能跳过当前循环剩下的语句，直接进入下一轮？',
    'continue',
    'continue 跳过一轮，break 结束整个循环。',
  ],
  { m: 'while-break' },
);
theory(
  3,
  'index-traverse',
  [
    '切片的起止位置',
    's = "penguin"\nprint(s[1:6:2])',
    ['egu', 'egn', 'pnu', 'egi'],
    3,
    '下标依次为 1、3、5，对应 e、g、i。',
  ],
  [
    '打印最后一个字符',
    's = "ice"\ni = len(s)\nprint(s[i])',
    2,
    '最后一个下标是 len(s) - 1，本题为 2。也可以直接使用 s[-1]。',
  ],
  [
    '长度函数',
    '补全 ___("南极")，使结果为 2。',
    'len',
    'len 统计字符串的字符数，这里的两个汉字各占一个位置。',
  ],
  { q: 'slice-adv' },
);
theory(
  4,
  'dict-count',
  [
    '重复键的更新',
    'd = {"a": 2}\nd["a"] = d.get("a", 0) + 3\nprint(len(d), d["a"])',
    ['1 5', '2 5', '1 3', '报错'],
    0,
    '更新已有键不会多出一个键。取值 2 再加 3 得到 5。',
  ],
  [
    '第一次计数也要成功',
    'd = {}\nfor x in [1, 1, 2]:\n    d[x] += 1\nprint(d)',
    3,
    '第一次访问时键还不存在。改成 d[x] = d.get(x, 0) + 1。',
  ],
  [
    '把字典变成键值对',
    '补全 for k, v in d.___():，每次同时取出一个键和对应的值。',
    'items',
    'items() 提供由键值对组成的视图。',
  ],
);
theory(
  5,
  'function',
  [
    '函数的返回路径',
    'def label(n):\n    if n > 0:\n        return "yes"\nprint(label(0))',
    ['yes', '0', 'None', '报错'],
    2,
    'n 等于 0 时没有执行 return，函数默认返回 None。',
  ],
  [
    '让函数交回平方值',
    'def square(x):\n    print(x * x)\nresult = square(3)\nprint(result + 1)',
    2,
    '改成 return x * x。print 只向屏幕输出，调用者需要一个数。',
  ],
  [
    '返回计算结果',
    '补全 def area(w, h): 后缩进的一行 ___ w * h，使调用者能拿到面积。',
    'return',
    'return 将结果交回函数的调用位置，并结束本次调用。',
  ],
);
theory(
  6,
  'map-filter',
  [
    '迭代器还能读几次',
    'it = map(int, ["2", "3"])\nprint(sum(it), list(it))',
    ['5 [2, 3]', '5 []', '0 []', '报错'],
    1,
    'sum 消耗了迭代器的全部元素。若要重复统计，读入时先用 list 保存。',
  ],
  [
    '让同一组数能重复使用',
    'nums = map(int, input().split())\nprint(sum(nums))\nprint(max(nums))',
    1,
    '将第一行改成 nums = list(map(int, input().split()))。否则 sum 结束后已经没有元素给 max。',
  ],
  [
    '只保留指定元素',
    '补全 list(___(lambda x: x > 0, [-1, 2]))，使结果为 [2]。',
    'filter',
    'filter 根据条件保留原元素，map 则会对每个元素做转换。',
  ],
);
theory(
  7,
  'set-ops',
  [
    '只有一边有的元素',
    'a = {2, 4, 6}\nb = {4, 5}\nprint(sorted(a ^ b))',
    ['[4]', '[2, 6]', '[2, 4, 5, 6]', '[2, 5, 6]'],
    3,
    '对称差排除双方都有的 4，剩下的元素按升序输出。',
  ],
  [
    '删除不存在的元素也能继续',
    's = {1, 2}\ns.remove(3)\nprint(len(s))',
    2,
    '这里要使用 s.discard(3)，集合中找不到 3 时也可以继续执行。',
  ],
  [
    '向集合加入一个元素',
    '补全 s.___(7)，将整数 7 放进集合 s。',
    'add',
    'add 接收一个元素。重复添加不会增加集合大小。',
  ],
);
theory(
  8,
  'copy-is',
  [
    '内层列表是否独立',
    'a = [[1], [2]]\nb = a.copy()\nb[0].append(3)\nprint(a[0])',
    ['[1]', '[3]', '[1, 3]', '[2, 3]'],
    2,
    '浅拷贝只新建外层列表，第一行仍是同一个对象。',
  ],
  [
    '修改一行，其他行不动',
    'a = [[0] * 2] * 3\na[0][0] = 1\nprint(a)',
    1,
    '用 [[0] * 2 for _ in range(3)]，让每次循环产生一个独立的列表。',
  ],
  ['检查对象身份', '补全 a ___ b，判断两个变量是否指向同一个对象。', 'is', '== 比较值，is 比较对象身份。'],
);
theory(
  9,
  'judge-system',
  [
    '小数末尾的零',
    'print(f"{5 / 2:.2f}")',
    ['2.5', '2.50', '2.500', '2'],
    1,
    '固定两位小数必须保留最后的 0。',
  ],
  [
    '输出只允许一个整数',
    'n = int(input())\ns = n * n\nprint("答案", s)',
    3,
    '改成 print(s)。多出的文字和空格都会影响严格判题。',
  ],
  [
    '行尾不加换行',
    '补全 print("OK", ___="")，使输出末尾不自动换行。',
    'end',
    'end 默认是换行符，传入空串可以取消换行。',
  ],
);
type Pair = [string, string];
function challenge(
  level: number,
  patternId: string,
  title: string,
  prompt: string,
  cases: Pair[],
  generate: (n: number) => Pair,
  solution: string,
  principleSolution: string,
  hint: string,
  walk: string,
  pitfall: string,
) {
  const pack = (arr: Pair[]) => ({
    sampleInput: arr[0]?.[0] ?? '',
    sampleOutput: arr[0]?.[1] ?? '',
    tests: arr.map(([input, output]) => ({ input, output })),
  });
  const p: ProgramProblem = {
    id: 'v6-' + level,
    kind: 'program',
    level,
    patternId,
    title,
    prompt,
    stage: '混排',
    strictJudge: level === 9,
    ...pack(cases),
    variant: (seed) => pack([seed, seed + 1, seed + 7, seed + 11].map(generate)),
    solution,
    principleSolution,
    hint,
    steps: [hint, walk],
    pitfalls: [pitfall],
  };
  extra.push(p);
}
const nums = (n: number) => [n, -2, 0, n, -2, -n, 2];
challenge(
  1,
  'branch',
  '包裹运费',
  '输入整数重量 w（千克，w ≥ 1）。首重 3 千克以内共 8 元，超出部分每千克加 2 元。只输出总费用。',
  [
    ['5', '12'],
    ['1', '8'],
    ['3', '8'],
    ['4', '10'],
    ['10', '22'],
  ],
  (n) => ['' + n, '' + (8 + 2 * Math.max(0, n - 3))],
  'w = int(input())\nprint(8 + max(0, w - 3) * 2)',
  'w = int(input())\nfee = 8\nif w > 3:\n    extra = w - 3\n    fee += extra * 2\nprint(fee)',
  '先扣除已经包含的 3 千克，额外重量最少为 0。',
  '5 千克超出 2 千克，共 8 + 2 × 2 = 12 元。',
  '小于 3 千克时也要收足 8 元。',
);
challenge(
  2,
  'while-break',
  '存够旅行费',
  '第 1 天存 1 元，第 2 天存 2 元，依此类推。输入正整数目标额，输出第一次达到或超过目标的天数。',
  [
    ['7', '4'],
    ['1', '1'],
    ['6', '3'],
    ['10', '4'],
    ['11', '5'],
  ],
  (n) => ['' + n, '' + Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2)],
  'target = int(input())\nday = 0\nwhile day * (day + 1) // 2 < target:\n    day += 1\nprint(day)',
  'target = int(input())\nday = 0\nmoney = 0\nwhile money < target:\n    day += 1\n    money += day\nprint(day)',
  '今天先更新天数，再把当天存的钱加进总额。',
  '前三天已有 6 元，第 4 天变成 10 元，第一次达到 7 元。',
  '刚好达到目标时就可以停。',
);
challenge(
  3,
  'filter-chars',
  '压缩连续空格',
  '读入一行包含英文单词与空格的文字，去掉首尾空格，把词间连续空格变成一个空格。',
  [
    ['  cold   sea  ', 'cold sea'],
    ['a', 'a'],
    [' a    b c ', 'a b c'],
    ['   ', ''],
  ],
  (n) => ['  ice' + n + '   bay  ', 'ice' + n + ' bay'],
  'print(" ".join(input().split()))',
  'words = input().split()\nline = ""\nfor word in words:\n    if line:\n        line += " "\n    line += word\nprint(line)',
  '不传参数的 split 会自动跳过连续空白。',
  '拆得 cold、sea 两个词，重新拼接时只在中间放一个空格。',
  'split(" ") 会保留空字符串。',
);
challenge(
  4,
  'dict-count',
  '第一个只出现一次的字符',
  '输入一行小写英文字母，输出从左到右第一个只出现一次的字符。若没有，输出 -1。',
  [
    ['apple', 'a'],
    ['aabb', '-1'],
    ['abacb', 'c'],
    ['z', 'z'],
  ],
  (n) => {
    const x = String.fromCharCode(97 + (n % 26)),
      s = 'abcd' + x + 'abcd' + 'x'.repeat(2 * (n % 6));
    return [s, [...s].find((c) => s.split(c).length === 2) || '-1'];
  },
  'from collections import Counter\ns = input()\nd = Counter(s)\nprint(next((ch for ch in s if d[ch] == 1), -1))',
  's = input()\nd = {}\nfor ch in s:\n    d[ch] = d.get(ch, 0) + 1\nanswer = -1\nfor ch in s:\n    if d[ch] == 1:\n        answer = ch\n        break\nprint(answer)',
  '先统计总次数，再按原顺序查找。',
  'abacb 中 a 和 b 都出现两次，只有 c 出现一次。next 找不到时返回指定的默认值。',
  '第一次遇到一个字符时还不能断定它只出现一次。',
);
challenge(
  5,
  'matrix',
  '主对角线求和',
  '输入一个 3×3 的整数矩阵，共 3 行，每行 3 个数，以空格分隔。输出左上至右下主对角线的元素和。',
  [
    ['1 2 3\n4 5 6\n7 8 9', '15'],
    ['0 1 1\n1 0 1\n1 1 0', '0'],
    ['-1 2 0\n0 -5 0\n3 1 2', '-4'],
  ],
  (n) => [n + ' 2 0\n0 -5 0\n3 1 2', '' + (n - 3)],
  'print(sum(int(input().split()[i]) for i in range(3)))',
  'total = 0\nfor i in range(3):\n    row = input().split()\n    total += int(row[i])\nprint(total)',
  '主对角线的行号和列号相同。',
  '三行分别选下标为 0、1、2 的元素，样例为 1 + 5 + 9。',
  '每轮只读一行，列下标从 0 开始。',
);
challenge(
  6,
  'fstring-format',
  '合格率报表',
  '输入一行分数（至少 1 个整数，以空格分隔）。60 分及以上合格，输出合格率，保留一位小数和百分号。',
  [
    ['59 60 80', '66.7%'],
    ['0', '0.0%'],
    ['60', '100.0%'],
    ['1 90', '50.0%'],
  ],
  (n) => {
    const x = n % 101;
    return [
      x + ' 20 70 10 ' + (Math.floor(n / 101) % 101) + ' 90',
      (((2 + Number(x >= 60) + Number(Math.floor(n / 101) % 101 >= 60)) / 6) * 100).toFixed(1) + '%',
    ];
  },
  'a = list(map(int, input().split()))\nprint(f"{sum(x >= 60 for x in a) / len(a):.1%}")',
  'a = input().split()\npassed = 0\nfor x in a:\n    if int(x) >= 60:\n        passed += 1\nratio = passed / len(a)\nprint(f"{ratio:.1%}")',
  '用合格人数除以总人数，得到 0 到 1 之间的比值。',
  '两人合格，共三人，2/3 用 .1% 显示为 66.7%。',
  '百分比格式会自动乘以 100。',
);
challenge(
  7,
  'set-ops',
  '保留首次出现的顺序',
  '输入一行空格分隔的整数，去重并保持首次出现顺序，以单个空格分隔输出。',
  [
    ['3 2 3 1 2', '3 2 1'],
    ['5 5', '5'],
    ['-1 0 -1', '-1 0'],
    ['01 1', '1'],
  ],
  (n) => [nums(n).join(' '), [...new Set(nums(n))].join(' ')],
  'print(*dict.fromkeys(map(int, input().split())))',
  'seen = set()\nresult = []\nfor word in input().split():\n    x = int(word)\n    if x not in seen:\n        seen.add(x)\n        result.append(x)\nprint(*result)',
  '用集合记住出现过的数字，用列表保存先后顺序。',
  '字典键也不会重复，并保留插入顺序，故可用 dict.fromkeys。',
  '直接输出集合不能保证输入顺序。',
);
challenge(
  8,
  'try-except',
  '跳过异常数据',
  '输入一行以空格分隔的传感器读数。只累加能被 int 转换的项，输出总和与跳过的项数，空格分隔。',
  [
    ['4 err -2 ? 7', '9 2'],
    ['no data', '0 2'],
    ['0 +2 -2', '0 0'],
    ['3.5 4', '4 1'],
  ],
  (n) => ['? ' + n + ' -8 bad beep', '' + (n - 8) + ' 3'],
  'a = input().split()\nvalid = []\nfor x in a:\n    try:\n        valid.append(int(x))\n    except ValueError:\n        continue\nprint(sum(valid), len(a) - len(valid))',
  'total = 0\nskipped = 0\nfor item in input().split():\n    try:\n        value = int(item)\n    except ValueError:\n        skipped += 1\n    else:\n        total += value\nprint(total, skipped)',
  '让每次循环单独处理一个值的异常。',
  '样例有效值 4、-2、7 相加得 9，另有 2 项无法转换。',
  'try 写在循环外会让第一个异常终止后续读取。',
);
challenge(
  9,
  'judge-system',
  '航站牌格式校验',
  '每行一个非负整数，输入 END 时停止。将每个编号输出为 P- 加至少四位数字，不足四位左侧补 0。最后一行输出 COUNT=数量，不含空格。',
  [
    ['7\n81\nEND', 'P-0007\nP-0081\nCOUNT=2'],
    ['END', 'COUNT=0'],
    ['0\nEND', 'P-0000\nCOUNT=1'],
    ['10240\n1\nEND', 'P-10240\nP-0001\nCOUNT=2'],
  ],
  (n) => [n + '\n0\nEND', 'P-' + ('' + n).padStart(4, '0') + '\nP-0000\nCOUNT=2'],
  'ids = list(iter(input, "END"))\nfor s in ids:\n    print(f"P-{int(s):04d}")\nprint(f"COUNT={len(ids)}")',
  'count = 0\nwhile True:\n    s = input()\n    if s == "END":\n        break\n    num = str(int(s))\n    while len(num) < 4:\n        num = "0" + num\n    print("P-" + num)\n    count += 1\nprint("COUNT=" + str(count))',
  '先检查结束标记，再转整数。编号宽度至少为 4。',
  '7 变为 0007，81 变为 0081。最后共处理 2 项。',
  '不要在等号后加空格，也不要截断超过四位的编号。',
);

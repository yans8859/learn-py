import type { Problem } from './data';
const titles: Record<string, string> = {
  'c-io-type': '键盘输入的类型',
  'c-io-int': '数字与引号',
  'c-print-end': '两行输出',
  'c-branch': '成绩分档',
  'c-div-mod': '商与余数',
  'c-acc-init': '连乘的起点',
  'c-while-missing': '循环会停在哪里',
  'c-index': '列表的两端',
  'c-slice': '字母的排列',
  'c-sort-sorted': '排序调用的结果',
  'c-bubble-passes': '冒泡排序的趟数',
  'c-error-name': '读取一组整数',
  'c-error-type': '输入之后的运算',
  'c-error-index': '访问列表元素',
  'c-error-indent': '循环体的写法',
  'c-map-list': '一次转换的结果',
  'c-sort-key': '单词的排列顺序',
  'c-comp-nested': '二维数据的遍历',
  'p-top3': '排行榜前三名',
  'c-slice-oob': '索引与切片的边界',
  'c-str-immutable': '清理两端空格',
  'c-enumerate-zip': '编号与配对',
  'c9-set-symdiff': '两个集合的运算',
  'c9-min-key': '挑选单词',
  'c9-split-list': '分割后的结果',
  'c9-list-slice': '截取列表片段',
  'c9-str-immutable': '修改第一个字母',
  'f9-elif-no-cond': '成绩分支',
  'f9-var-name': '调用动词转换函数',
  'f9-strip-no-paren': '清理用户输入',
  'f9-split-sum': '一行整数求和',
  'f9-input-prompt': '数字转写的输出',
  'm6-3': '字符串有几个字',
  'm6-4': '遍历字典',
  'm6-5': '把结果交回调用处',
  'm6-6': '筛选一组数据',
  'm6-8': '两个变量的关系',
};
const prompts: Record<string, string> = {
  'b6-1': '60 分及以上为及格。保持两条输出语句不变，改哪一行才能让 60 分也通过？',
  'b6-2': '目标是把 1 到 6 中的偶数相加。保持遍历范围和累加语句不变，应该改哪一行？',
  'b6-3': '要输出字符串的最后一个字符，保留 print(s[i]) 这行代码，应修改哪一行？',
  'b6-4': '要用空字典统计每个数的出现次数。保持初始字典不变，哪一行不能正确处理首次出现的数？',
  'b6-5': '保持函数调用和最后一行不变，改哪一行才能让最后的 print 输出 10？',
  'b6-6': '输入一行非空整数，依次输出总和与最大值。保持两条 print 语句不变，应修改哪一行？',
  'b6-7': '保持原集合内容和输出语句不变。尝试删除 3，如果不存在也要继续执行，应修改哪一行？',
  'b6-8': '只改变第一行第一列，保留下标赋值语句。应修改哪一行，才能让三行互相独立？',
  'b6-9': '输入一个整数，输出只能包含它的平方和末尾换行，哪一行不符合要求？',
  'f9-have-had': '这个函数只处理 child、man 和直接加 s 的名词。哪一行生成了错误的复数？',
  'f9-endwith': '传入字符串 "baby" 调用这个函数。哪一行会触发 AttributeError？',
  'm9-find': "查找 x 首次出现的位置，找不到返回 -1。填写 s.____('x') 中的方法名。",
  'm9-index': "查找 x 首次出现的位置，找不到抛出 ValueError。填写 s.____('x') 中的方法名。",
  'm9-split': "用英文逗号从左向右拆分字符串，限切一次。填写 s.____(',', 1) 中的方法名。",
  'm9-isdigit': '填写 c.____() 的方法名。它对字符 2 和上标 ² 返回 True，对 Ⅲ 返回 False。',
};
// 知识点挂载核对（2026-12-28）：这 12 道题原来挂的文章没讲到它的考点，改挂到对的文章。
const REMAP: Record<string, string> = {
  'c-eval': 'type-eval',
  'b6-1': 'branch',
  'p-countdown': 'for-range',
  'm6-2': 'while-break',
  'q6-2': 'slice-adv',
  'ice-p3': 'reverse',
  'c-len-append': 'list-mutate',
  'c-list-pop': 'list-mutate',
  'c-list-extend': 'list-mutate',
  'ice-q3': 'list-mutate',
  'c9-insert': 'list-mutate',
  'm9-insert': 'list-mutate',
};
export function refine(p: Problem): Problem {
  const q = {
    ...p,
    patternId: REMAP[p.id] || p.patternId,
    title: titles[p.id] || p.title,
    prompt: prompts[p.id] || p.prompt,
  };
  if (q.kind === 'choice' && q.id === 'c-io-int') q.options = ['123', '15', '抛出 TypeError', '12'];
  if (q.kind === 'choice' && q.id === 'c-args-scope') {
    q.prompt = '两次 print 的结果分别是什么？';
    q.code =
      'x = 1\ndef f():\n    x = 2\ndef total(*args):\n    return sum(args)\nf()\nprint(x)\nprint(total(1, 2, 3))';
  }
  return q;
}
export const polar: Problem[] = [];
function choice(
  level: number,
  patternId: string,
  title: string,
  code: string,
  options: string[],
  answer: number,
  explanation: string,
) {
  polar.push({
    id: 'ice-q' + level,
    level,
    kind: 'choice',
    patternId,
    title,
    stage: '变式',
    code,
    prompt: '运行下面的程序，屏幕上会显示什么？',
    options,
    answer,
    explanation,
  });
}
choice(
  1,
  'branch',
  '车站的检票口',
  'age = 12\nif age < 12:\n    print("儿童")\nelif age < 18:\n    print("少年")\nelse:\n    print("成人")',
  ['儿童', '少年', '儿童 少年', '成人'],
  1,
  '12 < 12 不成立。接着 12 < 18 成立，只打印“少年”。换成 11 和 18 再走一遍，观察两个边界。',
);
choice(
  2,
  'while-break',
  '冰面上的脚印',
  'n = 7\nwhile n > 2:\n    n -= 2\nprint(n)',
  ['7', '3', '2', '1'],
  3,
  '先判断，再减 2。n 从 7 变到 5、3、1。第三轮开始时的 3 仍然满足条件，减到 1 后才退出。',
);
choice(
  3,
  'index-traverse',
  '末尾多了几个元素',
  'a = [0]\na.append([1, 2])\nprint(len(a), a[-1][0])',
  ['2 1', '3 1', '2 2', '3 2'],
  0,
  'append 将整个列表作为一个元素，得到 [0, [1, 2]]。用 -1 取出内层列表，再用 0 取第一个值。',
);
choice(
  4,
  'dict-count',
  '两次读取',
  'd = {"A": 2}\nn = d.get("B", 5)\nprint(n, len(d))',
  ['0 2', '5 2', '5 1', '抛出 KeyError'],
  2,
  'get 找不到 B 时返回默认值 5，字典本身没有写入 B。改用 setdefault("B", 5)，长度才会变成 2。',
);
choice(
  5,
  'function',
  '函数中的列表',
  'def add(a):\n    a.append(4)\n    a = [0]\nx = [3]\nadd(x)\nprint(x)',
  ['[3]', '[3, 4]', '[0]', '[3, 4, 0]'],
  1,
  'a 与 x 起初指向同一个列表，append 会修改它。随后赋值 a = [0] 只改变局部变量 a 的指向，x 仍指向 [3, 4]。',
);
choice(
  6,
  'sort-key-lambda',
  '并列的观测站',
  'a = ["AX", "B", "CY"]\nprint(sorted(a, key=len, reverse=True))',
  ["['B', 'AX', 'CY']", "['CY', 'AX', 'B']", "['B', 'CY', 'AX']", "['AX', 'CY', 'B']"],
  3,
  '排序键依次为 2、1、2。降序时两个长度为 2 的站名排在前面，AX 仍在 CY 前。把升序结果整体反转就会交换这两个站名。',
);
choice(
  7,
  'str-methods',
  '航线上的空站',
  's = "A,,B,"\nprint(len(s.split(",")))',
  ['4', '3', '2', '1'],
  0,
  '指定逗号作分隔符时，相邻逗号之间和末尾逗号之后都产生空字符串。结果是 ["A", "", "B", ""]。',
);
choice(
  8,
  'try-except',
  '一次数据清洗',
  'n = 0\nfor s in ["8", "?", "-3"]:\n    try:\n        n += int(s)\n    except ValueError:\n        n += 1\nprint(n)',
  ['8', '5', '6', '抛出 ValueError'],
  2,
  '8 转为整数，n 变成 8。问号转换失败，进入 except，n 变成 9。最后累加 -3，得到 6。',
);
function bug(
  level: number,
  patternId: string,
  title: string,
  prompt: string,
  code: string,
  line: number,
  explanation: string,
) {
  polar.push({
    id: 'ice-b' + level,
    level,
    kind: 'choice',
    patternId,
    title,
    prompt: prompt + '应该修改哪一行？',
    code,
    codeLineNumbers: true,
    stage: '变式',
    options: code.split('\n').map((_, i) => '第 ' + (i + 1) + ' 行'),
    answer: line - 1,
    explanation,
  });
}
bug(
  2,
  'for-range',
  '清点物资',
  '给定正整数 n，要把 1 到 n（含 n）全部加起来。保持输入和累加语句不变。',
  'n = int(input())\ns = 0\nfor i in range(1, n):\n    s += i\nprint(s)',
  3,
  'range 不包括右端点。第 3 行改为 for i in range(1, n + 1):。试试 n = 1，原来一次都没累加。',
);
bug(
  4,
  'max-min',
  '最低温记录',
  '数据为非空整数序列，目标是打印最低温。保持比较逻辑不变。',
  'a = [4, 8, 2]\nlow = 0\nfor x in a:\n    if x < low:\n        low = x\nprint(low)',
  2,
  '0 小于全部观测值，永远不会被更新。把初值设为 a[0]，才能保证候选值来自观测数据。',
);
bug(
  6,
  'fstring-format',
  '风速报表',
  '输入达标次数和观测总次数。输入 3 4 应显示 75.0%，保持达标率的计算不变。',
  'good, total = map(int, input().split())\nrate = good / total\nprint(f"{rate:.1f}%")',
  3,
  '这里 rate 为 0.75。用 print(f"{rate:.1%}") 可以自动乘 100、保留一位小数并补百分号。只加文字 % 不会放大数值。',
);
bug(
  8,
  'file-io',
  '追加观测日志',
  '文件已包含旧记录。要将新记录追加到末尾并保留旧内容，保持写入语句不变。',
  'entry = input()\nwith open("log.txt", "w", encoding="utf-8") as f:\n    f.write(entry + "\\n")',
  2,
  '模式 w 打开已有文件时会先清空内容，改用 a 即可在文件末尾追加。每条记录写完后保留换行。',
);
function fill(
  level: number,
  patternId: string,
  title: string,
  prompt: string,
  code: string,
  fillAnswer: string,
  explanation: string,
) {
  polar.push({
    id: 'ice-f' + level,
    level,
    kind: 'choice',
    patternId,
    title,
    prompt,
    code,
    fillAnswer,
    stage: '变式',
    options: [],
    answer: 0,
    explanation,
  });
}
fill(
  1,
  'branch',
  '校验站号',
  '填入一个由等号组成的比较运算符，使 station 等于 7 时打印 OK、等于 8 时不打印。',
  'if station ___ 7:\n    print("OK")',
  '==',
  '比较相等使用两个等号 ==：7 时成立、8 时不成立。>= 和 <= 在 8 或 7 时也会成立，!= 正好反过来。单个等号用于赋值，直接写进这个条件里会出现语法错误。',
);
fill(
  3,
  'split-int',
  '整理观测值',
  '填入一个内置类型名，将每个数字串转成整数。',
  'a = list(map(___, input().split()))',
  'int',
  'map 需要可调用对象。写 int 会对每项做转换，写 int() 会先得到数字 0，再把数字传给 map，迭代时会报错。',
);
fill(
  5,
  'function',
  '测距函数',
  '用一个关键字补全函数定义。',
  '___ distance(a, b):\n    return abs(a - b)',
  'def',
  'def 后跟函数名和形参列表，行末用冒号。调用 distance(2, 7) 时，abs(-5) 返回 5。',
);
fill(
  7,
  'enumerate-zip',
  '整理考勤',
  '填入一个内置函数名，使两个列表按位置配对并在较短一侧耗尽时停止。',
  'for name, score in ___(names, scores):\n    print(name, score)',
  'zip',
  'zip 每次从两边各取一项组成元组。默认在较短的一侧结束，多余的项会被略过。',
);
type Maker = (n: number) => string;
function challenge(
  level: number,
  patternId: string,
  title: string,
  prompt: string,
  inputs: string[],
  gen: Maker,
  solve: (s: string) => string,
  solution: string,
  principleSolution: string,
  hint: string,
  walk: string,
  pitfalls: string[],
) {
  const pack = (xs: string[]) => ({
    sampleInput: xs[0] ?? '',
    sampleOutput: solve(xs[0] ?? ''),
    tests: xs.map((input) => ({ input, output: solve(input) })),
  });
  polar.push({
    level,
    patternId,
    id: 'ice-p' + level,
    title,
    prompt,
    kind: 'program',
    stage: '混排',
    ...pack(inputs),
    variant: (n) => pack([n, n + 2, n + 5, n + 8].map(gen)),
    solution,
    principleSolution,
    hint,
    steps: [hint, walk],
    pitfalls,
  });
}
challenge(
  1,
  'branch',
  '极地接驳车',
  '输入非负整数 n，表示等待接驳的人数。每车最多坐 6 人，输出至少要派多少辆车。无人等待时输出 0。',
  ['13', '1', '6', '7', '12', '60', '0'],
  (n) => String(n % 307),
  (s) => String(Math.ceil(+s / 6)),
  'print((int(input()) + 5) // 6)',
  'n = int(input())\ncars = n // 6\nif n % 6 != 0:\n    cars += 1\nprint(cars)',
  '先求坐满的车数，再看是否有人剩下。',
  '13 人先坐满两辆，还剩 1 人，要再派 1 辆。加 5 后整除可以直接得到向上取整的结果。',
  ['人数正好是 6 的倍数时不要多派。', '直接除以 6 可能输出小数。'],
);
challenge(
  3,
  'index-traverse',
  '镜像通行码',
  '输入一行只含英文字母和数字的非空通行码。先输出原串，再紧接着输出它的逆序，不加分隔符，保留大小写。',
  ['A7b', '00Q', '2468', 'z', 'Aa', '007'],
  (n) => 'N' + n + 'x',
  (s) => s + [...s].reverse().join(''),
  's = input()\nprint(s + s[::-1])',
  's = input()\nt = ""\nfor ch in s:\n    t = ch + t\nprint(s + t)',
  '从左到右读原串，把新字符放到结果的最前面。',
  'A7b 的逆序是 b7A，拼接得到 A7bb7A。切片的步长 -1 能直接读出逆序。',
  ['中间的字符要重复两次。', '通行码可能有前导零，按字符串读。'],
);
challenge(
  4,
  'count',
  '连续冰点日',
  '输入一行用空格隔开的整数，代表至少一天的气温。输出最长连续气温低于 0 的天数。如果从未低于 0，输出 0。',
  ['-2 -1 0 -3 -4 -5 1', '0 0', '1 -3 2', '-4 -1 0 -1', '-1 -1 0 -1 -1 1', '-2', '3 0 4', '-1 -2 -3'],
  (n) =>
    Array.from({ length: (n % 7) + 5 }, (_, i) => String((((n + 3) * (i + 1) + i * i) % 11) - 6)).join(
      ' ',
    ),
  (s) =>
    String(
      Math.max(
        0,
        ...s
          .split(' ')
          .map((x) => (+x < 0 ? 'X' : ' '))
          .join('')
          .split(' ')
          .map((x) => x.length),
      ),
    ),
  'best = run = 0\nfor t in map(int, input().split()):\n    run = run + 1 if t < 0 else 0\n    best = max(best, run)\nprint(best)',
  'a = input().split()\nbest = 0\nrun = 0\nfor x in a:\n    t = int(x)\n    if t < 0:\n        run += 1\n    else:\n        run = 0\n    if run > best:\n        best = run\nprint(best)',
  '分别记录当前连续天数和见过的最大值。',
  '第一段连续两天，0 让计数归零，下一段连续三天。每次更新当前段时同时更新最大值。',
  ['0 不计入连续天数。', '最后一天仍低于 0 时，也要把最后一段算进去。'],
);
challenge(
  7,
  'dict-adv',
  '最繁忙的站点',
  '输入一行用空格分隔的站名，至少一个，站名只含大写英文字母。输出出现次数最多的站名和次数，以单个空格分隔。并列时选择最先出现在输入中的站名。',
  ['N S N E S', 'AX B CY CY AX B CY', 'A B B A', 'N N N', 'B', 'Z A Z A', 'X Y Y X Z'],
  (n) => Array.from({ length: (n % 8) + 4 }, (_, i) => 'WENS'[(n + i + (i % 3)) % 4]).join(' '),
  (s) => {
    const a = s.split(' ');
    const scores = a.map((k) => a.filter((x) => x === k).length);
    const m = Math.max(...scores);
    return a[scores.indexOf(m)] + ' ' + m;
  },
  'd = {}\nfor s in input().split():\n    d[s] = d.get(s, 0) + 1\nname = max(d, key=d.get)\nprint(name, d[name])',
  'a = input().split()\nd = {}\nfor s in a:\n    if s not in d:\n        d[s] = 0\n    d[s] += 1\nbest = a[0]\nfor s in a:\n    if d[s] > d[best]:\n        best = s\nprint(best, d[best])',
  '先完成计数，再按首次出现的顺序比较各站的总次数。',
  'N 和 S 都出现 2 次，N 更早出现。字典保留键的插入顺序，max 在并列时选择遇到的第一项。',
  [
    '比较时用严格大于，否则会覆盖更早的站名。',
    '计数过程中第一个达到最高次数的站点，未必是最先出现的站点。',
  ],
);

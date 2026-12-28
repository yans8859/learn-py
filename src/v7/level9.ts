// 第 9 关「判题实战」：同型改面题 + 同类题。
// 程序题按严格判题方式出：多条测试逐条判、输出严格比对；
// 学习档给期望 vs 实际，模拟档（盲判）只报第几条对错。
// 公开版只用同型改面题：函数名、示例数字、哨兵输出都与私人版不同。

import type { ChoiceProblem, Pattern, ProgramProblem } from './data';

export const JUDGE_PATTERN: Pattern = {
  id: 'judge-system',
  level: 9,
  title: '判题系统避坑：严格比对与盲判自查',
  oneLiner:
    '判题系统不看你的思路，只逐字符比输出：多一个空格、带一句提示词、拼错一个方法名，都是错。提交前按「拼写→输入格式→输出格式→算法」的顺序自查。',
  code: `# 五种输入格式，五种读入写法，先看清再动手
n = int(input())                              # 1. 单个数一行
a = list(map(int, input().split(",")))        # 2. 逗号分隔一行
nums = list(map(int, input().split()))        # 3. 空格分隔一行多个数
s = input().strip()                           # 4. 字符串一行（别转 int）
while True:                                   # 5. end 哨兵多行
    w = input().strip()
    if w == "end":
        print("输入结束")
        break
    print(w)`,
  examCode: `# 提交前自查顺序（盲判只报条数时就按这个顺序排查）
# 1. 拼写：isdigit / endswith / strip / split / discard
#    remove / find / index / insert / upper，逐个默念一遍
# 2. 输入格式：几行？逗号还是空格？有没有 end 哨兵？
# 3. 输出格式：和示例逐字符对——空格、换行、小数位
#    input() 不带提示词，提示会混进输出
# 4. 算法：最后才怀疑逻辑
# 分支覆盖：每个分支拿一个样例在脑子里跑一遍
#   child / man / y 结尾 / es 结尾 / 普通词 / end`,
  compressNote:
    '这节不压缩代码，压缩的是排查顺序：判题只报对错条数时，先查最便宜的拼写和格式，最后才动算法。特殊分支对、普通分支全错，优先查普通分支第一个碰到的方法名拼写（比如 endswith）。',
  example: 'make_plural 共 6 条测试，end、child、man 对，普通词全错，说明什么？',
  steps: [
    '对的几条都不经过规则分支：end 在主程序里判断，child、man 在函数最前面直接 return。',
    "错的普通词第一个碰到的就是 w.endswith('y')。如果 endswith 拼错（比如 endwith），普通词全崩、特殊词照常对，和结果严丝合缝。",
    '所以盲判时先看对错分布定位分支，再查那个分支的拼写，不要一上来重写算法。',
    '提交前分支覆盖自查：child、man、baby（y）、watch（es）、cat（普通）、end，每个分支一个样例跑一遍。',
  ],
  pitfall:
    "input('请输入：') 的提示词会进输出，严格比对直接判错；判题题一律写 input() 不带提示。还有变量名一会儿 word 一会儿 w、函数名 make_plural 写成 makeplural，都是整题崩掉的低级错。",
};

// ---------- 程序题：判题实战 6 道（改面） ----------

export const LEVEL9_PROGRAM: ProgramProblem[] = [
  {
    id: 'p9-my-sum',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '判题实战：倍数求和（两行输入）',
    patternId: 'function',
    tag: '判题实战',
    prompt: '定义函数 sum_multiples(n, k)，返回 1 到 n 之间（包括 n）所有能被 k 整除的整数之和。主程序从键盘读入两行：第一行是 n，第二行是 k，输出函数的结果。',
    inputFormat: '两行输入：第一行 n，第二行 k。input() 不要带提示词。',
    sampleInput: '20\n4',
    sampleOutput: '60',
    strictJudge: true,
    tests: [
      { input: '20\n4', output: '60' },
      { input: '15\n5', output: '30' },
      { input: '7\n2', output: '12' },
      { input: '1\n1', output: '1' },
      { input: '100\n7', output: '735' },
      { input: '9\n10', output: '0' },
    ],
    starter: 'def sum_multiples(n, k):\n    # 在这里写函数体，记得 return\n    pass\n\nn = int(input())\nk = int(input())\nprint(sum_multiples(n, k))',
    hint: '先看输入格式：两行、每行一个数，读两次 input()。函数里 range(1, n+1) 遍历，i % k == 0 筛出倍数再 sum。',
    solution: `def sum_multiples(n, k):
    return sum(i for i in range(1, n + 1) if i % k == 0)

n = int(input())
k = int(input())
print(sum_multiples(n, k))`,
    principleSolution: `def sum_multiples(n, k):
    s = 0
    for i in range(1, n + 1):
        if i % k == 0:
            s += i
    return s

n = int(input())
k = int(input())
print(sum_multiples(n, k))`,
    steps: [
      'n=20、k=4：倍数是 4、8、12、16、20，和是 60。',
      '考试版把「累加器 + 循环 + 条件」压成 sum(生成器)：range(1, n + 1) 遍历，if i % k == 0 筛选，sum 求和。',
      '函数名 sum_multiples 照抄题目；函数里用 return 交结果，主程序 print 输出。',
    ],
    pitfalls: [
      'range 写成 range(1, n)，漏掉 n 本身',
      '只读了一行输入',
      '函数里 print 不 return，主程序打印出 None',
      'input() 带提示词，提示进输出',
    ],
  },
  {
    id: 'p9-dot-product',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '判题实战：对应乘积和（分号分隔）',
    patternId: 'enumerate-zip',
    tag: '判题实战',
    prompt: '定义函数 dot_product(a, b)，a、b 是两个等长整数列表，返回对应位置乘积之和（a[0]*b[0] + a[1]*b[1] + ...）。主程序读入两行，每行是分号分隔的整数，输出函数的结果。',
    inputFormat: '两行输入：每行分号分隔的整数，两个列表等长。input() 不要带提示词。',
    sampleInput: '2;3;4\n5;6;7',
    sampleOutput: '56',
    strictJudge: true,
    tests: [
      { input: '2;3;4\n5;6;7', output: '56' },
      { input: '1;0;3\n4;9;2', output: '10' },
      { input: '5\n8', output: '40' },
      { input: '1;2;3;4\n4;3;2;1', output: '20' },
      { input: '-1;2\n3;-4', output: '-11' },
    ],
    starter: "def dot_product(a, b):\n    # 在这里写函数体，记得 return\n    pass\n\na = list(map(int, input().split(';')))\nb = list(map(int, input().split(';')))\nprint(dot_product(a, b))",
    hint: "分隔符是分号，所以 split(';') 不是 split(',')。切完还是字符串，map(int, ...) 转换；zip 配对相乘再 sum。",
    solution: `def dot_product(a, b):
    return sum(x * y for x, y in zip(a, b))

a = list(map(int, input().split(';')))
b = list(map(int, input().split(';')))
print(dot_product(a, b))`,
    principleSolution: `def dot_product(a, b):
    s = 0
    for i in range(len(a)):
        s += a[i] * b[i]
    return s

a = []
for x in input().split(';'):
    a.append(int(x))
b = []
for x in input().split(';'):
    b.append(int(x))
print(dot_product(a, b))`,
    steps: [
      "读入：input().split(';') 按分号切开，map(int, ...) 转整数。",
      '函数里 zip(a, b) 按位置配对，x*y 是每对乘积，sum 加起来。',
      '样例：10 + 18 + 28 = 56。',
    ],
    pitfalls: [
      "分隔符看错，split(',') 切不开分号",
      '忘了 map(int, ...) 直接拿字符串相乘',
      'sum 拼成 sun、函数名拼错',
      'input() 带提示词',
    ],
  },
  {
    id: 'p9-make-form',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '判题实战：名词复数（哨兵词结束）',
    patternId: 'str-methods',
    tag: '判题实战',
    prompt: '英语名词复数规则：以 s、x、z、ch、sh 结尾加 es；以辅音字母 + y 结尾把 y 改成 ies（元音 + y 直接加 s）；以 fe 结尾把 fe 改成 ves，以 f 结尾把 f 改成 ves；不规则：child→children、man→men；其他情况直接加 s。定义函数 make_plural(w) 返回复数形式。主程序循环读入单词（每行一个），逐行输出复数；读到 end 时输出「输入结束」并停止。',
    inputFormat: '哨兵多行：每行一个单词，最后一行是 end。input() 不要带提示词。',
    sampleInput: 'box\nbaby\nend',
    sampleOutput: 'boxes\nbabies\n输入结束',
    strictJudge: true,
    tests: [
      { input: 'box\nbaby\nend', output: 'boxes\nbabies\n输入结束' },
      { input: 'cat\nend', output: 'cats\n输入结束' },
      { input: 'watch\nleaf\nchild\nend', output: 'watches\nleaves\nchildren\n输入结束' },
      { input: 'day\nphoto\nend', output: 'days\nphotos\n输入结束' },
      { input: 'man\nknife\nbus\nend', output: 'men\nknives\nbuses\n输入结束' },
      { input: 'class\ncity\nend', output: 'classes\ncities\n输入结束' },
    ],
    starter: "def make_plural(w):\n    # 在这里写转换规则，记得 return\n    pass\n\nwhile True:\n    w = input().strip()\n    if w == 'end':\n        print('输入结束')\n        break\n    print(make_plural(w))",
    hint: '分支顺序：不规则先判，fe 在 f 前面判，辅音+y 要看倒数第二个字母是不是元音。主程序 while 循环读，end 是哨兵词。',
    solution: `def make_plural(w):
    if w == 'child':
        return 'children'
    if w == 'man':
        return 'men'
    if w.endswith('fe'):
        return w[:-2] + 'ves'
    if w.endswith('f'):
        return w[:-1] + 'ves'
    if w.endswith('y') and w[-2] not in 'aeiou':
        return w[:-1] + 'ies'
    if w.endswith(('s', 'x', 'z', 'ch', 'sh')):
        return w + 'es'
    return w + 's'

while True:
    w = input().strip()
    if w == 'end':
        print('输入结束')
        break
    print(make_plural(w))`,
    principleSolution: `def make_plural(w):
    if w == 'child':
        return 'children'
    elif w == 'man':
        return 'men'
    elif w.endswith('fe'):
        return w[:-2] + 'ves'
    elif w.endswith('f'):
        return w[:-1] + 'ves'
    elif w.endswith('y') and w[-2] not in 'aeiou':
        return w[:-1] + 'ies'
    elif w.endswith('s') or w.endswith('x') or w.endswith('z') or w.endswith('ch') or w.endswith('sh'):
        return w + 'es'
    else:
        return w + 's'

while True:
    w = input().strip()
    if w == 'end':
        print('输入结束')
        break
    print(make_plural(w))`,
    steps: [
      '不规则 child、man 放最前面先判，直接 return。',
      'fe 必须在 f 前面判：knife 去掉最后两个字母加 ves 得 knives。',
      '辅音 + y：w[-2] 不在元音里才改 ies；day 直接加 s。',
      '提交前分支覆盖自查：box、baby、leaf、child、day、end 各走一遍。',
    ],
    pitfalls: [
      'endswith 拼成 endwith，普通词全崩、特殊词照常对',
      'fe 和 f 判断顺序反了',
      '元音 + y 也改 ies',
      '忘了哨兵词 end 的输出和 break',
    ],
  },
  {
    id: 'p9-digit-chinese',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '判题实战：数字转英文单词',
    patternId: 'filter-chars',
    tag: '判题实战',
    prompt: '输入一串数字（只含 0~9），把每一位数字转成英文单词（0→zero、1→one、2→two、3→three、4→four、5→five、6→six、7→seven、8→eight、9→nine），单词之间用一个空格分隔，输出一行。',
    inputFormat: '字符串一行：一行数字。按字符串读，不要先转 int，否则首位的 0 会丢。',
    sampleInput: '305',
    sampleOutput: 'three zero five',
    strictJudge: true,
    tests: [
      { input: '305', output: 'three zero five' },
      { input: '7', output: 'seven' },
      { input: '1204', output: 'one two zero four' },
      { input: '908', output: 'nine zero eight' },
      { input: '555', output: 'five five five' },
      { input: '60', output: 'six zero' },
    ],
    starter: "s = input().strip()\nwords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']\n# 在这里逐位转换并输出",
    hint: '输入按字符串读，不要转 int。单词表按下标取词，空格 join 拼接。isdigit 拼写别错。',
    solution: `s = input().strip()
words = ['zero', 'one', 'two', 'three', 'four',
         'five', 'six', 'seven', 'eight', 'nine']
print(' '.join(words[int(c)] for c in s if c.isdigit()))`,
    principleSolution: `s = input().strip()
words = ['zero', 'one', 'two', 'three', 'four',
         'five', 'six', 'seven', 'eight', 'nine']
out = []
for c in s:
    if c.isdigit():
        out.append(words[int(c)])
print(' '.join(out))`,
    steps: [
      '单词表 words 下标就是数字本身：words[3] 是 three。',
      '逐个字符 c：int(c) 当下标取词，c.isdigit() 过滤非数字。',
      "' '.join(...) 用一个空格拼成一行，不带末尾空格。",
    ],
    pitfalls: [
      'isdigit 拼成 indigit，整条全错',
      '输入转 int 后逐位拆，首位 0 丢失',
      '单词之间多打空格或末尾带空格',
      'input() 带提示词',
    ],
  },
  {
    id: 'p9-judge-scores',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '判题实战：体操打分（逐行输入）',
    patternId: 'builtins',
    tag: '判题实战',
    prompt: '体操比赛有若干位裁判打分（0~10 的浮点数）。去掉一个最高分和一个最低分（多个相同最高/最低分时只去掉一个），计算剩余分数的平均值，保留两位小数。输入第一行是裁判人数 n，接下来 n 行每行一个分数；输出平均分，保留两位小数。',
    inputFormat: '先读人数 n，再读 n 行分数。input() 不要带提示词。',
    sampleInput: '5\n9.0\n8.5\n9.5\n8.0\n9.2',
    sampleOutput: '8.90',
    strictJudge: true,
    tests: [
      { input: '5\n9.0\n8.5\n9.5\n8.0\n9.2', output: '8.90' },
      { input: '7\n8.8\n9.1\n8.8\n9.4\n8.2\n9.0\n8.5', output: '8.84' },
      { input: '3\n10\n9\n8', output: '9.00' },
      { input: '4\n7.5\n7.5\n8.5\n9.5', output: '8.00' },
      { input: '6\n9.9\n9.8\n9.7\n9.6\n9.5\n9.4', output: '9.65' },
    ],
    starter: 'n = int(input())\nscores = [float(input()) for _ in range(n)]\n# 在这里去最高最低并输出平均分',
    hint: 'remove(max(...)) 只删一个，f-string 的 :.2f 保留两位小数。',
    solution: `n = int(input())
scores = [float(input()) for _ in range(n)]
scores.remove(max(scores))
scores.remove(min(scores))
print(f"{sum(scores) / len(scores):.2f}")`,
    principleSolution: `n = int(input())
scores = []
for _ in range(n):
    scores.append(float(input()))
scores.remove(max(scores))
scores.remove(min(scores))
s = 0
for x in scores:
    s += x
print(f"{s / len(scores):.2f}")`,
    steps: [
      '先读 n，再循环读 n 个分数转 float。',
      'remove(max) 只删一个最高分，多个相同也只删一个；remove(min) 同理。',
      '样例去掉 9.5 和 8.0，剩 9.0、8.5、9.2，平均 8.90，末尾的 0 不能省。',
    ],
    pitfalls: [
      '输出没保留两位小数',
      '用 set 去重把相同分数全删了',
      '分数用 int 读把小数截断',
      '先算平均再去最高最低',
    ],
  },
  {
    id: 'p9-judge-scores-space',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '判题实战：体操打分（空格一行输入）',
    patternId: 'map-filter',
    tag: '判题实战',
    prompt: '规则同逐行版：去掉一个最高分和一个最低分，剩余平均保留两位小数。区别只在输入：一行空格分隔的分数，没有人数 n。',
    inputFormat: '空格分隔一行多个数：一行空格分隔的浮点数，至少 3 个。input() 不要带提示词。',
    sampleInput: '9.0 8.5 9.5 8.0 9.2',
    sampleOutput: '8.90',
    strictJudge: true,
    tests: [
      { input: '9.0 8.5 9.5 8.0 9.2', output: '8.90' },
      { input: '8.8 9.1 8.8 9.4 8.2 9.0 8.5', output: '8.84' },
      { input: '10 9 8', output: '9.00' },
      { input: '7.5 7.5 8.5 9.5', output: '8.00' },
    ],
    starter: 'scores = list(map(float, input().split()))\n# 在这里去最高最低并输出平均分',
    hint: '一行空格分隔就 input().split() 一次切开，别先读 n。',
    solution: `scores = list(map(float, input().split()))
scores.remove(max(scores))
scores.remove(min(scores))
print(f"{sum(scores) / len(scores):.2f}")`,
    principleSolution: `scores = []
for x in input().split():
    scores.append(float(x))
scores.remove(max(scores))
scores.remove(min(scores))
s = 0
for x in scores:
    s += x
print(f"{s / len(scores):.2f}")`,
    steps: [
      '算法和逐行版一样，变的只有读入：没有 n，一行 split 切开。',
      '样例去掉 9.5 和 8.0，平均 8.90。',
    ],
    pitfalls: [
      '照逐行版先读 n，第一个分数被当人数',
      'split 后忘了 map(float, ...)',
      '输出没保留两位小数',
    ],
  },
];

// ---------- 选择题：今天考过的题型同类题，数字换面 ----------

export const LEVEL9_CHOICE: ChoiceProblem[] = [
  {
    id: 'c9-set-symdiff',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '集合对称差 ^',
    patternId: 'set-ops',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a ^ b))`,
    options: ['[3, 4]', '[1, 2, 5]', '[1, 2, 3, 4, 5]', '[1, 2]'],
    answer: 1,
    explanation:
      '^ 是对称差：只在其中一个集合里出现的元素。3、4 两边都有被去掉，剩 1、2（只在 a）和 5（只在 b）。& 是交集 [3, 4]，| 是并集，a - b 是 [1, 2]，四个符号别混。',
  },
  {
    id: 'c9-dict-keys-values',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: 'dict 的 keys 与 values 拼接',
    patternId: 'dict-adv',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `d = {"a": 1, "b": 2}
print(list(d.keys()) + list(d.values()))`,
    options: ["['a', 'b', 1, 2]", "[('a', 1), ('b', 2)]", "['a1', 'b2']", '报错：keys 不能转 list'],
    answer: 0,
    explanation:
      "d.keys() 是所有键，套 list 得 ['a', 'b']；d.values() 是所有值，套 list 得 [1, 2]。两个列表相加是拼接，得 ['a', 'b', 1, 2]。想要键值对列表用 list(d.items())。",
  },
  {
    id: 'c9-min-key',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: 'min 带 key 按长度比',
    patternId: 'builtins',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `words = ["apple", "fig", "banana"]
print(min(words, key=len))`,
    options: ['apple', 'banana', 'fig', '3'],
    answer: 2,
    explanation:
      'key=len 表示按长度比大小：apple 长 5、fig 长 3、banana 长 6，最短的是 fig。不写 key 时按字典序比，结果是 apple；min 返回的是元素本身，不是长度 3。',
  },
  {
    id: 'c9-str-chain',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '字符串方法链式调用',
    patternId: 'str-methods',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `s = "  Hello Python "
print(s.strip().lower().replace("python", "py"))`,
    options: ['Hello py', 'hello py', '  hello py ', 'hello Python'],
    answer: 1,
    explanation:
      "链式调用从左往右一步步变：strip() 去掉两端空格得 'Hello Python'，lower() 全小写得 'hello python'，replace 把 python 换成 py，得 'hello py'。顺序反了 replace 就找不到小写的 python。",
  },
  {
    id: 'c9-keyword',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '哪个不能当变量名',
    patternId: 'io-basics',
    tag: '判题实战 · 同类选择',
    prompt: '下面哪个不能用作变量名？',
    options: ['score', 'total1', '_name', 'class'],
    answer: 3,
    explanation:
      'class 是 Python 关键字（定义类用），不能当变量名，写 class = 5 直接 SyntaxError。变量名可以字母、下划线开头，后面跟字母数字下划线；for、if、while、def、return 也都是关键字。',
  },
  {
    id: 'c9-slice-step',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '切片步长',
    patternId: 'slice-adv',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `s = "abcdefgh"
print(s[1:7:2])`,
    options: ['bdf', 'aceg', 'bcdefg', 'bdfh'],
    answer: 0,
    explanation:
      's[1:7:2] 从下标 1 开始、到下标 7 之前（左闭右开）、每隔 2 取一个：下标 1、3、5，对应 b、d、f。下标 7 的 h 取不到，步长 2 不是取 2 个。',
  },
  {
    id: 'c9-param-arg',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '形参、实参和默认值',
    patternId: 'func-adv',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `def f(a, b=5):
    return a + b

print(f(3))`,
    options: ['报错：少传一个参数', '8', '3', 'None'],
    answer: 1,
    explanation:
      'a、b 是形参（定义时的占位），3 是实参（调用时传的值）。b 有默认值 5，调用时不传就用 5，所以 f(3) = 3 + 5 = 8。没默认值的参数不传才会报错。',
  },
  {
    id: 'c9-find-index',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: 'find 和 index 找不到时',
    patternId: 'str-methods',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `s = "hello"
print(s.find("x"), s.index("l"))`,
    options: ['-1 2', '0 2', '-1 3', '报错'],
    answer: 0,
    explanation:
      "find 找不到返回 -1，不报错；index 找得到返回第一次出现的位置，'l' 第一次出现在下标 2。区别在找不到时：find 返回 -1，index 直接 ValueError 报错。",
  },
  {
    id: 'c9-split-list',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: 'split 返回的是列表',
    patternId: 'split-int',
    tag: '判题实战 · 同类选择',
    prompt: "执行 parts = 'a,b,c'.split(',') 后，parts 是什么？",
    options: ["字符串 'abc'", "列表 ['a', 'b', 'c']", "元组 ('a', 'b', 'c')", "集合 {'a', 'b', 'c'}"],
    answer: 1,
    explanation:
      "split 按分隔符切开，返回列表 ['a', 'b', 'c']，每个元素还是字符串。读数字时还要再 map(int, ...) 逐个转，不然 sum 会对字符串求和报错。",
  },
  {
    id: 'c9-remove-discard',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '集合 remove 和 discard',
    patternId: 'set-ops',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `s = {1, 2, 3}
s.discard(9)
print(sorted(s))`,
    options: ['报错：9 不在集合里', '[1, 2, 3]', '[1, 2]', 'None'],
    answer: 1,
    explanation:
      'discard 删除不存在的元素不报错，集合原样 [1, 2, 3]。remove 删不存在的才报错（KeyError）。不确定元素在不在时用 discard 更稳。',
  },
  {
    id: 'c9-list-slice',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '列表切片左闭右开',
    patternId: 'slice-adv',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `nums = [10, 20, 30, 40, 50]
print(nums[1:3])`,
    options: ['[20, 30, 40]', '[10, 20, 30]', '[20, 30]', '[30]'],
    answer: 2,
    explanation:
      '切片左闭右开：nums[1:3] 取下标 1、2，不取下标 3，得 [20, 30]。想取到 40 要写 nums[1:4]。range 也是同样的左闭右开。',
  },
  {
    id: 'c9-str-immutable',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '字符串不可变',
    patternId: 'str-methods',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码运行会怎样？',
    code: `s = "abc"
s[0] = "A"
print(s)`,
    options: ['输出 Abc', '输出 abc', 'TypeError 报错', '输出 A'],
    answer: 2,
    explanation:
      "字符串不可变，不能用下标改单个字符，s[0] = 'A' 报 TypeError。想改要拼新串：s = 'A' + s[1:]。列表可以下标赋值，字符串不行，这是常考区别。",
  },
  {
    id: 'c9-insert',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: 'insert 插入位置',
    patternId: 'index-traverse',
    tag: '判题实战 · 同类选择',
    prompt: '下面代码输出什么？',
    code: `nums = [1, 3, 4]
nums.insert(1, 2)
print(nums)`,
    options: ['[1, 3, 2, 4]', '[1, 2, 3, 4]', '[2, 1, 3, 4]', '[1, 3, 4, 2]'],
    answer: 1,
    explanation:
      'insert(位置, 值)：把 2 插到下标 1 处，原来下标 1 起的元素整体后移，得 [1, 2, 3, 4]。append 是加到末尾，insert 是插到指定位置。',
  },
];

// ---------- 找错题：代码埋 1 处错，选哪一行 ----------

export const LEVEL9_FIND_ERROR: ChoiceProblem[] = [
  {
    id: 'f9-indigit',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：数字转英文',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `s = input().strip()
words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
print(' '.join(words[int(c)] for c in s if c.indigit()))`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 2 行', '第 3 行', '没错'],
    answer: 2,
    explanation:
      '第 3 行 c.indigit() 拼错了，正确是 c.isdigit()（is = 是，判断是不是数字）。方法名拼错报 AttributeError，全部测试一起错。提交前把 isdigit 默念一遍：is-digit。',
  },
  {
    id: 'f9-endwith',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：make_plural 判断结尾',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `def make_plural(v):
    if v == "child":
        return "children"
    if v.endwith("y"):
        return v[:-1] + "ies"
    return v + "s"`,
    codeLineNumbers: true,
    options: ['第 2 行', '第 4 行', '第 5 行', '第 6 行'],
    answer: 1,
    explanation:
      '第 4 行 endwith 拼错了，正确是 endswith（ends with，以……结尾，中间有个 s）。这种错只崩普通词：child 在前面直接 return 不受影响，判题时特殊词对、普通词全错就是这个信号。',
  },
  {
    id: 'f9-def-colon',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：函数定义',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `def sum_multiples(N)
    s = 0
    for i in range(1, N + 1):
        if i % 3 == 0:
            s += i
    return s`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 3 行', '第 4 行', '第 6 行'],
    answer: 0,
    explanation:
      '第 1 行 def sum_multiples(N) 后面缺冒号。def、if、elif、else、for、while 这一行结尾都要加冒号，下一行缩进。缺冒号是 SyntaxError，整段代码一行都跑不了。',
  },
  {
    id: 'f9-elif-no-cond',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：elif 没带条件',
    patternId: 'branch',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `score = int(input())
if score >= 90:
    print("A")
elif:
    print("B")
else:
    print("C")`,
    codeLineNumbers: true,
    options: ['第 2 行', '第 4 行', '第 6 行', '第 1 行'],
    answer: 1,
    explanation:
      '第 4 行 elif 后面必须带条件，比如 elif score >= 80:。else 才不带条件。记法：elif = else + if，有 if 就要有条件；else 是兜底，不带条件。',
  },
  {
    id: 'f9-var-name',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：变量名不一致',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `def make_plural(v):
    return v + "s"

word = input().strip()
print(make_plural(w))`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 2 行', '第 4 行', '第 5 行'],
    answer: 3,
    explanation:
      '第 5 行用的 w 没定义过：读入时变量叫 word，下面却写 w，NameError。变量名全程统一，改名要每一处都改。看到 NameError 先查拼写和变量名对不对得上。',
  },
  {
    id: 'f9-input-prompt',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：判题输出对不上',
    patternId: 'judge-system',
    tag: '找错题',
    prompt: '这道题逻辑没问题，但判题时全部测试输出不一致。错在哪一行？',
    code: `s = input("请输入一个正整数:")
words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
print(' '.join(words[int(c)] for c in s if c.isdigit()))`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 2 行', '第 3 行', '没错，是判题的问题'],
    answer: 0,
    explanation:
      '第 1 行 input 带了提示词。提示「请输入一个正整数:」会写进输出，判题逐字符比对，多了这串字全部判错。判题题一律写 input() 不带提示，提示只在自己交互运行时好看。',
  },
  {
    id: 'f9-prin',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：输出求和结果',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `n = int(input())
s = 0
for i in range(1, n + 1):
    s += i
prin(s)`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 3 行', '第 4 行', '第 5 行'],
    answer: 3,
    explanation:
      '第 5 行 prin 拼错了，正确是 print（少了个 t）。内置函数名拼错报 NameError。print、input、range、len 这几个最常用，写完扫一眼拼写。',
  },
  {
    id: 'f9-have-had',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：不规则名词',
    patternId: 'str-methods',
    tag: '找错题',
    prompt: '下面代码有一处错（不报错，但结果不对），错在哪一行？',
    code: `def make_plural(v):
    if v == "child":
        return "children"
    if v == "man":
        return "mans"
    return v + "s"`,
    codeLineNumbers: true,
    options: ['第 2 行', '第 3 行', '第 5 行', '第 6 行'],
    answer: 2,
    explanation:
      '第 5 行 man 的复数是 men，不是 mans。不规则名词要单独记。这种错不报错、只错一条测试，盲判时表现为只有 man 那条不对。',
  },
  {
    id: 'f9-strip-no-paren',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：strip 没加括号',
    patternId: 'str-methods',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `while True:
    w = input().strip
    if w == "end":
        print("输入结束")
        break
    print(w)`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 2 行', '第 3 行', '第 6 行'],
    answer: 1,
    explanation:
      "第 2 行 strip 后面没加括号：input().strip 拿到的是方法本身，不是去掉空格的字符串，w == 'end' 永远不成立。方法要调用必须加 ()：input().strip()。",
  },
  {
    id: 'f9-split-sum',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '找错：split 后直接求和',
    patternId: 'split-int',
    tag: '找错题',
    prompt: '输入一行空格分隔的整数，下面代码有一处错，错在哪一行？',
    code: `nums = input().split()
print(sum(nums))`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 2 行', '两行都错', '没错'],
    answer: 1,
    explanation:
      "第 2 行 sum(nums) 对字符串求和会报错：split 切出来的是字符串列表 ['1', '2', '3']，要先转整数。正确写法 nums = list(map(int, input().split()))，再 sum(nums)。",
  },
];

// ---------- 方法名默写填空：只写方法名，不带括号 ----------

export const LEVEL9_FILL: ChoiceProblem[] = [
  {
    id: 'm9-isdigit',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：判断是不是数字',
    patternId: 'filter-chars',
    tag: '默写填空',
    prompt: '判断字符 c 是不是数字字符：c.____()，空里填哪个方法名？只写方法名，不带括号。',
    options: [],
    answer: 0,
    fillAnswer: 'isdigit',
    explanation: 'isdigit() 对非空且所有字符都是数字的字符串返回 True。它也识别上标 ²，罗马数字 Ⅲ 则属于更宽的 isnumeric() 范围。满足 isdigit() 的字符串不一定能直接转成整数。',
  },
  {
    id: 'm9-endswith',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：判断以什么结尾',
    patternId: 'str-methods',
    tag: '默写填空',
    prompt: "判断动词 v 是不是以 y 结尾：v.____('y')，空里填哪个方法名？只写方法名，不带括号。",
    options: [],
    answer: 0,
    fillAnswer: 'endswith',
    explanation:
      "endswith：ends（结尾）+ with（以），中间有个 s。还可以传元组一次判多个：v.endswith(('o', 'ch', 's'))。",
  },
  {
    id: 'm9-strip',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：去掉两端空白',
    patternId: 'str-methods',
    tag: '默写填空',
    prompt: '去掉字符串 s 两端的空格：s.____()，空里填哪个方法名？只写方法名，不带括号。',
    options: [],
    answer: 0,
    fillAnswer: 'strip',
    explanation:
      'strip 去掉两端空白。记得加括号调用，还要接住返回值：s = s.strip()，字符串不可变，不接住等于没改。',
  },
  {
    id: 'm9-split',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：按逗号切开',
    patternId: 'split-int',
    tag: '默写填空',
    prompt: "把 '1,2,3' 按逗号切成列表：s.____(',')，空里填哪个方法名？只写方法名，不带括号。",
    options: [],
    answer: 0,
    fillAnswer: 'split',
    explanation:
      "split 从左向右拆分，第二个参数限制拆分次数。例如 '1,2,3'.split(',', 1) 得到 ['1', '2,3']。rsplit 从右侧开始拆分。",
  },
  {
    id: 'm9-discard',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：集合删元素不报错',
    patternId: 'set-ops',
    tag: '默写填空',
    prompt: '从集合 s 里删掉 9，9 不存在也不报错：s.____(9)，空里填哪个方法名？只写方法名，不带括号。',
    options: [],
    answer: 0,
    fillAnswer: 'discard',
    explanation: 'discard 删不存在的元素不报错；remove 删不存在的会报错。不确定在不在时用 discard。',
  },
  {
    id: 'm9-remove',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：列表删指定值',
    patternId: 'builtins',
    tag: '默写填空',
    prompt:
      '从列表 scores 里删掉一个最高分：scores.____(max(scores))，空里填哪个方法名？只写方法名，不带括号。',
    options: [],
    answer: 0,
    fillAnswer: 'remove',
    explanation:
      'remove 按值删除，只删第一个匹配的。体操打分题靠它只删一个最高分；值不存在时 remove 会报错。',
  },
  {
    id: 'm9-find',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：查找找不到返回 -1',
    patternId: 'str-methods',
    tag: '默写填空',
    prompt: "在 s 里找 'x' 的位置，找不到返回 -1：s.____('x')，空里填哪个方法名？只写方法名，不带括号。",
    options: [],
    answer: 0,
    fillAnswer: 'find',
    explanation: 'find 找不到返回 -1；index 找不到直接报错。想先判断在不在，用 find 或 in。',
  },
  {
    id: 'm9-index',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：查找找不到报错',
    patternId: 'str-methods',
    tag: '默写填空',
    prompt: "在 s 里找 'x' 的位置，找不到直接报错：s.____('x')，空里填哪个方法名？只写方法名，不带括号。",
    options: [],
    answer: 0,
    fillAnswer: 'index',
    explanation: 'index 找不到报 ValueError；find 找不到返回 -1。两个方法拼写都别错，区别在找不到时。',
  },
  {
    id: 'm9-insert',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：指定位置插入',
    patternId: 'index-traverse',
    tag: '默写填空',
    prompt: '把 2 插到列表 nums 的下标 1 处：nums.____(1, 2)，空里填哪个方法名？只写方法名，不带括号。',
    options: [],
    answer: 0,
    fillAnswer: 'insert',
    explanation: 'insert(位置, 值) 插到指定下标，后面的元素整体后移。append 是加到末尾，只传一个值。',
  },
  {
    id: 'm9-upper',
    kind: 'choice',
    level: 9,
    stage: '混排',
    title: '默写：转大写',
    patternId: 'str-methods',
    tag: '默写填空',
    prompt: '把字符串 s 全部转成大写：s.____()，空里填哪个方法名？只写方法名，不带括号。',
    options: [],
    answer: 0,
    fillAnswer: 'upper',
    explanation: 'upper 转大写，lower 转小写。都返回新串，要接住：s = s.upper()。',
  },
];

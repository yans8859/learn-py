// 第 9 关「判题实战」：2026-12-27 期末考试原题（用户提供的截图）+ 同类题。
// 程序题按学习通判题方式出：多条测试逐条判、输出严格比对；
// 学习档给期望 vs 实际，模拟档（盲判）只报第几条对错。
// 这批原题只放在空间里；公开仓库版本要用同型改面题，不要直接同步本文件。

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
while True:                                   # 5. quit 哨兵多行
    w = input().strip()
    if w == "quit":
        print("程序退出")
        break
    print(w)`,
  examCode: `# 提交前自查顺序（盲判只报条数时就按这个顺序排查）
# 1. 拼写：isdigit / endswith / strip / split / discard
#    remove / find / index / insert / upper，逐个默念一遍
# 2. 输入格式：几行？逗号还是空格？有没有 quit 哨兵？
# 3. 输出格式：和示例逐字符对——空格、换行、小数位
#    input() 不带提示词，提示会混进输出
# 4. 算法：最后才怀疑逻辑
# 分支覆盖：每个分支拿一个样例在脑子里跑一遍
#   be / have / y 结尾 / es 结尾 / 普通词 / quit`,
  compressNote:
    '这节不压缩代码，压缩的是排查顺序：判题只报对错条数时，先查最便宜的拼写和格式，最后才动算法。特殊分支对、普通分支全错，优先查普通分支第一个碰到的方法名拼写（比如 endswith）。',
  example: 'makeForm 共 7 条测试，quit、be、have 对，普通词全错，说明什么？',
  steps: [
    '对的 3 条都不经过规则分支：quit 在主程序里判断，be、have 在函数最前面直接 return。',
    "错的普通词第一个碰到的就是 v.endswith('y')。如果 endswith 拼错（比如 endwith），普通词全崩、特殊词照常对，和结果严丝合缝。",
    '所以盲判时先看对错分布定位分支，再查那个分支的拼写，不要一上来重写算法。',
    '提交前分支覆盖自查：be、have、study（y）、watch（es）、make（普通）、quit，每个分支一个样例跑一遍。',
    '输出格式三个常用写法：f"{x:.2f}" 保留两位小数、末尾补 0，5 / 2 输出 2.50 不是 2.5；print("OK", end="") 末尾不换行；f"P-{n:04d}" 把编号补零到四位，n 是 7 时输出 P-0007。题目要求什么格式就逐字符对什么格式。',
    '哨兵结束的多行输入，除了 while True 加 break，还能写 ids = list(iter(input, "END"))：一直读到读出 "END" 为止，END 本身不进列表。quit 哨兵同理，把 "END" 换成 "quit"。',
  ],
  pitfall:
    "input('请输入：') 的提示词会进输出，严格比对直接判错；判题题一律写 input() 不带提示。还有变量名一会儿 word 一会儿 w、函数名 makeForm 写成 makeform，都是整题崩掉的低级错。",
};

// ---------- 程序题：考试原题 5 道 + 输入格式变式 1 道 ----------

export const LEVEL9_PROGRAM: ProgramProblem[] = [
  {
    id: 'p9-my-sum',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '原题：my_sum 求能被 3 整除之和',
    patternId: 'function',
    tag: '判题实战 · 原题',
    prompt:
      '定义函数 my_sum(N)，返回 1 到 N 之间（包括 N）所有能被 3 整除的整数之和。主程序从键盘输入一个正整数 N，输出 my_sum(N) 的结果。',
    inputFormat: '单个数一行：第一行一个正整数 N。input() 不要带提示词。',
    sampleInput: '10',
    sampleOutput: '18',
    strictJudge: true,
    tests: [
      { input: '10', output: '18' },
      { input: '3', output: '3' },
      { input: '2', output: '0' },
      { input: '15', output: '45' },
      { input: '1', output: '0' },
      { input: '100', output: '1683' },
    ],
    starter:
      'def my_sum(N):\n    # 在这里写函数体，记得 return\n    pass\n\nn = int(input())\nprint(my_sum(n))',
    hint: '函数里遍历 1 到 N，i % 3 == 0 的累加起来 return。range 右边写 N + 1。',
    solution: `def my_sum(N):
    return sum(i for i in range(1, N + 1) if i % 3 == 0)

n = int(input())
print(my_sum(n))`,
    principleSolution: `def my_sum(N):
    s = 0
    for i in range(1, N + 1):
        if i % 3 == 0:
            s += i
    return s

n = int(input())
print(my_sum(n))`,
    steps: [
      'N=10：1 到 10 里能被 3 整除的是 3、6、9，和是 18。',
      '考试版把「累加器 + 循环 + 条件」压成 sum(生成器)：range(1, N + 1) 遍历，if i % 3 == 0 筛选，sum 求和。',
      '函数名 my_sum 照抄题目，大小写和下划线都不能改；函数里用 return 交结果，主程序 print 输出。',
    ],
    pitfalls: [
      'range 写成 range(1, N)，漏掉 N 本身（N 能被 3 整除时少加）',
      '函数里 print 不 return，主程序打印出 None',
      '函数名写成 mysum 或 mySum，和题目要求不一致',
    ],
  },
  {
    id: 'p9-dot-product',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '原题：func 两列表对应乘积和',
    patternId: 'enumerate-zip',
    tag: '判题实战 · 原题',
    prompt:
      '定义函数 func(a, b)，a、b 是两个等长列表，返回对应位置元素乘积之和（a[0]*b[0] + a[1]*b[1] + ...）。主程序输入两行整数，输出 func 的结果。',
    inputFormat:
      "逗号分隔两行：每行是逗号分隔的整数（如 1,2,3），两行个数相同。注意是逗号不是空格，split 里要写 ','。",
    sampleInput: '1,2,3\n4,5,6',
    sampleOutput: '32',
    strictJudge: true,
    tests: [
      { input: '1,2,3\n4,5,6', output: '32' },
      { input: '1,1,1\n2,3,4', output: '9' },
      { input: '5\n7', output: '35' },
      { input: '-1,2\n3,-4', output: '-11' },
      { input: '10,20,30,40\n1,2,3,4', output: '300' },
      { input: '0,5\n9,9', output: '45' },
    ],
    starter:
      'def func(a, b):\n    # 在这里写函数体，记得 return\n    pass\n\n# 读入两行逗号分隔的整数，再调用 func 输出',
    hint: "读入：list(map(int, input().split(',')))。函数里 zip(a, b) 把对应位置配成对。",
    solution: `def func(a, b):
    return sum(x * y for x, y in zip(a, b))

a = list(map(int, input().split(",")))
b = list(map(int, input().split(",")))
print(func(a, b))`,
    principleSolution: `def func(a, b):
    s = 0
    for i in range(len(a)):
        s += a[i] * b[i]
    return s

a = []
for x in input().split(","):
    a.append(int(x))
b = []
for x in input().split(","):
    b.append(int(x))
print(func(a, b))`,
    steps: [
      '样例：1*4 + 2*5 + 3*6 = 4 + 10 + 18 = 32。',
      "读入压缩在 map 一行：split(',') 按逗号切开，map(int, ...) 逐个转整数，list 装成列表。原理版是循环 append。",
      '对应乘积压缩在 zip + 生成器：zip(a, b) 依次给出 (1,4)、(2,5)、(3,6)，x * y 后 sum 求和；原理版用下标 i 同步取 a[i]、b[i]。',
    ],
    pitfalls: [
      "split() 不带参数按空格切，逗号切不开，int('1,2,3') 直接报错",
      '忘了 map(int, ...)，列表里是字符串，乘法变成字符串重复',
      '只读一行，第二行没读，func 拿到的是同一个列表',
    ],
  },
  {
    id: 'p9-make-form',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '原题：makeForm 动词第三人称',
    patternId: 'str-methods',
    tag: '判题实战 · 原题',
    prompt:
      '英语动词第三人称的变化规律：如果动词以 y 结尾，把 y 修改为 ies；如果动词以 o、ch、s、sh、x 或 z 结尾，后加 es；不规则动词 be、have 分别变为 is、has；其他情况直接加 s。注意：元音字母加 y 结尾的词（如 play、day）也按上面的规则把 y 改为 ies，不按英语里那样只加 s，判题数据按题面规则出。(1) 定义函数 makeForm(v)，输入一个动词，返回它的第三人称形式。(2) 设计程序，从键盘逐行输入英语动词，逐行输出转换结果；输入 quit 时输出「程序退出」并结束。',
    inputFormat:
      'quit 哨兵多行：每行一个动词，最后一行是 quit。每个动词输出一行，quit 输出「程序退出」后结束，quit 后面的内容不再处理。',
    sampleInput: 'make\nwalk\nquit',
    sampleOutput: 'makes\nwalks\n程序退出',
    strictJudge: true,
    tests: [
      { input: 'make\nwalk\nquit', output: 'makes\nwalks\n程序退出' },
      { input: 'be\nhave\nquit', output: 'is\nhas\n程序退出' },
      {
        input: 'study\nwatch\ngo\nquit',
        output: 'studies\nwatches\ngoes\n程序退出',
      },
      { input: 'quit', output: '程序退出' },
      {
        input: 'wash\nbuzz\nfix\nquit',
        output: 'washes\nbuzzes\nfixes\n程序退出',
      },
      {
        input: 'cry\nteach\npass\nquit',
        output: 'cries\nteaches\npasses\n程序退出',
      },
    ],
    starter:
      'def makeForm(v):\n    # 在这里写转换规则，记得 return\n    pass\n\n# 主程序：逐行读动词，quit 输出「程序退出」并结束',
    hint: '先判 be、have 两个不规则，再判 y 结尾，再判 o/ch/s/sh/x/z 结尾，最后 else 加 s。endswith 可以传一个元组一次判多个结尾。',
    solution: `def makeForm(v):
    if v == "be":
        return "is"
    if v == "have":
        return "has"
    if v.endswith("y"):
        return v[:-1] + "ies"
    if v.endswith(("o", "ch", "s", "sh", "x", "z")):
        return v + "es"
    return v + "s"

while True:
    w = input().strip()
    if w == "quit":
        print("程序退出")
        break
    print(makeForm(w))`,
    principleSolution: `def makeForm(v):
    if v == "be":
        return "is"
    elif v == "have":
        return "has"
    elif v[-1] == "y":
        return v[:-1] + "ies"
    elif v[-1] in "osxz" or v[-2:] == "ch" or v[-2:] == "sh":
        return v + "es"
    else:
        return v + "s"

while True:
    w = input().strip()
    if w == "quit":
        print("程序退出")
        break
    print(makeForm(w))`,
    steps: [
      '分支顺序：be/have 不规则先判，y 结尾把最后一个字母换成 ies（study → stud + ies），o/ch/s/sh/x/z 结尾加 es，其余加 s。',
      "考试版压缩在 endswith 传元组：v.endswith(('o', 'ch', 's', 'sh', 'x', 'z')) 一次判六种结尾；原理版用 v[-1]、v[-2:] 逐个比。",
      '题面规则怎么写就怎么实现：题目说 y 结尾改 ies，就不要自己再补元音判断之类的英语例外，判题按题面规则出数据。',
      '提交前分支覆盖自查：be、have、study、watch、make、quit 六个样例各跑一遍，每个分支都验到。',
    ],
    pitfalls: [
      'endswith 拼成 endwith：be、have、quit 照常对，普通词全崩——对错分布就是线索',
      'have 返回 had：has 才是第三人称，had 是过去式',
      '变量名不一致：读入叫 word，下面却用 w，NameError 整题崩',
      'input 带提示词，提示混进输出，严格比对判错',
      'elif 后面不写条件，或者 else 后面写了条件',
    ],
  },
  {
    id: 'p9-digit-chinese',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '原题：数字转中文',
    patternId: 'filter-chars',
    tag: '判题实战 · 原题',
    prompt:
      '输入一个正整数，把它的每一位数字转换成对应的中文数字（0→零，1→一，2→二，3→三，4→四，5→五，6→六，7→七，8→八，9→九），连起来输出。例如输入 123，输出一二三。',
    inputFormat: '字符串一行：一行数字。按字符串读，不要先转 int，否则首位的 0 会丢。',
    sampleInput: '123',
    sampleOutput: '一二三',
    strictJudge: true,
    tests: [
      { input: '123', output: '一二三' },
      { input: '9876543210', output: '九八七六五四三二一零' },
      { input: '0', output: '零' },
      { input: '100', output: '一零零' },
      { input: '2026', output: '二零二六' },
      { input: '5', output: '五' },
    ],
    hint: "准备字符串 t = '零一二三四五六七八九'，每一位字符 c 转 int 当下标，t[int(c)] 就是对应中文。",
    solution: `s = input().strip()
t = "零一二三四五六七八九"
print("".join(t[int(c)] for c in s if c.isdigit()))`,
    principleSolution: `s = input().strip()
t = "零一二三四五六七八九"
for c in s:
    if c.isdigit():
        print(t[int(c)], end="")
print()`,
    steps: [
      "输入按字符串读，每一位是字符：'1'、'2'、'3'。int(c) 把字符转成数字当下标，去 t 里取中文。",
      "考试版压缩在 join + 生成器：一行把每一位的中文拼好再打印；原理版循环 print 带 end='' 不换行，最后补一个空 print 换行。",
      'isdigit 判断字符是不是数字，拼写是 is-digit（是数字），不要写成 indigit。',
    ],
    pitfalls: [
      'isdigit 拼成 indigit，AttributeError，全部测试一起错',
      '先 int(input()) 再拆位，输入 100 这类没事，但首位是 0 就丢位；按字符串读最稳',
      'input 带提示词「请输入一个正整数:」，提示混进输出判错',
      '中文数字串顺序写错：零一二三四五六七八九，下标和数字一一对应',
    ],
  },
  {
    id: 'p9-judge-scores',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '原题：评委打分去最高最低',
    patternId: 'builtins',
    tag: '判题实战 · 原题',
    prompt:
      '给定 n 位评委对某位选手的打分（分数为 0~10 之间的浮点数），按规则计算最终得分：去除一个最高分和一个最低分（如果有多个相同的最高分或最低分，只去除一个）；计算剩余分数的平均值，结果四舍五入保留两位小数。',
    inputFormat:
      '先个数再逐行：第 1 行整数 n（3 ≤ n ≤ 10），第 2 至 n+1 行每行一个浮点数。输出一个浮点数，保留两位小数。',
    sampleInput: '5\n9.8\n9.5\n8.0\n7.5\n8.5',
    sampleOutput: '8.67',
    strictJudge: true,
    tests: [
      { input: '5\n9.8\n9.5\n8.0\n7.5\n8.5', output: '8.67' },
      { input: '3\n10\n0\n5', output: '5.00' },
      { input: '4\n9\n9\n9\n9', output: '9.00' },
      { input: '6\n8\n8\n9\n7\n10\n6', output: '8.00' },
      { input: '5\n9.5\n9.5\n8.5\n7.0\n8.0', output: '8.67' },
      { input: '10\n5\n6\n7\n8\n9\n10\n4\n3\n2\n1', output: '5.50' },
    ],
    hint: 'remove(max(scores)) 只删一个最高分，正合题意；f-string 的 :.2f 保留两位小数并补 0。',
    solution: `n = int(input())
scores = [float(input()) for _ in range(n)]
scores.remove(max(scores))
scores.remove(min(scores))
print(f"{sum(scores) / len(scores):.2f}")`,
    principleSolution: `n = int(input())
scores = []
for i in range(n):
    scores.append(float(input()))
total = sum(scores) - max(scores) - min(scores)
avg = total / (n - 2)
print(f"{avg:.2f}")`,
    steps: [
      '样例：去掉最高 9.8 和最低 7.5，剩 9.5、8.0、8.5，平均 26/3 = 8.666...，保留两位输出 8.67。',
      'remove 只删第一个匹配的元素：两个 9.5 时 remove(max) 只删一个，剩下的 9.5 还参与平均，正合「只去除一个」。',
      '读入压缩在列表推导式 [float(input()) for _ in range(n)]；原理版是循环 append。原理版用总和减最高最低再除以 n-2，结果一样。',
      ':.2f 不只四舍五入，还补尾零：平均正好 5 时输出 5.00，round 做不到补 0，严格比对会判错。',
    ],
    pitfalls: [
      '用 round(avg, 2) 输出 5.0 而不是 5.00，小数位对不齐判错',
      '把相同最高分全删掉（用列表推导式过滤），只应删一个',
      '分数按 int 读，9.8 读不进去报错；要用 float',
      '平均除以 n 而不是剩余个数，忘了已经去掉两个',
    ],
  },
  {
    id: 'p9-judge-scores-space',
    kind: 'program',
    level: 9,
    stage: '混排',
    title: '变式：评委打分（空格一行输入）',
    patternId: 'map-filter',
    tag: '判题实战 · 输入格式变体',
    prompt:
      '和评委打分原题规则相同：去除一个最高分和一个最低分（相同的只去除一个），剩余分数求平均，保留两位小数。区别只在输入格式，看清再写读入。',
    inputFormat:
      '空格分隔一行多个数：一行空格分隔的浮点数，至少 3 个，没有个数 n。先看输入格式再写读入，别照抄原题的逐行读法。',
    sampleInput: '9.8 9.5 8.0 7.5 8.5',
    sampleOutput: '8.67',
    strictJudge: true,
    tests: [
      { input: '9.8 9.5 8.0 7.5 8.5', output: '8.67' },
      { input: '10 0 5', output: '5.00' },
      { input: '8 8 9 7 10 6', output: '8.00' },
      { input: '9.5 9.5 8.5 7.0 8.0', output: '8.67' },
    ],
    hint: '一行空格分隔：list(map(float, input().split())) 一行读完，不用先读 n。',
    solution: `scores = list(map(float, input().split()))
scores.remove(max(scores))
scores.remove(min(scores))
print(f"{sum(scores) / len(scores):.2f}")`,
    principleSolution: `scores = []
for x in input().split():
    scores.append(float(x))
total = sum(scores) - max(scores) - min(scores)
avg = total / (len(scores) - 2)
print(f"{avg:.2f}")`,
    steps: [
      '算法和原题一模一样，变的只有读入：没有 n，一行 split 切开、map(float, ...) 逐个转。',
      '这就是输入格式变体：题目换个给法，照抄上一题的读入就会崩。动手前先圈出输入格式那一行。',
    ],
    pitfalls: [
      '照抄原题先读 n：第一个分数 9.8 被 int() 读会报错',
      "split(',') 按逗号切，这题是空格分隔，应该 split() 不带参数",
      'map 里写 int 不写 float，小数分数读不进去',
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
    patternId: 'list-methods',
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
    title: '找错：数字转中文',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `s = input().strip()
t = "零一二三四五六七八九"
print("".join(t[int(c)] for c in s if c.indigit()))`,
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
    title: '找错：makeForm 判断结尾',
    patternId: 'errors',
    tag: '找错题',
    prompt: '下面代码有一处错，错在哪一行？',
    code: `def makeForm(v):
    if v == "be":
        return "is"
    if v.endwith("y"):
        return v[:-1] + "ies"
    return v + "s"`,
    codeLineNumbers: true,
    options: ['第 2 行', '第 4 行', '第 5 行', '第 6 行'],
    answer: 1,
    explanation:
      '第 4 行 endwith 拼错了，正确是 endswith（ends with，以……结尾，中间有个 s）。这种错只崩普通词：be 在前面直接 return 不受影响，判题时特殊词对、普通词全错就是这个信号。',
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
    code: `def my_sum(N)
    s = 0
    for i in range(1, N + 1):
        if i % 3 == 0:
            s += i
    return s`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 3 行', '第 4 行', '第 6 行'],
    answer: 0,
    explanation:
      '第 1 行 def my_sum(N) 后面缺冒号。def、if、elif、else、for、while 这一行结尾都要加冒号，下一行缩进。缺冒号是 SyntaxError，整段代码一行都跑不了。',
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
    code: `def makeForm(v):
    return v + "s"

word = input().strip()
print(makeForm(w))`,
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
t = "零一二三四五六七八九"
print("".join(t[int(c)] for c in s if c.isdigit()))`,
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
    title: '找错：不规则动词',
    patternId: 'str-methods',
    tag: '找错题',
    prompt: '下面代码有一处错（不报错，但结果不对），错在哪一行？',
    code: `def makeForm(v):
    if v == "be":
        return "is"
    if v == "have":
        return "had"
    return v + "s"`,
    codeLineNumbers: true,
    options: ['第 2 行', '第 3 行', '第 5 行', '第 6 行'],
    answer: 2,
    explanation:
      '第 5 行 have 的第三人称是 has，不是 had。had 是 have 的过去式。这种错不报错、只错一条测试，盲判时表现为只有 have 那条不对。',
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
    if w == "quit":
        print("程序退出")
        break
    print(w)`,
    codeLineNumbers: true,
    options: ['第 1 行', '第 2 行', '第 3 行', '第 6 行'],
    answer: 1,
    explanation:
      "第 2 行 strip 后面没加括号：input().strip 拿到的是方法本身，不是去掉空格的字符串，w == 'quit' 永远不成立。方法要调用必须加 ()：input().strip()。",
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
      'remove 按值删除，只删第一个匹配的。评委打分题靠它只删一个最高分；值不存在时 remove 会报错。',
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
    patternId: 'list-methods',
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

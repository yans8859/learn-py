// Question bank and pattern library, exam level: reference solutions use
// the compressed writing style (map, comprehensions, f-strings, builtins,
// lambda sort keys) and each keeps a principle version beside it that
// expands the same logic into plain loops. Explanations walk through
// concrete numbers and name exactly which step got compressed.

import { JUDGE_PATTERN, LEVEL9_CHOICE, LEVEL9_FILL, LEVEL9_FIND_ERROR, LEVEL9_PROGRAM } from './level9';

export type Stage = '引导' | '变式' | '混排';

export interface LevelInfo {
  level: number;
  title: string;
  desc: string;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, title: '输入输出与分支', desc: 'input 是字符串、int 转换、print 的 end 和 sep、if 分段' },
  { level: 2, title: '循环与累加器', desc: 'for + range 为什么写 n+1、while、s=0 与 p=1 不能写反' },
  { level: 3, title: '拆数字、列表与字符串', desc: '%10 取尾 //10 砍尾、split 转 int、下标遍历、筛字符' },
  {
    level: 4,
    title: '计数、最值、标志位',
    desc: '计数、擂台求最值、flag + break、字典计数、素数阶乘斐波那契',
  },
  { level: 5, title: '综合混排', desc: '辗转相除、二维遍历、冒泡、函数、常见报错找错' },
  {
    level: 6,
    title: '考试写法一：压缩标配',
    desc: 'map/filter 读入、列表推导式、f-string 格式化、内置函数、sorted 的 key+lambda',
  },
  {
    level: 7,
    title: '考试写法二：方法与集合',
    desc: '切片步长、集合交并差、字符串方法、字典 items 按值排序、enumerate 与 zip',
  },
  {
    level: 8,
    title: '进阶综合',
    desc: '函数默认参数与 *args、try/except 容错、文件读写、递归、二维推导、浅拷贝与 is',
  },
  { level: 9, title: '判题实战', desc: '5 道期末原题、输入变式与航站牌挑战，另有选择、找错与填空。' },
];

export interface Pattern {
  id: string;
  level: number;
  title: string;
  oneLiner: string;
  /** 原理版：把逻辑一步步展开的基础写法 */
  code: string;
  /** 考试版：压缩写法，和原理版对照看 */
  examCode?: string;
  /** 点明压缩在哪一步 */
  compressNote?: string;
  example: string;
  steps: string[];
  pitfall: string;
}

export const PATTERNS: Pattern[] = [
  {
    id: 'symbols',
    level: 1,
    title: '符号含义速查（!=、>=、//、% 全在这）',
    oneLiner:
      '先记最易混的：= 是赋值、== 是判断等于、!= 是不等于（! 单独用不了）；>= 大于等于、<= 小于等于；// 整除、% 取余、** 乘方。',
    code: `# 一、比较（结果是 True 或 False）
# == 等于      != 不等于
# >  大于      <  小于
# >= 大于等于  <= 小于等于
print(3 == 3, 3 != 3)   # True False
print(5 >= 5, 5 <= 4)   # True False

# 二、计算
# + 加  - 减  * 乘  / 除（结果是小数）
# // 整除（只要商）  % 取余（只要余数）  ** 乘方
print(7 / 2, 7 // 2, 7 % 2, 2 ** 3)  # 3.5 3 1 8

# 三、赋值
# = 赋值；+= -= *= /= //= %= **= 是「先算再赋值」
x = 10
x += 5    # 就是 x = x + 5，x 变 15
x //= 4   # 就是 x = x // 4，x 变 3

# 四、逻辑与成员
# and 两个都真  or 有一个真  not 取反
# in 在里面  not in 不在里面  is 是同一个
print(1 < 2 and 2 < 3, not True, 3 in [1, 3])
# True False True

# 五、集合
# & 交集（都有的）  | 并集（合并去重）
# - 差集（左边独有的）  ^ 只在一边的
print({1, 2} & {2, 3}, {1, 2} | {3})  # {2} {1, 2, 3}

# 六、标点
# : 冒号（if/for/def 行尾、切片、字典键和值之间）
# , 逗号（分隔）  . 点（对象的方法，如 s.split()）
# () 小括号（调用函数、改变计算顺序）
# [] 方括号（列表、下标、切片）
# {} 大括号（字典、集合、f-string 里放变量）
# # 后面是注释，不执行
# _ 下划线（变量名里连接单词，也当临时变量）
# * 星号（乘法、把列表拆开传参、*args 收参数）
# @ 修饰器（写在 def 上一行，认得出就行）

# 七、认得出就行（考试基本不用）
# := 边算边赋值  -> 标明函数返回什么类型
# ~ << >> & | ^ 用在整数上是位运算（按二进制逐位算）
print((n := 5) + 1, 1 << 3, 8 >> 1)  # 6 8 4`,
    example: 'x = 0 时，x != 0 为什么是 False？! 是什么意思？',
    steps: [
      '! 是「不」的意思，但 Python 里 ! 不能单独用，只能和 = 连成 !=，读作「不等于」。想取反用单词 not，比如 not True 是 False。x = 0 时 x != 0 问的是「0 不等于 0」，这是假话，所以是 False。',
      '= 和 == 分清：一个 = 是赋值（把右边放进左边），两个 == 是判断相等。>= 是大于等于、<= 是小于等于，等号必须写在后面，写成 => 或 =< 会报错。比较能连写：0 <= x <= 9 就是 x 在 0 到 9 之间。',
      '/ 是真除法结果带小数，7 / 2 是 3.5；// 整除只要商，7 // 2 是 3；% 取余只要余数，7 % 2 是 1，判断奇偶看 n % 2、取最后一位看 n % 10。** 是乘方，2 ** 3 是 8；^ 不是乘方，它是集合的「只在一边」。',
      '+=、-=、*=、/=、//=、%=、**= 都是「先算再赋值」的简写：x += 1 就是 x = x + 1。Python 没有 x++ 这种写法，加一只能写 x += 1。',
      'and 两个都真才真，or 有一个真就真，not 取反。and 和 or 会短路：and 左边为假右边不算，or 左边为真右边不算。in 判断在不在里面（3 in [1, 3] 是 True），not in 是不在；is 判断是不是同一个对象，和比值的 == 不同，判断 None 写 x is None。',
      '+ 和 * 不只用来计算：字符串和列表也能用。"ab" * 3 是 "ababab"，[0] * 3 是 [0, 0, 0]，[1, 2] + [3] 是 [1, 2, 3]。集合之间：& 交集、| 并集、- 差集、^ 只在一边的。',
      '冒号 : 有四种常见位置：if、for、def 等行尾表示下面是它的地盘；切片 s[1:4] 里隔开起止；字典 {"a": 1} 里隔开键和值；f-string 的 f"{x:.2f}" 里后面是格式（保留两位小数）。lambda x: x * 2 里的冒号隔开参数和表达式。',
      '引号：单引号和双引号一样，都表示字符串；f"..." 是 f-string，大括号里放变量。反斜杠是转义：\\n 是换行、\\t 是制表符（一个大空格）、\\\\ 是一个反斜杠本身。# 后面是注释不执行；分号 ; 能把两句挤一行，但别这么写。',
      '星号 * 除了乘法还能拆包：print(*[1, 2, 3]) 把列表拆开逐个打印，def f(*args) 把多个参数收成元组；两个星号 ** 除了乘方，def f(**kw) 是把带名字的参数收成字典，认得出就行。@ 写在 def 上一行是修饰器，给函数加功能，也认得出就行。',
      '认读补充：:= 是边算边赋值，if (n := len(s)) > 3: 先把长度放进 n 再判断；-> 写在 def 后面标明返回类型，def f() -> int: 只是标注，不影响运行。&、|、^ 用在整数上是位运算（按二进制逐位算）：6 & 3 是 2、6 | 3 是 7、6 ^ 3 是 5；~ 是按位取反，~5 是 -6；<< 左移、>> 右移，1 << 3 是 8、8 >> 1 是 4。考试基本不考，见到不慌就行。',
    ],
    pitfall:
      '最常写错三个：判断相等把 == 写成 =、不等于写成 <> 或 =!（正确是 !=）、乘方写成 ^（正确是 **）。还有 >=、<= 的等号永远在后面。',
  },
  {
    id: 'io-basics',
    level: 1,
    title: '输入与输出',
    oneLiner: "input() 读进来的永远是字符串，要算数先 int() 转；print 默认换行，end='' 不换行。",
    code: `a = int(input())   # 读一行，转成整数
b = int(input())
print(a + b)       # 打印一个值
print(a, b)        # 打印多个值，中间自动加空格
print(a, b, sep="-")   # sep 决定中间用什么隔开
print(a, end=" ")  # end=" " 表示不换行，末尾加空格
print(b)`,
    example: '输入 5 和 6 两行，上面代码依次输出什么？',
    steps: [
      'input() 读到的是字符串 "5"，不是数字 5。字符串不能直接加减，所以套一层 int() 变成整数 5。',
      'print(a + b) 输出 11；print(a, b) 输出「5 6」，逗号分隔的多个值中间自动加一个空格。',
      'sep="-" 把中间的空格换成横线，输出「5-6」。',
      'print(a, end=" ") 打印 5 后不换行、只加空格，下一句 print(b) 就接在同一行，输出「5 6」。',
      '变量名只能用字母、数字和下划线，不能以数字开头、不能带横线，class、for、if 这类关键字也不能当变量名。my_num2 合法，2num 和 my-num 不合法。',
      "一行输出一串数可以用星号拆开：print(*range(1, n + 1)) 把 1 到 n 拆成一个个参数打印，中间自动加空格。星号就是「拆开逐个传进去」的意思，print(*[1, 2, 3]) 输出「1 2 3」。",
    ],
    pitfall: '忘了 int() 直接 a = input()，后面 a + b 会变成字符串拼接："5" + "6" 得到 "56"，不是 11。',
  },
  {
    id: 'eval-convert',
    level: 1,
    title: '类型转换与 eval()',
    oneLiner: 'int() 把字符串转成整数；eval("3 + 4") 把字符串当表达式算，结果是整数 7，不是字符串 "7"。',
    code: `print(int("12") + 3)      # 15：先转成整数 12，再加 3
print(eval("3 + 4"))      # 7：把 "3 + 4" 当表达式算
print(eval("3 + 4") + 1)  # 8：结果是整数，能继续算
a = int(input())          # 只读一个整数时用这个
print(a + 1)`,
    example: 'print(eval("3 + 4")) 为什么输出 7，而不是 3 + 4 或 "7"？',
    steps: [
      '引号里的 "3 + 4" 本来只是字符串，eval() 把它当 Python 表达式真正算一遍，3 + 4 的结果是整数 7，所以打印 7，没有引号。',
      '和 int() 分清：int("12") 只是把数字字符串转成整数 12；int("3 + 4") 会报错，因为 "3 + 4" 不是一个数。能算式子的是 eval()。',
      'eval() 算出的类型看表达式：eval("3 + 4") 是整数，eval("[1, 2]") 是列表。选择题看到 eval，先把引号里的式子算出来，再看类型。',
      '自己写程序读输入时，只读整数用 int(input())、读小数用 float(input())，不要写 eval(input())。',
    ],
    pitfall:
      'eval() 会把字符串当代码执行，输入里混进别的代码也会被执行，很不安全。考试选择题认得出它算什么就行，自己写判题代码别用它读输入。',
  },
  {
    id: 'branch',
    level: 1,
    title: '顺序与分支 if / elif / else',
    oneLiner: '从上往下挨个判断，命中一个就执行它下面的代码，后面的全跳过。',
    code: `score = int(input())
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 60:
    print("C")
else:
    print("D")`,
    example: '输入 85，走哪条路？',
    steps: [
      '先看 score >= 90？85 不满足，跳过 A。',
      '再看 elif score >= 80？85 满足，打印 B，整个判断结束，后面的 elif 和 else 不再看。',
      '顺序很重要：用 >= 比较分数时，较高的门槛要写在前面。如果先写 >= 60，85 会先命中 C，就错了。',
      "elif 必须带条件，else 不带条件、只能放最后兜底。写成 elif: 是语法错误；只分两种情况 if / else 就够，不用 elif。",
      "and 和 or 会短路：and 左边为假，右边根本不算，所以 x != 0 and 10 // x > 1 在 x 为 0 时不会除以 0 报错。or 左边为假才看右边，而且返回的是值本身：name or \"匿名\"，name 是空字符串时得到「匿名」，有内容时就是 name。",
      "一行版分支叫条件表达式：print(\"偶数\" if n % 2 == 0 else \"奇数\")，读法是「条件成立给前面的，不成立给后面的」。分段计费也能用 max 兜底：8 + max(0, w - 3) * 2，没超出的部分算 0。向上取整（比如每车坐 6 人要几辆）写 (n + 5) // 6：先加「每份减 1」再整除，正好整除时不多算一辆。",
    ],
    pitfall: '判断相等用两个等号 ==，一个等号 = 是赋值。if score = 90 会直接报错。',
  },
  {
    id: 'for-range',
    level: 2,
    title: 'for 循环与 range 为什么写 n+1',
    oneLiner: 'range 左闭右开：包含左边、不包含右边，想取到 n 就写 range(1, n + 1)。',
    code: `n = int(input())
s = 0
for i in range(1, n + 1):
    s += i ** 2
print(s)`,
    example: 'n = 3 时，i 依次取什么？s 怎么变？',
    steps: [
      'range(1, 4) 生成 1、2、3，没有 4。所以想让 i 取到 n，右边要写 n + 1。',
      'i=1：s = 0 + 1 = 1；i=2：s = 1 + 4 = 5；i=3：s = 5 + 9 = 14。',
      'for 每次从可迭代对象取下一个值。这里使用 range，i 每轮自动更新。',
      '冒号下面缩进的那行才是循环体，缩进没了就出循环。',
      "步长可以是负数，倒着数：range(7, 1, -2) 依次是 7、5、3，下一项正好等于右边的 1 就停，右边还是取不到。倒计时写 range(n, 0, -1)，从 n 数到 1。",
    ],
    pitfall: '写成 range(1, n) 只取到 n-1，少算最后一项，这是最常见的坑。记住「右边取不到」。',
  },
  {
    id: 'while-break',
    level: 2,
    title: 'while 循环、break 与 continue',
    oneLiner: 'while 是条件成立就一直做，自己控制停；break 立刻跳出，continue 跳过这一轮。',
    code: `i = 1
while i <= 5:
    if i == 3:
        i += 1
        continue   # 跳过打印 3
    print(i)
    i += 1`,
    example: '上面代码输出什么？',
    steps: [
      'i=1、2 正常打印；i=3 时命中 continue，先 i += 1 变成 4，再跳过 print，直接进下一轮。',
      '输出 1、2、4、5。break 则是整个循环立刻结束，后面的轮次都不做了。',
      '次数明确用 for 省事；次数不明确（比如不知道几位数）用 while。',
    ],
    pitfall: 'while 里漏写 i += 1，条件永远成立，就是死循环。写 while 先想清楚：哪一行让条件慢慢变假？',
  },
  {
    id: 'truthy-shorthand',
    level: 2,
    title: '简写写法对照：真假值与省略写法',
    oneLiner:
      '读程序题的简写就一条规矩：0、空字符串、空列表、None 是假，其他都是真。while x: 就是 while x != 0:，if not x % 2: 就是 x 是偶数。',
    code: `# 一、数字当条件：0 是假，非 0 是真
# while x:        就是 while x != 0:
# if x:           就是 if x != 0:（x 非 0 时执行）
# if not x:       就是 if x == 0:（x 是 0 时执行）
# if x % 2:       x 是奇数（余数 1，为真）
# if not x % 2:   x 是偶数（余数 0，not 取反为真）

# 二、空的是假，有内容的是真
# 假：0、""（空字符串）、[]（空列表）、None、False
# 真：其他一切，比如 1、-3、"a"、[0]、True
# if s:     字符串 s 非空时执行
# if lst:   列表 lst 非空时执行
# if not s: 字符串 s 是空的时执行

# 三、复合赋值：先算再赋值
a = 5
a += 1    # 就是 a = a + 1，a 变 6
a -= 2    # 就是 a = a - 2，a 变 4
a *= 3    # 就是 a = a * 3，a 变 12
# /=、//=、%=、**= 同理

# 四、交换两个变量，一行搞定
x, y = 3, 7
x, y = y, x   # 交换，x 变 7、y 变 3，不用临时变量

# 五、print 的 end：打印完接什么
print(1, end="")    # 不换行，下一个 print 接在后面
print(2, end=" ")   # 不换行，末尾加一个空格隔开
print(3)            # 默认 end 是换行
# 上面三句连起来输出：12 3

# 六、读程序例题（把上面全用上）
x = 10
while x:            # x 不是 0 就循环，减到 0 停
    x -= 1          # 每轮先减 1：9、8、7、6……0
    if not x % 2:   # x 是偶数时
        continue    # 跳过打印，直接下一轮
    print(x, end="")  # 只打印奇数，不换行连成一串
# 输出：97531`,
    example: 'x = 10; while x: x -= 1; if not x % 2: continue; print(x, end="") 输出什么？',
    steps: [
      '先翻译简写：while x: 是「x 不是 0 就一直循环」；x -= 1 是 x = x - 1；if not x % 2: 是「x 是偶数时」；print(x, end="") 是打印 x 不换行。翻译完再走，就清楚了。',
      '逐轮走：x 先减到 9，9 是奇数，不跳过，打印 9；减到 8，偶数，continue 跳过不打印；减到 7 打印 7；8、6、4、2、0 这些偶数全被跳过，9、7、5、3、1 这些奇数被打印。',
      'end="" 不换行，打印的数字连成一串，输出 97531。x 减到 0 时 while x: 为假，循环结束。',
      '为什么 if x % 2: 是奇数：x % 2 是 x 除以 2 的余数，奇数余 1（非 0，为真），偶数余 0（为假）。前面加 not 取反，if not x % 2: 就变成偶数时成立。',
      '真假值记全：0、0.0、空字符串 ""、空列表 []、空字典 {}、None、False 是假，其他全是真。注意 "0" 是非空字符串，为真；[0] 是装了一个 0 的列表，非空，为真。',
      '复合赋值一族：a += 1、a -= 1、a *= 2、a //= 10、a %= 10，都是「拿 a 算完再放回 a」。Python 没有 a++，加一只能写 a += 1。',
      'x, y = y, x 交换两个变量：右边先把 y、x 的值打包好，再分别放进 x、y，所以不用临时变量也不会覆盖。读程序看到它就是交换。',
      'print 默认打印完换行，end 决定打印完接什么：end="" 什么都不接（不换行、连成一串），end=" " 接一个空格（一行空格隔开输出一串数就用它），end="\\n" 就是默认的换行。',
    ],
    pitfall:
      '最易读反两个：if not x % 2: 是偶数不是奇数（not 把余数 0 取反成真）；while x: 在 x 减到 0 时停，不是减到 1 时停。还有 "0" 和 [0] 都是真，空的才假。',
  },
  {
    id: 'accumulator',
    level: 2,
    title: '累加器 s=0、累乘器 p=1',
    oneLiner: '求和初值放 0（加 0 不改变结果），求乘积初值放 1（乘 1 不改变结果），写反全错。',
    code: `s = 0          # 累加器
for i in range(1, 5):
    s += i     # s = s + i
print(s)       # 1+2+3+4 = 10

p = 1          # 累乘器
for i in range(1, 5):
    p *= i     # p = p * i
print(p)       # 1*2*3*4 = 24`,
    example: '为什么乘积初值不能是 0？',
    steps: [
      'p 从 0 开始，第一轮 p = 0 * 1 = 0，后面再乘什么都是 0，结果永远是 0。',
      'p 从 1 开始，1 * 1 = 1、1 * 2 = 2、2 * 3 = 6、6 * 4 = 24，正确。',
      '反过来求和 s 从 1 开始会多加一个 1，结果比正确答案大 1。',
    ],
    pitfall:
      '各位乘积里有一位是 0，乘积就是 0，这是对的（3×4×0×5 本来就等于 0），不用特殊处理；但 n 本身是 0 时 while 一次都不进，要看题目给不给这种情况。',
  },
  {
    id: 'input-until-zero',
    level: 2,
    title: '输入不定个数，以 0 结束',
    oneLiner: '不知道输入几个数时，用 while True 死循环 + 读到结束标志就 break。',
    code: `s = 0
while True:
    n = int(input())
    if n == 0:
        break      # 读到 0，结束，不处理它
    s += n
print(s)`,
    example: '依次输入 3、4、5、0，输出什么？',
    steps: [
      '读 3，不是 0，s = 3；读 4，s = 7；读 5，s = 12。',
      '读到 0，命中 break 跳出循环，0 不加进 s。打印 12。',
      '顺序不能反：先判断是不是结束标志，再处理数据，否则 0 也会被算进去（求和时看不出来，计数时就错了）。',
    ],
    pitfall: '结束标志也可能是 -1，看清题目。break 要写在处理数据之前。',
  },
  {
    id: 'digit-extract',
    level: 3,
    title: '%10 取尾、//10 砍尾拆数字',
    oneLiner: 'n % 10 取出最后一位，n //= 10 砍掉最后一位，循环到 n 变成 0。',
    code: `n = int(input())
s = 1
while n > 0:
    s *= n % 10    # 取出最后一位，乘进 s
    n //= 10       # 砍掉最后一位
print(s)`,
    example: '输入 34567，一步步走：',
    steps: [
      'n=34567：取尾 7，s=1×7=7，砍尾后 n=3456。',
      'n=3456：取尾 6，s=7×6=42，n=345。n=345：取尾 5，s=210，n=34。',
      'n=34：取尾 4，s=840，n=3。n=3：取尾 3，s=2520，n=0，循环停。',
      '求各位和就把 s 初值改 0、s *= 换成 s +=；数有几位就换成 count += 1。骨架不变。',
    ],
    pitfall: '写成 n /= 10 会变成小数，要用整除 //。还有一位是 0 时乘积为 0 是对的，不用改代码。',
  },
  {
    id: 'split-int',
    level: 3,
    title: '一行多个数：split 切开再逐个转 int',
    oneLiner: 'input().split() 按空格切成字符串列表，再用 for 逐个 int() 装进新列表。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
print(nums)`,
    example: '输入一行「1 5 8 12」：',
    steps: [
      'input() 读到字符串 "1 5 8 12"，.split() 按空格切成 ["1", "5", "8", "12"]，注意还是字符串。',
      'for 让 x 依次取每个字符串，int(x) 转成整数，append 塞到 nums 尾巴。',
      '四轮后 nums = [1, 5, 8, 12]，后面求和、筛选都对 nums 操作。',
      "split 还能指定分隔符：'a,b,c'.split(',') 按逗号切成 ['a', 'b', 'c']。第二个参数限次数：s.split(',', 1) 只切一次，'1,2,3'.split(',', 1) 得到 ['1', '2,3']。",
      "map 里写函数名 int，不要加括号：list(map(int, ...)) 对，list(map(int(), ...)) 错，int() 是先调用得到 0，map 拿 0 没法逐个转换。",
      "读进来之后常见三步：均值 sum(nums) / len(nums)；筛选 [x for x in nums if x > avg] 把大于均值的装成新列表；sorted(...) 排序。先读对，再算。",
    ],
    pitfall: '拼写：split 不要写成 spilt；nums = [] 的等号别漏。切完不转 int 直接求和会报错。',
  },
  {
    id: 'index-traverse',
    level: 3,
    title: '下标与两种遍历写法',
    oneLiner: '只要元素用 for x in lst；还要位置（下标）用 for i in range(len(lst))，再用 lst[i] 取。',
    code: `nums = [10, 20, 30]
for x in nums:            # 写法一：直接拿元素
    print(x)
for i in range(len(nums)):  # 写法二：拿下标
    print(i, nums[i])
print(nums[0])    # 第一个，10
print(nums[-1])   # 负下标从后数，30`,
    example: '两种写法分别输出什么？',
    steps: [
      '写法一输出 10、20、30，x 就是元素本身，简单。',
      '写法二 i 依次是 0、1、2，nums[i] 取出对应元素，输出「0 10」「1 20」「2 30」。',
      '需要改元素、比较相邻两个、按位置取数时，必须用写法二；只是求和计数用写法一。',
      '下标从 0 开始：长度 3 的列表下标是 0、1、2，没有 3。nums[-1] 是最后一个，nums[-2] 是倒数第二个。',
      "list、tuple、str 都是序列类型：有顺序、能用下标取元素、能用 len 数长度。dict 是键值对、set 是无序集合，都不能用 [0] 取元素。",
    ],
    pitfall: 'nums[3] 在长度 3 时越界报错（IndexError）。range(len(nums)) 正好生成 0 到 len-1，不会越界。',
  },
  {
    id: 'list-methods',
    level: 3,
    title: '列表增删：append / extend / insert / pop',
    oneLiner: 'append 往末尾加一个，extend 把一串逐个接进来，insert 插到指定下标，pop 取走并返回一个。',
    code: `nums = [1, 3, 4]
nums.append(5)      # [1, 3, 4, 5] 末尾加一个
nums.insert(1, 2)   # [1, 2, 3, 4, 5] 插到下标 1，后面的后移
print(len(nums))    # 5
print(nums.pop())   # 5 取走最后一个并返回它
print(nums)         # [1, 2, 3, 4]`,
    examCode: `a = [1, 2]
a.extend([3, 4])    # [1, 2, 3, 4] 逐个接进来
a.append([5])       # [1, 2, 3, 4, [5]] 整个列表当一个元素
print(a.pop(0))     # 1 取走第一个`,
    compressNote:
      '分清加一个还是接一串：append 只加一个元素，加列表就是嵌套一层；extend 把另一个列表的元素逐个接进来。',
    example: 'a = [0]，执行 a.append([1, 2]) 后 len(a) 是几？',
    steps: [
      'append 把传进来的东西整个当一个元素塞到尾巴：a = [0] 再 append([1, 2])，得到 [0, [1, 2]]，长度是 2 不是 3。取里面的数要两个下标：a[-1][0] 是 1。',
      'extend 是逐个接：[1, 2] 接上 [3, 4] 的结果是 [1, 2, 3, 4]。想把一串数接进来用 extend 或 +=，只加一个值用 append。',
      'insert(位置, 值) 插到指定下标，原来那个位置起的元素整体后移：[1, 3, 4] 插 2 到下标 1 得到 [1, 2, 3, 4]。append 只传一个值、加到末尾，别混。',
      'pop() 取走并返回最后一个元素，列表同时变短：a = [10, 20, 30]，a.pop() 返回 30，a 剩下 [10, 20]。pop(0) 取走第一个。和 append 正好相反：一个往末尾加，一个从末尾拿。',
    ],
    pitfall:
      'append、extend、insert 都直接改原列表、返回 None，写 nums = nums.append(5) 会把 nums 变成 None，直接调用、不要接返回值。只有 pop 有返回值，返回取走的那个元素，可以接住用。',
  },
  {
    id: 'reverse',
    level: 3,
    title: '字符串反转与回文',
    oneLiner: '新字符往前面拼就是反转；反转后和原串相等就是回文。s[::-1] 是简写，先懂手动版。',
    code: `s = input()
t = ""
for ch in s:
    t = ch + t     # 新字符拼到前面
print(t)
print(s == t)      # True 就是回文`,
    example: '输入 abc，t 怎么变？',
    steps: [
      "ch='a'：t = 'a' + '' = 'a'。ch='b'：t = 'b' + 'a' = 'ba'。ch='c'：t = 'c' + 'ba' = 'cba'。",
      '往前面拼得到反转；往后面拼（t = t + ch）只是原样复制。',
      '简写 s[::-1] 也能反转：切片步长 -1 表示从后往前取。考试能用，但先懂手动版，题目让写过程时不慌。',
    ],
    pitfall: "字符串不能直接改某个字符（s[0] = 'x' 报错），只能拼新字符串。",
  },
  {
    id: 'filter-chars',
    level: 3,
    title: '筛字符：逐个过，符合条件才拼上',
    oneLiner: 'for 逐个字符过一遍，用范围比较判断属于哪一类，符合就拼到 result 后面。',
    code: `s = input()
result = ""
for ch in s:
    if ("0" <= ch <= "9") or ("A" <= ch <= "F") or ("a" <= ch <= "f"):
        result += ch
print(result)`,
    example: '输入 hello123，筛十六进制字符：',
    steps: [
      "h、e、l、l、o 逐个判断：只有 e 在 a~f 范围里，拼上，result = 'e'。",
      "1、2、3 都在 0~9 范围里，依次拼上，result = 'e123'。",
      '字符比较比的是编码顺序："A" <= ch <= "F" 就是 ch 在 A 到 F 之间，连写比较 Python 允许。',
      '往后面拼顺序自然和原来一致，不用额外处理。',
      "判断字符是不是数字用 c.isdigit()：'2'.isdigit() 是 True，字母是 False。数字转中文这类题先筛出数字字符，再查表对照：t = \"零一二三四五六七八九\"，t[int(c)] 就是 c 对着的中文数字，比如 c 是 '3' 时 int(c) 是 3，t[3] 是「三」。",
      "压缩空格有个现成写法：\" \".join(s.split())。split() 不带参数按任意空白切、自动去掉首尾和连续空格，再用单个空格 join 连回去，词间就只剩一个空格。",
    ],
    pitfall:
      '数字字符 "0"~"9" 和数字 0~9 不是一回事，比较时两边都要加引号。or 连接的每个范围都要写完整，不能写成 "A" <= ch <= "F" or "a"。',
  },
  {
    id: 'sort-sorted',
    level: 3,
    title: 'sort 与 sorted 的区别',
    oneLiner: 'a.sort() 直接把 a 本身排好、不返回东西；sorted(a) 返回排好的新列表，a 不动。',
    code: `a = [50, 40, 35]
b = sorted(a)
print(a)   # [50, 40, 35]，没变
print(b)   # [35, 40, 50]，排好的新列表
a.sort()
print(a)   # [35, 40, 50]，a 本身被排好`,
    example: 'print(a.sort()) 会输出什么？',
    steps: [
      'a.sort() 只干活不交货，返回值是 None，所以 print(a.sort()) 打印 None。',
      '想直接打印排好的，用 print(sorted(a))；想把原列表排好再打印，先 a.sort() 再 print(a)。',
      '降序加参数：a.sort(reverse=True) 或 sorted(a, reverse=True)。',
    ],
    pitfall: '拼写 sort 不要写成 sirt。还有 sort 是列表的方法，字符串没有 sort。',
  },
];

PATTERNS.push(
  {
    id: 'count',
    level: 4,
    title: '计数：满足条件就 +1',
    oneLiner: 'count 从 0 开始，满足条件 count += 1；求和是 s += x，计数是 count += 1，别混。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
count = 0
for x in nums:
    if x > 0:
        count += 1
print(count)`,
    example: '输入「3 -1 5 0 2」，数正数：',
    steps: [
      'x=3 大于 0，count=1；x=-1 不满足，跳过；x=5，count=2；x=0 不大于 0，跳过；x=2，count=3。',
      '打印 3。计数加的是固定值 1，和 x 本身多大无关。',
      "数最长连续段要两个变量：run 记当前这一段多长，best 记见过的最大值。满足条件 run += 1，不满足 run 清零；每轮再 best = max(best, run)。最后一段如果到结尾还没断，best 也已经记下了，不会漏。",
      "筛选和计数很像：计数是满足就 +1，筛选是满足就装进新列表，写 [x for x in nums if x % 2 == 0] 挑出偶数，再 sorted(...) 升序排列。",
    ],
    pitfall: '写成 count += x 就变成求和了。还有条件边界：题目说「正数」是 x > 0，「非负数」才是 x >= 0。',
  },
  {
    id: 'max-min',
    level: 4,
    title: '求最大值 / 最小值：擂台法',
    oneLiner: '先拿第一个当擂主，后面谁比它大谁上位；求最小把 > 换成 <。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
m = nums[0]
for x in nums:
    if x > m:
        m = x
print(m)`,
    example: '输入「3 9 5」，m 怎么变？',
    steps: [
      '擂主先是第一个数 m=3。x=3 不大于 3，不换；x=9 大于 3，m 换成 9；x=5 不大于 9，不换。',
      '循环结束 m=9，就是最大值。',
    ],
    pitfall:
      'm 初值不要写 0：如果全是负数（比如 -3 -9 -5），最大值是 -3，写 0 会错报 0。拿 nums[0] 当初值最稳。',
  },
  {
    id: 'flag',
    level: 4,
    title: '标志位 flag + break',
    oneLiner: '先假设 flag=True，循环里找到反例就 flag=False 并 break；循环后看 flag 下结论。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
target = int(input())
flag = False
for x in nums:
    if x == target:
        flag = True
        break
if flag:
    print("找到了")
else:
    print("没找到")`,
    example: '在「3 5 8」里找 8、找 7 分别怎样？',
    steps: [
      '找 8：x=3、5 都不是，x=8 命中，flag=True 并 break，不用再往后找。打印「找到了」。',
      '找 7：全部过完没命中，flag 保持 False。打印「没找到」。',
      '同一个骨架换个条件就是判断素数（找到能整除的就 flag=False）、判断回文、判断有没有负数。先假设、找反例、最后看旗。',
    ],
    pitfall: '结论要写在循环外面。把 print 写进循环里会每轮都打印一遍。',
  },
  {
    id: 'char-count',
    level: 4,
    title: '统计字符出现次数',
    oneLiner: '和计数一个模子，只是把列表换成字符串逐字过。',
    code: `s = input()
count = 0
for ch in s:
    if ch == "a":
        count += 1
print(count)`,
    example: '输入 banana，数 a：',
    steps: [
      '逐字过 b、a、n、a、n、a：遇到 a 三次，count 从 0 加到 3。',
      '要数的字符换成输入的，就再读一行 target，判断 ch == target。',
    ],
    pitfall: "大小写敏感：'A' 和 'a' 是两个不同字符，题目没说忽略大小写就别自己转。",
  },
  {
    id: 'dict-count',
    level: 4,
    title: '字典计数 d[x] = d.get(x, 0) + 1',
    oneLiner: '字典把「东西 → 次数」配对存；get(x, 0) 表示没存过就当 0 次，再 +1 存回去。',
    code: `d = {}
for x in input().split():
    d[x] = d.get(x, 0) + 1
for k in d:
    print(k, d[k])`,
    example: '输入「1 2 1 3 2 1」：',
    steps: [
      "x='1'：d 里没有 '1'，get 给 0，存 d['1']=1。x='2'：d['2']=1。x='1'：已有 1，get 给 1，存成 2。",
      "继续：'3' 存 1，'2' 变 2，'1' 变 3。最后 d = {'1': 3, '2': 2, '3': 1}。",
      'for k in d 按第一次出现的顺序拿键，d[k] 是对应的次数。',
      '不用 get 的基础写法：先 if x in d: d[x] += 1，else: d[x] = 1。两句等价，get 是简写。',
      "get 只是查，不会把键写进字典：d = {\"A\": 2} 时 d.get(\"B\", 5) 返回 5，len(d) 还是 1。想查不到就顺便存进去，用 d.setdefault(\"B\", 5)，存完长度变 2。",
      "计数还有现成工具 Counter：from collections import Counter，d = Counter(s) 一行数完每个字符出现几次，结果就是普通字典。找第一个只出现一次的字符：先 Counter 数完，再按原顺序扫一遍，第一个 d[ch] == 1 的就是答案，一个都没有输出 -1。",
    ],
    pitfall:
      '直接写 d[x] += 1 在 x 第一次出现时会 KeyError，因为字典里还没有这个键。必须先 get 给默认值或先判断 in。',
  },
  {
    id: 'prime',
    level: 4,
    title: '判断素数',
    oneLiner: '2 到 n-1 挨个试除，能整除就不是素数，flag + break 提前停。',
    code: `n = int(input())
flag = True
for i in range(2, n):
    if n % i == 0:
        flag = False
        break
print(flag)`,
    example: 'n=9 和 n=7 分别怎样？',
    steps: [
      'n=9：i=2，9%2=1； i=3，9%3=0 能整除，flag=False，break。打印 False。',
      'n=7：i=2..6 都不能整除，flag 保持 True。打印 True。',
      'n=2 时 range(2, 2) 是空的，循环一次不进，flag=True，对的（2 是素数）。n=1 要单独排除，1 不是素数。',
    ],
    pitfall:
      'range 写到 n 就行（右边取不到，正好试到 n-1）；写 range(2, n+1) 会试到 n 自己，n % n == 0 永远成立，全判错。',
  },
  {
    id: 'factorial',
    level: 4,
    title: '阶乘',
    oneLiner: '和平方和一个模子：乘积初值 1、每轮 *= 当前数。',
    code: `n = int(input())
s = 1
for i in range(1, n + 1):
    s *= i
print(s)`,
    example: 'n=5：',
    steps: [
      's=1；i=1，s=1；i=2，s=2；i=3，s=6；i=4，s=24；i=5，s=120。',
      '5 的阶乘 1×2×3×4×5=120。累乘器初值为什么是 1，看「累加器与累乘器」那个套路。',
    ],
    pitfall: 'range 右边写 n+1 才能乘到 n 本身，漏了结果少乘一个 n。',
  },
  {
    id: 'fibonacci',
    level: 4,
    title: '斐波那契数列',
    oneLiner: 'a, b = b, a + b 一行同时更新：先算右边，再一起赋值，不用中间变量。',
    code: `n = int(input())
a, b = 1, 1
for i in range(n):
    print(a)
    a, b = b, a + b`,
    example: 'n=5，a、b 怎么滚？',
    steps: [
      '开始 a=1、b=1。打印 1，更新：a 变成旧 b=1，b 变成 1+1=2。',
      '打印 1，更新 a=2、b=3。打印 2，更新 a=3、b=5。打印 3，更新 a=5、b=8。打印 5。',
      '输出 1、1、2、3、5。关键是 a, b = b, a+b 右边先用旧值算完，再同时赋值；拆成 a = b; b = a + b 就错了，因为 a 已经被改掉。',
    ],
    pitfall: '先打印 a 再更新，顺序反了数列会错位一位。',
  },
  {
    id: 'gcd-lcm',
    level: 5,
    title: '辗转相除求最大公约数 / 最小公倍数',
    oneLiner: '不用 import math：x, y = y, x % y 一直取余缩小，y 变 0 时 x 就是最大公约数。',
    code: `a = int(input())
b = int(input())
x, y = a, b
while y:
    x, y = y, x % y
print(x)                    # 最大公约数
print(abs(a * b) // x)      # 最小公倍数 = 乘积 ÷ 最大公约数`,
    example: 'a=12、b=18：',
    steps: [
      '第 1 轮：x=18，y=12%18=12。第 2 轮：x=12，y=18%12=6。第 3 轮：x=6，y=12%6=0。',
      'y 变成 0，while y 不成立，停。x=6 就是最大公约数。',
      '原理一句话：两个数的最大公约数，等于较小数和余数的最大公约数，一直缩小到余数为 0。',
      '最小公倍数 = 12×18÷6 = 36。用整除 // 保证结果是整数。',
    ],
    pitfall:
      '最后算最小公倍数要用原来的 a、b 相乘，不能用已经被改掉的 x、y。所以一开始先把 a、b 复制给 x、y 去算。',
  },
  {
    id: 'matrix',
    level: 5,
    title: '二维列表遍历（矩阵）',
    oneLiner: '外层过每一行，内层过行里每个数；每行处理完再下一行。',
    code: `a = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
for row in a:
    s = 0
    for x in row:
        s += x
    print(s)`,
    example: '上面代码输出什么？',
    steps: [
      'row 先是 [1,2,3]，内层累加 s=6，打印 6；再 row=[4,5,6]，s 重新从 0 开始累加得 15；最后 [7,8,9] 得 24。',
      '注意 s = 0 写在外层循环里面、内层外面：每行重新清零。写到外层外面就会变成累计总和。',
      '取单个元素用两个下标：a[1][0] 是第 2 行第 1 个，就是 4。想整行打印用 print(x, end=" ") 内层不换行、外层补一个空 print() 换行。',
      "主对角线就是行列下标相同的元素：a[0][0]、a[1][1]、a[2][2]。读一行取一个：for i in range(3): s += a[i][i]，或者读入时直接取这一行的第 i 个数累加。",
    ],
    pitfall: '累加器清零的位置决定它是「每行和」还是「总和」，这是二维题最常见的错位。',
  },
  {
    id: 'bubble',
    level: 5,
    title: '交换与冒泡排序',
    oneLiner: 'a, b = b, a 一行交换；相邻比大小、大的往后换，一趟下来最大的沉到最后。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
for i in range(len(nums) - 1):
    for j in range(len(nums) - 1 - i):
        if nums[j] > nums[j + 1]:
            nums[j], nums[j + 1] = nums[j + 1], nums[j]
print(nums)`,
    example: 'nums = [5, 2, 9, 1]，第一趟发生什么？',
    steps: [
      'j=0：5 > 2，交换，得 [2, 5, 9, 1]。j=1：5 < 9，不换。j=2：9 > 1，交换，得 [2, 5, 1, 9]。最大的 9 沉到最后。',
      '一共要 len-1 趟：每趟至少把一个数放到最终位置，剩最后一个自然有序，不用再排。',
      '每趟少比一次：后面已经沉好的不用再比，所以内层是 len(nums) - 1 - i。-1 是因为 j+1 不能越界，j 最多到倒数第二个。',
    ],
    pitfall:
      '交换写成 nums[j] = nums[j+1]; nums[j+1] = nums[j] 是错的，第一句就把原值覆盖了。要么用 a, b = b, a，要么先用临时变量存。',
  },
  {
    id: 'function',
    level: 5,
    title: '函数基础 def / 参数 / return',
    oneLiner: 'def 定义、括号里是参数、return 把结果交回调用处；print 只是显示，交不回结果。',
    code: `def add(a, b):
    return a + b

x = add(3, 4)
print(x)        # 7
print(add(10, 20))  # 30`,
    example: 'add(3, 4) 发生了什么？',
    steps: [
      '调用 add(3, 4)：参数 a 拿到 3、b 拿到 4，函数里算 a + b = 7，return 把 7 交回来，赋给 x。',
      'return 和 print 的区别：return 的值能继续参与计算（x = add(3,4) + 1），print 打印完就没了，函数没写 return 时交回的是 None。',
      '函数要先定义再调用；参数个数要对上，少给多给都报错。',
      "把列表传进函数，函数里 append 会改到外面的列表，因为传进去的是同一个列表：def add(a): a.append(4)，调用后外面的 x 也多了 4。但函数里写 a = [0] 只是让局部变量 a 指向新列表，外面的 x 不受影响。改内容和换指向是两回事。",
    ],
    pitfall:
      '在函数里 print 了结果却忘了 return，调用处拿到 None，后面再计算就 TypeError。题目说「返回」就用 return，说「输出」才 print。',
  },
  {
    id: 'errors',
    level: 5,
    title: '常见报错怎么看',
    oneLiner:
      '先看报错最后一行的类型名，再看它指的第几行：NameError 拼写/未赋值，TypeError 类型不对，IndexError 下标越界，IndentationError 缩进问题。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
print(nums[0])`,
    example: '四种报错各长什么样？',
    steps: [
      "NameError: name 'num' is not defined —— 变量名写错或还没赋值，比如定义的是 nums、用的时候写成 num。",
      'TypeError: can only concatenate str to str —— 类型不对，比如字符串 + 数字，先 int() 或 str() 转换。',
      'IndexError: list index out of range —— 下标越界，长度 3 的列表用了 nums[3]。',
      'IndentationError —— 缩进对不齐：冒号下面没缩进，或同一层空格数不一样。SyntaxError 则是写法本身不对，比如漏冒号、括号不配对、num[] 这种。',
      "AttributeError 是方法名拼错：v.endwith(\"y\")、c.indigit() 都会报这个，正确拼法是 endswith（中间有 s）、isdigit（is 开头）。方法名拼错只在执行到那一行时才崩，没走到的分支照常对，所以特殊词对、普通词全错时先查方法名拼写。",
    ],
    pitfall: '报错指的行不一定是真凶：上一行漏了右括号，报错可能指到下一行。先看指的那行，再往上看一行。',
  },
);

// ---------- 考试写法专项套路（第 6-8 关） ----------
// 每个套路先给原理版（展开的循环），再给考试版（压缩写法），
// compressNote 点明压缩发生在哪一步。分界原则：能一行写完的统计/筛选/
// 排序用压缩写法；需要状态累积的（辗转相除、拆数字、标志位）还是循环骨架。

PATTERNS.push(
  {
    id: 'map-filter',
    level: 6,
    title: 'map / filter：一行读入与筛选',
    oneLiner: 'list(map(int, input().split())) 是考试读入标配：split 切开、map 逐个 int、list 装成列表。',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
print(nums)`,
    examCode: `nums = list(map(int, input().split()))
print(nums)

evens = list(filter(lambda x: x % 2 == 0, nums))
print(evens)`,
    compressNote:
      '压缩在读入：原理版三行（建空列表、逐个转、append）被 map 一步替代——map(int, ...) 就是「对每个元素执行 int()」。filter 同理，把「逐个判断、符合才 append」压成一行，判断条件写成 lambda。',
    example: '输入「1 5 8 12」，map 那行内部发生了什么？',
    steps: [
      "input().split() 先切成 ['1', '5', '8', '12']，还是字符串。",
      'map(int, [...]) 把 int 挨个作用上去，得到 1、5、8、12，但 map 本身不是列表，是个「待取的流水线」，所以外面套 list() 装成 [1, 5, 8, 12]。',
      '漏了 list() 直接 print(map(...)) 会打印一个看不懂的对象地址，考试最常见的坑。sum(map(...))、sorted(map(...)) 不用 list 也行，因为它们自己会把流水线取完。',
      'filter(lambda x: x % 2 == 0, nums)：lambda x: ... 是个没名字的小函数，filter 拿它逐个验，留下的装进 list。',
      '读一行小数把 int 换 float：list(map(float, input().split()))；读两个数拆包：a, b = map(int, input().split())，不用 list。',
      "map 是流水线，只能取一次：it = map(int, [\"2\", \"3\"])，sum(it) 取完得 5，再 list(it) 就是空列表 []。同一组数要重复用（比如先求和再求最大值），读入时就用 list(map(...)) 保存成列表。",
    ],
    pitfall:
      'map 第一个参数写函数名 int，不要加括号写 int()；加了括号是调用 int() 本身，类型就错了。还有 map/filter 结果要 list() 才能当列表用（下标、len、print）。',
  },
  {
    id: 'comprehension',
    level: 6,
    title: '列表推导式：筛选与变换一行写完',
    oneLiner: '[表达式 for 变量 in 列表 if 条件]：从右往左读——先遍历、再筛选、最后变换装进新列表。',
    code: `nums = [1, 5, 8, 12]
result = []
for x in nums:
    if x > 6:
        result.append(x * 2)
print(result)   # [16, 24]`,
    examCode: `nums = [1, 5, 8, 12]
result = [x * 2 for x in nums if x > 6]
print(result)   # [16, 24]

squares = [x ** 2 for x in range(1, 6)]
print(squares)  # [1, 4, 9, 16, 25]

flat = [x for row in [[1, 2], [3, 4]] for x in row]
print(flat)     # [1, 2, 3, 4]，嵌套一层：外层 for 写前面`,
    compressNote:
      '压缩在建列表：原理版「建空列表 + for + if + append」四步，推导式把四步写进一个方括号。读法固定：先看 for 遍历谁，再看 if 留谁，最后看最左边对留下的做什么。',
    example: '[x * 2 for x in nums if x > 6]，nums = [1, 5, 8, 12] 怎么走？',
    steps: [
      'for x in nums：x 依次 1、5、8、12。',
      'if x > 6：1、5 被筛掉，8、12 留下。',
      '最左边的 x * 2 对留下的算：16、24，装成 [16, 24]。',
      '不要 if 就是纯变换：[x ** 2 for x in range(1, 6)] 得平方列表。条件里还能带 and/or。',
      '嵌套推导式两个 for：左边的 for 是外层，和写双重循环的顺序一致。矩阵摊平、生成乘法表都靠它。',
      '计数也能压：len([x for x in nums if x > 0]) 数正数；sum(1 for x in nums if x > 0) 是生成器写法，不建列表更省。',
    ],
    pitfall:
      '顺序别写反：[for x in nums x] 是错的，表达式必须在最左边。还有推导式里变量 x 只在推导式内部有效，外面用 x 还是旧值。',
  },
  {
    id: 'fstring-format',
    level: 6,
    title: 'f-string 格式化：小数位、对齐、百分号',
    oneLiner:
      'f"{avg:.1f}" 保留一位小数；:.2f 两位；:>5 右对齐占 5 格；:.1% 变百分号。冒号后面是格式说明。',
    code: `avg = 6.5
print(round(avg, 1))          # 6.5
name = "小明"
print(name + ": " + str(avg))  # 拼接要自己转 str`,
    examCode: `avg = 6.5
print(f"{avg:.1f}")        # 6.5
print(f"{avg:.2f}")        # 6.50，末尾补 0
print(f"{0.856:.1%}")      # 85.6%
print(f"{5:>3}")           # '  5' 右对齐
print(f"{5:<3}|")          # '5  |' 左对齐
print(f"{5:03d}")          # 005 补零
name = "小明"
print(f"{name}: {avg:.1f}")  # 小明: 6.5
print("%.1f" % avg)        # 老式 % 格式化，选择题认得就行`,
    compressNote:
      '压缩在输出：round + str 拼接被 f-string 一步替代，而且 round(6.5, 1) 打印 6.5 没问题，但 round(6.50 的均值是整数时) 会打印 31.0，:.2f 能保证末尾补 0 到两位——题目要求保留几位小数，f-string 是唯一稳的写法。',
    example: 'avg = 31.0，round(avg, 2) 和 f"{avg:.2f}" 差在哪？',
    steps: [
      'round(31.0, 2) 还是数字 31.0，打印出来是 31.0，只有一位小数，题目要两位就扣分。',
      'f"{31.0:.2f}" 直接生成字符串 \'31.00\'，位数严格按要求。',
      '格式说明读法：冒号后 .2 是保留两位，f 是定点小数；% 是乘 100 再加百分号；>3 是总宽 3 格右对齐（表格对齐用）；03d 是整数补零到 3 位（编号、时间用）。',
      '大括号里能放任意表达式：f"{a + b}"、f"{len(nums)}"、f"{max(nums):.1f}" 都行。',
      '老式写法 "%.1f" % avg 和 f-string 等价，选择题见到认得；自己写用 f-string。',
    ],
    pitfall: 'f 不能漏："{avg:.1f}" 没 f 就是原样打印大括号。还有 :.1f 的点别漏，:1f 是宽度 1 不是小数位。',
  },
  {
    id: 'builtins',
    level: 6,
    title: '内置函数：sum / max / min / len / sorted',
    oneLiner:
      '累加循环 = sum()，擂台求最值 = max()/min()，计数 = len()，排序 = sorted()。原理懂了，考试直接用。',
    code: `nums = [1, 5, 8, 12]
s = 0
for x in nums:
    s += x
mx = nums[0]
for x in nums:
    if x > mx:
        mx = x
print(s, mx)   # 26 12`,
    examCode: `nums = [1, 5, 8, 12]
print(sum(nums))          # 26
print(max(nums), min(nums))  # 12 1
print(len(nums))          # 4
print(sum(nums) / len(nums))  # 6.5 均值
print(sorted(nums, reverse=True))  # [12, 8, 5, 1] 降序
print(abs(-5), round(3.14159, 2))  # 5 3.14`,
    compressNote:
      '压缩在统计：累加器循环压成 sum，擂台法压成 max/min。原理版是理解它们内部在干什么，考试写压缩版——但题目明确说「不用内置函数」或让写过程时，要能切回原理版。',
    example: '均值为什么写 sum(nums) / len(nums) 而不是 //？',
    steps: [
      'sum 内部就是 s=0 逐个加；max 内部就是擂台法，初值拿第一个，所以全负数也对。',
      '均值用真除法 / 得到小数 6.5；// 是整除只给 6。题目要保留小数就配 f-string：f"{sum(nums)/len(nums):.1f}"。',
      'sorted(nums) 返回新列表不动原列表；nums.sort() 原地排。降序都加 reverse=True。',
      'max/min 还能比字符串（按编码顺序）、带 key 比长度：max(words, key=len) 找最长的词。',
      '空列表 sum 是 0、len 是 0，但 max/min 会报错 ValueError，判空先 if nums:。',
      "删掉列表里指定的值用 remove：scores.remove(max(scores)) 只删第一个匹配的最高分，有两个相同最高分也只删一个，正好符合评委打分「只去除一个」的规则。值不存在时 remove 会报错，删之前先确认在不在。",
    ],
    pitfall:
      '变量名别叫 sum、max、list，会把内置函数遮住，后面再用 sum() 就报错。还有 sorted 返回新列表，写 nums = sorted(nums) 才接得住。',
  },
  {
    id: 'sort-key-lambda',
    level: 6,
    title: 'sorted 的 key + lambda：按什么排',
    oneLiner:
      'sorted(列表, key=lambda x: 排序依据)：lambda 告诉它每个元素拿什么去比大小，reverse=True 降序。',
    code: `words = ["banana", "fig", "apple"]
# 原理：冒泡时比较条件换成 len(words[j]) > len(words[j+1])
for i in range(len(words) - 1):
    for j in range(len(words) - 1 - i):
        if len(words[j]) > len(words[j + 1]):
            words[j], words[j + 1] = words[j + 1], words[j]
print(words)   # ['fig', 'apple', 'banana']`,
    examCode: `words = ["banana", "fig", "apple"]
print(sorted(words, key=lambda w: len(w)))
# ['fig', 'apple', 'banana'] 按长度升序

scores = [("小明", 90), ("小红", 85), ("小刚", 90)]
print(sorted(scores, key=lambda x: -x[1]))
# 按分数降序：负号翻转方向；同分保持原顺序（稳定排序）

print(sorted(scores, key=lambda x: (-x[1], x[0])))
# 多关键字：先分数降序，同分再按名字升序，key 返回元组逐个比`,
    compressNote:
      '压缩在排序：冒泡骨架不用再手写，sorted 内部排好；你只需要用 lambda 说清「按什么排」。lambda x: x[1] 就是临时小函数，输入一个元素、返回它的排序依据。',
    example: '同分时谁在前面？如果还需要按姓名升序，应该怎样写排序键？',
    steps: [
      "x 是每个元组，比如 ('小明', 90)，x[1] 是分数 90。key=lambda x: x[1] 就是按分数升序。",
      '用 key=lambda x: x[1] 配合 reverse=True，或直接用 key=lambda x: -x[1]，同分时都会保留原顺序。先升序排序再用 [::-1] 整体翻转，才会颠倒同分者的次序。',
      '多关键字 key 返回元组 (-x[1], x[0])：先比第一项，分不出再比第二项，和手写比较的逻辑一样。',
      '按绝对值排 key=abs，按长度排 key=len，现成函数不用 lambda。',
      '字典按值排序：sorted(d.items(), key=lambda x: x[1])，x 是 (键, 值) 元组。',
    ],
    pitfall:
      'key 后面写函数本身，不要加括号调用：key=len 对，key=len() 错。lambda 里只能写一个表达式，不能写 if 语句（条件表达式 x if 条件 else y 可以）。',
  },
  {
    id: 'slice-adv',
    level: 7,
    title: '切片进阶：步长、负下标、取前几名',
    oneLiner: 's[起:止:步长] 左闭右开；s[::-1] 反转，s[::2] 隔一个取一个，sorted(...)[:3] 取前三名。',
    code: `s = "abcdef"
t = ""
for ch in s:
    t = ch + t
print(t)   # fedcba 手动反转`,
    examCode: `s = "abcdef"
print(s[::-1])    # fedcba
print(s[::2])     # ace 隔一个取一个
print(s[1:4])     # bcd 左闭右开
print(s[-3:])     # def 最后三个
print(s[:-1])     # abcde 去掉最后一个
nums = [50, 40, 35, 20, 10]
print(sorted(nums, reverse=True)[:3])  # [50, 40, 35] 前三名
print(nums[:])    # 复制一份新列表`,
    compressNote:
      '压缩在取段：手动反转的循环压成 [::-1]。切片三个位置是 起:止:步长，省略就是默认（起默认头、止默认尾、步长默认 1），负步长从后往前走。',
    example: "s = 'abcdef'，s[1:4]、s[-3:]、s[::2] 各是什么？",
    steps: [
      '下标：a=0、b=1、c=2、d=3、e=4、f=5；负下标从后数 f=-1、e=-2、d=-3。',
      "s[1:4] 取下标 1、2、3（右边的 4 取不到）→ 'bcd'。",
      "s[-3:] 从倒数第三个取到尾 → 'def'；s[:-1] 取到倒数第二个为止 → 'abcde'。",
      "s[::2] 步长 2：下标 0、2、4 → 'ace'。步长 -1 且起止省略就是整个反转。",
      '切片越界不报错：s[0:100] 还是整个 s。这点和下标 s[100] 报错不同，选择题常考。',
      '列表切片返回新列表：nums[:] 是浅拷贝，改副本不影响原列表。',
    ],
    pitfall:
      '切片右边取不到，和 range 一个规矩。还有 s[3:1] 步长为正时是空串，想倒着取要写负步长 s[3:1:-1]。',
  },
  {
    id: 'set-ops',
    level: 7,
    title: '集合：去重、交并差、in 判断',
    oneLiner: 'set() 自动去重；& 交集、| 并集、- 差集；x in s 判断在不在，集合查得快。',
    code: `nums = [1, 2, 2, 3, 1]
result = []
for x in nums:
    if x not in result:
        result.append(x)
print(result)   # [1, 2, 3] 手动去重保序`,
    examCode: `nums = [1, 2, 2, 3, 1]
print(len(set(nums)))        # 3 不同值的个数
print(sorted(set(nums)))     # [1, 2, 3] 去重后排序
a = {1, 2, 3}
b = {2, 3, 4}
print(sorted(a & b))   # [2, 3] 交集：都有的
print(sorted(a | b))   # [1, 2, 3, 4] 并集：合起来去重
print(sorted(a - b))   # [1] 差集：a 有 b 没有
print(2 in a)          # True`,
    compressNote:
      '压缩在去重和集合运算：手动「不在结果里才 append」压成 set()。但集合无序，打印顺序不保证，要稳定输出就 sorted(set(...))；要保首次出现顺序就用原理版或 list(dict.fromkeys(nums))。',
    example: '两组选课名单求都选了的人，用什么？',
    steps: [
      'a & b 只留两边都有的，就是交集；a | b 合并去重是并集；a - b 是 a 独有的。',
      '空集合写 set()，写 {} 是空字典，这是选择题经典坑。',
      '集合元素不能重复、没有下标：s[0] 报错。要取元素先转 list 或 sorted。',
      '判断重复出现：len(set(nums)) < len(nums) 说明有重复。',
      '字符串去重：len(set(s)) 是不同字符个数。',
      "^ 是对称差：只在其中一个集合里有的元素。a = {1, 2, 3}，b = {3, 4}，a ^ b 是 {1, 2, 4}，两边都有的 3 被去掉。四个符号分清：& 交集、| 并集、- 差集、^ 对称差。",
      "集合增删三个方法：s.add(7) 加入一个元素，重复加大小不变；s.discard(9) 删掉 9，不存在也不报错；s.remove(9) 删不存在的会报错。不确定元素在不在时用 discard 更稳。",
    ],
    pitfall:
      '集合打印顺序不稳定，判题比对输出时别直接 print(set(...))，先 sorted。还有集合元素必须可哈希，列表不能直接放进集合。',
  },
  {
    id: 'str-methods',
    level: 7,
    title: '字符串方法全家桶',
    oneLiner:
      'split 切、join 连、replace 换、count 数、find 找、strip 去空白、upper/lower 变大小写——都返回新字符串，原串不动。',
    code: `s = "hello world"
count = 0
for ch in s:
    if ch == "l":
        count += 1
print(count)   # 3 手动计数`,
    examCode: `s = "  Hello World  "
print(s.strip())            # Hello World 去两端空白
print(s.strip().lower())    # hello world
print("a,b,c".split(","))   # ['a', 'b', 'c']
print("-".join(["a", "b", "c"]))  # a-b-c
print("hello".replace("l", "L"))  # heLLo
print("hello".count("l"))   # 2
print("hello".find("l"))    # 2 第一次出现的位置
print("hello".find("x"))    # -1 找不到返回 -1
print("hello".startswith("he"), "hello".endswith("lo"))  # True True
print(" ".join(map(str, [1, 2, 3])))  # 1 2 3 数字列表转一行`,
    compressNote:
      '压缩在逐字处理：计数、查找、替换的循环都被方法替代。最重要的一条：字符串不可变，所有方法都返回新串，s.strip() 不接住结果等于白调用——必须 s = s.strip()。',
    example: "s = ' hello '，执行 s.strip() 后 print(s) 是什么？",
    steps: [
      "还是 ' hello '，带空格。因为 strip 返回新字符串，没赋值就丢了。要 s = s.strip()。",
      "split() 不带参数按任意空白切并去掉空串；split(',') 按逗号切，连续逗号会切出空字符串，区别常考。",
      "join 是连接符在前：'-'.join(列表)，列表里必须是字符串，数字先 map(str, ...)。",
      'find 找不到返回 -1 不报错；index 找不到报错 ValueError。要容错用 find，要严格用 index。',
      "count 数的是不重叠出现次数：'aaa'.count('aa') 是 1 不是 2。",
      '方法可以链式调用：s.strip().lower().split() 从左往右一步步变。',
      "isalpha() 和 isdigit() 是整串判断：每个字符都是字母 isalpha() 才 True，\"abc123\".isalpha() 是 False；每个字符都是数字 isdigit() 才 True。筛字符时先想清楚要留字母还是数字，别用反。",
      "endswith 和 startswith 还能传元组，一次判多个结尾：v.endswith((\"o\", \"ch\", \"s\", \"sh\", \"x\", \"z\"))，以其中任何一个结尾都是 True。makeForm 判断加 es 的结尾就靠这一句。",
      "方法名不加括号拿到的是方法本身，不是结果：w = input().strip 没加 ()，w 不是字符串，后面 w == \"quit\" 永远不成立。调用方法必须加 ()：input().strip()。",
    ],
    pitfall:
      'join 的主语是连接符不是列表，写反就报错。replace 返回新串同样要接住。upper/lower 也不改原串。',
  },
  {
    id: 'dict-adv',
    level: 7,
    title: '字典进阶：items 遍历、按值排序、找最值',
    oneLiner:
      'for k, v in d.items() 键值一起拿；按值排序 sorted(d.items(), key=lambda x: x[1])；找最高分 max(d, key=d.get)。',
    code: `d = {"小明": 90, "小红": 85, "小刚": 95}
best = ""
best_score = -1
for k in d:
    if d[k] > best_score:
        best_score = d[k]
        best = k
print(best, best_score)   # 小刚 95 擂台法找最高分`,
    examCode: `d = {"小明": 90, "小红": 85, "小刚": 95}
for k, v in d.items():
    print(k, v)
print(sorted(d.items(), key=lambda x: -x[1]))
# [('小刚', 95), ('小明', 90), ('小红', 85)] 按分数降序
print(max(d, key=d.get))       # 小刚：按值找键
print(sum(d.values()) / len(d))  # 90.0 平均分
print(list(d.keys()), list(d.values()))`,
    compressNote:
      '压缩在遍历和找最值：for k in d 再 d[k] 取值，压成 items() 拆包 k, v 一起拿；擂台找最高分压成 max(d, key=d.get)——遍历键、按 d.get(键) 的值比大小。',
    example: 'max(d, key=d.get) 里 max 遍历的是什么、比的是什么？',
    steps: [
      "max 遍历字典拿到的是键：'小明'、'小红'、'小刚'。",
      'key=d.get 表示每个键拿 d.get(键) 也就是分数去比，分数最大的键胜出，返回键本身。',
      'items() 给的是 (键, 值) 元组列表，for k, v in ... 是元组拆包；sorted 它就是按元组排，key=lambda x: x[1] 改成按值排。',
      'keys()/values()/items() 返回的不是列表，要下标或 print 成列表样子就套 list()。',
      '计数还是 d[x] = d.get(x, 0) + 1；词频统计完按次数降序输出就是 sorted(d.items(), key=lambda x: -x[1])。',
    ],
    pitfall:
      'max(d) 不带 key 比的是键本身（字符串按编码），不是值。还有遍历字典时不能边遍历边增删键，会报错，先 list(d.keys()) 再改。',
  },
  {
    id: 'enumerate-zip',
    level: 7,
    title: 'enumerate 带下标、zip 并行遍历、元组拆包',
    oneLiner: 'for i, x in enumerate(nums, 1) 下标和值一起拿；zip(a, b) 两个列表并排走；a, b = b, a 交换。',
    code: `names = ["小明", "小红", "小刚"]
for i in range(len(names)):
    print(i + 1, names[i])   # 下标遍历，手动 +1`,
    examCode: `names = ["小明", "小红", "小刚"]
scores = [90, 85, 95]
for i, name in enumerate(names, 1):
    print(i, name)          # 1 小明 / 2 小红 / 3 小刚
for name, score in zip(names, scores):
    print(name, score)      # 并行遍历配对
a, b = 1, 2
a, b = b, a                 # 交换，不用中间变量
print(a, b)                 # 2 1
x, *rest = [1, 2, 3, 4]     # 星号拆包：x=1, rest=[2,3,4]
print(x, rest)`,
    compressNote:
      '压缩在下标管理：range(len(...)) 再 nums[i] 取值，压成 enumerate 直接给 (下标, 值)；两个列表同下标配对压成 zip。拆包本质是右边先算成元组再同时赋值，所以交换不用临时变量。',
    example: 'enumerate(names, 1) 的 1 是什么意思？zip 长度不一样会怎样？',
    steps: [
      'enumerate 第二个参数是起始编号，默认 0；排名从 1 开始就写 1。',
      "zip 按最短的停：zip([1,2,3], ['a','b']) 只配两对，多的丢掉，不报错。",
      '拆包个数要对上：a, b = [1, 2, 3] 报错；用星号 a, *b = [1,2,3] 让 b 收走剩下的。',
      '函数返回多个值就是返回元组：return mx, mn，调用处 mx, mn = f() 拆包接。',
      'for k, v in d.items() 也是拆包，每个元素是 (键, 值) 元组。',
    ],
    pitfall:
      'enumerate 忘写起始值排名从 0 开始，差一位。zip 截断不报错，数据对不齐时悄悄少输出，检查两边长度。',
  },
);

PATTERNS.push(
  {
    id: 'func-adv',
    level: 8,
    title: '函数进阶：默认参数、关键字参数、*args、多返回值',
    oneLiner: 'def f(a, b=10) 默认值；f(b=5, a=1) 按名字传；*args 收任意多个；return x, y 返回元组拆包接。',
    code: `def add(a, b):
    return a + b

print(add(3, 4))   # 位置参数：按顺序对号`,
    examCode: `def greet(name, msg="你好"):
    return f"{msg}, {name}"

print(greet("小明"))            # 你好, 小明 用默认值
print(greet("小明", msg="早上好"))  # 关键字参数按名字传

def total(*args):
    return sum(args)   # args 是元组，收任意多个

print(total(1, 2, 3), total(5))  # 6 5

def stats(nums):
    return max(nums), min(nums)   # 返回元组

mx, mn = stats([3, 9, 5])   # 拆包接
print(mx, mn)               # 9 3`,
    compressNote:
      '这节不是压缩是扩展：默认参数让调用少传参，*args 让一个函数吃任意个数，多返回值免得用全局变量往外带结果。考试选择题爱考传参方式和作用域。',
    example: 'def f(a, b=10)，调用 f(5)、f(5, 20)、f(b=20, a=5) 各是什么？',
    steps: [
      'f(5)：a=5，b 用默认 10。f(5, 20)：a=5、b=20 按位置。f(b=20, a=5)：按名字对号，顺序无所谓。',
      '默认参数必须写在普通参数后面：def f(b=10, a) 是语法错误。',
      '*args 把多出来的位置参数收成元组；函数里当元组用，sum(args)、for x in args 都行。调用时 f(*[1,2,3]) 是反过来把列表拆开传。',
      '局部变量只在函数里活：函数里赋值的 x 和外面的 x 是两个。想改外面的要先 global x 声明；只读外面的不用声明。',
      '默认参数的坑：默认值是列表时 def f(a=[]) 多次调用共用同一个列表，考试选择题经典坑，实际写用 None 占位。',
    ],
    pitfall:
      '位置参数不能写在关键字参数后面：f(a=1, 2) 语法错误。还有函数里没 global 就给同名变量赋值，外面的值不会变。',
  },
  {
    id: 'try-except',
    level: 8,
    title: '异常处理 try / except：输入容错',
    oneLiner:
      'try 里放可能出错的代码，except 接住指定错误继续跑；ValueError 管转换失败，ZeroDivisionError 管除零。',
    code: `s = input()
# 原理：先检查再转换，检查不全还是会崩
if s.isdigit():
    n = int(s)
    print(n)
else:
    print("不是数字")`,
    examCode: `while True:
    s = input()
    try:
        n = int(s)
        break          # 转成功才跳出
    except ValueError:
        print("输入的不是整数，再试一次")

try:
    print(10 // n)
except ZeroDivisionError:
    print("不能除以 0")
finally:
    print("结束")      # finally 无论如何都执行`,
    compressNote:
      '这节是容错不是压缩：原理版先检查（isdigit）挡不住负数、小数点这些情况；try/except 是先做、出错再接，覆盖所有转换失败。输入容错题的标准骨架是 while True + try + break。',
    example: '输入 abc、再输入 0、再输入 5，上面循环怎么走？',
    steps: [
      "输入 abc：int('abc') 抛 ValueError，跳到 except 打印提示，循环继续，不 break。",
      '输入 0：int 成功 n=0，break 跳出。下面 10 // 0 抛 ZeroDivisionError，被第二个 except 接住，finally 照样打印「结束」。',
      'except 后面写错误类型只接那一种；except: 不写类型全接，但会把真 bug 也吞掉，考试写具体类型。',
      'try 里出错那行之后的代码不执行，直接跳 except；else 块是没出错才执行，finally 是都执行。',
      '常见配对：int/float 转换失败 ValueError，除零 ZeroDivisionError，下标越界 IndexError，字典没键 KeyError，名字没定义 NameError，文件不存在 FileNotFoundError。',
    ],
    pitfall:
      'except 顺序：具体的写前面，Exception 写最后，写反了具体的永远轮不到。还有 try 范围别太大，只包可能出错的那几行。',
  },
  {
    id: 'traceback',
    level: 8,
    title: '看报错三步（traceback）：只看最后一行',
    oneLiner:
      '程序崩了会刷一串 traceback（回溯），不用从头读：只看最后一行（报错名 + 原因）和它指的行号。SyntaxError 写法错、NameError 名字没定义、TypeError 类型不对、ValueError 值转不动、IndexError 下标越界。',
    code: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(sum(num) / len(nums))
              ^^^
NameError: name 'num' is not defined. Did you mean: 'nums'?`,
    example: '上面这串报错，错在哪一行、是什么错？',
    steps: [
      '第一步，只看最后一行：冒号前面是报错名（NameError），后面是原因（name \'num\' is not defined，名字 num 没定义）。它还顺手给了候选：Did you mean: \'nums\'?——是不是想写 nums？照着改就对了。',
      '第二步，看行号：File "main.py", line 2 说崩在第 2 行，下面贴出那行代码，^^^ 指着出事的位置 num。先去那一行找，找不到再往上看一行。',
      '第三步，按报错名照着改（下面五种）。改完再跑一次：一次只修最后一行报的那个，修好可能露出下一个，正常。',
      'SyntaxError: expected \':\' —— 写法本身错，程序一行都没跑。最常见是 if / for / while / def 那行行尾漏冒号；还有括号不配对、中文标点混进来。补上冒号、配平括号。注意它指的行可能是下一行：上一行漏了右括号，报错会指到下一行。',
      'NameError: name \'num\' is not defined —— 名字没定义：拼写和定义时对不上，或还没赋值就用。Did you mean 给的候选先看，多半就是它。方法名拼错不是这个，是 AttributeError（endwith、indigit 那种），见第 5 关「常见报错怎么看」。',
      'TypeError: can only concatenate str (not "int") to str —— 类型不对：n = input() 拿到的是字符串，n + 1 字符串加数字不行。改成 n = int(input())。一看到 TypeError，先想 input() 是不是忘了转。',
      'ValueError: invalid literal for int() with base 10: \'abc\' —— 类型没错，是内容转不动：int() 转不了 abc。查输入格式对不对；想让程序接住它继续跑，用上一篇的 try/except 接 ValueError。',
      'IndexError: list index out of range —— 下标越界：长度 3 的列表 a 只有 a[0]、a[1]、a[2]，range(4) 最后取到 a[3] 就崩。改成 range(len(a))，或直接 for x in a 不用下标。',
      '在函数里崩的，traceback 会有好几层 File：从下往上看，最后一层是真正崩的那行，上面几层是「谁调用了它」。还是只看最后一行 + 最后一层行号。',
    ],
    pitfall:
      '别从第一行读起，也别只看行号不看报错名：行号告诉你在哪，报错名告诉你为什么。还有报错指的行不一定是真凶——漏括号指下一行、变量在前面赋错了值，都会指到后面才崩的那行。',
  },
  {
    id: 'file-io',
    level: 8,
    title: '文件读写：open / with / readlines',
    oneLiner:
      "with open('data.txt') as f: 自动关文件；read() 全读、readlines() 按行成列表；'w' 写会清空、'a' 追加。",
    code: `f = open("data.txt", "w")
f.write("hello\\n")
f.close()          # 忘了 close 数据可能没落盘
f = open("data.txt")
print(f.read())
f.close()`,
    examCode: `with open("data.txt", "w") as f:
    f.write("hello world\\n")
    f.write("hello python\\n")
# 出了 with 自动关闭

with open("data.txt") as f:
    lines = f.readlines()   # ['hello world\\n', 'hello python\\n']
for line in lines:
    print(line.strip())     # strip 去掉行尾换行

with open("data.txt") as f:
    text = f.read()         # 整个文件一个字符串
print(text.count("hello"))  # 2`,
    compressNote:
      "压缩在资源管理：手动 open/close 压成 with，块结束自动关，中间报错也关。模式记三样：'r' 读（默认，文件不存在报错）、'w' 写（清空重写）、'a' 追加（接在后面）。",
    example: '统计文件里每个单词出现次数，骨架是什么？',
    steps: [
      'with open(...) as f: read() 拿全文，split() 切单词，字典计数 d[w] = d.get(w, 0) + 1，最后 sorted(d.items(), key=lambda x: -x[1]) 按次数降序。',
      'readlines() 每行带行尾 \\n，处理前 strip()；逐行读 for line in f: 也可以，大文件更省内存。',
      'write 只接受字符串，写数字先 str() 或 f-string；writelines(列表) 一次写多行，但不会自动加换行。',
      "中文文件加 encoding='utf-8'：open('data.txt', encoding='utf-8')，不加在某些系统上乱码或报错。",
      "刷题空间里文件是虚拟的：先 'w' 写进去，再 'r' 读回来，流程和真文件一样。",
    ],
    pitfall:
      "'w' 模式打开瞬间就清空文件，写错文件名原文件就没了。还有 read() 读完指针到尾，再 read() 是空串，要重新打开。",
  },
  {
    id: 'recursion',
    level: 8,
    title: '递归：自己调用自己，先找出口',
    oneLiner:
      '递归 = 出口条件 + 把大问题缩小一号调用自己。阶乘 fact(n) = n * fact(n-1)，fact(1) = 1 是出口。',
    code: `n = 5
s = 1
for i in range(1, n + 1):
    s *= i
print(s)   # 120 循环版阶乘`,
    examCode: `def fact(n):
    if n <= 1:          # 出口：最小情况直接给答案
        return 1
    return n * fact(n - 1)   # 缩小一号调用自己

print(fact(5))   # 120

def fib(n):
    if n <= 2:
        return 1
    return fib(n - 1) + fib(n - 2)

print(fib(6))    # 8`,
    compressNote:
      '递归不是压缩是换思路：循环是自底向上累积，递归是自顶向下拆问题。能用循环的考试优先循环（快、不爆栈），递归理解出口和回溯过程，应付选择题和读程序题。',
    example: 'fact(5) 展开是什么样？',
    steps: [
      'fact(5) = 5 * fact(4) = 5 * 4 * fact(3) = 5 * 4 * 3 * fact(2) = 5 * 4 * 3 * 2 * fact(1)。',
      'fact(1) 命中出口 return 1，然后逐层乘回去：2、6、24、120。',
      '没有出口或出口到不了，就是无限递归，报 RecursionError。写递归先写出口，再写缩小。',
      'fib 递归每层拆两个，n 大了指数爆炸：fib(40) 就要算上亿次。循环版斐波那契快得多，这也是为什么前面学 a, b = b, a + b。',
      '读递归程序题的方法：从最小的 n 往上算，fact(1)=1、fact(2)=2、fact(3)=6，一层层推。',
    ],
    pitfall:
      '出口条件写 n == 1 时 fact(0) 会一路减到负数到不了出口；写 n <= 1 更稳。还有忘了 return 只 print，上一层拿到 None。',
  },
  {
    id: 'matrix-comp',
    level: 8,
    title: '二维列表与推导式：矩阵转置',
    oneLiner: '矩阵是列表套列表；转置就是行列互换，[[row[i] for row in a] for i in range(列数)] 一行搞定。',
    code: `a = [[1, 2, 3], [4, 5, 6]]
# 原理：双重循环转置
t = []
for i in range(3):
    new_row = []
    for row in a:
        new_row.append(row[i])
    t.append(new_row)
print(t)   # [[1, 4], [2, 5], [3, 6]]`,
    examCode: `a = [[1, 2, 3], [4, 5, 6]]
t = [[row[i] for row in a] for i in range(3)]
print(t)   # [[1, 4], [2, 5], [3, 6]]

print([sum(row) for row in a])        # [6, 15] 每行和
print(sum(sum(row) for row in a))     # 21 总和
flat = [x for row in a for x in row]
print(flat)   # [1, 2, 3, 4, 5, 6] 摊平`,
    compressNote:
      '压缩在双重循环：外层 for i、内层 for row 的转置，压成嵌套推导式——外层推导式生成每一行，内层收集这一列。读嵌套推导式还是从 for 往右读：先 range(3) 定列，再遍历每行取第 i 个。',
    example: 'a 是 2 行 3 列，转置后几行几列？t[0] 是怎么来的？',
    steps: [
      '转置行列互换：2×3 变 3×2。t 的第 0 行是 a 的第 0 列 [1, 4]。',
      '内层 [row[i] for row in a]：i=0 时遍历两行取 row[0]，得 [1, 4]；i=1 得 [2, 5]；i=2 得 [3, 6]。',
      '每行求和 [sum(row) for row in a] 是推导式加内置函数的组合，考试高频。',
      '读矩阵输入：[list(map(int, input().split())) for _ in range(n)] 一行读 n 行。',
      '建矩阵别用 [[0] * 3] * 2，三行是同一个列表的引用，改一行全变；用 [[0] * 3 for _ in range(2)]。',
    ],
    pitfall: '[[0]*3]*2 是浅拷贝坑，和 copy-is 那节一个道理。转置时 range 写列数不是行数，写反形状就错。',
  },
  {
    id: 'copy-is',
    level: 8,
    title: '浅拷贝的坑与 is / == 的区别',
    oneLiner:
      'b = a 是贴标签不是复制，改 b 就是改 a；真复制用 a[:] 或 a.copy()。== 比值，is 比是不是同一个对象。',
    code: `a = [1, 2, 3]
b = a          # 不是复制，是同一个列表多贴个标签
b.append(4)
print(a)       # [1, 2, 3, 4] a 也变了！`,
    examCode: `a = [1, 2, 3]
b = a[:]       # 切片复制新列表
c = a.copy()   # 同样是复制
b.append(4)
print(a, b)    # [1, 2, 3] [1, 2, 3, 4] 互不影响

x = [1, 2]
y = [1, 2]
print(x == y)  # True 值相等
print(x is y)  # False 不是同一个对象
print(x is x)  # True
n = None
print(n is None)   # 判断 None 用 is，不用 ==`,
    compressNote:
      '这节是避坑：赋值 = 对列表/字典/集合是引用（贴标签），对数字/字符串看起来像复制是因为它们不可变。浅拷贝只复制最外层，嵌套列表的内层还是共享的。',
    example: 'a = [[1, 2], [3, 4]]，b = a[: ]，b[0].append(9)，a 变不变？',
    steps: [
      '变。a[:] 只复制外层列表，内层 [1, 2] 还是同一个对象，b[0] 和 a[0] 指向同一处，append 两边都看得见。这叫浅拷贝。',
      '彻底复制要深拷贝 copy.deepcopy，考试一般只考浅拷贝这一层，知道坑在哪就行。',
      '== 比较内容，is 比较身份（是不是同一个对象）。判断 None、True、False 用 is，其余用 ==。',
      '小整数和短字符串 Python 会缓存，256 is 256 是 True、1000 is 1000 可能 False，选择题别拿 is 比数字值。',
      '函数传列表也是引用：函数里 append 会改到外面的列表；想不改就传 a[:] 副本。',
    ],
    pitfall:
      'b = a 后改 b 影响 a，是最常见的「莫名其妙」bug。还有 sorted(a) 不动 a、a.sort() 动 a，也和引用有关。',
  },
);

// 第 9 关套路：判题系统避坑（内容在 level9.ts，和原题放一起）
PATTERNS.push(JUDGE_PATTERN);

// 给前面关卡的套路补考试版对照（原理版在各自 code 里）
const PATTERN_EXAM: Record<string, { examCode: string; compressNote: string }> = {
  accumulator: {
    examCode: `print(sum(range(1, 5)))   # 10 累加压成 sum
import math
print(math.prod(range(1, 5)))  # 24 累乘（认得即可）`,
    compressNote:
      '压缩在累加：s=0 循环加压成 sum()。累乘没有常用内置（math.prod 认得就行），阶乘这类还是循环骨架。',
  },
  'split-int': {
    examCode: `nums = list(map(int, input().split()))
print(nums)`,
    compressNote:
      '压缩在读入：split 切开后逐个 int 的循环，压成 map(int, ...) 一步。考试读一行整数就写这一句。',
  },
  reverse: {
    examCode: `s = input()
print(s[::-1])
print(s == s[::-1])   # True 就是回文`,
    compressNote: '压缩在反转：往前拼的循环压成切片 [::-1]。回文判断一行 s == s[::-1]。',
  },
  'filter-chars': {
    examCode: `s = input()
result = "".join(ch for ch in s
                 if ("0" <= ch <= "9") or ("A" <= ch <= "F") or ("a" <= ch <= "f"))
print(result)`,
    compressNote:
      '压缩在筛选拼接：逐字判断拼字符串的循环，压成生成器加 join。join 把筛出的字符一次连起来，比 += 逐个拼更规范。',
  },
  'sort-sorted': {
    examCode: `a = [50, 40, 35]
print(sorted(a, reverse=True))   # [50, 40, 35] 降序新列表
print(sorted(a)[:2])             # [35, 40] 最小的两个`,
    compressNote: '考试版多用 sorted 加 reverse 和切片组合：排序、取前几名一行写完，不动原列表。',
  },
  count: {
    examCode: `nums = list(map(int, input().split()))
print(len([x for x in nums if x > 0]))   # 数正数
print(sum(1 for x in nums if x > 0))     # 同样计数，不建列表`,
    compressNote:
      '压缩在计数：count 循环压成推导式加 len，或 sum(1 for ...)——每个满足条件的贡献 1，加起来就是个数。',
  },
  'max-min': {
    examCode: `nums = list(map(int, input().split()))
print(max(nums))
print(min(nums))`,
    compressNote: '压缩在擂台法：max/min 内部就是拿第一个当擂主逐个比。原理懂了考试直接用。',
  },
  'char-count': {
    examCode: `s = input()
print(s.count("a"))`,
    compressNote: '压缩在逐字计数：count 方法一行。注意 count 数不重叠次数，大小写敏感。',
  },
  'dict-count': {
    examCode: `d = {}
for x in input().split():
    d[x] = d.get(x, 0) + 1
for k, v in d.items():
    print(k, v)`,
    compressNote: '压缩在遍历：for k in d 再 d[k] 取值，压成 items() 拆包 k、v 一起拿。计数骨架不变。',
  },
  matrix: {
    examCode: `a = [list(map(int, input().split())) for _ in range(3)]
for row in a:
    print(sum(row))`,
    compressNote: '压缩在读入和求和：逐行 split 转 int 压成推导式加 map，每行累加压成 sum(row)。',
  },
  bubble: {
    examCode: `nums = list(map(int, input().split()))
print(sorted(nums))   # 题目没要求手写冒泡时，sorted 一行`,
    compressNote:
      '分界：题目明确说用冒泡就手写骨架；没说就 sorted。冒泡的价值是理解排序原理和应付读程序题。',
  },
};
for (const pattern of PATTERNS) {
  const exam = PATTERN_EXAM[pattern.id];
  if (exam && !pattern.examCode) {
    pattern.examCode = exam.examCode;
    pattern.compressNote = exam.compressNote;
  }
}

// ---------- problems ----------

export interface TestCase {
  input: string;
  output: string;
}

export interface VariantData {
  sampleInput: string;
  sampleOutput: string;
  tests: TestCase[];
}

interface ProblemBase {
  id: string;
  level: number;
  stage: Stage;
  title: string;
  patternId: string;
  /** 题型标签，如「判题实战 · 原题」「找错题」「默写填空」 */
  tag?: string;
  /** 选做题：保留 id 和进度，但不计入必做进度与关卡星级 */
  optional?: boolean;
}

export interface ChoiceProblem extends ProblemBase {
  kind: 'choice';
  prompt: string;
  code?: string;
  /** 找错题给代码加行号，选项选第几行 */
  codeLineNumbers?: boolean;
  options: string[];
  answer: number;
  explanation: string;
  /** 方法名默写填空：有此字段时不用选项，改为输入框默写 */
  fillAnswer?: string;
}

export interface ProgramProblem extends ProblemBase {
  kind: 'program';
  prompt: string;
  /** 输入格式说明，题面里写清（单个数/逗号分隔/quit 哨兵等） */
  inputFormat?: string;
  /** 严格判题：逐字符比对 + 学习档/模拟档（盲判）双档 */
  strictJudge?: boolean;
  sampleInput: string;
  sampleOutput: string;
  tests: TestCase[];
  starter?: string;
  hint: string;
  /** 考试版参考解法（压缩写法） */
  solution: string;
  /** 原理版对照：同一逻辑展开成基础循环 */
  principleSolution?: string;
  steps: string[];
  pitfalls: string[];
  variant?: (seed: number) => VariantData;
}

export type Problem = ChoiceProblem | ProgramProblem;

// Seeded RNG so a redo variant is stable within one sitting but changes
// numbers from the original (and from the previous redo).
function rng(seed: number) {
  let s = (seed * 2654435761) % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
function ri(rand: () => number, min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1));
}
function pick<T>(rand: () => number, arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)] as T;
}
function pyRound1(x: number): string {
  const scaled = x * 10;
  const floor = Math.floor(scaled);
  const diff = scaled - floor;
  let r: number;
  if (diff < 0.5 - 1e-9) r = floor;
  else if (diff > 0.5 + 1e-9) r = floor + 1;
  else r = floor % 2 === 0 ? floor : floor + 1;
  return (r / 10).toFixed(1);
}

const CHOICE: ChoiceProblem[] = [
  {
    id: 'c-io-type',
    kind: 'choice',
    level: 1,
    stage: '引导',
    title: 'input() 读进来的是什么类型',
    patternId: 'io-basics',
    prompt: '执行 a = input()，用户输入 5，这时 a 是什么？',
    options: ['整数 5', '字符串 "5"', '小数 5.0', '列表 [5]'],
    answer: 1,
    explanation:
      'input() 读进来的永远是字符串，哪怕输入的是数字。想算数要套 int()：a = int(input())。这一步漏了，后面 a + b 会变成字符串拼接。',
  },
  {
    id: 'c-io-int',
    kind: 'choice',
    level: 1,
    stage: '引导',
    title: 'int() 转换后相加',
    patternId: 'io-basics',
    prompt: '下面代码输出什么？',
    code: `print(int("12") + 3)`,
    options: ['123', '15', '"12" + 3 报错', '12'],
    answer: 1,
    explanation:
      'int("12") 把字符串 "12" 转成整数 12，再 + 3 得 15。如果不转，"12" + 3 是字符串加数字，直接 TypeError。',
  },
  {
    id: 'c-print-end',
    kind: 'choice',
    level: 1,
    stage: '引导',
    title: 'end 不换行、sep 分隔',
    patternId: 'io-basics',
    prompt: '下面代码输出什么？',
    code: `print(1, end=" ")
print(2)
print(3, 4, sep="-")`,
    options: ['1 2 然后换行 3-4', '1、2、3-4 各占一行', '1 2 3-4 全在一行', '12 然后换行 3 4'],
    answer: 0,
    explanation:
      'print(1, end=" ") 打印 1 后不换行只加空格，print(2) 接在同一行得「1 2」并换行。print(3, 4, sep="-") 中间用横线隔开，输出「3-4」。',
  },
  {
    id: 'c-branch',
    kind: 'choice',
    level: 1,
    stage: '引导',
    title: 'elif 从上往下判断',
    patternId: 'branch',
    prompt: 'score = 85 时下面代码输出什么？',
    code: `score = 85
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 60:
    print("C")
else:
    print("D")`,
    options: ['A', 'B', 'C', 'B 和 C 都输出'],
    answer: 1,
    explanation:
      '85 不满足 >=90，满足 >=80，打印 B 后整个判断结束，后面的 elif 不再看。命中一个就走，不会连着输出。',
  },
  {
    id: 'c-var-name',
    kind: 'choice',
    level: 1,
    stage: '变式',
    title: '变量名哪个合法',
    patternId: 'io-basics',
    prompt: '下面哪个变量名是合法的？',
    options: ['2num', 'my-num', 'my_num2', 'class'],
    answer: 2,
    explanation:
      '变量名只能用字母、数字、下划线，不能数字开头（2num 不行），不能带横线（my-num 会被当成减法），class 是关键字不能用。my_num2 合法。',
  },
  {
    id: 'c-eval',
    kind: 'choice',
    level: 1,
    stage: '变式',
    title: 'eval() 是干什么的',
    patternId: 'eval-convert',
    prompt: 'print(eval("3 + 4")) 输出什么？',
    options: ['3 + 4', '7', '"7"', '报错'],
    answer: 1,
    explanation:
      'eval 对给定的表达式求值，3 + 4 的结果为整数 7。只读取整数时用 int(input())，不要对不可信的输入使用 eval。',
  },
  {
    id: 'c-seq-type',
    kind: 'choice',
    level: 1,
    stage: '变式',
    title: '哪些是序列类型',
    patternId: 'index-traverse',
    prompt: '下面哪一组全是序列类型（能用下标取元素、能用 len 数长度）？',
    options: ['int、float、bool', 'list、tuple、str', 'dict、set、int', 'list、set、str'],
    answer: 1,
    explanation:
      'list（列表）、tuple（元组）、str（字符串）都是序列：有顺序、能用 [0] 取、能 len()。dict 是键值对，没有下标顺序那套。',
  },
  {
    id: 'c-div-mod',
    kind: 'choice',
    level: 1,
    stage: '变式',
    title: '// 整除和 % 取余',
    patternId: 'digit-extract',
    prompt: 'print(17 // 5, 17 % 5) 输出什么？',
    options: ['3.4 2', '3 2', '2 3', '3 3'],
    answer: 1,
    explanation:
      '17 ÷ 5 商 3 余 2。// 是整除取商（3），% 是取余数（2）。拆数字时 %10 取尾、//10 砍尾就是靠它俩。',
  },
  {
    id: 'c-range',
    kind: 'choice',
    level: 2,
    stage: '引导',
    title: 'range(1, 5) 包含哪些数',
    patternId: 'for-range',
    prompt: 'for i in range(1, 5) 时，i 依次取哪些值？',
    options: ['1、2、3、4、5', '1、2、3、4', '0、1、2、3、4', '5、4、3、2、1'],
    answer: 1,
    explanation:
      'range 左闭右开：包含左边 1，不包含右边 5，所以是 1、2、3、4。想取到 n 就写 range(1, n + 1)。',
  },
  {
    id: 'c-for-trace',
    kind: 'choice',
    level: 2,
    stage: '引导',
    title: '累加循环走一遍',
    patternId: 'accumulator',
    prompt: '下面代码输出什么？',
    code: `s = 0
for i in range(1, 4):
    s += i
print(s)`,
    options: ['3', '6', '10', '0'],
    answer: 1,
    explanation: 'i 依次 1、2、3：s=0+1=1，s=1+2=3，s=3+3=6。range(1,4) 取不到 4，所以不是 10。',
  },
  {
    id: 'c-acc-init',
    kind: 'choice',
    level: 2,
    stage: '引导',
    title: '累乘器初值为什么是 1',
    patternId: 'accumulator',
    prompt: '求 1×2×3×4，下面哪段是对的？',
    options: ['s = 0，每轮 s *= i', 's = 1，每轮 s *= i', 's = 0，每轮 s += i', 's = 1，每轮 s += i'],
    answer: 1,
    explanation:
      '求乘积初值放 1：1×1=1、×2=2、×3=6、×4=24。初值放 0 的话第一轮就变 0，后面乘什么都是 0。求和才放 0。',
  },
  {
    id: 'c-while-missing',
    kind: 'choice',
    level: 2,
    stage: '变式',
    title: '找错：死循环',
    patternId: 'while-break',
    prompt: '下面代码有什么问题？',
    code: `i = 1
while i <= 3:
    print(i)`,
    options: ['没问题，输出 1、2、3', '死循环，一直打印 1', '只打印一次 1', '语法错误'],
    answer: 1,
    explanation:
      '循环里没有 i += 1，i 永远是 1，条件 i <= 3 永远成立，死循环。写 while 先想：哪一行让条件慢慢变假？',
  },
  {
    id: 'c-break-continue',
    kind: 'choice',
    level: 2,
    stage: '变式',
    title: 'break 和 continue',
    patternId: 'while-break',
    prompt: '下面代码输出什么？',
    code: `for i in range(1, 7):
    if i == 3:
        continue
    if i == 5:
        break
    print(i)`,
    options: ['1、2、4', '1、2、3、4', '1、2、4、5、6', '1、2'],
    answer: 0,
    explanation: 'i=3 时 continue 跳过打印；i=5 时 break 整个循环结束，5、6 都不打印。输出 1、2、4。',
  },
  {
    id: 'c-sort-sorted',
    kind: 'choice',
    level: 3,
    stage: '引导',
    title: 'a.sort() 的返回值',
    patternId: 'sort-sorted',
    prompt: 'a = [3, 1, 2]，print(a.sort()) 输出什么？',
    options: ['[1, 2, 3]', 'None', '[3, 1, 2]', '报错'],
    answer: 1,
    explanation:
      'a.sort() 把 a 本身排好，但不返回东西（返回 None），所以打印 None。想直接打印排好的用 print(sorted(a))。',
  },
  {
    id: 'c-index',
    kind: 'choice',
    level: 3,
    stage: '引导',
    title: '负下标取最后一个',
    patternId: 'index-traverse',
    prompt: 'nums = [10, 20, 30]，print(nums[-1], nums[0]) 输出什么？',
    options: ['10 30', '30 10', '30 30', '报错，下标不能是负数'],
    answer: 1,
    explanation: 'nums[0] 是第一个 10；负下标从后数，nums[-1] 是最后一个 30。所以输出「30 10」。',
  },
  {
    id: 'c-split-type',
    kind: 'choice',
    level: 3,
    stage: '变式',
    title: 'split() 切完是什么',
    patternId: 'split-int',
    prompt: 's = "1 5 8"，print(s.split()) 输出什么？',
    options: ['[1, 5, 8]', "['1', '5', '8']", '"158"', '报错'],
    answer: 1,
    explanation:
      "split 按空格切开，得到字符串列表 ['1', '5', '8']，每个还是字符串。要算数还得逐个 int() 转，这就是 split 转 int 套路的第二步。",
  },
  {
    id: 'c-slice',
    kind: 'choice',
    level: 3,
    stage: '变式',
    title: 's[::-1] 是什么',
    patternId: 'reverse',
    prompt: 's = "abcde"，print(s[::-1]) 输出什么？',
    options: ['abcde', 'edcba', 'e', '报错'],
    answer: 1,
    explanation:
      '切片 [::-1] 步长 -1，从后往前取，得到反转的 edcba。手动版是逐字往前面拼 t = ch + t，效果一样。',
  },
  {
    id: 'c-str-compare',
    kind: 'choice',
    level: 3,
    stage: '变式',
    title: '字符范围判断',
    patternId: 'filter-chars',
    prompt: 'ch = "G" 时，("A" <= ch <= "F") 的结果是什么？',
    options: ['True', 'False', '报错，字符不能比大小', '"G"'],
    answer: 1,
    explanation:
      '字符按编码顺序比：G 排在 F 后面，不在 A~F 范围里，所以 False。筛十六进制字符就是靠这种范围判断，G~Z 都要被筛掉。',
  },
  {
    id: 'c-len-append',
    kind: 'choice',
    level: 3,
    stage: '变式',
    title: 'append 后长度变多少',
    patternId: 'list-methods',
    prompt: '下面代码输出什么？',
    code: `nums = []
nums.append(5)
nums.append(8)
print(len(nums), nums)`,
    options: ['2 [5, 8]', '0 []', '2 [8, 5]', '报错'],
    answer: 0,
    explanation: 'append 把元素塞到列表尾巴：先塞 5 再塞 8，nums = [5, 8]，len 是 2。',
  },
  {
    id: 'c-count-vs-sum',
    kind: 'choice',
    level: 4,
    stage: '引导',
    title: '计数和求和别混',
    patternId: 'count',
    prompt: '要数 nums 里有几个正数，循环里应该写哪句？',
    options: ['count += x', 'count += 1', 'count = x', 'count *= 1'],
    answer: 1,
    explanation:
      '计数加固定值 1：满足一次就 +1，和 x 多大无关。count += x 是求和，数出来的是总和不是个数。',
  },
  {
    id: 'c-flag',
    kind: 'choice',
    level: 4,
    stage: '引导',
    title: '标志位 flag 的作用',
    patternId: 'flag',
    prompt: '判断素数时先写 flag = True，循环里找到能整除的数就 flag = False 并 break。这样写的好处是？',
    options: [
      '让程序跑得更快，没别的作用',
      '先假设是素数，找到反例就推翻，循环后看 flag 下结论',
      'flag 是 Python 的关键字，必须这么写',
      '不写 flag 循环会死循环',
    ],
    answer: 1,
    explanation:
      '标志位骨架：先假设成立，循环找反例，找到就改旗并 break，循环结束后看旗。查找、回文判断都是同一个骨架。',
  },
  {
    id: 'c-max-init',
    kind: 'choice',
    level: 4,
    stage: '变式',
    title: '求最大值初值放什么',
    patternId: 'max-min',
    prompt: '要用循环求任意非空整数列表 nums 的最大值，整数大小没有限制。哪种初值总能保证结果正确？',
    options: ['m = 0', 'm = nums[0]', 'm = 100', 'm = -100'],
    answer: 1,
    explanation:
      '用列表中的第一个数初始化，后续只在遇到更大值时更新。以 [-3, -9, -5] 为例，m 从 -3 开始，最终仍为 -3。若初值为 0，会错误地输出 0。任何固定常数都可能大于所有输入。',
  },
  {
    id: 'c-dict-get',
    kind: 'choice',
    level: 4,
    stage: '变式',
    title: 'd.get(x, 0) 是什么意思',
    patternId: 'dict-count',
    prompt: 'd = {"a": 2}，print(d.get("b", 0)) 输出什么？',
    options: ['报错，字典里没有 b', '0', 'None', '2'],
    answer: 1,
    explanation:
      'get(键, 默认值)：字典里有这个键就给存的值，没有就给默认值 0，不报错。所以字典计数写 d[x] = d.get(x, 0) + 1，第一次出现也安全。',
  },
  {
    id: 'c-fib-trace',
    kind: 'choice',
    level: 4,
    stage: '变式',
    title: 'a, b = b, a + b 走一轮',
    patternId: 'fibonacci',
    prompt: 'a, b = 2, 3，执行 a, b = b, a + b 后，a 和 b 分别是多少？',
    options: ['a=3, b=5', 'a=3, b=6', 'a=2, b=5', 'a=5, b=3'],
    answer: 0,
    explanation:
      '右边先用旧值算：b=3，a+b=2+3=5，再同时赋值，a=3、b=5。拆成 a = b; b = a + b 就错了，因为算 b 时 a 已经变成 3，得 b=6。',
  },
  {
    id: 'c-swap',
    kind: 'choice',
    level: 5,
    stage: '引导',
    title: '交换两个变量',
    patternId: 'bubble',
    prompt: 'a, b = 5, 2，执行 a, b = b, a 后输出 a, b 是？',
    options: ['5 2', '2 5', '2 2', '5 5'],
    answer: 1,
    explanation:
      'a, b = b, a 右边先算好 (2, 5) 再同时赋值，交换成功。写成 a = b; b = a 会让两个都变成 2，因为 a 的原值被覆盖了。',
  },
  {
    id: 'c-return-print',
    kind: 'choice',
    level: 5,
    stage: '引导',
    title: 'return 与输出的区别',
    patternId: 'function',
    prompt: '下面代码输出什么？',
    code: `def add(a, b):
    print(a + b)

x = add(3, 4)
print(x)`,
    options: ['7 然后 7', '7 然后 None', '只输出 None', '报错'],
    answer: 1,
    explanation:
      '函数里 print 了 7，但没写 return，交回调用处的是 None，所以 x 是 None，第二行打印 None。题目说「返回」要用 return a + b。',
  },
  {
    id: 'c-bubble-passes',
    kind: 'choice',
    level: 5,
    stage: '变式',
    title: '冒泡为什么跑 n-1 趟',
    patternId: 'bubble',
    prompt: '5 个数冒泡排序，外层循环为什么是 range(len(nums) - 1)（跑 4 趟）？',
    options: [
      '随便写的，跑几趟都行',
      '每趟至少把一个数放到最终位置，剩最后一个自然有序',
      '因为下标从 0 开始',
      '跑 5 趟会报错',
    ],
    answer: 1,
    explanation:
      '每趟把当前最大的沉到它该在的位置。4 趟放好 4 个数，剩最后一个不用排自然在最前面。内层每趟少比一次，是因为后面沉好的不用再比。',
  },
  {
    id: 'c-error-name',
    kind: 'choice',
    level: 5,
    stage: '变式',
    title: '找错：NameError',
    patternId: 'errors',
    prompt: '输入一行 3 5 8 后，这段代码运行会怎样？',
    code: `nums = []
for x in input().split():
    nums.append(int(x))
print(num)`,
    options: ['TypeError', 'NameError', 'IndexError', '不报错'],
    answer: 1,
    explanation:
      '定义的是 nums，打印时写成 num，这个名字没赋值过，NameError。看到 NameError 先查拼写和大小写。',
  },
  {
    id: 'c-error-type',
    kind: 'choice',
    level: 5,
    stage: '变式',
    title: '找错：TypeError',
    patternId: 'errors',
    prompt: 'a = input() 后用户输入 5，执行 print(a + 1) 会怎样？',
    options: ['输出 6', '输出 51', 'TypeError 报错', '输出 5'],
    answer: 2,
    explanation:
      'input() 读到的是字符串 "5"，字符串 + 数字类型不对，TypeError。要先 a = int(input()) 转成整数。',
  },
  {
    id: 'c-error-index',
    kind: 'choice',
    level: 5,
    stage: '变式',
    title: '找错：IndexError',
    patternId: 'errors',
    prompt: 'nums = [10, 20, 30]，print(nums[3]) 会怎样？',
    options: ['输出 30', '输出 None', 'IndexError 下标越界', '输出 0'],
    answer: 2,
    explanation: '长度 3 的列表下标是 0、1、2，没有 3，IndexError。最后一个是 nums[2] 或 nums[-1]。',
  },
  {
    id: 'c-error-indent',
    kind: 'choice',
    level: 5,
    stage: '变式',
    title: '找错：IndentationError',
    patternId: 'errors',
    prompt: '下面代码有什么问题？',
    code: `for i in range(3):
print(i)`,
    options: ['没问题，输出 0、1、2', '缩进错误：冒号下面的代码要缩进', 'range 写错了', 'print 拼写错了'],
    answer: 1,
    explanation:
      'for 冒号下面的循环体必须缩进（多 4 个空格）。print(i) 没缩进，IndentationError。缩进就是 Python 分代码块的方式。',
  },
];

const PROGRAM: ProgramProblem[] = [
  {
    id: 'p-two-sum',
    kind: 'program',
    level: 1,
    stage: '引导',
    title: '两数之和',
    patternId: 'io-basics',
    prompt: '输入两个整数（各占一行），输出它们的和。',
    sampleInput: '5\n6',
    sampleOutput: '11',
    tests: [
      { input: '5\n6', output: '11' },
      { input: '-3\n10', output: '7' },
      { input: '100\n250', output: '350' },
    ],
    hint: 'input() 读到的是字符串，套 int() 转成整数再相加。',
    solution: `a = int(input())   # 读第一个数，转成整数
b = int(input())   # 读第二个数
print(a + b)       # 输出和`,
    steps: [
      '第 1、2 行：各读一行，int() 转成整数。漏了 int() 的话 "5" + "6" 会拼成 "56"。',
      '第 3 行：打印 a + b。输入 5、6 输出 11。',
    ],
    pitfalls: ['忘了 int()，输出变成两个数字拼在一起', '只读了一次 input()'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const a = ri(rand, -50, 200);
        const b = ri(rand, -50, 200);
        return { input: `${a}\n${b}`, output: String(a + b) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-odd-even',
    kind: 'program',
    level: 1,
    stage: '引导',
    title: '判断奇偶',
    patternId: 'branch',
    prompt: '输入一个整数，偶数输出「偶数」，奇数输出「奇数」。',
    sampleInput: '7',
    sampleOutput: '奇数',
    tests: [
      { input: '7', output: '奇数' },
      { input: '10', output: '偶数' },
      { input: '0', output: '偶数' },
    ],
    hint: 'n % 2 是除以 2 的余数：余数 0 是偶数，余数 1 是奇数。',
    solution: `n = int(input())
if n % 2 == 0:     # 余数为 0，能被 2 整除
    print("偶数")
else:
    print("奇数")`,
    steps: [
      'n=7：7 % 2 = 1，不等于 0，走 else 打印「奇数」。',
      'n=10：10 % 2 = 0，打印「偶数」。0 % 2 = 0，所以 0 是偶数。',
    ],
    pitfalls: ['判断相等写成一个等号 n % 2 = 0', '输出文字和题目不一致（多了空格或标点）'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 0, 999);
        return { input: String(n), output: n % 2 === 0 ? '偶数' : '奇数' };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-grade',
    kind: 'program',
    level: 1,
    stage: '变式',
    title: '成绩分段',
    patternId: 'branch',
    prompt: '输入一个分数（0~100 的整数）：90 分及以上输出 A，80~89 输出 B，60~79 输出 C，60 以下输出 D。',
    sampleInput: '85',
    sampleOutput: 'B',
    tests: [
      { input: '85', output: 'B' },
      { input: '92', output: 'A' },
      { input: '60', output: 'C' },
      { input: '45', output: 'D' },
    ],
    hint: '从高往低判断：先 >= 90，再 >= 80，再 >= 60，最后 else。',
    solution: `score = int(input())
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 60:
    print("C")
else:
    print("D")`,
    steps: [
      '85：不满足 >=90，满足 >=80，打印 B，后面不再判断。',
      '顺序从高到低：先写 >=60 的话，85 会先命中 C，就错了。',
      '边界 60 满足 >=60，打印 C；45 全部不满足，走 else 打印 D。',
    ],
    pitfalls: ['判断顺序写反，先写低分段', '边界写成 > 90，90 分被错判成 B'],
    variant: (seed) => {
      const rand = rng(seed);
      const grade = (s: number) => (s >= 90 ? 'A' : s >= 80 ? 'B' : s >= 60 ? 'C' : 'D');
      const mk = () => {
        const s = ri(rand, 30, 100);
        return { input: String(s), output: grade(s) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-sum-n',
    kind: 'program',
    level: 2,
    stage: '引导',
    title: '1 到 n 求和',
    patternId: 'for-range',
    prompt: '输入非负整数 n，输出 1 + 2 + ... + n 的和。n 为 0 时输出 0。',
    sampleInput: '10',
    sampleOutput: '55',
    tests: [
      { input: '10', output: '55' },
      { input: '1', output: '1' },
      { input: '100', output: '5050' },
    ],
    hint: '累加器 s = 0，for i in range(1, n + 1) 每轮 s += i。注意 range 右边写 n + 1。',
    solution: `n = int(input())
s = 0                    # 累加器从 0 开始
for i in range(1, n + 1):  # i 取 1 到 n，右边写 n+1
    s += i
print(s)`,
    steps: [
      'n=10：i 依次 1 到 10，s 一路累加 1、3、6、10……最后 55。',
      'range(1, n + 1) 才能取到 n；写 range(1, n) 只加到 9，结果 45，少最后一项。',
    ],
    pitfalls: [
      'range 右边写 n 不是 n + 1，少加最后一项',
      's 初值写 1，结果多 1',
      'print 写进循环里，打印一串中间结果',
    ],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 2, 60);
        return { input: String(n), output: String((n * (n + 1)) / 2) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-countdown',
    kind: 'program',
    level: 2,
    stage: '引导',
    title: '倒计时输出',
    patternId: 'for-range',
    prompt: '输入整数 n，从 n 开始倒着输出到 1，每行一个数。n 小于等于 0 时不输出任何数。',
    sampleInput: '4',
    sampleOutput: '4\n3\n2\n1',
    tests: [
      { input: '4', output: '4\n3\n2\n1' },
      { input: '1', output: '1' },
      { input: '7', output: '7\n6\n5\n4\n3\n2\n1' },
    ],
    hint: 'while n >= 1：打印 n，然后 n -= 1。想清楚哪一行让条件慢慢变假。',
    solution: `n = int(input())
while n >= 1:
    print(n)
    n -= 1       # 每轮减 1，迟早小于 1 停下`,
    steps: [
      'n=4：打印 4，n 变 3；打印 3，n 变 2；打印 2、1，n 变 0，条件 n >= 1 不成立，停。',
      '也可以用 for i in range(n, 0, -1)，步长 -1 倒着取，右边 0 取不到，正好到 1。',
    ],
    pitfalls: ['漏写 n -= 1 死循环', '条件写 n > 1，少打印最后的 1'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 2, 9);
        const lines: string[] = [];
        for (let i = n; i >= 1; i--) lines.push(String(i));
        return { input: String(n), output: lines.join('\n') };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-print-line',
    kind: 'program',
    level: 2,
    stage: '变式',
    title: '一行输出 1 到 n',
    patternId: 'io-basics',
    prompt: '输入整数 n，在一行里输出 1 到 n，数字之间用空格隔开。n 小于等于 0 时不输出任何数。',
    sampleInput: '5',
    sampleOutput: '1 2 3 4 5',
    tests: [
      { input: '5', output: '1 2 3 4 5' },
      { input: '1', output: '1' },
      { input: '8', output: '1 2 3 4 5 6 7 8' },
    ],
    hint: 'print(i, end=" ") 打印后不换行、只加空格，全部挤在一行。',
    solution: `n = int(input())
for i in range(1, n + 1):
    print(i, end=" ")   # 不换行，末尾加空格`,
    steps: [
      'i=1 打印「1 」不换行，i=2 接在后面打印「2 」……最后一行是「1 2 3 4 5 」。',
      '末尾多一个空格没关系，判题会忽略行尾空格。',
    ],
    pitfalls: ['忘了 end=" "，每个数占一行', 'range 右边写 n，少最后一个数'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 2, 12);
        const parts: string[] = [];
        for (let i = 1; i <= n; i++) parts.push(String(i));
        return { input: String(n), output: parts.join(' ') };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-square-sum',
    kind: 'program',
    level: 2,
    stage: '变式',
    title: '平方和',
    patternId: 'for-range',
    prompt: '输入非负整数 n，计算 1² + 2² + ... + n² 并输出。n 为 0 时输出 0。',
    sampleInput: '50',
    sampleOutput: '42925',
    tests: [
      { input: '50', output: '42925' },
      { input: '3', output: '14' },
      { input: '10', output: '385' },
    ],
    hint: '和求和一个模子，每轮加的不是 i 而是 i ** 2（** 是乘方）。',
    solution: `n = int(input())
s = 0
for i in range(1, n + 1):
    s += i ** 2    # i 的平方累加进 s
print(s)`,
    steps: [
      'n=3：i=1，s=0+1=1；i=2，s=1+4=5；i=3，s=5+9=14。打印 14。',
      'n=50 时结果 42925。range 右边 n + 1 才能平方到 n 本身。',
    ],
    pitfalls: ['i ** 2 写成 i * 2（那是两倍不是平方）', 'range 右边写 n，少算 n 的平方'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 2, 30);
        let s = 0;
        for (let i = 1; i <= n; i++) s += i * i;
        return { input: String(n), output: String(s) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-sum-until-zero',
    kind: 'program',
    level: 2,
    stage: '变式',
    title: '输入到 0 为止求和',
    patternId: 'input-until-zero',
    prompt: '依次输入若干整数（每行一个），以 0 表示结束。输出这些数（不含 0）的和。',
    sampleInput: '3\n4\n5\n0',
    sampleOutput: '12',
    tests: [
      { input: '3\n4\n5\n0', output: '12' },
      { input: '10\n-2\n0', output: '8' },
      { input: '0', output: '0' },
    ],
    hint: 'while True 死循环读数，读到 0 就 break（在累加之前判断）。',
    solution: `s = 0
while True:
    n = int(input())
    if n == 0:
        break      # 读到 0 结束，不处理它
    s += n
print(s)`,
    steps: [
      '读 3，s=3；读 4，s=7；读 5，s=12；读 0，break 跳出。打印 12。',
      '先判断再累加，顺序反了 0 也会被加进去（求和看不出来，计数就会错）。',
    ],
    pitfalls: ['break 写在累加后面', '忘了 break，读完输入还继续 input() 报错'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const count = ri(rand, 1, 5);
        const nums: number[] = [];
        for (let i = 0; i < count; i++) nums.push(ri(rand, -20, 50) || 7);
        return {
          input: [...nums, 0].join('\n'),
          output: String(nums.reduce((a, b) => a + b, 0)),
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-digit-product',
    kind: 'program',
    level: 3,
    stage: '引导',
    title: '各位数字乘积',
    patternId: 'digit-extract',
    prompt: '对输入的任意位数（>1）的整数 n，提取每一位，计算这些数位的乘积并输出。',
    sampleInput: '34567',
    sampleOutput: '2520',
    tests: [
      { input: '34567', output: '2520' },
      { input: '123', output: '6' },
      { input: '34057', output: '0' },
    ],
    hint: '%10 取尾、//10 砍尾；乘积累乘器 s 初值放 1。',
    solution: `n = int(input())
s = 1              # 乘积先放 1，不能放 0
while n > 0:
    s *= n % 10    # 取出最后一位乘进 s
    n //= 10       # 砍掉最后一位
print(s)`,
    steps: [
      'n=34567：取尾 7，s=7，n=3456；取尾 6，s=42，n=345；取尾 5，s=210，n=34；取尾 4，s=840，n=3；取尾 3，s=2520，n=0 停。',
      '有一位是 0 时乘积就是 0（34057 → 0），代码不用改，乘到 0 后面都是 0。',
    ],
    pitfalls: ['s 初值写 0，结果永远 0', 'n /= 10 写成单斜杠，n 变小数', '漏写 n //= 10 死循环'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const len = ri(rand, 2, 5);
        let digits = '';
        for (let i = 0; i < len; i++) digits += String(i === 0 ? ri(rand, 1, 9) : ri(rand, 1, 9));
        const prod = [...digits].reduce((a, c) => a * Number(c), 1);
        return { input: digits, output: String(prod) };
      };
      const s = mk();
      const withZero = { input: '2054', output: '0' };
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), withZero] };
    },
  },
  {
    id: 'p-digit-sum',
    kind: 'program',
    level: 3,
    stage: '变式',
    title: '各位数字之和',
    patternId: 'digit-extract',
    prompt: '输入一个正整数，输出它各位数字之和。',
    sampleInput: '34567',
    sampleOutput: '25',
    tests: [
      { input: '34567', output: '25' },
      { input: '100', output: '1' },
      { input: '999', output: '27' },
    ],
    hint: '骨架和各位乘积一样：s 初值改 0，s *= 换成 s +=。',
    solution: `n = int(input())
s = 0              # 求和初值放 0
while n > 0:
    s += n % 10    # 取出最后一位加进 s
    n //= 10       # 砍掉最后一位
print(s)`,
    steps: [
      'n=34567：依次取尾 7、6、5、4、3 加进 s：7、13、18、22、25。打印 25。',
      '和乘积版只差两处：初值 0、累加 +=。骨架 %10 取尾 //10 砍尾不变。',
    ],
    pitfalls: ['s 初值照抄乘积版的 1，结果多 1', 'n //= 10 漏写死循环'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const len = ri(rand, 2, 6);
        let digits = '';
        for (let i = 0; i < len; i++) digits += String(i === 0 ? ri(rand, 1, 9) : ri(rand, 0, 9));
        const sum = [...digits].reduce((a, c) => a + Number(c), 0);
        return { input: digits, output: String(sum) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-digit-count',
    kind: 'program',
    level: 3,
    stage: '变式',
    title: '数一数有几位',
    patternId: 'digit-extract',
    prompt: '输入一个正整数，输出它有几位。',
    sampleInput: '34567',
    sampleOutput: '5',
    tests: [
      { input: '34567', output: '5' },
      { input: '7', output: '1' },
      { input: '1000', output: '4' },
    ],
    hint: '还是 %10//10 骨架：每砍一位 count += 1，不用取尾的值。',
    solution: `n = int(input())
count = 0
while n > 0:
    count += 1     # 砍一位，计数加 1
    n //= 10
print(count)`,
    steps: [
      'n=34567：砍 5 次变成 0，count 加了 5 次，打印 5。',
      'n=7：砍 1 次变 0，count=1。注意 n 本身是 0 的情况题目没给，不用管。',
    ],
    pitfalls: ['count 初值写 1，结果多 1', '把 n % 10 的值加进 count（那是各位和）'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const len = ri(rand, 1, 7);
        let digits = String(ri(rand, 1, 9));
        for (let i = 1; i < len; i++) digits += String(ri(rand, 0, 9));
        return { input: digits, output: String(len) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-reverse-string',
    kind: 'program',
    level: 3,
    stage: '引导',
    title: '字符串反转',
    patternId: 'reverse',
    prompt: '输入一行字符串，输出反转后的字符串。',
    sampleInput: 'abcde',
    sampleOutput: 'edcba',
    tests: [
      { input: 'abcde', output: 'edcba' },
      { input: 'hello', output: 'olleh' },
      { input: 'a', output: 'a' },
    ],
    hint: '逐字过，新字符往前面拼：t = ch + t。',
    solution: `s = input()
t = ""
for ch in s:
    t = ch + t     # 新字符拼到前面，就是反转
print(t)`,
    steps: [
      "s=abcde：t 依次变 'a'、'ba'、'cba'、'dcba'、'edcba'。打印 edcba。",
      '往后面拼 t = t + ch 只是复制原串。也可以用 s[::-1] 简写，效果一样。',
    ],
    pitfalls: ['拼的方向写反，输出原串', 't 初值没写空字符串'],
    variant: (seed) => {
      const rand = rng(seed);
      const words = ['python', 'banana', 'school', 'winter', 'orange', 'keyboard', 'morning'];
      const mk = () => {
        const w = pick(rand, words);
        return { input: w, output: [...w].reverse().join('') };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-palindrome',
    kind: 'program',
    level: 3,
    stage: '变式',
    title: '回文判断',
    patternId: 'reverse',
    prompt: '输入一行字符串，是回文（正读反读一样）输出「是回文」，否则输出「不是回文」。',
    sampleInput: 'abba',
    sampleOutput: '是回文',
    tests: [
      { input: 'abba', output: '是回文' },
      { input: 'abc', output: '不是回文' },
      { input: 'level', output: '是回文' },
    ],
    hint: '先手动反转得到 t，再判断 s == t。',
    solution: `s = input()
t = ""
for ch in s:
    t = ch + t     # 反转
if s == t:
    print("是回文")
else:
    print("不是回文")`,
    steps: [
      's=abba：反转 t 也是 abba，s == t 成立，打印「是回文」。',
      's=abc：t=cba，不相等，打印「不是回文」。',
    ],
    pitfalls: ['判断相等写成一个等号', '反转拼的方向写反，永远判成回文'],
    variant: (seed) => {
      const rand = rng(seed);
      const pals = ['madam', 'racecar', 'noon', 'deed', 'civic'];
      const nonPals = ['apple', 'hello', 'python', 'banana', 'school'];
      const mk = (pal: boolean) => {
        const w = pick(rand, pal ? pals : nonPals);
        return { input: w, output: pal ? '是回文' : '不是回文' };
      };
      const s = mk(rand() > 0.5);
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(true), mk(false)] };
    },
  },
  {
    id: 'p-hex-filter',
    kind: 'program',
    level: 3,
    stage: '混排',
    title: '筛选十六进制字符',
    patternId: 'filter-chars',
    prompt: '给定字符串 s，提取其中所有可用于表示十六进制数的字符（即 A~F、a~f、0~9），按原顺序打印。',
    sampleInput: 'hello123',
    sampleOutput: 'e123',
    tests: [
      { input: 'hello123', output: 'e123' },
      { input: '123!@#ABCabc456', output: '123ABCabc456' },
      { input: 'xyz', output: '' },
    ],
    hint: '逐字过，三个范围判断用 or 连接：数字、A~F、a~f，符合就拼到 result 后面。',
    solution: `s = input()
result = ""
for ch in s:
    if ("0" <= ch <= "9") or ("A" <= ch <= "F") or ("a" <= ch <= "f"):
        result += ch   # 符合条件，拼到后面
print(result)`,
    steps: [
      'hello123 逐字判断：只有 e 在 a~f 里，1、2、3 在 0~9 里，拼成 e123。',
      '往后面拼顺序和原来一致。G~Z、g~z 和符号都不符合，被筛掉。',
    ],
    pitfalls: [
      '范围写成 A~Z，把 G~Z 也放进来',
      '数字范围忘了引号，写成 0 <= ch <= 9 类型不对',
      'or 连接时少写一半范围',
    ],
    variant: (seed) => {
      const rand = rng(seed);
      const pool = 'ghijklmnopqrstuvwxyzGHIJKLMNOPQRSTUVWXYZ!@#abcdefABCDEF0123456789';
      const mk = () => {
        const len = ri(rand, 6, 14);
        let s = '';
        for (let i = 0; i < len; i++) s += pool[ri(rand, 0, pool.length - 1)];
        const out = [...s].filter((c) => /[0-9A-Fa-f]/.test(c)).join('');
        return { input: s, output: out };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-avg-filter',
    kind: 'program',
    level: 3,
    stage: '混排',
    title: '均值与大于均值的数',
    patternId: 'split-int',
    prompt:
      '输入一行整数（空格分隔），第一行打印均值（保留一位小数），第二行按升序打印大于均值的整数组成的列表。',
    sampleInput: '1 5 8 12',
    sampleOutput: '6.5\n[8, 12]',
    tests: [
      { input: '1 5 8 12', output: '6.5\n[8, 12]' },
      { input: '50 40 35 20 10', output: '31.0\n[35, 40, 50]' },
      { input: '10 20 30', output: '20.0\n[30]' },
    ],
    hint: '三个 for 分工：第一个 split 转 int 装数据，第二个求和算均值，第三个筛大于均值的，最后 sort 排序。',
    solution: `nums = []
for x in input().split():
    nums.append(int(x))

s = 0
for x in nums:
    s += x
avg = s / len(nums)
print(f"{avg:.1f}")

result = []
for x in nums:
    if x > avg:
        result.append(x)
result.sort()
print(result)`,
    steps: [
      '输入 1 5 8 12：split 切成字符串，逐个 int 装进 nums = [1, 5, 8, 12]。',
      '求和 s=26，avg = 26/4 = 6.5，用 f"{avg:.1f}" 保留一位小数打印 6.5（均值是整数时打印 31.0，不丢小数点）。原理版和考试版统一用 :.1f 格式化，不用 round，两种写法输出口径一致。',
      '再过一遍 nums：8、12 大于 6.5 装进 result，sort 升序后打印 [8, 12]。',
    ],
    pitfalls: [
      'split 拼成 spilt、sort 拼成 sirt',
      'nums = [] 漏等号写成 num[]',
      'print(result.sort()) 打印 None，要先 sort 再 print',
      '筛选条件写 >=，等于均值的也被算进去',
    ],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        for (let i = 0; i < 5; i++) nums.push(ri(rand, 1, 60));
        const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
        const above = nums.filter((x) => x > avg).sort((a, b) => a - b);
        return {
          input: nums.join(' '),
          output: `${pyRound1(avg)}\n[${above.join(', ')}]`,
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-even-filter',
    kind: 'program',
    level: 3,
    stage: '变式',
    title: '筛选偶数并排序',
    patternId: 'count',
    prompt: '输入一行整数（空格分隔），把其中的偶数挑出来升序排列，打印成列表。',
    sampleInput: '5 2 9 4 7 6',
    sampleOutput: '[2, 4, 6]',
    tests: [
      { input: '5 2 9 4 7 6', output: '[2, 4, 6]' },
      { input: '1 3 5', output: '[]' },
      { input: '10 8 10', output: '[8, 10, 10]' },
    ],
    hint: 'split 转 int 装列表，for 过一遍，x % 2 == 0 的 append 进 result，最后 sort。',
    solution: `nums = []
for x in input().split():
    nums.append(int(x))

result = []
for x in nums:
    if x % 2 == 0:      # 能被 2 整除是偶数
        result.append(x)
result.sort()
print(result)`,
    steps: [
      'nums = [5, 2, 9, 4, 7, 6]：偶数 2、4、6 装进 result，sort 后 [2, 4, 6]。',
      '没有偶数时 result 是空列表，打印 []，不用特殊处理。',
    ],
    pitfalls: ['忘了 sort，顺序和输入一样没排', 'print(result.sort()) 打印 None'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 8);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 50));
        const evens = nums.filter((x) => x % 2 === 0).sort((a, b) => a - b);
        return { input: nums.join(' '), output: `[${evens.join(', ')}]` };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
];

PROGRAM.push(
  {
    id: 'p-count-positive',
    kind: 'program',
    level: 4,
    stage: '引导',
    title: '数正数个数',
    patternId: 'count',
    prompt: '输入一行整数（空格分隔），输出其中正数（大于 0）的个数。',
    sampleInput: '3 -1 5 0 2',
    sampleOutput: '3',
    tests: [
      { input: '3 -1 5 0 2', output: '3' },
      { input: '-5 -2', output: '0' },
      { input: '1 2 3 4', output: '4' },
    ],
    hint: 'count = 0，for 过一遍，x > 0 就 count += 1（加 1 不是加 x）。',
    solution: `nums = []
for x in input().split():
    nums.append(int(x))

count = 0
for x in nums:
    if x > 0:
        count += 1    # 计数加 1，不是加 x
print(count)`,
    steps: [
      '3、5、2 是正数，count 加三次得 3；-1 和 0 不满足 x > 0，跳过。',
      '0 不是正数，条件是 > 0 不是 >= 0。',
    ],
    pitfalls: ['count += x 变成求和', '条件写 >= 0，把 0 也数进去'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 8);
        for (let i = 0; i < count; i++) nums.push(ri(rand, -9, 20));
        return {
          input: nums.join(' '),
          output: String(nums.filter((x) => x > 0).length),
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-max-min',
    kind: 'program',
    level: 4,
    stage: '引导',
    title: '最大值和最小值',
    patternId: 'max-min',
    prompt: '输入一行整数（空格分隔），第一行输出最大值，第二行输出最小值。',
    sampleInput: '3 9 5 1',
    sampleOutput: '9\n1',
    tests: [
      { input: '3 9 5 1', output: '9\n1' },
      { input: '-3 -9 -5', output: '-3\n-9' },
      { input: '7', output: '7\n7' },
    ],
    hint: '擂台法：mx、mn 都先拿 nums[0]，谁比 mx 大谁上位，谁比 mn 小谁上位。',
    solution: `nums = []
for x in input().split():
    nums.append(int(x))

mx = nums[0]
mn = nums[0]
for x in nums:
    if x > mx:
        mx = x
    if x < mn:
        mn = x
print(mx)
print(mn)`,
    steps: [
      'mx、mn 先都是 3。x=9 比 mx 大，mx=9；x=5 不换；x=1 比 mn 小，mn=1。输出 9 和 1。',
      '初值拿 nums[0] 不拿 0：全是负数时最大值 -3 也对，拿 0 会错报 0。',
    ],
    pitfalls: ['mx 初值写 0，全负数时错', '两个 if 写成 elif 也行但容易绕，两个独立 if 最清楚'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 3, 7);
        for (let i = 0; i < count; i++) nums.push(ri(rand, -50, 99));
        return {
          input: nums.join(' '),
          output: `${Math.max(...nums)}\n${Math.min(...nums)}`,
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-char-count',
    kind: 'program',
    level: 4,
    stage: '变式',
    title: '统计字符出现次数',
    patternId: 'char-count',
    prompt:
      '第一行输入字符串 s，第二行输入一个字符 c（保证是单个字符，一个汉字也算一个），输出 c 在 s 中出现的次数。',
    sampleInput: 'banana\na',
    sampleOutput: '3',
    tests: [
      { input: 'banana\na', output: '3' },
      { input: 'hello\nx', output: '0' },
      { input: 'aaaa\na', output: '4' },
    ],
    hint: '逐字过 s，ch == c 就 count += 1。',
    solution: `s = input()
c = input()
count = 0
for ch in s:
    if ch == c:
        count += 1
print(count)`,
    steps: ['banana 逐字过：a 出现 3 次，count=3。', "大小写敏感：找 'a' 不会数到 'A'。"],
    pitfalls: ['只读了一行输入', '判断写成 ch = c 一个等号'],
    variant: (seed) => {
      const rand = rng(seed);
      const words = ['strawberry', 'computer', 'elephant', 'programming', 'dictionary'];
      const mk = () => {
        const w = pick(rand, words);
        const c = w[ri(rand, 0, w.length - 1)] ?? 'a';
        const count = [...w].filter((x) => x === c).length;
        return { input: `${w}\n${c}`, output: String(count) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-dict-count',
    kind: 'program',
    level: 4,
    stage: '变式',
    title: '字典计数：每个数出现几次',
    patternId: 'dict-count',
    prompt: '输入一行整数（空格分隔），按第一次出现的顺序，每行输出「数 次数」。',
    sampleInput: '1 2 1 3 2 1',
    sampleOutput: '1 3\n2 2\n3 1',
    tests: [
      { input: '1 2 1 3 2 1', output: '1 3\n2 2\n3 1' },
      { input: '5 5 5', output: '5 3' },
      { input: '7 8 9', output: '7 1\n8 1\n9 1' },
    ],
    hint: 'd = {}，逐个 d[x] = d.get(x, 0) + 1，最后 for k in d 打印 k 和 d[k]。',
    solution: `d = {}
for x in input().split():
    d[x] = d.get(x, 0) + 1   # 没存过当 0 次，再加 1
for k in d:
    print(k, d[k])`,
    steps: [
      "依次处理 1、2、1、3、2、1：d 从 {} 变成 {'1': 3, '2': 2, '3': 1}。",
      'for k in d 按第一次出现的顺序拿键 1、2、3，打印键和次数。',
      "这里 x 是字符串也无所谓，键是 '1' 打印出来还是 1。想转 int 也行。",
    ],
    pitfalls: ['直接 d[x] += 1，第一次出现 KeyError', '忘了 get 的默认值 0'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 5, 9);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 4));
        const order: number[] = [];
        const freq = new Map<number, number>();
        for (const n of nums) {
          if (!freq.has(n)) order.push(n);
          freq.set(n, (freq.get(n) ?? 0) + 1);
        }
        return {
          input: nums.join(' '),
          output: order.map((n) => `${n} ${freq.get(n)}`).join('\n'),
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-prime',
    kind: 'program',
    level: 4,
    stage: '引导',
    title: '判断素数',
    patternId: 'prime',
    prompt: '输入整数 n（n >= 2），是素数输出「是素数」，否则输出「不是素数」。',
    sampleInput: '7',
    sampleOutput: '是素数',
    tests: [
      { input: '7', output: '是素数' },
      { input: '9', output: '不是素数' },
      { input: '2', output: '是素数' },
    ],
    hint: 'flag = True，for i in range(2, n) 试除，能整除就 flag = False 并 break。',
    solution: `n = int(input())
flag = True
for i in range(2, n):
    if n % i == 0:
        flag = False
        break
if flag:
    print("是素数")
else:
    print("不是素数")`,
    steps: [
      'n=7：i=2..6 都不能整除 7，flag 保持 True，打印「是素数」。',
      'n=9：i=3 时 9 % 3 == 0，flag=False 并 break，打印「不是素数」。',
      'n=2：range(2, 2) 是空的，循环不进，flag=True，对的。',
    ],
    pitfalls: ['range 写 range(2, n + 1)，试到 n 自己永远能整除', '结论 print 写进循环里'],
    variant: (seed) => {
      const rand = rng(seed);
      const isPrime = (n: number) => {
        for (let i = 2; i < n; i++) if (n % i === 0) return false;
        return n >= 2;
      };
      const mk = () => {
        const n = ri(rand, 2, 60);
        return { input: String(n), output: isPrime(n) ? '是素数' : '不是素数' };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-factorial',
    kind: 'program',
    level: 4,
    stage: '引导',
    title: '阶乘',
    patternId: 'factorial',
    prompt: '输入整数 n，输出 n 的阶乘（1 × 2 × ... × n）。',
    sampleInput: '5',
    sampleOutput: '120',
    tests: [
      { input: '5', output: '120' },
      { input: '1', output: '1' },
      { input: '10', output: '3628800' },
    ],
    hint: '累乘器 s = 1，for i in range(1, n + 1) 每轮 s *= i。',
    solution: `n = int(input())
s = 1
for i in range(1, n + 1):
    s *= i
print(s)`,
    steps: [
      'n=5：s 依次 1、2、6、24、120。打印 120。',
      '和平方和一个模子：初值 1、每轮乘、range 右边 n + 1。',
    ],
    pitfalls: ['s 初值写 0，结果永远 0', 'range 右边写 n，少乘 n 本身'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 2, 9);
        let s = 1;
        for (let i = 1; i <= n; i++) s *= i;
        return { input: String(n), output: String(s) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-fib',
    kind: 'program',
    level: 4,
    stage: '变式',
    title: '斐波那契数列前 n 项',
    patternId: 'fibonacci',
    prompt: '输入整数 n，每行输出斐波那契数列的一项，共 n 项（数列从 1、1 开始）。n 小于等于 0 时不输出任何数。',
    sampleInput: '5',
    sampleOutput: '1\n1\n2\n3\n5',
    tests: [
      { input: '5', output: '1\n1\n2\n3\n5' },
      { input: '1', output: '1' },
      { input: '8', output: '1\n1\n2\n3\n5\n8\n13\n21' },
    ],
    hint: 'a, b = 1, 1，每轮先 print(a)，再 a, b = b, a + b 滚动更新。',
    solution: `n = int(input())
a, b = 1, 1
for i in range(n):
    print(a)
    a, b = b, a + b   # 先算右边，再同时赋值`,
    steps: [
      '打印 1，更新 a=1、b=2；打印 1，a=2、b=3；打印 2，a=3、b=5；打印 3；打印 5。',
      '先打印再更新。a, b = b, a + b 拆成两句就错了，因为 a 会先被改掉。',
    ],
    pitfalls: ['先更新再打印，数列错位', '拆成 a = b; b = a + b'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 3, 10);
        let a = 1;
        let b = 1;
        const lines: string[] = [];
        for (let i = 0; i < n; i++) {
          lines.push(String(a));
          const next = a + b;
          a = b;
          b = next;
        }
        return { input: String(n), output: lines.join('\n') };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-find-flag',
    kind: 'program',
    level: 4,
    stage: '变式',
    title: '查找一个数在不在',
    patternId: 'flag',
    prompt:
      '第一行输入若干整数（空格分隔），第二行输入要找的数。找到了输出「找到了」，否则输出「没找到」。',
    sampleInput: '3 5 8 2\n8',
    sampleOutput: '找到了',
    tests: [
      { input: '3 5 8 2\n8', output: '找到了' },
      { input: '3 5 8 2\n7', output: '没找到' },
      { input: '1\n1', output: '找到了' },
    ],
    hint: 'flag = False，逐个比，相等就 flag = True 并 break，循环后看 flag。',
    solution: `nums = []
for x in input().split():
    nums.append(int(x))
target = int(input())

flag = False
for x in nums:
    if x == target:
        flag = True
        break
if flag:
    print("找到了")
else:
    print("没找到")`,
    steps: [
      '找 8：x=3、5 都不是，x=8 命中，flag=True 并 break，不用再往后找。',
      '找 7：全部过完没命中，flag 保持 False，打印「没找到」。',
    ],
    pitfalls: ['结论 print 写进循环，每轮打印一遍', 'target 忘了 int()，拿字符串和整数比永远不相等'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 7);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 30));
        const found = rand() > 0.5;
        const target = found ? (nums[ri(rand, 0, nums.length - 1)] as number) : ri(rand, 31, 60);
        return {
          input: `${nums.join(' ')}\n${target}`,
          output: found ? '找到了' : '没找到',
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-gcd',
    kind: 'program',
    level: 5,
    stage: '引导',
    title: '最大公约数（不用 import math）',
    patternId: 'gcd-lcm',
    prompt: '输入两个整数（各占一行），不用 import math，输出它们的最大公约数。',
    sampleInput: '12\n18',
    sampleOutput: '6',
    tests: [
      { input: '12\n18', output: '6' },
      { input: '7\n5', output: '1' },
      { input: '24\n36', output: '12' },
    ],
    hint: '辗转相除：x, y = a, b，while y: x, y = y, x % y，停下时 x 就是答案。',
    solution: `a = int(input())
b = int(input())
x, y = a, b
while y:
    x, y = y, x % y   # 一直取余缩小
print(x)`,
    steps: [
      'a=12、b=18：第 1 轮 x=18、y=12；第 2 轮 x=12、y=6；第 3 轮 x=6、y=0，停。打印 6。',
      'while y 就是 while y != 0：y 变成 0 时停，x 是最大公约数。',
    ],
    pitfalls: ['x, y = y, x % y 拆成两句，x 先被改掉算错', '循环条件写 while x，停的时机不对'],
    variant: (seed) => {
      const rand = rng(seed);
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const mk = () => {
        const a = ri(rand, 2, 90);
        const b = ri(rand, 2, 90);
        return { input: `${a}\n${b}`, output: String(gcd(a, b)) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-lcm',
    kind: 'program',
    level: 5,
    stage: '变式',
    title: '最小公倍数（不用 import math）',
    patternId: 'gcd-lcm',
    prompt: '输入两个整数（各占一行），不用 import math，输出它们的最小公倍数。',
    sampleInput: '5\n6',
    sampleOutput: '30',
    tests: [
      { input: '5\n6', output: '30' },
      { input: '12\n18', output: '36' },
      { input: '4\n6', output: '12' },
    ],
    hint: '先辗转相除求最大公约数 x，再用 abs(a * b) // x。注意用原来的 a、b 相乘。',
    solution: `a = int(input())
b = int(input())
x, y = a, b
while y:
    x, y = y, x % y
print(abs(a * b) // x)   # 最小公倍数 = 乘积 ÷ 最大公约数`,
    steps: [
      'a=5、b=6：辗转相除得最大公约数 x=1，最小公倍数 5×6÷1=30。',
      'a=12、b=18：x=6，12×18÷6=36。用整除 // 保证整数结果。',
      '乘积要用原来的 a、b，所以先复制给 x、y 去算公约数，a、b 不动。',
    ],
    pitfalls: ['用 x * y 算乘积（x、y 已经被改掉）', '用 / 除法，结果带小数点 30.0'],
    variant: (seed) => {
      const rand = rng(seed);
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const mk = () => {
        const a = ri(rand, 2, 40);
        const b = ri(rand, 2, 40);
        return { input: `${a}\n${b}`, output: String((a * b) / gcd(a, b)) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-matrix-row-sum',
    kind: 'program',
    level: 5,
    stage: '引导',
    title: '二维矩阵每行求和',
    patternId: 'matrix',
    prompt: '输入 3 行，每行 3 个整数（空格分隔）。每行输出该行三个数的和。',
    sampleInput: '1 2 3\n4 5 6\n7 8 9',
    sampleOutput: '6\n15\n24',
    tests: [
      { input: '1 2 3\n4 5 6\n7 8 9', output: '6\n15\n24' },
      { input: '10 0 0\n0 20 0\n0 0 30', output: '10\n20\n30' },
      { input: '-1 1 0\n5 5 5\n2 2 2', output: '0\n15\n6' },
    ],
    hint: '外层循环 3 行：每行先 split 转 int 装 row，s 清零，内层累加，打印 s。',
    solution: `for r in range(3):
    row = []
    for x in input().split():
        row.append(int(x))
    s = 0              # 每行重新清零
    for x in row:
        s += x
    print(s)`,
    steps: [
      '第 1 行 row=[1,2,3]，s 累加得 6 打印；第 2 行 s 清零重算得 15；第 3 行得 24。',
      's = 0 写在外层循环里、内层外面：每行清零。写到最外面就变成三行总和累计。',
    ],
    pitfalls: ['s 清零位置写错，输出累计和', '只读了一行输入'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const rows: number[][] = [];
        for (let r = 0; r < 3; r++) {
          const row: number[] = [];
          for (let c = 0; c < 3; c++) row.push(ri(rand, -9, 30));
          rows.push(row);
        }
        return {
          input: rows.map((row) => row.join(' ')).join('\n'),
          output: rows.map((row) => String(row.reduce((a, b) => a + b, 0))).join('\n'),
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-bubble',
    kind: 'program',
    level: 5,
    stage: '变式',
    title: '冒泡排序',
    patternId: 'bubble',
    prompt: '输入一行整数（空格分隔），用冒泡排序升序排列，打印成列表。（先别用 sort，手动冒泡）',
    sampleInput: '5 2 9 1',
    sampleOutput: '[1, 2, 5, 9]',
    tests: [
      { input: '5 2 9 1', output: '[1, 2, 5, 9]' },
      { input: '3 3 1', output: '[1, 3, 3]' },
      { input: '1 2 3', output: '[1, 2, 3]' },
    ],
    hint: '外层 len-1 趟，内层 len-1-i 次相邻比较，nums[j] > nums[j+1] 就交换。',
    solution: `nums = []
for x in input().split():
    nums.append(int(x))

for i in range(len(nums) - 1):
    for j in range(len(nums) - 1 - i):
        if nums[j] > nums[j + 1]:
            nums[j], nums[j + 1] = nums[j + 1], nums[j]
print(nums)`,
    steps: [
      '[5,2,9,1] 第一趟：5>2 换 → [2,5,9,1]；5<9 不换；9>1 换 → [2,5,1,9]，最大的 9 沉底。',
      '一共 len-1 趟，每趟放好一个；内层 len-1-i 是因为后面沉好的不用再比，-1 保证 j+1 不越界。',
    ],
    pitfalls: ['内层写 range(len(nums))，j+1 越界 IndexError', '交换拆成两句把值覆盖掉'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 7);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 60));
        const sorted = [...nums].sort((a, b) => a - b);
        return { input: nums.join(' '), output: `[${sorted.join(', ')}]` };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-function-sum',
    kind: 'program',
    level: 5,
    stage: '引导',
    title: '用函数求 1 到 n 的和',
    patternId: 'function',
    prompt: '定义函数 total(n)，返回 1 + 2 + ... + n 的和。读入整数 n，调用函数并打印结果。',
    sampleInput: '10',
    sampleOutput: '55',
    tests: [
      { input: '10', output: '55' },
      { input: '1', output: '1' },
      { input: '100', output: '5050' },
    ],
    starter:
      'def total(n):\n    # 在这里写函数体，记得 return\n    pass\n\nn = int(input())\nprint(total(n))',
    hint: '函数里累加完用 return s 交回去，不要在函数里 print。',
    solution: `def total(n):
    s = 0
    for i in range(1, n + 1):
        s += i
    return s        # 把结果交回调用处

n = int(input())
print(total(n))`,
    steps: [
      '调用 total(10)：参数 n 拿到 10，函数里累加得 s=55，return 把 55 交回来，print 打印 55。',
      '函数里 print 而不 return，调用处拿到 None，打印的就是 None。',
    ],
    pitfalls: ['忘了 return', '函数定义写在调用后面', 'return 的缩进写错，跑到循环里面提前返回'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 2, 50);
        return { input: String(n), output: String((n * (n + 1)) / 2) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-function-prime',
    kind: 'program',
    level: 5,
    stage: '混排',
    title: '用函数判断素数',
    patternId: 'function',
    prompt:
      '定义函数 is_prime(n)，是素数返回 True，否则返回 False。读入整数 n（n >= 2），打印 is_prime(n) 的结果。',
    sampleInput: '7',
    sampleOutput: 'True',
    tests: [
      { input: '7', output: 'True' },
      { input: '9', output: 'False' },
      { input: '2', output: 'True' },
    ],
    starter:
      'def is_prime(n):\n    # 在这里写判断，记得 return True 或 False\n    pass\n\nn = int(input())\nprint(is_prime(n))',
    hint: '函数里用 flag + break 试除，最后 return flag。',
    solution: `def is_prime(n):
    flag = True
    for i in range(2, n):
        if n % i == 0:
            flag = False
            break
    return flag

n = int(input())
print(is_prime(n))`,
    steps: [
      'is_prime(7)：2..6 都不能整除，flag=True，return True，打印 True。',
      'is_prime(9)：i=3 能整除，flag=False 并 break，return False。',
      '打印的是 True/False（首字母大写），这是 Python 布尔值的写法。',
    ],
    pitfalls: ['return 写在循环里，第一轮就返回', '返回字符串 "True" 而不是布尔值 True'],
    variant: (seed) => {
      const rand = rng(seed);
      const isPrime = (n: number) => {
        for (let i = 2; i < n; i++) if (n % i === 0) return false;
        return n >= 2;
      };
      const mk = () => {
        const n = ri(rand, 2, 80);
        return { input: String(n), output: isPrime(n) ? 'True' : 'False' };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
);

// ---------- 考试写法专项题目（第 6-8 关） ----------

CHOICE.push(
  {
    id: 'c-map-list',
    kind: 'choice',
    level: 6,
    stage: '引导',
    title: 'map 为什么要套 list()',
    patternId: 'map-filter',
    prompt: '输入一行「1 2 3」，执行 print(map(int, input().split())) 会打印什么？',
    options: ['[1, 2, 3]', '一个 map 对象，看不到里面的数', '1 2 3', '报错'],
    answer: 1,
    explanation:
      'map 返回的是待取的流水线对象，不是列表。套 list() 装成 [1, 2, 3] 才能打印、下标、len。sum(map(...)) 不用套，因为 sum 自己会取完。',
  },
  {
    id: 'c-map-paren',
    kind: 'choice',
    level: 6,
    stage: '引导',
    title: 'map 第一个参数写 int 还是 int()',
    patternId: 'map-filter',
    prompt: '读一行整数，哪句是对的？',
    options: [
      'nums = list(map(int(), input().split()))',
      'nums = list(map(int, input().split()))',
      'nums = map(list, int, input().split())',
      'nums = list(int(input().split()))',
    ],
    answer: 1,
    explanation:
      'map(函数, 列表)：第一个参数是函数本身 int，不加括号。int() 是调用 int 没参数得 0，类型就错了。list(int(...)) 也错，int 不能转整个列表。',
  },
  {
    id: 'c-comp-read',
    kind: 'choice',
    level: 6,
    stage: '引导',
    title: '推导式从哪读起',
    patternId: 'comprehension',
    prompt: 'nums = [1, 2, 3, 4]，[x * 10 for x in nums if x % 2 == 0] 的结果是？',
    options: ['[10, 20, 30, 40]', '[20, 40]', '[2, 4]', '[10, 30]'],
    answer: 1,
    explanation:
      '从 for 读：x 依次 1、2、3、4；if 留偶数 2、4；最左边 x*10 变换得 [20, 40]。先筛选后变换，顺序别反。',
  },
  {
    id: 'c-comp-nested',
    kind: 'choice',
    level: 6,
    stage: '变式',
    title: '嵌套推导式摊平矩阵',
    patternId: 'comprehension',
    prompt: '[x for row in [[1, 2], [3, 4]] for x in row] 的结果是？',
    options: ['[[1, 2], [3, 4]]', '[1, 2, 3, 4]', '[1, 3, 2, 4]', '报错'],
    answer: 1,
    explanation:
      '两个 for：左边的 for row 是外层，先拿 [1,2] 再拿 [3,4]；内层 for x in row 逐个取，得 [1, 2, 3, 4]。和双重循环顺序一致。',
  },
  {
    id: 'c-fstring-decimal',
    kind: 'choice',
    level: 6,
    stage: '引导',
    title: '保留两位小数用哪个',
    patternId: 'fstring-format',
    prompt: '目标是输出 31.00，哪一条 print 语句满足要求？',
    code: `avg = 31.0
print(round(avg, 2))
print(f"{avg:.2f}")`,
    options: ['第一句', '第二句', '两句都行', '两句都不行'],
    answer: 1,
    explanation:
      'round(31.0, 2) 还是数字 31.0，打印只有一位小数。f"{avg:.2f}" 生成字符串 \'31.00\'，位数严格。要求几位小数就用 f-string。',
  },
  {
    id: 'c-fstring-percent-align',
    kind: 'choice',
    level: 6,
    stage: '变式',
    title: '百分号与对齐格式',
    patternId: 'fstring-format',
    prompt: 'f"{0.856:.1%}" 和 f"{5:>3}" 分别是什么？',
    options: ['0.9% 和 5', "85.6% 和 '  5'", "85.6 和 '5  '", '0.856% 和 005'],
    answer: 1,
    explanation:
      ':.1% 先乘 100 再保留一位小数加百分号，得 85.6%。:>3 是总宽 3 格右对齐，5 前面补两个空格。左对齐是 :<3，补零是 :03d。',
  },
  {
    id: 'c-percent-format',
    kind: 'choice',
    level: 6,
    stage: '变式',
    title: '老式 % 格式化认读',
    patternId: 'fstring-format',
    prompt: 'print("%.1f" % 3.14159) 输出什么？',
    options: ['%.1f', '3.1', '3.14', '报错'],
    answer: 1,
    explanation:
      '老式格式化：%.1f 是保留一位小数，% 后面跟要填的值，得 3.1。和 f"{3.14159:.1f}" 等价。自己写用 f-string，见到老式认得就行。',
  },
  {
    id: 'c-sort-key',
    kind: 'choice',
    level: 6,
    stage: '引导',
    title: 'sorted 按长度排',
    patternId: 'sort-key-lambda',
    prompt: "words = ['banana', 'fig', 'apple']，sorted(words, key=lambda w: len(w)) 的结果是？",
    options: [
      "['apple', 'banana', 'fig']",
      "['fig', 'apple', 'banana']",
      "['banana', 'apple', 'fig']",
      "['fig', 'banana', 'apple']",
    ],
    answer: 1,
    explanation:
      "key=lambda w: len(w) 表示按长度比：fig 长 3、apple 长 5、banana 长 6，升序 ['fig', 'apple', 'banana']。不写 key 是按字母顺序排。",
  },
  {
    id: 'c-sort-stable',
    kind: 'choice',
    level: 6,
    stage: '混排',
    title: '成绩榜的并列名次',
    patternId: 'sort-key-lambda',
    prompt: '要按分数降序生成一个新列表，同分保持原顺序。应使用哪个表达式？',
    code: "scores = [('小明', 90), ('小红', 85), ('小刚', 90)]",
    options: [
      'sorted(scores, key=lambda x: x[1])[::-1]',
      'sorted(scores, key=lambda x: -x[1])',
      'sorted(scores, key=lambda x: x[1])',
      'sorted(scores, key=lambda x: x[0])',
    ],
    answer: 1,
    explanation:
      '按分数的相反数升序排列，小明、小刚同为 90 分，仍保持原顺序。先升序再切片 [::-1] 会把同分者也颠倒。按分数设置 key 配合 reverse=True 同样可以保序。',
  },
  {
    id: 'c-slice-adv',
    kind: 'choice',
    level: 7,
    stage: '引导',
    title: '切片步长与负下标',
    patternId: 'slice-adv',
    prompt: "s = 'abcdef'，s[::2]、s[-3:]、s[1:4] 分别是？",
    options: ["'ace'、'def'、'bcd'", "'bdf'、'abc'、'cde'", "'ace'、'cde'、'bcd'", "'abc'、'def'、'abcd'"],
    answer: 0,
    explanation:
      's[::2] 步长 2 取下标 0、2、4 得 ace；s[-3:] 从倒数第三个到尾得 def；s[1:4] 左闭右开取 1、2、3 得 bcd。',
  },
  {
    id: 'c-slice-oob',
    kind: 'choice',
    level: 7,
    stage: '变式',
    title: '切片越界不报错',
    patternId: 'slice-adv',
    prompt: "s = 'abc'，s[0:100] 和 s[100] 分别怎样？",
    options: [
      '都报错',
      "s[0:100] 是 'abc'，s[100] 报错 IndexError",
      "都是 'abc'",
      "s[0:100] 报错，s[100] 是 'c'",
    ],
    answer: 1,
    explanation:
      '切片越界自动截到尾，不报错；下标越界报 IndexError。取前 n 个用切片 [:n] 不用担心不够长，就是这个道理。',
  },
  {
    id: 'c-set-empty',
    kind: 'choice',
    level: 7,
    stage: '引导',
    title: '空集合怎么写',
    patternId: 'set-ops',
    prompt: '哪个是空集合？',
    options: ['{}', '[]', 'set()', '()'],
    answer: 2,
    explanation: '{} 是空字典，[] 是空列表，() 是空元组，空集合只能写 set()。选择题经典坑。',
  },
  {
    id: 'c-set-ops',
    kind: 'choice',
    level: 7,
    stage: '变式',
    title: '集合交并差',
    patternId: 'set-ops',
    prompt: 'a = {1, 2, 3}，b = {2, 3, 4}，sorted(a & b)、sorted(a - b) 分别是？',
    options: ['[2, 3] 和 [1]', '[1, 2, 3, 4] 和 [4]', '[2, 3] 和 [4]', '[1, 4] 和 [1]'],
    answer: 0,
    explanation:
      '& 交集留都有的 [2, 3]；- 差集留 a 有 b 没有的 [1]。| 并集是 [1, 2, 3, 4]，^ 对称差是 [1, 4]。集合无序，输出先 sorted。',
  },
  {
    id: 'c-join',
    kind: 'choice',
    level: 7,
    stage: '引导',
    title: 'join 的主语是谁',
    patternId: 'str-methods',
    prompt: "把 ['a', 'b', 'c'] 连成 'a-b-c'，哪句对？",
    options: [
      "['a', 'b', 'c'].join('-')",
      "'-'.join(['a', 'b', 'c'])",
      "join('-', ['a', 'b', 'c'])",
      "'-'.join('abc') 也可以，结果一样",
    ],
    answer: 1,
    explanation:
      "join 是连接符的方法：'-'.join(列表)。列表里必须是字符串，数字先 map(str, ...)。'-'.join('abc') 结果是 'a-b-c' 碰巧一样，但那是逐字连，题目给列表时要用列表。",
  },
  {
    id: 'c-str-immutable',
    kind: 'choice',
    level: 7,
    stage: '变式',
    title: '字符串方法返回新串',
    patternId: 'str-methods',
    prompt: "s = ' hello '，执行 s.strip() 后 print(s)，输出什么？",
    options: ['hello', ' hello （带空格，原样）', '报错', '空字符串'],
    answer: 1,
    explanation:
      '字符串不可变，strip() 返回新字符串，没赋值就丢了，s 还是原样。要写 s = s.strip()。upper/lower/replace 同理。',
  },
  {
    id: 'c-find-index',
    kind: 'choice',
    level: 7,
    stage: '变式',
    title: 'find 与 index 找不到时',
    patternId: 'str-methods',
    prompt: "'hello'.find('x') 和 'hello'.index('x') 分别怎样？",
    options: ['都返回 -1', 'find 返回 -1，index 报错 ValueError', 'find 报错，index 返回 -1', '都返回 0'],
    answer: 1,
    explanation: 'find 找不到返回 -1 不报错，适合容错判断；index 找不到抛 ValueError。列表的 index 同理。',
  },
  {
    id: 'c-dict-items-sort',
    kind: 'choice',
    level: 7,
    stage: '引导',
    title: '字典按值排序',
    patternId: 'dict-adv',
    prompt: "d = {'a': 3, 'b': 1, 'c': 2}，sorted(d.items(), key=lambda x: x[1]) 的结果是？",
    options: [
      "[('a', 3), ('b', 1), ('c', 2)]",
      "[('b', 1), ('c', 2), ('a', 3)]",
      "['b', 'c', 'a']",
      '[1, 2, 3]',
    ],
    answer: 1,
    explanation:
      "items() 给 (键, 值) 元组，key=lambda x: x[1] 按值升序，得 [('b',1),('c',2),('a',3)]。降序把 x[1] 换成 -x[1]。",
  },
  {
    id: 'c-enumerate-zip',
    kind: 'choice',
    level: 7,
    stage: '变式',
    title: 'enumerate 起始与 zip 截断',
    patternId: 'enumerate-zip',
    prompt: "list(enumerate(['a', 'b'], 1)) 和 list(zip([1, 2, 3], ['x', 'y'])) 分别是？",
    options: [
      "[(0, 'a'), (1, 'b')] 和 [(1, 'x'), (2, 'y'), (3, None)]",
      "[(1, 'a'), (2, 'b')] 和 [(1, 'x'), (2, 'y')]",
      "[(1, 'a'), (2, 'b')] 和报错",
      "['a', 'b'] 和 [(1, 'x'), (2, 'y')]",
    ],
    answer: 1,
    explanation: 'enumerate 第二个参数是起始编号，写 1 就从 1 数。zip 按最短的停，多的丢掉不报错。',
  },
  {
    id: 'c-default-arg',
    kind: 'choice',
    level: 8,
    stage: '引导',
    title: '默认参数与关键字参数',
    patternId: 'func-adv',
    prompt: 'def f(a, b=10): return a + b。f(5)、f(5, 20)、f(b=20, a=5) 分别是？',
    options: ['15、25、25', '报错、25、25', '15、25、报错', '5、25、25'],
    answer: 0,
    explanation:
      'f(5) b 用默认 10 得 15；f(5, 20) 按位置得 25；f(b=20, a=5) 按名字对号得 25。默认参数必须写在普通参数后面。',
  },
  {
    id: 'c-args-scope',
    kind: 'choice',
    level: 8,
    stage: '变式',
    title: '*args 与局部变量',
    patternId: 'func-adv',
    prompt:
      'x = 1，def f(): x = 2，调用 f() 后 print(x) 是什么？def total(*args): return sum(args)，total(1, 2, 3) 是什么？',
    options: ['2 和 6', '1 和 6', '1 和 (1, 2, 3)', '报错'],
    answer: 1,
    explanation:
      '函数里 x = 2 是局部变量，不影响外面的 x，还是 1；想改外面要 global x。*args 把参数收成元组 (1,2,3)，sum 得 6。',
  },
  {
    id: 'c-try-except',
    kind: 'choice',
    level: 8,
    stage: '引导',
    title: 'except 接哪种错误',
    patternId: 'try-except',
    prompt:
      "这段异常处理代码会输出什么？",
    code: "try:\n    n = int('abc')\nexcept ValueError:\n    print('A')\nexcept ZeroDivisionError:\n    print('B')",
    options: ['A', 'B', 'A 和 B 都打印', '报错没人接'],
    answer: 0,
    explanation:
      "int('abc') 抛 ValueError，被第一个 except 接住打印 A，后面的 except 不看。除零才是 ZeroDivisionError。匹配到一个异常处理分支后就不再检查后面的分支。",
  },
  {
    id: 'c-file-mode',
    kind: 'choice',
    level: 8,
    stage: '变式',
    title: '文件模式 w 与 a',
    patternId: 'file-io',
    prompt: "文件 data.txt 已有内容，open('data.txt', 'w') 打开后立刻关掉，文件会怎样？'a' 模式呢？",
    options: ['w 保留原内容，a 清空', 'w 清空文件，a 在末尾追加不清空', '都保留原内容', '都清空'],
    answer: 1,
    explanation:
      "'w' 打开瞬间清空重写，写错文件名原文件就没了；'a' 追加接在后面；'r' 只读，文件不存在报错。用 with 自动关文件。",
  },
  {
    id: 'c-recursion',
    kind: 'choice',
    level: 8,
    stage: '变式',
    title: '递归读程序',
    patternId: 'recursion',
    prompt: 'def f(n): return 1 if n <= 1 else n * f(n - 1)。f(4) 是多少？去掉出口条件会怎样？',
    code: `def f(n):
    if n <= 1:
        return 1
    return n * f(n - 1)`,
    options: ['24；无限递归报 RecursionError', '10；正常结束', '24；返回 0', '4；报错 SyntaxError'],
    answer: 0,
    explanation:
      'f(4)=4*f(3)=4*3*f(2)=4*3*2*f(1)=24。没有出口就一直调用自己，报 RecursionError。写递归先写出口。',
  },
  {
    id: 'c-copy-is',
    kind: 'choice',
    level: 8,
    stage: '混排',
    title: '浅拷贝与 is / ==',
    patternId: 'copy-is',
    prompt:
      'a = [1, 2]，b = a，b.append(3)，print(a) 是什么？x = [1, 2]，y = [1, 2]，x == y 和 x is y 分别是？',
    options: [
      '[1, 2]；True、True',
      '[1, 2, 3]；True、False',
      '[1, 2, 3]；False、False',
      '[1, 2]；True、False',
    ],
    answer: 1,
    explanation:
      'b = a 是贴标签不是复制，改 b 就是改 a，a 变 [1,2,3]；真复制用 a[:] 或 a.copy()。== 比值 True，is 比是不是同一个对象，x 和 y 是两个列表所以 False。判断 None 用 is。',
  },
);

PROGRAM.push(
  {
    id: 'p-map-avg2',
    kind: 'program',
    level: 6,
    stage: '引导',
    title: '一行读入求均值（两位小数）',
    patternId: 'map-filter',
    prompt: '输入一行整数（空格分隔），输出均值，保留两位小数。',
    sampleInput: '1 2 4',
    sampleOutput: '2.33',
    tests: [
      { input: '1 2 4', output: '2.33' },
      { input: '10 20 30', output: '20.00' },
      { input: '5', output: '5.00' },
    ],
    hint: 'nums = list(map(int, input().split()))，均值 sum/len，f-string :.2f。',
    solution: `nums = list(map(int, input().split()))
avg = sum(nums) / len(nums)
print(f"{avg:.2f}")`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
s = 0
for x in nums:
    s += x
avg = s / len(nums)
print(f"{avg:.2f}")`,
    steps: [
      '原理版三段：逐个转 int 装列表、累加求和、除以个数。考试版 map 压掉第一段，sum 压掉第二段。格式化两边都用 f-string，因为 round 补不了末尾的 0。',
      '1、2、4 均值 7/3 = 2.333...，:.2f 保留两位得 2.33；均值是整数 20 时 :.2f 补零得 20.00，round 做不到。',
    ],
    pitfalls: ['map 漏 list() 后面 len 报错', '用 // 整除均值变整数', ':.2f 漏点写成 :2f 是宽度不是小数位'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 3, 6);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 50));
        const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
        return { input: nums.join(' '), output: avg.toFixed(2) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-comp-squares',
    kind: 'program',
    level: 6,
    stage: '引导',
    title: '推导式生成平方列表',
    patternId: 'comprehension',
    prompt: '输入整数 n，输出 1 到 n 每个数的平方组成的列表。n 小于等于 0 时输出空列表 []。',
    sampleInput: '5',
    sampleOutput: '[1, 4, 9, 16, 25]',
    tests: [
      { input: '5', output: '[1, 4, 9, 16, 25]' },
      { input: '1', output: '[1]' },
      { input: '3', output: '[1, 4, 9]' },
    ],
    hint: '[x ** 2 for x in range(1, n + 1)]，range 右边写 n+1。',
    solution: `n = int(input())
print([x ** 2 for x in range(1, n + 1)])`,
    principleSolution: `n = int(input())
result = []
for x in range(1, n + 1):
    result.append(x ** 2)
print(result)`,
    steps: [
      '推导式从 for 读：x 取 1 到 n，最左边 x ** 2 变换装进列表。',
      'range(1, n + 1) 右边取不到，所以写 n+1 才能取到 n。',
    ],
    pitfalls: ['range 写 range(n) 从 0 开始还少一个', '表达式写到 for 后面顺序反了'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 1, 9);
        const out: number[] = [];
        for (let i = 1; i <= n; i++) out.push(i * i);
        return { input: String(n), output: `[${out.join(', ')}]` };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-comp-even-square',
    kind: 'program',
    level: 6,
    stage: '变式',
    title: '筛选偶数再平方排序',
    patternId: 'comprehension',
    prompt: '输入一行整数（空格分隔），挑出偶数、每个平方、升序排列，打印成列表。',
    sampleInput: '5 2 9 4 7 6',
    sampleOutput: '[4, 16, 36]',
    tests: [
      { input: '5 2 9 4 7 6', output: '[4, 16, 36]' },
      { input: '1 3 5', output: '[]' },
      { input: '10 8', output: '[64, 100]' },
    ],
    hint: '推导式带 if 筛偶数、最左边平方，外面套 sorted。',
    solution: `nums = list(map(int, input().split()))
print(sorted([x ** 2 for x in nums if x % 2 == 0]))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
result = []
for x in nums:
    if x % 2 == 0:
        result.append(x ** 2)
result.sort()
print(result)`,
    steps: [
      '偶数 2、4、6 平方得 4、16、36，sorted 升序。推导式先 if 筛、再最左边变换。',
      '没有偶数时推导式是空列表，sorted([]) 还是 []，不用特殊处理。',
    ],
    pitfalls: ['先平方再筛偶数结果不同', 'print(result.sort()) 打印 None'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 8);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 20));
        const out = nums
          .filter((x) => x % 2 === 0)
          .map((x) => x * x)
          .sort((a, b) => a - b);
        return { input: nums.join(' '), output: `[${out.join(', ')}]` };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-builtins-stats',
    kind: 'program',
    level: 6,
    stage: '变式',
    title: '内置函数统计：和、最大、最小、个数',
    patternId: 'builtins',
    prompt: '输入一行整数（空格分隔），一行输出四个数：和、最大值、最小值、个数，空格分隔。',
    sampleInput: '3 9 5 1',
    sampleOutput: '18 9 1 4',
    tests: [
      { input: '3 9 5 1', output: '18 9 1 4' },
      { input: '-3 -9 -5', output: '-17 -3 -9 3' },
      { input: '7', output: '7 7 7 1' },
    ],
    hint: 'sum、max、min、len 四个内置函数，print 多个值空格分隔。',
    solution: `nums = list(map(int, input().split()))
print(sum(nums), max(nums), min(nums), len(nums))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
s = 0
mx = nums[0]
mn = nums[0]
for x in nums:
    s += x
    if x > mx:
        mx = x
    if x < mn:
        mn = x
print(s, mx, mn, len(nums))`,
    steps: [
      '原理版一个循环同时累加和擂台；考试版四个内置函数各管一件事。',
      '全负数时 max 是 -3，内置 max 内部擂主拿第一个，不会错报 0。',
    ],
    pitfalls: ['变量名叫 sum 把内置函数遮住', 'print 里写成字符串拼接忘了空格'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 3, 7);
        for (let i = 0; i < count; i++) nums.push(ri(rand, -20, 50));
        const sum = nums.reduce((a, b) => a + b, 0);
        return {
          input: nums.join(' '),
          output: `${sum} ${Math.max(...nums)} ${Math.min(...nums)} ${nums.length}`,
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-top3',
    kind: 'program',
    level: 6,
    stage: '变式',
    title: '前三名：降序加切片',
    patternId: 'slice-adv',
    prompt: '输入一行整数（空格分隔，至少 3 个），输出最大的三个数降序组成的列表。',
    sampleInput: '50 40 35 20 10',
    sampleOutput: '[50, 40, 35]',
    tests: [
      { input: '50 40 35 20 10', output: '[50, 40, 35]' },
      { input: '1 9 3 7', output: '[9, 7, 3]' },
      { input: '5 5 5 5', output: '[5, 5, 5]' },
    ],
    hint: 'sorted(nums, reverse=True)[:3]：先降序，再切片取前三个。',
    solution: `nums = list(map(int, input().split()))
print(sorted(nums, reverse=True)[:3])`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
nums.sort(reverse=True)
result = []
for i in range(3):
    result.append(nums[i])
print(result)`,
    steps: [
      'sorted 降序得 [50, 40, 35, 20, 10]，切片 [:3] 取下标 0、1、2 前三个。',
      '切片越界不报错，不够三个时有几个给几个；原理版 range(3) 取下标不够会越界。',
    ],
    pitfalls: ['切片写 [0:2] 只取两个，右边取不到', 'reverse 拼错或写成 reversed'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 8);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 99));
        const top = [...nums].sort((a, b) => b - a).slice(0, 3);
        return { input: nums.join(' '), output: `[${top.join(', ')}]` };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-sort-by-len',
    kind: 'program',
    level: 6,
    stage: '混排',
    title: '单词按长度排序',
    patternId: 'sort-key-lambda',
    prompt: '输入一行单词（空格分隔），按长度升序排列，长度相同保持原顺序，空格分隔输出。',
    sampleInput: 'banana fig apple',
    sampleOutput: 'fig apple banana',
    tests: [
      { input: 'banana fig apple', output: 'fig apple banana' },
      { input: 'cat dog bird', output: 'cat dog bird' },
      { input: 'python java go', output: 'go java python' },
    ],
    hint: 'sorted(words, key=lambda w: len(w))，再 join 连成一行。',
    solution: `words = input().split()
print(" ".join(sorted(words, key=lambda w: len(w))))`,
    principleSolution: `words = input().split()
for i in range(len(words) - 1):
    for j in range(len(words) - 1 - i):
        if len(words[j]) > len(words[j + 1]):
            words[j], words[j + 1] = words[j + 1], words[j]
print(" ".join(words))`,
    steps: [
      'key=lambda w: len(w) 告诉 sorted 按长度比；同长保持原顺序是稳定排序，cat、dog 同长不换位。',
      '原理版冒泡比较条件换成 len 比较，其余骨架不变——lambda 压的就是这个比较依据。',
    ],
    pitfalls: ['key=len() 加了括号', '忘了 join 直接 print 列表带引号'],
  },
  {
    id: 'p-filter-count',
    kind: 'program',
    level: 6,
    stage: '混排',
    title: 'filter 筛选并计数',
    patternId: 'map-filter',
    prompt:
      '第一行输入一行整数（空格分隔），第二行输入整数 k。输出大于 k 的数有几个，以及这些数升序组成的列表，两行输出。',
    sampleInput: '3 9 5 12 7\n6',
    sampleOutput: '3\n[7, 9, 12]',
    tests: [
      { input: '3 9 5 12 7\n6', output: '3\n[7, 9, 12]' },
      { input: '1 2 3\n10', output: '0\n[]' },
      { input: '8 8 9\n8', output: '1\n[9]' },
    ],
    hint: '推导式或 filter 筛大于 k 的，len 计数，sorted 排序。',
    solution: `nums = list(map(int, input().split()))
k = int(input())
big = sorted([x for x in nums if x > k])
print(len(big))
print(big)`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
k = int(input())
result = []
for x in nums:
    if x > k:
        result.append(x)
result.sort()
print(len(result))
print(result)`,
    steps: [
      '大于 6 的是 9、12、7，排序 [7, 9, 12]，个数 len 是 3。',
      '条件是 > k 不是 >=，等于 k 的 8 不算。filter 写法 list(filter(lambda x: x > k, nums)) 等价。',
    ],
    pitfalls: ['只读了一行漏了 k', '条件写 >= 把等于的算进去'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 8);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 30));
        const k = ri(rand, 5, 20);
        const big = nums.filter((x) => x > k).sort((a, b) => a - b);
        return {
          input: `${nums.join(' ')}\n${k}`,
          output: `${big.length}\n[${big.join(', ')}]`,
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-dedup-sorted',
    kind: 'program',
    level: 7,
    stage: '引导',
    title: '去重后排序输出',
    patternId: 'set-ops',
    prompt: '输入一行整数（空格分隔），去掉重复的数，升序排列，空格分隔输出。',
    sampleInput: '3 1 3 2 1',
    sampleOutput: '1 2 3',
    tests: [
      { input: '3 1 3 2 1', output: '1 2 3' },
      { input: '5 5 5', output: '5' },
      { input: '9 7 8', output: '7 8 9' },
    ],
    hint: 'sorted(set(nums)) 去重加排序，join 连成一行（数字先 map str）。',
    solution: `nums = list(map(int, input().split()))
print(" ".join(map(str, sorted(set(nums)))))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
result = []
for x in nums:
    if x not in result:
        result.append(x)
result.sort()
print(" ".join(map(str, result)))`,
    steps: [
      'set(nums) 去重得 {3, 1, 2}（顺序不定），sorted 排成 [1, 2, 3]。',
      'join 要求字符串，map(str, ...) 把数字逐个转成字符串再连。',
    ],
    pitfalls: ['直接 print(set(nums)) 顺序不定还带大括号', 'join 数字列表没转 str 报错'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 4, 9);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 1, 6));
        const out = [...new Set(nums)].sort((a, b) => a - b);
        return { input: nums.join(' '), output: out.join(' ') };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-common-set',
    kind: 'program',
    level: 7,
    stage: '变式',
    title: '两组数共同的和独有的',
    patternId: 'set-ops',
    prompt:
      '输入两行整数（空格分隔），第一行输出两组都有的数（升序，空格分隔），第二行输出只在第一组有的数（升序，空格分隔）。没有时输出空行。',
    sampleInput: '1 2 3 4\n3 4 5',
    sampleOutput: '3 4\n1 2',
    tests: [
      { input: '1 2 3 4\n3 4 5', output: '3 4\n1 2' },
      { input: '1 2\n3 4', output: '\n1 2' },
      { input: '5 5 6\n5 7', output: '5\n6' },
    ],
    hint: '转 set 后 & 求交集、- 求差集，sorted 后 join。',
    solution: `a = set(map(int, input().split()))
b = set(map(int, input().split()))
print(" ".join(map(str, sorted(a & b))))
print(" ".join(map(str, sorted(a - b))))`,
    principleSolution: `a = []
for x in input().split():
    a.append(int(x))
b = []
for x in input().split():
    b.append(int(x))
common = []
only = []
for x in a:
    if x in b and x not in common:
        common.append(x)
    if x not in b and x not in only:
        only.append(x)
common.sort()
only.sort()
print(" ".join(map(str, common)))
print(" ".join(map(str, only)))`,
    steps: [
      'a & b 交集 {3, 4}，a - b 差集 {1, 2}，sorted 后 join 输出。',
      '原理版要自己防重复（x not in common），集合自动去重，这就是压缩点。',
    ],
    pitfalls: ['差集方向写反 b - a', '集合没 sorted 直接 join 顺序不定'],
  },
  {
    id: 'p-join-replace',
    kind: 'program',
    level: 7,
    stage: '引导',
    title: '字符串方法：替换与连接',
    patternId: 'str-methods',
    prompt: '输入一行英文句子，把其中的空格换成连字符 -，再输出全大写版本，两行输出。',
    sampleInput: 'hello world python',
    sampleOutput: 'hello-world-python\nHELLO WORLD PYTHON',
    tests: [
      { input: 'hello world python', output: 'hello-world-python\nHELLO WORLD PYTHON' },
      { input: 'a b', output: 'a-b\nA B' },
      { input: 'one', output: 'one\nONE' },
    ],
    hint: "replace(' ', '-') 和 upper()，都返回新串要接住。",
    solution: `s = input()
print(s.replace(" ", "-"))
print(s.upper())`,
    principleSolution: `s = input()
t = ""
for ch in s:
    if ch == " ":
        t += "-"
    else:
        t += ch
print(t)
print(s.upper())`,
    steps: [
      'replace 把所有空格换成 -，返回新串直接 print；原串 s 不变，第二行 upper 还是原句大写。',
      "也可以 split 后 '-'.join(words)，效果一样；连续空格时 replace 会换出连续连字符，split-join 会合并，题目没说就用 replace。",
    ],
    pitfalls: ['s.replace(...) 后 print(s) 以为改了原串', 'upper 忘加括号'],
  },
  {
    id: 'p-word-freq-sort',
    kind: 'program',
    level: 7,
    stage: '混排',
    title: '词频统计按次数降序',
    patternId: 'dict-adv',
    prompt:
      '输入一行单词（空格分隔），按出现次数降序输出每个单词和次数，格式「单词 次数」，每行一个；次数相同保持首次出现顺序。',
    sampleInput: 'apple banana apple orange banana apple',
    sampleOutput: 'apple 3\nbanana 2\norange 1',
    tests: [
      { input: 'apple banana apple orange banana apple', output: 'apple 3\nbanana 2\norange 1' },
      { input: 'a b a b', output: 'a 2\nb 2' },
      { input: 'one', output: 'one 1' },
    ],
    hint: '字典 get 计数，sorted(d.items(), key=lambda x: -x[1]) 降序保序。',
    solution: `d = {}
for w in input().split():
    d[w] = d.get(w, 0) + 1
for k, v in sorted(d.items(), key=lambda x: -x[1]):
    print(k, v)`,
    principleSolution: `d = {}
for w in input().split():
    if w in d:
        d[w] += 1
    else:
        d[w] = 1
items = []
for k in d:
    items.append((k, d[k]))
for i in range(len(items) - 1):
    for j in range(len(items) - 1 - i):
        if items[j][1] < items[j + 1][1]:
            items[j], items[j + 1] = items[j + 1], items[j]
for k, v in items:
    print(k, v)`,
    steps: [
      "计数得 {'apple': 3, 'banana': 2, 'orange': 1}，items 是元组列表。",
      'key=lambda x: -x[1] 按次数降序；负号只翻次数，同次保持首次出现顺序，a、b 同为 2 时 a 在前。',
    ],
    pitfalls: ['先升序排序再整体反转，会改变相同词频的原有次序', 'key 写 lambda x: x[0] 按单词排了'],
  },
  {
    id: 'p-best-student',
    kind: 'program',
    level: 7,
    stage: '变式',
    title: '找最高分的学生',
    patternId: 'dict-adv',
    prompt:
      '第一行输入整数 n，接下来 n 行每行「姓名 分数」。输出最高分学生的姓名和分数，空格分隔（并列取先出现的）。',
    sampleInput: '3\n小明 90\n小红 85\n小刚 95',
    sampleOutput: '小刚 95',
    tests: [
      { input: '3\n小明 90\n小红 85\n小刚 95', output: '小刚 95' },
      { input: '2\n甲 80\n乙 80', output: '甲 80' },
      { input: '1\n丙 60', output: '丙 60' },
    ],
    hint: '存进字典，max(d, key=d.get) 按值找键。',
    solution: `n = int(input())
d = {}
for i in range(n):
    name, score = input().split()
    d[name] = int(score)
best = max(d, key=d.get)
print(best, d[best])`,
    principleSolution: `n = int(input())
best_name = ""
best_score = -1
for i in range(n):
    name, score = input().split()
    score = int(score)
    if score > best_score:
        best_score = score
        best_name = name
print(best_name, best_score)`,
    steps: [
      'name, score = input().split() 是拆包：切成两段分别赋值，score 还是字符串要 int。',
      'max(d, key=d.get)：遍历键、按分数比，返回分数最高的键。并列时 max 取先遇到的，和擂台法 > 不换位一致。',
    ],
    pitfalls: ["score 忘 int，字符串比大小 '9' > '85' 错", 'max(d) 不带 key 比的是姓名'],
  },
  {
    id: 'p-rank-enumerate',
    kind: 'program',
    level: 7,
    stage: '变式',
    title: '排名输出 enumerate',
    patternId: 'enumerate-zip',
    prompt: '输入一行整数（空格分隔），降序排列后按名次逐行输出「名次. 分数」，名次从 1 开始。',
    sampleInput: '85 92 78',
    sampleOutput: '1. 92\n2. 85\n3. 78',
    tests: [
      { input: '85 92 78', output: '1. 92\n2. 85\n3. 78' },
      { input: '60', output: '1. 60' },
      { input: '100 100 90', output: '1. 100\n2. 100\n3. 90' },
    ],
    hint: 'sorted 降序，enumerate(scores, 1) 带名次遍历，f-string 拼格式。',
    solution: `scores = sorted(map(int, input().split()), reverse=True)
for i, score in enumerate(scores, 1):
    print(f"{i}. {score}")`,
    principleSolution: `scores = []
for x in input().split():
    scores.append(int(x))
scores.sort(reverse=True)
for i in range(len(scores)):
    print(str(i + 1) + ". " + str(scores[i]))`,
    steps: [
      'sorted(map(...), reverse=True)：map 结果直接喂 sorted，不用先 list。',
      'enumerate(scores, 1) 每轮给 (名次, 分数)，拆包 i, score；f-string 拼「1. 92」。',
    ],
    pitfalls: ['enumerate 忘写起始 1 名次从 0 开始', 'f-string 里点号和空格漏写'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        const count = ri(rand, 3, 6);
        for (let i = 0; i < count; i++) nums.push(ri(rand, 50, 100));
        const sorted = [...nums].sort((a, b) => b - a);
        return {
          input: nums.join(' '),
          output: sorted.map((v, i) => `${i + 1}. ${v}`).join('\n'),
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-zip-report',
    kind: 'program',
    level: 7,
    stage: '混排',
    title: 'zip 配对输出成绩单',
    patternId: 'enumerate-zip',
    prompt:
      '第一行输入姓名（空格分隔），第二行输入对应分数（空格分隔）。逐行输出「姓名: 分数」，分数保留一位小数。两行个数可能不等，只输出能配成对的，多出的姓名或分数不输出。',
    sampleInput: '小明 小红 小刚\n90 85.5 95',
    sampleOutput: '小明: 90.0\n小红: 85.5\n小刚: 95.0',
    tests: [
      { input: '小明 小红 小刚\n90 85.5 95', output: '小明: 90.0\n小红: 85.5\n小刚: 95.0' },
      { input: '甲\n60', output: '甲: 60.0' },
      { input: 'a b\n1.25 2.75', output: 'a: 1.2\nb: 2.8' },
    ],
    hint: 'zip(names, scores) 并行遍历，分数 map float，f-string :.1f。',
    solution: `names = input().split()
scores = list(map(float, input().split()))
for name, score in zip(names, scores):
    print(f"{name}: {score:.1f}")`,
    principleSolution: `names = input().split()
scores = []
for x in input().split():
    scores.append(float(x))
for i in range(min(len(names), len(scores))):
    print(f"{names[i]}: {scores[i]:.1f}")`,
    steps: [
      'zip 把两个列表同下标配对：(小明, 90.0)、(小红, 85.5)、(小刚, 95.0)，拆包 name, score。',
      '分数用 float 读，:.1f 保证一位小数，90 输出 90.0 不是 90。',
    ],
    pitfalls: ['分数用 int 读，85.5 直接报错', 'zip 两边长度不齐只配到较短的一边，原理版用 min 截到同样的长度'],
  },
  {
    id: 'p-func-default-args',
    kind: 'program',
    level: 8,
    stage: '引导',
    title: '函数：默认参数与 *args',
    patternId: 'func-adv',
    prompt:
      '定义函数 total(*args, scale=1)，返回 args 之和乘以 scale。读入一行整数，输出 total(这些数) 和 total(这些数, scale=10)，两行输出。',
    sampleInput: '1 2 3',
    sampleOutput: '6\n60',
    tests: [
      { input: '1 2 3', output: '6\n60' },
      { input: '5', output: '5\n50' },
      { input: '10 20', output: '30\n300' },
    ],
    hint: '*args 收任意多个，调用时 total(*nums) 把列表拆开传。',
    solution: `def total(*args, scale=1):
    return sum(args) * scale

nums = list(map(int, input().split()))
print(total(*nums))
print(total(*nums, scale=10))`,
    principleSolution: `def total(nums, scale=1):
    s = 0
    for x in nums:
        s += x
    return s * scale

nums = []
for x in input().split():
    nums.append(int(x))
print(total(nums))
print(total(nums, 10))`,
    steps: [
      '*args 把传进来的数收成元组 args，sum(args) 求和；scale 在 *args 后面是关键字专属参数，只能 scale=10 这样传。',
      '调用 total(*nums)：星号把列表拆成一个个参数，正好和 *args 对接。',
    ],
    pitfalls: ['total(nums) 不加星号，args 里装的是整个列表，sum 报错', 'scale 写在 *args 前面语义全变'],
  },
  {
    id: 'p-try-input',
    kind: 'program',
    level: 8,
    stage: '引导',
    title: '输入容错：不是数字就提示',
    patternId: 'try-except',
    prompt:
      '读入一行字符串，尝试转成整数：成功输出它的两倍；失败输出「输入错误」。另外如果转成的整数是 0，输出「不能为0」。',
    sampleInput: '21',
    sampleOutput: '42',
    tests: [
      { input: '21', output: '42' },
      { input: 'abc', output: '输入错误' },
      { input: '0', output: '不能为0' },
    ],
    hint: 'try 里 int 转换，except ValueError 接失败；0 的判断写在 try 里或后面。',
    solution: `s = input()
try:
    n = int(s)
    if n == 0:
        print("不能为0")
    else:
        print(n * 2)
except ValueError:
    print("输入错误")`,
    principleSolution: `s = input()
t = s
if t.startswith("-"):
    t = t[1:]
if t.isdigit():
    n = int(s)
    if n == 0:
        print("不能为0")
    else:
        print(n * 2)
else:
    print("输入错误")`,
    steps: [
      "int('abc') 抛 ValueError 跳 except；int('21') 成功走正常分支。",
      '原理版 isdigit 检查挡不住所有情况（比如全角数字、加号），try/except 先做再接更全，这就是容错骨架。',
    ],
    pitfalls: [
      'except 写成 except ZeroDivisionError 接不住转换失败',
      'try 范围太大把 print 也包进去吞掉真错误',
    ],
  },
  {
    id: 'p-file-wordcount',
    kind: 'program',
    level: 8,
    stage: '变式',
    title: '文件读写：写入再读回统计',
    patternId: 'file-io',
    prompt:
      '输入一行英文句子。先把它写入文件 data.txt，再从文件读回，输出单词个数和出现次数最多的单词（并列取先出现的），两行输出。',
    sampleInput: 'hello world hello',
    sampleOutput: '3\nhello',
    tests: [
      { input: 'hello world hello', output: '3\nhello' },
      { input: 'a b c', output: '3\na' },
      { input: 'one one two', output: '3\none' },
    ],
    hint: "with open('data.txt', 'w') 写入，with open('data.txt') 读回，字典计数加 max(d, key=d.get)。",
    solution: `text = input()
with open("data.txt", "w") as f:
    f.write(text)

with open("data.txt") as f:
    content = f.read()

words = content.split()
d = {}
for w in words:
    d[w] = d.get(w, 0) + 1
print(len(words))
print(max(d, key=d.get))`,
    principleSolution: `text = input()
f = open("data.txt", "w")
f.write(text)
f.close()

f = open("data.txt")
content = f.read()
f.close()

words = content.split()
best = ""
best_count = 0
for w in words:
    c = words.count(w)
    if c > best_count:
        best_count = c
        best = w
print(len(words))
print(best)`,
    steps: [
      "'w' 模式写入、with 结束自动关文件；再默认 'r' 模式读回全文。",
      'split 切单词，字典计数，max(d, key=d.get) 按次数找词，并列取先出现的。',
      "刷题空间里是虚拟文件，流程和真文件一致；真机上记得中文加 encoding='utf-8'。",
    ],
    pitfalls: ['写完没关文件就读，内容可能还没落盘（with 自动关）', "'w' 会清空，读的时候别再用 'w' 打开"],
  },
  {
    id: 'p-recursion-fact',
    kind: 'program',
    level: 8,
    stage: '变式',
    title: '递归求阶乘',
    patternId: 'recursion',
    prompt: '用递归函数 fact(n) 求 n 的阶乘。读入整数 n（0 <= n <= 12），输出 fact(n)。',
    sampleInput: '5',
    sampleOutput: '120',
    tests: [
      { input: '5', output: '120' },
      { input: '0', output: '1' },
      { input: '3', output: '6' },
    ],
    hint: '出口 n <= 1 返回 1，否则 return n * fact(n - 1)。',
    solution: `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

n = int(input())
print(fact(n))`,
    principleSolution: `n = int(input())
s = 1
for i in range(1, n + 1):
    s *= i
print(s)`,
    steps: [
      'fact(5) = 5*fact(4) = ... = 5*4*3*2*fact(1)，出口返回 1，逐层乘回 120。',
      'n=0 时出口 n <= 1 直接返回 1，0 的阶乘是 1。循环版 range(1, 1) 空转 s 保持 1，也对。',
    ],
    pitfalls: ['出口写 n == 1，n=0 时到不了无限递归', '忘了 return 只 print，上一层拿到 None'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const n = ri(rand, 0, 10);
        let s = 1;
        for (let i = 1; i <= n; i++) s *= i;
        return { input: String(n), output: String(s) };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-matrix-transpose',
    kind: 'program',
    level: 8,
    stage: '混排',
    title: '矩阵转置',
    patternId: 'matrix-comp',
    prompt: '输入 2 行，每行 3 个整数（空格分隔）。输出转置后的矩阵：3 行，每行 2 个数，空格分隔。',
    sampleInput: '1 2 3\n4 5 6',
    sampleOutput: '1 4\n2 5\n3 6',
    tests: [
      { input: '1 2 3\n4 5 6', output: '1 4\n2 5\n3 6' },
      { input: '10 20 30\n40 50 60', output: '10 40\n20 50\n30 60' },
      { input: '0 0 0\n1 1 1', output: '0 1\n0 1\n0 1' },
    ],
    hint: '读入 a 后 t = [[row[i] for row in a] for i in range(3)]，逐行 join 输出。',
    solution: `a = [list(map(int, input().split())) for _ in range(2)]
t = [[row[i] for row in a] for i in range(3)]
for row in t:
    print(" ".join(map(str, row)))`,
    principleSolution: `a = []
for r in range(2):
    row = []
    for x in input().split():
        row.append(int(x))
    a.append(row)
for i in range(3):
    print(a[0][i], a[1][i])`,
    steps: [
      '转置行列互换：2×3 变 3×2，新矩阵第 i 行是原矩阵第 i 列。',
      '嵌套推导式外层 range(3) 定列，内层遍历每行取 row[i] 收集一列。',
    ],
    pitfalls: ['range 写行数 2 不是列数 3', 'join 数字没 map str'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const a: number[][] = [];
        for (let r = 0; r < 2; r++) {
          const row: number[] = [];
          for (let c = 0; c < 3; c++) row.push(ri(rand, 0, 50));
          a.push(row);
        }
        const out: string[] = [];
        for (let i = 0; i < 3; i++) out.push(`${a[0]?.[i]} ${a[1]?.[i]}`);
        return {
          input: a.map((row) => row.join(' ')).join('\n'),
          output: out.join('\n'),
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
  {
    id: 'p-exam-combo',
    kind: 'program',
    level: 8,
    stage: '混排',
    title: '考试综合：均值、筛选、格式化',
    patternId: 'builtins',
    prompt:
      '输入一行整数（空格分隔）。第一行输出均值保留一位小数；第二行输出大于均值的数降序组成的列表；第三行输出大于均值的个数。',
    sampleInput: '1 5 8 12',
    sampleOutput: '6.5\n[12, 8]\n2',
    tests: [
      { input: '1 5 8 12', output: '6.5\n[12, 8]\n2' },
      { input: '50 40 35 20 10', output: '31.0\n[50, 40, 35]\n3' },
      { input: '10 20 30', output: '20.0\n[30]\n1' },
    ],
    hint: 'map 读入、sum/len 均值、f-string :.1f、推导式筛选、sorted reverse 降序、len 计数。',
    solution: `nums = list(map(int, input().split()))
avg = sum(nums) / len(nums)
print(f"{avg:.1f}")
big = sorted([x for x in nums if x > avg], reverse=True)
print(big)
print(len(big))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))
s = 0
for x in nums:
    s += x
avg = s / len(nums)
print(f"{avg:.1f}")
result = []
for x in nums:
    if x > avg:
        result.append(x)
result.sort(reverse=True)
print(result)
print(len(result))`,
    steps: [
      '这道就是考试原题型：map 读入、sum/len 均值、f-string 一位小数、推导式筛选、sorted 降序，每步都是压缩标配。',
      '原理版三段循环和考试版五行一一对应：读入、求和、筛选排序。看懂对应关系，两种写法随时切换。',
    ],
    pitfalls: ['筛选条件 >= 把等于均值的算进去', '降序忘 reverse=True', '均值用 // 变整数'],
    variant: (seed) => {
      const rand = rng(seed);
      const mk = () => {
        const nums: number[] = [];
        for (let i = 0; i < 5; i++) nums.push(ri(rand, 1, 60));
        const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
        const big = nums.filter((x) => x > avg).sort((a, b) => b - a);
        return {
          input: nums.join(' '),
          output: `${pyRound1(avg)}\n[${big.join(', ')}]\n${big.length}`,
        };
      };
      const s = mk();
      return { sampleInput: s.input, sampleOutput: s.output, tests: [s, mk(), mk()] };
    },
  },
);

// 旧题解法升级：考试版作参考解法，原理版（原基础写法）放旁边对照。
const EXAM_SOLUTIONS: Record<string, { solution: string; principleSolution: string }> = {
  'p-reverse-string': {
    solution: `s = input()
print(s[::-1])`,
    principleSolution: `s = input()
t = ""
for ch in s:
    t = ch + t     # 新字符拼到前面，就是反转
print(t)`,
  },
  'p-palindrome': {
    solution: `s = input()
if s == s[::-1]:
    print("是回文")
else:
    print("不是回文")`,
    principleSolution: `s = input()
t = ""
for ch in s:
    t = ch + t     # 反转
if s == t:
    print("是回文")
else:
    print("不是回文")`,
  },
  'p-hex-filter': {
    solution: `s = input()
result = "".join(ch for ch in s
                 if ("0" <= ch <= "9") or ("A" <= ch <= "F") or ("a" <= ch <= "f"))
print(result)`,
    principleSolution: `s = input()
result = ""
for ch in s:
    if ("0" <= ch <= "9") or ("A" <= ch <= "F") or ("a" <= ch <= "f"):
        result += ch   # 符合条件，拼到后面
print(result)`,
  },
  'p-avg-filter': {
    solution: `nums = list(map(int, input().split()))
avg = sum(nums) / len(nums)
print(f"{avg:.1f}")
print(sorted([x for x in nums if x > avg]))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))

s = 0
for x in nums:
    s += x
avg = s / len(nums)
print(f"{avg:.1f}")

result = []
for x in nums:
    if x > avg:
        result.append(x)
result.sort()
print(result)`,
  },
  'p-even-filter': {
    solution: `nums = list(map(int, input().split()))
print(sorted([x for x in nums if x % 2 == 0]))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))

result = []
for x in nums:
    if x % 2 == 0:      # 能被 2 整除是偶数
        result.append(x)
result.sort()
print(result)`,
  },
  'p-count-positive': {
    solution: `nums = list(map(int, input().split()))
print(len([x for x in nums if x > 0]))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))

count = 0
for x in nums:
    if x > 0:
        count += 1    # 计数加 1，不是加 x
print(count)`,
  },
  'p-max-min': {
    solution: `nums = list(map(int, input().split()))
print(max(nums))
print(min(nums))`,
    principleSolution: `nums = []
for x in input().split():
    nums.append(int(x))

mx = nums[0]
mn = nums[0]
for x in nums:
    if x > mx:
        mx = x
    if x < mn:
        mn = x
print(mx)
print(mn)`,
  },
  'p-char-count': {
    solution: `s = input()
c = input()
print(s.count(c))`,
    principleSolution: `s = input()
c = input()
count = 0
for ch in s:
    if ch == c:
        count += 1
print(count)`,
  },
  'p-dict-count': {
    solution: `nums = list(map(int, input().split()))
d = {}
for x in nums:
    d[x] = d.get(x, 0) + 1
for k, v in d.items():
    print(k, v)`,
    principleSolution: `d = {}
for x in input().split():
    d[x] = d.get(x, 0) + 1   # 没存过当 0 次，再加 1
for k in d:
    print(k, d[k])`,
  },
  'p-matrix-row-sum': {
    solution: `a = [list(map(int, input().split())) for _ in range(3)]
for row in a:
    print(sum(row))`,
    principleSolution: `for r in range(3):
    row = []
    for x in input().split():
        row.append(int(x))
    s = 0              # 每行重新清零
    for x in row:
        s += x
    print(s)`,
  },
  'p-square-sum': {
    solution: `n = int(input())
print(sum(i ** 2 for i in range(1, n + 1)))`,
    principleSolution: `n = int(input())
s = 0
for i in range(1, n + 1):
    s += i ** 2
print(s)`,
  },
  'p-sum-n': {
    solution: `n = int(input())
print(sum(range(1, n + 1)))`,
    principleSolution: `n = int(input())
s = 0
for i in range(1, n + 1):
    s += i
print(s)`,
  },
};
for (const problem of PROGRAM) {
  const exam = EXAM_SOLUTIONS[problem.id];
  if (exam && !problem.principleSolution) {
    problem.principleSolution = exam.principleSolution;
    problem.solution = exam.solution;
  }
}

const STAGE_ORDER: Record<Stage, number> = { 引导: 0, 变式: 1, 混排: 2 };

// Explicit dependency order inside each level/stage: input-output basics
// first, then branch, loops, digit extraction, list/string traversal,
// counting/max/flag, prime/factorial/fibonacci, and only then Euclidean
// algorithm, matrix, bubble sort and functions.
const PROBLEM_ORDER = [
  // level 1
  'c-io-type',
  'c-io-int',
  'c-print-end',
  'p-two-sum',
  'c-branch',
  'p-odd-even',
  'c-var-name',
  'c-eval',
  'c-seq-type',
  'c-div-mod',
  'p-grade',
  // level 2
  'c-range',
  'p-sum-n',
  'c-acc-init',
  'c-for-trace',
  'p-countdown',
  'p-print-line',
  'p-square-sum',
  'c-while-missing',
  'c-break-continue',
  'p-sum-until-zero',
  // level 3
  'p-digit-product',
  'p-digit-sum',
  'p-digit-count',
  'c-split-type',
  'c-len-append',
  'c-index',
  'c-slice',
  'p-reverse-string',
  'p-palindrome',
  'c-str-compare',
  'p-hex-filter',
  'c-sort-sorted',
  'p-even-filter',
  'p-avg-filter',
  // level 4
  'c-count-vs-sum',
  'p-count-positive',
  'c-max-init',
  'p-max-min',
  'c-flag',
  'p-find-flag',
  'p-char-count',
  'c-dict-get',
  'p-dict-count',
  'p-prime',
  'p-factorial',
  'c-fib-trace',
  'p-fib',
  // level 5
  'p-gcd',
  'p-lcm',
  'p-matrix-row-sum',
  'c-swap',
  'c-bubble-passes',
  'p-bubble',
  'c-return-print',
  'p-function-sum',
  'p-function-prime',
  'c-error-name',
  'c-error-type',
  'c-error-index',
  'c-error-indent',
  // level 6 考试写法一
  'c-map-list',
  'c-map-paren',
  'p-map-avg2',
  'c-comp-read',
  'p-comp-squares',
  'c-comp-nested',
  'p-comp-even-square',
  'c-fstring-decimal',
  'c-fstring-percent-align',
  'c-percent-format',
  'p-builtins-stats',
  'p-top3',
  'c-sort-key',
  'p-sort-by-len',
  'c-sort-stable',
  'p-filter-count',
  // level 7 考试写法二
  'c-slice-adv',
  'c-slice-oob',
  'c-set-empty',
  'p-dedup-sorted',
  'c-set-ops',
  'p-common-set',
  'c-join',
  'p-join-replace',
  'c-str-immutable',
  'c-find-index',
  'c-dict-items-sort',
  'p-word-freq-sort',
  'p-best-student',
  'c-enumerate-zip',
  'p-rank-enumerate',
  'p-zip-report',
  // level 8 进阶综合
  'c-default-arg',
  'p-func-default-args',
  'c-args-scope',
  'c-try-except',
  'p-try-input',
  'c-file-mode',
  'p-file-wordcount',
  'c-recursion',
  'p-recursion-fact',
  'p-matrix-transpose',
  'c-copy-is',
  'p-exam-combo',
  // level 9 判题实战：原题程序题 → 同类选择 → 找错 → 默写
  'p9-my-sum',
  'p9-dot-product',
  'p9-make-form',
  'p9-digit-chinese',
  'p9-judge-scores',
  'p9-judge-scores-space',
  'c9-set-symdiff',
  'c9-dict-keys-values',
  'c9-min-key',
  'c9-str-chain',
  'c9-keyword',
  'c9-slice-step',
  'c9-param-arg',
  'c9-find-index',
  'c9-split-list',
  'c9-remove-discard',
  'c9-list-slice',
  'c9-str-immutable',
  'c9-insert',
  'f9-indigit',
  'f9-endwith',
  'f9-def-colon',
  'f9-elif-no-cond',
  'f9-var-name',
  'f9-input-prompt',
  'f9-prin',
  'f9-have-had',
  'f9-strip-no-paren',
  'f9-split-sum',
  'm9-isdigit',
  'm9-endswith',
  'm9-strip',
  'm9-split',
  'm9-discard',
  'm9-remove',
  'm9-find',
  'm9-index',
  'm9-insert',
  'm9-upper',
];
const ORDER_INDEX = new Map(PROBLEM_ORDER.map((id, i) => [id, i]));

export const PROBLEMS: Problem[] = [
  ...CHOICE,
  ...PROGRAM,
  ...LEVEL9_PROGRAM,
  ...LEVEL9_CHOICE,
  ...LEVEL9_FIND_ERROR,
  ...LEVEL9_FILL,
].sort(
  (a, b) =>
    a.level - b.level ||
    STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage] ||
    (ORDER_INDEX.get(a.id) ?? 999) - (ORDER_INDEX.get(b.id) ?? 999),
);

export function patternById(id: string): Pattern | undefined {
  return PATTERNS.find((p) => p.id === id);
}

export function problemsForPattern(patternId: string): Problem[] {
  return PROBLEMS.filter((p) => p.patternId === patternId);
}

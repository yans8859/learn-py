interface SummarySection {
  title: string;
  points: string[];
  patternIds: string[];
}

// 一页看完的知识点总结：基础地基 + 考试写法两梯队（map/推导式/f-string/lambda/集合/字符串方法/字典进阶，及函数进阶/异常/文件/递归/拷贝），修饰器与生成器各一条认得出就行（不出题），最后 PEP 8 规范。
// 每条一句话，`反引号` 里是代码；每节末尾能点进对应的详细基础讲解。
export const SUMMARY_SECTIONS: SummarySection[] = [
  {
    title: '输入输出',
    points: [
      '`input()` 读进来永远是字符串，算数前先 `int()` 或 `float()` 转换',
      '`print(a, b)` 两个值之间自动加空格；`print(x, end="")` 不换行；`sep` 改分隔符',
      '`round(x, 1)` 保留一位小数；`len(s)` 是长度',
      '变量名：字母或下划线开头，不能数字开头，不能用 `for`、`if` 这类关键字',
    ],
    patternIds: ['io-basics'],
  },
  {
    title: '运算符',
    points: [
      '`/` 真除法（结果是小数），`//` 整除（只要商），`%` 取余，`**` 乘方（`^` 不是乘方，是集合的只在一边）',
      '比较：`==` 等于、`!=` 不等于（`!` 是「不」，单独不能用，取反用 `not`）、`>` 大于、`<` 小于、`>=` 大于等于、`<=` 小于等于，等号写在后面',
      '一个 `=` 是赋值，两个 `==` 才是判断相等，别混',
      '逻辑：`and` 两个都真、`or` 有一个真、`not` 取反；`in` 在里面、`not in` 不在、`is` 是同一个',
      '`x += 1` 就是 `x = x + 1`；`x -= 1`、`x *= 2`、`x /= 2`、`x //= 10`、`x %= 10` 同理；没有 `x++`',
      '标点：`:` 冒号（行尾、切片、字典）、`,` 分隔、`.` 对象的方法、`()` 调用函数、`[]` 列表和下标、`{}` 字典集合、`#` 注释、`_` 变量名里连接单词；全部符号见「符号含义速查」',
    ],
    patternIds: ['symbols', 'io-basics', 'digit-extract'],
  },
  {
    title: '分支 if / elif / else',
    points: [
      '条件后面加冒号，下一行缩进 4 格，缩进决定这行归谁管',
      '`elif` 从上往下判断，命中一个就跳过后面所有分支，顺序不能乱写',
      '闰年判断：`y % 400 == 0 or (y % 4 == 0 and y % 100 != 0)`',
      '奇偶判断：`n % 2 == 0` 是偶数',
    ],
    patternIds: ['branch'],
  },
  {
    title: '循环 for / while',
    points: [
      '`for i in range(1, n + 1)` 取 1 到 n：range 右边取不到，所以要写 n+1',
      '`range(5)` 是 0、1、2、3、4；`range(1, 10, 2)` 步长 2，取 1、3、5、7、9',
      '`while 条件:` 自己控制停，循环里记得更新变量，不然死循环',
      '`break` 立刻跳出整个循环，`continue` 只跳过这一轮',
      '不知道输入几个数、以 0 结束：`while True:` 读入，读到 0 就 `break`',
      '简写真假值：0、空字符串、空列表、None 是假，其他是真。`while x:` 就是 `while x != 0:`，`if x % 2:` 是奇数、`if not x % 2:` 是偶数，`if s:` 是字符串非空',
    ],
    patternIds: ['for-range', 'while-break', 'truthy-shorthand', 'input-until-zero'],
  },
  {
    title: '累加、计数、求最值',
    points: [
      '累加：`s = 0` 开始，每轮 `s += x`；累乘：`p = 1` 开始，每轮 `p *= x`，初值不能写反',
      '计数：`count = 0`，满足条件就 `count += 1`；求和加的是 x 本身，计数加的是 1，别混',
      '求最大值：先拿第一个当擂主 `m = nums[0]`，谁比它大谁上位；初值别写 0，全是负数就错了',
      '求最小值把 `>` 换成 `<`，其余一样',
    ],
    patternIds: ['accumulator', 'count', 'max-min'],
  },
  {
    title: '拆数字与标志位',
    points: [
      '`n % 10` 取最后一位，`n //= 10` 砍掉最后一位，`while n > 0` 循环提取每一位',
      '各位乘积初值 1、各位之和初值 0，提取一位处理一位',
      '标志位：先假设成立 `flag = True`，发现反例改成 `False` 并 `break`，循环后再看 flag',
      '素数、回文、查找一个数在不在，都是 flag + break 这个骨架',
    ],
    patternIds: ['digit-extract', 'flag', 'prime'],
  },
  {
    title: '字符串',
    points: [
      '逐字遍历：`for ch in s:`，ch 依次是每个字符',
      '拼接：`t += ch` 往后拼是原样复制，`t = ch + t` 往前拼是反转',
      '筛字符：区间判断 `if "0" <= ch <= "9"`，字母同理 `"A" <= ch <= "Z"`',
      '下标：`s[0]` 第一个，`s[-1]` 最后一个，`s[::-1]` 整个反转',
      '回文判断：反转后和原来相等就是回文',
    ],
    patternIds: ['reverse', 'filter-chars', 'char-count'],
  },
  {
    title: '列表',
    points: [
      '一行多个数原理版：`input().split()` 切成字符串列表再逐个 `int()`；考试版一行 `list(map(int, input().split()))`，见下面考试写法一',
      '`nums.append(x)` 往尾巴加一个；`len(nums)` 是个数',
      '`nums.sort()` 原地排好、不返回新东西（打印它是 None）；`sorted(nums)` 返回排好的新列表，原来的不动',
      '两种遍历：`for x in nums` 直接取值；`for i in range(len(nums))` 取下标，要改元素或看相邻两个时用下标',
      '二维列表：外层过每一行，内层过行里每个数；内层 print 带 `end=" "`，外层结束补空 print 换行',
    ],
    patternIds: ['split-int', 'index-traverse', 'list-methods', 'sort-sorted', 'matrix'],
  },
  {
    title: '字典计数',
    points: [
      '计数一行：`d[x] = d.get(x, 0) + 1`，没出现过就从 0 开始加',
      '遍历：`for k in d:` 拿到键再 `d[k]` 取值；考试版 `for k, v in d.items():` 一起拿，见字典进阶',
      '按首次出现顺序输出，遍历字典就是这个顺序',
    ],
    patternIds: ['dict-count'],
  },
  {
    title: '函数',
    points: [
      '`def f(a):` 定义函数，括号里是参数，函数体要缩进',
      '`return` 把结果交回去给调用处；`print` 只是显示，不交结果',
      '没写 return 的函数返回 `None`；`print(f(x))` 打印 None 多半是忘了 return',
    ],
    patternIds: ['function'],
  },
  {
    title: '类型与 eval（选择题常考）',
    points: [
      '序列类型：列表、元组、字符串（有序、能用下标）；集合、字典不是序列',
      '`eval("1+2")` 把字符串当表达式算，得 3',
      '整数除法结果类型：`7 / 2` 是 3.5，`7 // 2` 是 3，`7 % 2` 是 1',
      '字符串加数字会报错，先转换再算',
    ],
    patternIds: ['eval-convert', 'index-traverse'],
  },
  {
    title: '高频题骨架',
    points: [
      '阶乘：`s = 1`，`for i in range(1, n + 1): s *= i`',
      '判断素数：2 到 n-1 挨个试除，能整除就 flag=False 并 break',
      '斐波那契：`a, b = b, a + b` 一行同时更新，先算右边再赋值',
      '辗转相除求最大公约数：`while y != 0: x, y = y, x % y`，不用 import math',
      '最小公倍数 = 两数乘积 // 最大公约数',
      '冒泡排序：相邻两个比大小，大的往后换，一轮下来最大的沉到最后，共跑 n-1 趟',
      '交换两个变量：`a, b = b, a`',
    ],
    patternIds: ['factorial', 'prime', 'fibonacci', 'gcd-lcm', 'bubble'],
  },
  {
    title: '考试写法一：map / filter 读入（第一梯队）',
    points: [
      '读一行整数标配：`nums = list(map(int, input().split()))`——split 切开、map 逐个 int、list 装成列表',
      '读小数把 int 换 float；读两个数拆包不用 list：`a, b = map(int, input().split())`',
      'map 第一个参数写函数名 `int` 不加括号；map 结果不套 `list()` 打印的是对象不是列表',
      '筛选：`list(filter(lambda x: x % 2 == 0, nums))` 留偶数；lambda 是没名字的小函数',
      'sum/sorted/max 直接吃 map 不用 list：`sum(map(int, input().split()))`',
    ],
    patternIds: ['map-filter', 'split-int'],
  },
  {
    title: '考试写法二：列表推导式（第一梯队）',
    points: [
      '骨架：`[表达式 for 变量 in 列表 if 条件]`，从 for 读起：先遍历、再筛选、最后变换',
      '筛选变换：`[x * 2 for x in nums if x > 6]`；纯变换：`[x ** 2 for x in range(1, n + 1)]`',
      '嵌套一层摊平矩阵：`[x for row in a for x in row]`，左边的 for 是外层',
      '计数：`len([x for x in nums if x > 0])` 或 `sum(1 for x in nums if x > 0)`',
      '生成器写法省内存：`sum(x ** 2 for x in range(1, n + 1))`、`"".join(ch for ch in s if 条件)`',
    ],
    patternIds: ['comprehension'],
  },
  {
    title: '考试写法三：f-string 格式化（第一梯队）',
    points: [
      '保留小数：`f"{avg:.1f}"` 一位、`f"{avg:.2f}"` 两位，末尾自动补 0；round 补不了 0',
      '百分号：`f"{0.856:.1%}"` 得 85.6%；对齐：`f"{5:>3}"` 右对齐、`f"{5:<3}"` 左对齐、补零 `f"{5:03d}"` 得 005',
      '大括号里放任意表达式：`f"{name}: {score:.1f}"`、`f"{max(nums)}"`',
      '老式 % 格式化认读：`"%.1f" % avg`、`"%d" % n`，和 f-string 等价，自己写用 f-string',
      'f 不能漏，漏了原样打印大括号；:.1f 的点不能漏，:1f 是宽度不是小数位',
    ],
    patternIds: ['fstring-format', 'io-basics'],
  },
  {
    title: '考试写法四：内置函数与 sorted 的 key（第一梯队）',
    points: [
      '统计标配：`sum(nums)` 求和、`max/min` 最值、`len` 个数、均值 `sum(nums) / len(nums)`',
      '排序：`sorted(nums)` 升序新列表、`sorted(nums, reverse=True)` 降序、`nums.sort()` 原地排返回 None',
      '按什么排用 key+lambda：`sorted(words, key=lambda w: len(w))` 按长度，`key=abs` 按绝对值',
      '多关键字 key 返回元组：`sorted(scores, key=lambda x: (-x[1], x[0]))` 先分数降序、同分按名字',
      '按分数降序可用 `key=lambda x: -x[1]` 或 `key=lambda x: x[1], reverse=True`。两者都保序，先升序再切片 `[::-1]` 会翻转同分者的顺序',
      '变量名别叫 sum/max/list，会遮住内置函数',
    ],
    patternIds: ['builtins', 'sort-key-lambda', 'sort-sorted'],
  },
  {
    title: '考试写法五：切片（第一梯队）',
    points: [
      '骨架 `s[起:止:步长]` 左闭右开：`s[1:4]` 取下标 1、2、3；省略就是默认头/尾/步长 1',
      '反转 `s[::-1]`，隔一个取 `s[::2]`，最后三个 `s[-3:]`，去掉最后一个 `s[:-1]`',
      '取前几名：`sorted(nums, reverse=True)[:3]`；复制列表 `nums[:]`',
      '切片越界不报错自动截尾，下标越界报 IndexError，区别常考',
    ],
    patternIds: ['slice-adv', 'reverse'],
  },
  {
    title: '考试写法六：集合与去重（第一梯队）',
    points: [
      '去重：`len(set(nums))` 不同值个数，`sorted(set(nums))` 去重后排序输出（集合无序别直接打印）',
      '交并差：`a & b` 都有的、`a | b` 合并去重、`a - b` a 独有的、`a ^ b` 只在一边的',
      '判断在不在：`x in s`；有重复判断：`len(set(nums)) < len(nums)`',
      '空集合写 `set()`，`{}` 是空字典；集合没有下标，s[0] 报错',
    ],
    patternIds: ['set-ops'],
  },
  {
    title: '考试写法七：字符串方法（第一梯队）',
    points: [
      "切与连：`s.split()` 按空白切、`s.split(',')` 按逗号切；`'-'.join(列表)` 连接符在前，数字先 `map(str, ...)`",
      "换与数：`s.replace('旧', '新')`、`s.count('a')` 数次数（不重叠）",
      "找位置：`s.find('x')` 找不到返回 -1，`s.index('x')` 找不到报错；`startswith/endswith` 判断开头结尾",
      '清理与大小写：`s.strip()` 去两端空白、`upper()/lower()`；方法都返回新串，必须 `s = s.strip()` 接住',
      '链式调用：`s.strip().lower().split()` 从左往右一步步变',
    ],
    patternIds: ['str-methods', 'filter-chars'],
  },
  {
    title: '考试写法八：字典进阶与拆包（第一梯队）',
    points: [
      '计数：`d[x] = d.get(x, 0) + 1`；遍历键值一起拿：`for k, v in d.items():`',
      '按值排序：`sorted(d.items(), key=lambda x: -x[1])` 次数降序、同次保首次顺序（词频题标配）',
      '按值找键：`max(d, key=d.get)` 最高分的人；平均值 `sum(d.values()) / len(d)`',
      'keys/values/items 不是列表，要下标先套 list()；遍历时不能边遍历边增删键',
      '元组拆包：`a, b = b, a` 交换，`name, score = input().split()`，`x, *rest = 列表` 星号收剩余',
      'enumerate 带下标：`for i, x in enumerate(nums, 1)` 名次从 1；zip 并行：`for name, score in zip(names, scores)`，按最短截断',
    ],
    patternIds: ['dict-adv', 'enumerate-zip', 'dict-count'],
  },
  {
    title: '进阶一：函数默认参数 / *args / 作用域（第二梯队）',
    points: [
      '默认参数：`def f(a, b=10)`，调用 f(5) 用默认；关键字参数 `f(b=20, a=5)` 按名字对号',
      '*args 收任意多个成元组：`def total(*args): return sum(args)`；调用拆列表 `total(*nums)`',
      '多返回值是元组：`return mx, mn`，调用处 `mx, mn = f()` 拆包接',
      '局部变量只在函数里活，函数里赋值不影响外面；改全局先 `global x` 声明，只读不用',
      '默认参数是列表的坑：`def f(a=[])` 多次调用共用同一列表，选择题经典',
    ],
    patternIds: ['func-adv', 'function'],
  },
  {
    title: '进阶二：异常 try / except（第二梯队）',
    points: [
      '骨架：`try:` 放可能出错的代码，`except ValueError:` 接转换失败，`finally:` 无论如何都执行',
      '输入容错标配：while True 里 try 转 int、成功 break、except 提示重试',
      '错误配对：转换失败 ValueError、除零 ZeroDivisionError、下标越界 IndexError、没键 KeyError、没文件 FileNotFoundError',
      'except 只接写明的那种；具体的写前面，Exception 写最后',
      '看报错三步（traceback）：只看最后一行报错名+原因，再看行号；SyntaxError 漏冒号、NameError 拼写、TypeError 没转类型、ValueError 转不动、IndexError 越界',
    ],
    patternIds: ['try-except', 'traceback', 'errors'],
  },
  {
    title: '进阶三：文件读写（第二梯队）',
    points: [
      "用 with 自动关文件：`with open('data.txt') as f:` 读，`with open('data.txt', 'w') as f:` 写",
      "模式：'r' 读（不存在报错）、'w' 清空重写、'a' 追加；中文加 `encoding='utf-8'`",
      '读法：`f.read()` 全文一个字符串，`f.readlines()` 按行成列表（每行带换行，处理前 strip）',
      '写数字先 str() 或 f-string；词频统计 = read + split + 字典计数 + 按值排序',
    ],
    patternIds: ['file-io'],
  },
  {
    title: '进阶四：递归与二维推导（第二梯队）',
    points: [
      '递归先写出口：`if n <= 1: return 1`，再缩小调用 `return n * fact(n - 1)`；没出口报 RecursionError',
      '读递归从最小 n 往上推；fib 递归指数爆炸，循环版更快',
      '矩阵转置：`[[row[i] for row in a] for i in range(列数)]`；每行和 `[sum(row) for row in a]`',
      '读矩阵一行：`[list(map(int, input().split())) for _ in range(n)]`',
      '建矩阵用 `[[0] * 3 for _ in range(2)]`，别用 `[[0] * 3] * 2`（行是同一引用）',
    ],
    patternIds: ['recursion', 'matrix-comp', 'matrix'],
  },
  {
    title: '进阶五：浅拷贝、is 与 ==、eval（第二梯队）',
    points: [
      '`b = a` 是贴标签不是复制，改 b 就是改 a；真复制 `a[:]` 或 `a.copy()`，只复制最外层叫浅拷贝',
      '嵌套列表浅拷贝内层还共享：`b = a[:]` 后 `b[0].append(9)`，a 也变',
      '`==` 比值，`is` 比是不是同一个对象；判断 None 用 `x is None`，别拿 is 比数字',
      "`eval('1+2')` 把字符串当表达式算得 3；序列类型是列表/元组/字符串，集合字典不是序列",
      '分界原则：能一行写完的统计/筛选/排序用压缩写法；要状态累积的（辗转相除、拆数字、标志位）还是循环骨架',
    ],
    patternIds: ['copy-is', 'eval-convert'],
  },
  {
    title: '认得出就行一：修饰器 @（不用练）',
    points: [
      '要点：不改原函数代码、给函数加功能；`@deco` 写在函数定义上面，等价于 `f = deco(f)`，调用 f 时先跑外层 wrapper、再调原函数',
      "最小例子：`def deco(f):` 里套 `def wrapper(): print('开始'); return f()` 并 `return wrapper`，再在 `def b(): print('hi')` 上面写 `@deco`，`b()` 先打印开始、再打印 hi",
      '选择题陷阱：wrapper 漏了 `return f()` 结果变 `None`，外层漏了 `return wrapper` 函数本身变 `None`；看输出先看 wrapper 里先 print 什么',
      '认读补充：`from functools import wraps` 后在 wrapper 上写 `@wraps(f)` 能保住原函数名 `f.__name__`；叠两个修饰器时离函数最近的先套，`@a` 在上、`@b` 在下等价于 `f = a(b(f))`，执行时 a 的外层先跑',
    ],
    patternIds: [],
  },
  {
    title: '认得出就行二：生成器 yield（不用练）',
    points: [
      '要点：函数里有 `yield` 就是生成器，调用时不立刻执行，for 遍历时才逐个产出；`yield` 是暂停后继续，`return` 是直接结束、且 return 的值遍历时拿不到',
      '最小例子：`def gen(): yield 1; yield 2`，`g = gen()` 这一步什么都不打印，`for x in g: print(x)` 才依次打印 1、2',
      '选择题陷阱：生成器只能走一遍、走完就空，同一个 g 第二次遍历没东西；想再来一遍要重新 `g = gen()`',
      '认读补充：小括号的生成器表达式也是惰性求值、边用边算，`sum(x * x for x in range(4))` 得 14，不先生成整个列表',
    ],
    patternIds: [],
  },
  {
    title: '常见报错怎么看',
    points: [
      '`NameError`：名字没定义或拼错了，先查拼写（spilt、sirt 这种）',
      '`TypeError`：类型不对，多半是字符串和数字直接相加，先 int() 转换',
      '`IndexError`：下标越界，列表长度是 n，下标只能到 n-1',
      '`IndentationError`：缩进错了，检查冒号下一行有没有缩进、同一块缩进是否一致',
      '报错先看最后一行说的是什么，再看行号指的那一行',
    ],
    patternIds: ['errors'],
  },
  {
    title: '判题系统避坑（学习通式严格判题）',
    points: [
      "`input()` 不要带提示词：`input('请输入：')` 的提示会写进输出，逐字符比对直接判错；判题题一律写 `input()`",
      '输出对齐示例：判题逐字符比，空格、换行、小数位都算；`8.67` 和 `8.670`、`5.00` 和 `5.0` 不是一回事，交之前拿示例逐字对一遍',
      '高频拼写核对：`isdigit`（不是 indigit）、`endswith`（中间有 s）、`strip`、`split`、`discard`、`remove`、`find`、`index`、`insert`、`upper`，提交前逐个默念',
      '冒号与缩进：`def`、`if`、`elif`、`for`、`while` 行尾加冒号、下一行缩进 4 格；`elif` 必须带条件，`else` 不带条件',
      '变量名全程一致、函数名照抄题目：`makeForm`、`my_sum` 大小写下划线不能改，读入叫 `word` 下面就别写 `w`',
      "先看输入格式再写读入：单个数一行 `int(input())`、逗号分隔 `input().split(',')`、空格一行多个数 `list(map(int, input().split()))`、字符串一行 `input().strip()`、quit 哨兵多行 `while True` 读到 quit 输出「程序退出」break",
      '分支覆盖自查：每个分支拿一个样例跑一遍再交，比如 be、have、study（y 结尾）、watch（es 结尾）、make（普通）、quit，六个分支全验到',
      '盲判自查顺序：只报第几条对错时，先看对错分布定位分支，再按拼写→输入格式→输出格式→算法排查；特殊分支对、普通分支全错，先查普通分支第一个碰到的方法名',
    ],
    patternIds: ['judge-system', 'errors'],
  },
  {
    title: '代码规范 PEP 8（不是错，是好看）',
    points: [
      'PEP 8 是 Python 官方的写法规范：不遵守大多也能跑，但写规范了更好读、改卷看着也舒服',
      '运算符两边加空格：好 `x = a + b`，难看 `x=a+b`',
      '逗号后面加空格、冒号前面不加：好 `print(a, b)` 和 `if x > 0:`，难看 `print(a,b)` 和 `if x > 0 :`',
      '括号里面不加空格，函数名和括号之间也不加：好 `print(x)`、`len(s)`，难看 `print( x )`、`len (s)`',
      '缩进每层 4 个空格，不用 Tab、更不能空格和 Tab 混用（混用会直接报错），同一层必须对齐',
      '变量和函数名用小写加下划线：好 `student_name`、`is_prime`，难看 `StudentName`、`a1b2`',
      '名字要表意：好 `total`、`count`、`avg`，少用看不懂的 `s`、`x`、`a`（循环变量 `i`、`j` 例外）；常量全大写 `PI = 3.14`',
      '一行别太长（官方建议不超过 79 个字符，太长就拆）；函数和函数之间空两行，函数内部逻辑分段空一行，文件最后留一个空行',
      '判断空列表直接写 `if nums:`，不用写 `if len(nums) > 0:`（考试可以不用，知道就行）',
      '判断是不是 None 写 `x is None`，不写 `x == None`；布尔判断直接写 `if flag:`，不写 `if flag == True:`',
      '一行只写一条语句，别用分号把几句挤一行：好分两行写 `a = 1` 和 `b = 2`，难看 `a = 1; b = 2`',
      '注释用 `#`，和代码之间空两格、注释内容前加一个空格：`x = 1  # 计数器`',
      '最该先改的三样：变量名拼写全程统一（别一会儿 `nums` 一会儿 `num`）、运算符两边加空格、缩进全程 4 空格对齐；做到这三样，代码立刻像样，报错也少一半',
    ],
    patternIds: ['io-basics', 'errors'],
  },
];
export const SUMMARY_CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'basic', label: '基础' },
  { key: 'exam', label: '考试写法' },
  { key: 'adv', label: '进阶' },
  { key: 'recognize', label: '认得出就行' },
  { key: 'pitfall', label: '避坑与规范' },
] as const;

type SummaryCategoryKey = (typeof SUMMARY_CATEGORIES)[number]['key'];
type SummaryGroupKey = Exclude<SummaryCategoryKey, 'all'>;

export function summaryGroupOf(title: string): SummaryGroupKey {
  if (title.startsWith('考试写法')) return 'exam';
  if (title.startsWith('进阶')) return 'adv';
  if (title.startsWith('认得出')) return 'recognize';
  if (title.startsWith('常见报错') || title.startsWith('判题系统') || title.startsWith('代码规范'))
    return 'pitfall';
  return 'basic';
}

export function summaryShortTitle(title: string): string {
  return title
    .replace(/^考试写法[一二三四五六七八]：/, '')
    .replace(/^进阶[一二三四五]：/, '')
    .replace(/^认得出就行[一二]：/, '')
    .replace(/（第一梯队）|（第二梯队）|（不用练）|（选择题常考）/g, '');
}

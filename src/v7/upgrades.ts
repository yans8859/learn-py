import type { ProgramProblem, TestCase } from './data';

// Each short solution is paired with the original loop-by-loop explanation.
const short: Record<string, [string, string]> = {
  'two-sum': ['print(int(input()) + int(input()))', '两次 input 从左到右读两行，先分别转为整数再相加。'],
  'odd-even': [
    'print("偶数" if int(input()) % 2 == 0 else "奇数")',
    '条件表达式先判断余数，再选一个字符串交给 print。',
  ],
  grade: [
    's = int(input())\nprint("A" if s >= 90 else "B" if s >= 80 else "C" if s >= 60 else "D")',
    '从最高门槛向下判断。多层条件难读时，优先写原理版的 elif。',
  ],
  countdown: [
    'for i in range(int(input()), 0, -1):\n    print(i)',
    '步长 -1 表示倒着走，右端点 0 不参与。',
  ],
  'print-line': [
    'print(*range(1, int(input()) + 1))',
    '星号把序列拆成多个参数，print 在参数之间加一个空格。',
  ],
  'sum-until-zero': [
    's = 0\nwhile True:\n    n = int(input())\n    if n == 0:\n        break\n    s += n\nprint(s)',
    '哨兵循环没有更短的考试写法，while True 加 break 就是标配：读到 0 先停、再累加。sum(iter(lambda...)) 那种一行流认得出就行，不要求会写。',
  ],
  'digit-product': [
    's = 1\nfor ch in input().strip():\n    s *= int(ch)\nprint(s)',
    '按字符遍历数字串，逐个转成整数连乘进 s，初值放 1。math.prod 能一行连乘，认得出就行，考试写循环更稳。',
  ],
  'digit-sum': ['print(sum(map(int, input().strip())))', '遍历每个数字字符，转成整数后交给 sum。'],
  'digit-count': ['print(len(str(int(input()))))', '先 int 去掉可能的前导零，再用 len 数十进制位数。'],
  prime: [
    'n = int(input())\nflag = n >= 2\nfor i in range(2, int(n ** 0.5) + 1):\n    if n % i == 0:\n        flag = False\n        break\nprint("是素数" if flag else "不是素数")',
    '合数至少有一个因子不超过平方根，所以只试除到 int(n ** 0.5)，比原理版试到 n-1 快。n=2 时 range 是空的，flag 保持 True。all(...) 一行写法认得出就行。',
  ],
  factorial: [
    'n = int(input())\ns = 1\nfor i in range(1, n + 1):\n    s *= i\nprint(s)',
    '累乘器 s 初值放 1，从 1 乘到 n；n=0 时循环不进，s 还是 1，正好是 0 的阶乘。math.factorial 能直接算，认得出就行。',
  ],
  'find-flag': [
    'nums = list(map(int, input().split()))\nprint("找到了" if int(input()) in nums else "没找到")',
    'in 做成员判断，目标值和列表元素都要先转成整数。',
  ],
  fib: [
    'a, b = 1, 1\nfor _ in range(int(input())):\n    print(a)\n    a, b = b, a + b',
    '多重赋值会先算好右侧的两项。下方用临时变量把更新过程展开。',
  ],
  gcd: [
    'a, b = abs(int(input())), abs(int(input()))\nwhile b:\n    a, b = b, a % b\nprint(a)',
    '先取绝对值处理负数。余数变成 0 时，另一个数就是公约数。',
  ],
  'function-sum': [
    'def total(n):\n    return n * (n + 1) // 2\n\nprint(total(int(input())))',
    '首尾配对后每对和为 n+1，共 n/2 对。连乘再整除可以避免浮点误差。',
  ],
  lcm: [
    'a, b = abs(int(input())), abs(int(input()))\nx, y = a, b\nwhile y:\n    x, y = y, x % y\nprint(a // x * b if x else 0)',
    '先求最大公约数，先整除再乘。两个数都是零时按题目约定输出 0。',
  ],
  bubble: [
    'a = list(map(int, input().split()))\nfor end in range(len(a) - 1, 0, -1):\n    changed = False\n    for i in range(end):\n        if a[i] > a[i + 1]:\n            a[i], a[i + 1] = a[i + 1], a[i]\n            changed = True\n    if not changed:\n        break\nprint(a)',
    '某一趟没有交换，说明已经有序，可以提前结束。',
  ],
  'function-prime': [
    'def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0:\n            return False\n    return True\n\nprint(is_prime(int(input())))',
    '把试除范围限制到平方根，找到因子立刻 return False，全试完没找到才 return True。注意平方根本身也要检查，所以 range 右边写 +1。',
  ],
};
const fixes: Record<string, string> = {
  fib: 'n = int(input())\na = 1\nb = 1\nfor i in range(n):\n    print(a)\n    next_num = a + b\n    a = b\n    b = next_num',
  gcd: 'x = abs(int(input()))\ny = abs(int(input()))\nwhile y != 0:\n    remainder = x % y\n    x = y\n    y = remainder\nprint(x)',
  lcm: 'a = abs(int(input()))\nb = abs(int(input()))\nif a == 0 or b == 0:\n    print(0)\nelse:\n    x = a\n    y = b\n    while y:\n        r = x % y\n        x = y\n        y = r\n    print(a * b // x)',
  'dict-count':
    'd = {}\nfor token in input().split():\n    x = int(token)\n    if x not in d:\n        d[x] = 0\n    d[x] += 1\nfor k in d:\n    print(k, d[k])',
  'try-input':
    's = input()\ntry:\n    value = int(s)\nexcept ValueError:\n    print("输入错误")\nelse:\n    if value == 0:\n        print("不能为0")\n    else:\n        result = value + value\n        print(result)',
  'func-default-args':
    'def total(*args, scale=1):\n    result = 0\n    for x in args:\n        result += x\n    return result * scale\n\nnums = []\nfor x in input().split():\n    nums.append(int(x))\nprint(total(*nums))\nprint(total(*nums, scale=10))',
  'recursion-fact':
    'def fact(n):\n    if n == 0:\n        return 1\n    previous = fact(n - 1)\n    result = n * previous\n    return result\n\nn = int(input())\nprint(fact(n))',
};
const edge: Record<string, [string, string][]> = {
  'two-sum': [
    ['-20\n-4', '-24'],
    ['9007199254740992\n1', '9007199254740993'],
  ],
  'odd-even': [
    ['-7', '奇数'],
    ['-8', '偶数'],
  ],
  grade: [
    ['0', 'D'],
    ['59', 'D'],
    ['79', 'C'],
    ['80', 'B'],
    ['89', 'B'],
    ['90', 'A'],
    ['100', 'A'],
  ],
  'sum-n': [
    ['0', '0'],
    ['1000', '500500'],
  ],
  countdown: [
    ['2', '2\n1'],
    ['0', ''],
    ['-3', ''],
  ],
  'print-line': [
    ['3', '1 2 3'],
    ['0', ''],
  ],
  'square-sum': [
    ['1', '1'],
    ['0', '0'],
  ],
  'sum-until-zero': [
    ['-2\n2\n0', '0'],
    ['-8\n-9\n0', '-17'],
  ],
  'digit-product': [
    ['10', '0'],
    ['99', '81'],
  ],
  'digit-sum': [
    ['1', '1'],
    ['10101', '3'],
  ],
  'digit-count': [['100000000000', '12']],
  'reverse-string': [
    ['春天2026', '6202天春'],
    ['a b!', '!b a'],
  ],
  palindrome: [
    ['山水山', '是回文'],
    ['Abba', '不是回文'],
  ],
  'even-filter': [['0 -4 -2 1 -2', '[-4, -2, -2, 0]']],
  'hex-filter': [['aG0 HfZ9!', 'a0f9']],
  'avg-filter': [
    ['-2 -2', '-2.0\n[]'],
    ['1 1 1 2', '1.2\n[2]'],
  ],
  'count-positive': [['0 0 0', '0']],
  'max-min': [['-21 -21', '-21\n-21']],
  prime: [
    ['49', '不是素数'],
    ['97', '是素数'],
  ],
  factorial: [
    ['0', '1'],
    ['23', '25852016738884976640000'],
  ],
  'find-flag': [['-1 0 3\n0', '找到了']],
  'char-count': [['风起风落\n风', '2']],
  'dict-count': [['01 1 +1 -1', '1 3\n-1 1']],
  fib: [
    ['2', '1\n1'],
    ['0', ''],
  ],
  gcd: [
    ['0\n6', '6'],
    ['-24\n-18', '6'],
    ['0\n0', '0'],
  ],
  'matrix-row-sum': [['-1 -2 -3\n0 0 0\n3 2 1', '-6\n0\n6']],
  'function-sum': [['0', '0']],
  lcm: [
    ['0\n0', '0'],
    ['0\n9', '0'],
    ['-3\n-4', '12'],
  ],
  bubble: [
    ['0 -5 0 12 -1', '[-5, -1, 0, 0, 12]'],
    ['4', '[4]'],
  ],
  'function-prime': [
    ['49', 'False'],
    ['41', 'True'],
  ],
  'map-avg2': [
    ['-1 0 0', '-0.33'],
    ['1 0 0 0 0 0 0 0', '0.12'],
  ],
  'comp-squares': [
    ['0', '[]'],
    ['-3', '[]'],
  ],
  'comp-even-square': [['0 -4 2 -2', '[0, 4, 4, 16]']],
  'builtins-stats': [['0 -3 0 3', '0 3 -3 4']],
  top3: [['-8 -1 -9 -1', '[-1, -1, -8]']],
  'sort-by-len': [['hi x z yo y', 'x z y hi yo']],
  'filter-count': [['0 -1 0 5\n-1', '3\n[0, 0, 5]']],
  'dedup-sorted': [['0 -1 0 -2 -1', '-2 -1 0']],
  'join-replace': [['a  B c', 'a--B-c\nA  B C']],
  'common-set': [['3 1 1\n1 3', '1 3\n']],
  'best-student': [['3\n林 0\n周 0\n马 0', '林 0']],
  'rank-enumerate': [['0 0', '1. 0\n2. 0']],
  'word-freq-sort': [['x z z a x a', 'x 2\nz 2\na 2']],
  'zip-report': [
    ['Tom Li\n2.25 2.75', 'Tom: 2.2\nLi: 2.8'],
    ['甲 乙 丙\n90 80', '甲: 90.0\n乙: 80.0'],
    ['甲\n90 80', '甲: 90.0'],
  ],
  'func-default-args': [['-2 2 0', '0\n0']],
  'try-input': [
    ['+3', '6'],
    ['   -4  ', '-8'],
    ['-0', '不能为0'],
    ['5.1', '输入错误'],
  ],
  'file-wordcount': [['dog  bird bird dog', '4\ndog']],
  'recursion-fact': [['12', '479001600']],
  'matrix-transpose': [['-1 0 -1\n1 0 1', '-1 1\n0 0\n-1 1']],
  'exam-combo': [['3 3 3', '3.0\n[]\n0']],
  'p9-my-sum': [['30\n8', '48']],
  'p9-dot-product': [['-2;-1\n-3;-4', '10']],
  'p9-make-form': [['city\nbox\nknife\nend', 'cities\nboxes\nknives\n输入结束']],
  'p9-digit-chinese': [['10001', 'one zero zero zero one']],
  'p9-judge-scores': [['4\n0\n10\n10\n0', '5.00']],
  'p9-judge-scores-space': [['4 4 4', '4.00']],
};
export function upgrade(p: ProgramProblem) {
  const id = p.id.replace(/^p-/, '');
  if (short[id]) {
    p.principleSolution = p.solution;
    p.solution = short[id][0];
    p.steps.unshift(short[id][1]);
  }
  if (fixes[id]) p.principleSolution = fixes[id];
  if (id === 'dict-count')
    p.steps = [
      '输入 01、1、+1 时，都先转为同一个整数 1。',
      '用 get(x, 0) 取得已有次数，第一次出现时从 0 加起。',
      '按字典键的插入顺序输出，重复更新已有键不会改变它的位置。',
    ];
  if (id === 'recursion-fact')
    p.steps = [
      '0 的阶乘是 1，这是最小的子问题。',
      'fact(3) 需要先得到 fact(2)，依次递归到出口，再从内到外连乘。',
    ];
  if (id === 'try-input')
    p.steps = [
      'int 能识别前后空格和正负号，直接尝试转换最准确。',
      '遇到无法转换的内容，例如 5.1，进入 except。原理版用 else 把转换成功的情况单独组织。',
    ];
  if (id === 'digit-product') p.prompt = '输入不带前导零的正整数 n（至少两位），输出各位数字的乘积。';
  if (id === 'digit-sum') p.prompt = '输入不带前导零的正整数 n，输出各位数字之和。';
  if (id === 'factorial') p.prompt = '输入非负整数 n，输出 n 的阶乘。0 的阶乘为 1。';
  if (id === 'join-replace')
    p.prompt =
      '读入一行英文。第一行将原文中的每个空格替换为连字符 -，第二行输出原文的大写形式，保留原有空格。';
  if (id === 'best-student') p.prompt += '学生至少 1 人，姓名互不重复，分数为 0 到 100 的整数。';
  if (id === 'file-wordcount') p.prompt += '输入至少含一个单词，以空白分隔，区分大小写。';
  if (['gcd', 'lcm'].includes(id)) p.prompt += '结果非负，两个数都是 0 时约定输出 0。';
  if (id.startsWith('p9-judge-scores'))
    p.steps = p.steps.map((t) =>
      t.replace('原理版用总和减最高最低再除以 n-2，结果一样。', '原理版先记下极值，各删除一次后再求和。'),
    );
  if (id === 'p9-digit-chinese') p.prompt = p.prompt.replace('正整数', '非负整数');
  if (id.startsWith('p9-judge-scores')) {
    p.prompt += '裁判至少 3 人，按 Python 的 :.2f 格式输出。';
    p.principleSolution = p
      .principleSolution!.replace(
        'total = sum(scores) - max(scores) - min(scores)',
        'highest = max(scores)\nlowest = min(scores)\nscores.remove(highest)\nscores.remove(lowest)\ntotal = sum(scores)',
      )
      .replace('total / (len(scores) - 2)', 'total / len(scores)');
  }
  p.tests.push(...(edge[id] || []).map(([input, output]) => ({ input, output })));
  if (!p.variant && !p.strictJudge) p.variant = (seed) => makeVariant(id, seed);
}
function makeVariant(id: string, seed: number) {
  const mk = (i: number): TestCase => {
    const n = (seed - 1) * 3 + i + 1,
      a = 2 + ((n * 13) % 83),
      b = 1 + (n % 11),
      x = 'sea' + n;
    const cases: Record<string, [string, string]> = {
      'sort-by-len': [x + ' kiwi ox fig red', 'ox fig red ' + (x.length <= 4 ? x + ' kiwi' : 'kiwi ' + x)],
      'join-replace': ['Wind  ' + x + ' Bay', 'Wind--' + x + '-Bay\nWIND  ' + x.toUpperCase() + ' BAY'],
      'common-set': ['-2 ' + a + ' 0 ' + a + ' -1\n' + a + ' 0 99', '0 ' + a + '\n-2 -1'],
      'best-student': ['3\n' + x + ' ' + a + '\nKai ' + a + '\nMo ' + (a - 1), x + ' ' + a],
      'word-freq-sort': [x + ' sea sky ' + x + ' sky ice', x + ' 2\nsky 2\nsea 1\nice 1'],
      'zip-report': [x + ' Lin\n' + a + '.25 ' + b + '.75', x + ': ' + a + '.2\nLin: ' + b + '.8'],
      'func-default-args': [n + ' -' + a + ' ' + b, n - a + b + '\n' + (n - a + b) * 10],
      'try-input': i === 0 ? ['+' + n, String(2 * n)] : i === 1 ? ['x' + a, '输入错误'] : ['-0', '不能为0'],
      'file-wordcount': ['ice ' + x + ' ' + x + ' ice ' + x, '5\n' + x],
    };
    const [input, output] = cases[id] ?? ['', ''];
    return { input, output };
  };
  const tests = [0, 1, 2].map(mk);
  return { sampleInput: tests[0]?.input ?? '', sampleOutput: tests[0]?.output ?? '', tests };
}

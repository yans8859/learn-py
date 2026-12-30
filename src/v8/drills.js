// Independent mini-exercises. They do not alter the existing 208 problem IDs.
export const drills = [
  [
    '补全代码',
    '偶数之和',
    '补全 ___，输出 1 到 n 之间所有偶数的和。',
    'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    if ___:\n        total += i\nprint(total)',
    'i % 2 == 0',
    [
      ['6', '12'],
      ['1', '0'],
      ['9', '20'],
    ],
  ],
  [
    '补全代码',
    '去掉空格',
    '补全 ___，去掉输入两端的空白，保留中间的空格。',
    's = input()\nprint(s.___)',
    'strip()',
    [
      ['  blue sky   ', 'blue sky'],
      [' snow', 'snow'],
      ['  a  b  ', 'a  b'],
    ],
  ],
  [
    '补全代码',
    '统计字母',
    '补全 ___，统计小写 a 出现的次数。',
    's = input()\nprint(___)',
    's.count("a")',
    [
      ['banana', '3'],
      ['Apple', '0'],
      ['a', '1'],
    ],
  ],
  [
    '排列代码',
    '平均数',
    '用上下箭头给四行代码排序，求一行整数的平均数。',
    'line = input()\nnums = list(map(int, line.split()))\naverage = sum(nums) / len(nums)\nprint(average)',
    '',
    [
      ['1 3', '2.0'],
      ['1 2 3 4', '2.5'],
    ],
  ],
  [
    '排列代码',
    '翻转单词',
    '调整四行顺序，将输入的单词逆序拼接。',
    'line = input()\nwords = line.split()\nwords.reverse()\nprint(" ".join(words))',
    '',
    [
      ['a b', 'b a'],
      ['one two three', 'three two one'],
    ],
  ],
  [
    '排列代码',
    '字母频率',
    '按正确顺序排好代码，输出单词里首字母出现的次数。',
    'word = input()\nfirst = word[0]\ncount = word.count(first)\nprint(count)',
    '',
    [
      ['level', '2'],
      ['aaaa', '4'],
      ['code', '1'],
    ],
  ],
  [
    '修改错误',
    '边界漏算',
    '修正代码，求 1 到 n 的和，包含 n。',
    'n = int(input())\nprint(sum(range(1, n)))',
    'n = int(input())\nprint(sum(range(1, n+1)))',
    [
      ['1', '1'],
      ['4', '10'],
      ['10', '55'],
    ],
  ],
  [
    '修改错误',
    '字符串相加',
    '修正输入处理，输出两个整数的和。',
    'a, b = input().split()\nprint(a + b)',
    'a, b = map(int, input().split())\nprint(a+b)',
    [
      ['8 2', '10'],
      ['-1 3', '2'],
    ],
  ],
  [
    '修改错误',
    '列表下标',
    '修正代码，打印最后一个单词。',
    'words = input().split()\nprint(words[len(words)])',
    'words = input().split()\nprint(words[-1])',
    [
      ['study hard', 'hard'],
      ['hello', 'hello'],
    ],
  ],
];

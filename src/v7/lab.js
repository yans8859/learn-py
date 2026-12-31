export const examples = [
  ['循环求和', '', 's = 0\nfor i in range(1, 4):\n    s += i\nprint(s)'],
  ['读一行名字', 'Python', 'name = input()\nprint(f"你好，{name}！")'],
  [
    '分类与判断',
    '85',
    'score = int(input())\nif score >= 90:\n    print("优秀")\nelif score >= 60:\n    print("及格")\nelse:\n    print("还需练习")',
  ],
  [
    '循环跟踪',
    '5',
    'n = int(input())\ns = 0\nfor i in range(1, n + 1):\n    s += i\n    print(f"第 {i} 轮，累加值 {s}")',
  ],
  [
    '列表与平均值',
    '3 9 5 1',
    'nums = list(map(int, input().split()))\nprint("总和", sum(nums))\nprint("最大值", max(nums))\nprint(f"平均数 {sum(nums) / len(nums):.2f}")',
  ],
  [
    '观察迭代器',
    '10 20 30',
    'it = map(int, input().split())\nprint("第一次取数", list(it))\nprint("第二次取数", list(it))\n# 想重复使用，试试先用 list 保存',
  ],
  [
    '函数与递归',
    '5',
    'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nn = int(input())\nif 0 <= n <= 100:\n    print(fact(n))\nelse:\n    print("请给出 0 到 100 的整数")',
  ],
  [
    '虚拟文件读写',
    'Hello Python',
    's = input()\nwith open("notes.txt", "w", encoding="utf-8") as f:\n    f.write(s)\n\nwith open("notes.txt", encoding="utf-8") as f:\n    print(f.read())',
  ],
];

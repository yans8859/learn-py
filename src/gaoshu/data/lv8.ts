import { c, f, s, r, type Q } from "./types";

export const lv8: Q[] = [
  c(8, {
    title: "p 标尺·无穷区间",
    stem: r`反常积分 $\int_1^{+\infty}\dfrac{dx}{x^p}$ 收敛的条件是（　）`,
    options: ["$p>1$", "$p<1$", "$p>0$", "$p=1$"],
    answer: 0,
    explain: r`套路：p 标尺先认型再套——无穷区间 $\int_1^\infty\dfrac{dx}{x^p}$，$p>1$ 收敛。
直观：尾巴衰减得够快（$p$ 大），总面积有限。
反常积分近 5 套套套有，近年还出大题，标尺背死。`,
    kp: "improper", src: "历年卷常考 · 反常积分（近年加重）",
  }),
  c(8, {
    title: "p 标尺·瑕点",
    stem: r`反常积分 $\int_0^1\dfrac{dx}{x^p}$ 收敛的条件是（　）`,
    options: ["$p>1$", "$p<1$", "$p>0$", "$p=1$"],
    answer: 1,
    explain: r`套路：有限奇点方向相反——$\int_0^1\dfrac{dx}{x^p}$，$p<1$ 收敛。
直观：奇点附近冲得不太猛（$p$ 小），面积有限。
两个方向别记反：无穷远要 $p$ 大，瑕点要 $p$ 小（易错点第 7 条）。`,
    kp: "improper", src: "历年卷常考 · 反常积分",
  }),
  f(8, {
    title: "反常积分计算填空",
    stem: r`$\int_1^{+\infty}\dfrac{dx}{x^2}=$ ____（填数值）`,
    answer: "1",
    explain: r`套路：先判敛散（$p=2>1$ 收敛）再算：$\left[-\dfrac1x\right]_1^{+\infty}=0-(-1)=1$。
写大题先说收敛再计算，顺序有分。`,
    kp: "improper", src: "历年卷常考 · 反常积分",
    verify: "integrate(1/x**2,(x,1,oo))|1",
  }),
  f(8, {
    title: "瑕积分计算填空",
    stem: r`$\int_0^1\dfrac{dx}{\sqrt{x}}=$ ____（填数值）`,
    answer: "2",
    explain: r`套路：$\dfrac{1}{\sqrt{x}}=x^{-1/2}$，$p=\dfrac12<1$ 收敛。
$\int_0^1x^{-1/2}dx=\left[2\sqrt{x}\right]_0^1=2$。`,
    kp: "improper", src: "历年卷常考 · 反常积分",
    verify: "integrate(1/sqrt(x),(x,0,1))|2",
  }),
  c(8, {
    title: "p=1 是分界",
    stem: r`反常积分 $\int_1^{+\infty}\dfrac{dx}{x}$（　）`,
    options: ["收敛于 1", "发散", "收敛于 0", "收敛于 $e$"],
    answer: 1,
    explain: r`套路：$p=1$ 正好卡在分界上，两边都发散。
$\int_1^A\dfrac{dx}{x}=\ln A\to\infty$。$\dfrac1x$ 衰减太慢，尾巴面积无穷大。`,
    kp: "improper", src: "历年卷常考 · 反常积分",
  }),
  c(8, {
    title: "比较判别敛散",
    stem: r`反常积分 $\int_1^{+\infty}\dfrac{dx}{x^2+1}$（　）`,
    options: ["发散", "收敛", "无法判断", "等于 0"],
    answer: 1,
    explain: r`套路：和 p 标尺比大小——$\dfrac{1}{x^2+1}<\dfrac{1}{x^2}$，右边收敛，所以左边收敛。
比较判别：比收敛的小 → 收敛；比发散的大 → 发散。
顺带值是 $\dfrac\pi4$（$\arctan x$ 代限）。`,
    kp: "improper", src: "历年卷常考 · 反常积分敛散",
    verify: "integrate(1/(x**2+1),(x,1,oo))|pi/4",
  }),
  s(8, {
    title: "瑕点识别·关键一步",
    stem: r`判断 $\int_0^2\dfrac{dx}{x-1}$ 的敛散性。第一步是？`,
    options: [
      "直接套牛顿-莱布尼茨公式算 $\ln|x-1|$ 代限",
      "先找瑕点 $x=1$，在瑕点处拆成两个反常积分分别判断",
      "用 p 标尺，$p=1$ 收敛",
      "换元 $t=x-1$ 后当普通积分算",
    ],
    answer: 1,
    explain: r`套路：被积函数在区间内部无定义（瑕点），先拆开再判断，一边发散整体发散。
$\int_0^1\dfrac{dx}{x-1}$ 在瑕点附近像 $\int\dfrac{dt}{t}$，$p=1$ 发散，所以原积分发散。
直接代限会算出 $\ln1-\ln1=0$ 的假答案，这是固定坑。`,
    kp: "improper", src: "历年卷常考 · 瑕积分",
  }),
  c(8, {
    title: "指数衰减积分",
    stem: r`$\int_0^{+\infty}e^{-x}\,dx=$（　）`,
    options: ["$0$", "$1$", "$e$", "发散"],
    answer: 1,
    explain: r`套路：$\left[-e^{-x}\right]_0^{+\infty}=0-(-1)=1$。
指数衰减比任何幂都快，这类积分都收敛。`,
    kp: "improper", src: "历年卷常考 · 反常积分",
    verify: "integrate(exp(-x),(x,0,oo))|1",
  }),
  f(8, {
    title: "指数积分填空",
    stem: r`$\int_0^{+\infty}e^{-2x}\,dx=$ ____（填数值）`,
    answer: "1/2",
    explain: r`套路：$\int_0^\infty e^{-ax}dx=\dfrac1a$（$a>0$），这里 $a=2$ 得 $\dfrac12$。
你做过的 1.(5) 型：$\int_0^\infty e^{-px}\sin\omega x\,dx=\dfrac{\omega}{p^2+\omega^2}$，同族。`,
    kp: "improper", src: "你做过的同类 · 反常积分1.(5)",
    verify: "integrate(exp(-2*x),(x,0,oo))|1/2",
  }),
  c(8, {
    title: "带 sin 的比较判别",
    stem: r`反常积分 $\int_1^{+\infty}\dfrac{dx}{x^2+\sin x}$（　）`,
    options: ["发散", "收敛", "无法判断", "等于 $\pi$"],
    answer: 1,
    explain: r`套路：分母 $x^2+\sin x\ge x^2-1$，$x$ 大时被积函数 $\le\dfrac{2}{x^2}$ 量级，和收敛的 $\int\dfrac{dx}{x^2}$ 比较。
$\sin x$ 有界，改变不了 $x^2$ 的主导衰减，所以收敛。`,
    kp: "improper", src: "历年卷常考 · 反常积分敛散",
  }),
  c(8, {
    title: "麦克劳林·e^x",
    stem: r`$e^x$ 的麦克劳林展开（到 $x^2$ 项）是（　）`,
    options: [
      r`$1+x+\dfrac{x^2}{2}+o(x^2)$`,
      r`$1+x+x^2+o(x^2)$`,
      r`$x+\dfrac{x^2}{2}+o(x^2)$`,
      r`$1+\dfrac{x^2}{2}+o(x^2)$`,
    ],
    answer: 0,
    explain: r`套路：麦克劳林六展开背熟，$e^x=1+x+\dfrac{x^2}{2!}+\dfrac{x^3}{3!}+\cdots$。
系数是阶乘的倒数：$\dfrac{1}{2!}=\dfrac12$。符号说清：$o(x^2)$ 是佩亚诺余项，表示比 $x^2$ 更高阶的小量。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林（近年加重）",
  }),
  c(8, {
    title: "麦克劳林·sin x",
    stem: r`$\sin x$ 的麦克劳林展开（到 $x^3$ 项）是（　）`,
    options: [
      r`$x-\dfrac{x^3}{6}+o(x^3)$`,
      r`$x+\dfrac{x^3}{6}+o(x^3)$`,
      r`$1-\dfrac{x^2}{2}+o(x^3)$`,
      r`$x-\dfrac{x^3}{3}+o(x^3)$`,
    ],
    answer: 0,
    explain: r`套路：$\sin x=x-\dfrac{x^3}{3!}+\dfrac{x^5}{5!}-\cdots$，奇函数只有奇次项，符号交替。
$3!=6$，系数 $\dfrac16$。这也解释了 $\lim\dfrac{x-\sin x}{x^3}=\dfrac16$（第 1 关）。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林",
  }),
  f(8, {
    title: "ln(1+x) 系数填空",
    stem: r`$\ln(1+x)$ 的麦克劳林展开中 $x^2$ 项的系数是 ____（填数值）`,
    answer: "-1/2",
    explain: r`套路：$\ln(1+x)=x-\dfrac{x^2}{2}+\dfrac{x^3}{3}-\cdots$，分母是次数本身、符号交替。
$x^2$ 系数 $-\dfrac12$。注意只在 $-1<x\le1$ 收敛，展开式使用范围别写错。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林",
  }),
  c(8, {
    title: "麦克劳林·1/(1-x)",
    stem: r`$\dfrac{1}{1-x}$ 的麦克劳林展开是（　）`,
    options: [
      r`$1+x+x^2+x^3+\cdots$`,
      r`$1-x+x^2-x^3+\cdots$`,
      r`$x+x^2+x^3+\cdots$`,
      r`$1+\dfrac{x}{2}+\dfrac{x^2}{3}+\cdots$`,
    ],
    answer: 0,
    explain: r`套路：等比级数 $\dfrac{1}{1-x}=1+x+x^2+\cdots$（$|x|<1$）。
把 $x$ 换成 $-x$ 得 $\dfrac{1}{1+x}=1-x+x^2-\cdots$，套已知展开时注意这个替换。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林",
  }),
  c(8, {
    title: "麦克劳林·根号",
    stem: r`$\sqrt{1+x}$ 的麦克劳林展开（到 $x^2$ 项）是（　）`,
    options: [
      r`$1+\dfrac{x}{2}-\dfrac{x^2}{8}+o(x^2)$`,
      r`$1+\dfrac{x}{2}+\dfrac{x^2}{8}+o(x^2)$`,
      r`$1+x-\dfrac{x^2}{2}+o(x^2)$`,
      r`$\dfrac{x}{2}-\dfrac{x^2}{8}+o(x^2)$`,
    ],
    answer: 0,
    explain: r`套路：$(1+x)^\alpha$ 型展开，$\alpha=\dfrac12$：$1+\dfrac12x+\dfrac{\frac12(\frac12-1)}{2}x^2=1+\dfrac{x}{2}-\dfrac{x^2}{8}$。
这也给出等价无穷小 $\sqrt{1+x}-1\sim\dfrac{x}{2}$ 的来历。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林",
  }),
  s(8, {
    title: "麦克劳林求极限·关键一步",
    stem: r`求 $\lim\limits_{x\to0}\dfrac{e^x-1-x-\dfrac{x^2}{2}}{x^3}$。关键一步是？`,
    options: [
      "用等价无穷小 $e^x-1\sim x$",
      r`把 $e^x$ 展开到 $x^3$ 项：$1+x+\dfrac{x^2}{2}+\dfrac{x^3}{6}+o(x^3)$，分子只剩 $\dfrac{x^3}{6}$`,
      "洛必达一次即可",
      "直接代 $x=0$",
    ],
    answer: 1,
    explain: r`套路：展开到与分母同阶，系数对齐。分子 $=\dfrac{x^3}{6}+o(x^3)$，极限 $=\dfrac16$。
等价无穷小在减法里丢高阶项，这类题必须展开（或洛必达三次，展开更快）。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林求极限",
    verify: "limit((exp(x)-1-x-x**2/2)/x**3,x,0)|1/6",
  }),
  f(8, {
    title: "展开求极限填空",
    stem: r`$\lim\limits_{x\to0}\dfrac{e^x-1-x}{x^2}=$ ____（填数值）`,
    answer: "1/2",
    explain: r`套路：$e^x=1+x+\dfrac{x^2}{2}+o(x^2)$，分子 $=\dfrac{x^2}{2}+o(x^2)$，极限 $\dfrac12$。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林求极限",
    verify: "limit((exp(x)-1-x)/x**2,x,0)|1/2",
  }),
  c(8, {
    title: "两种余项别混",
    stem: "下列说法正确的是（　）",
    options: [
      "佩亚诺余项和拉格朗日余项可以互换写法",
      r`佩亚诺余项写 $o(x^n)$，拉格朗日余项写 $\dfrac{f^{(n+1)}(\xi)}{(n+1)!}x^{n+1}$`,
      "拉格朗日余项就是 $o(x^n)$",
      "麦克劳林公式没有余项",
    ],
    answer: 1,
    explain: r`套路：题目要哪种余项写哪种，混了整题扣（易错点第 3 条）。
求极限用佩亚诺（只看量级），估误差用拉格朗日（给出具体形式）。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林余项",
  }),
  c(8, {
    title: "tan x 展开",
    stem: r`$\tan x$ 的麦克劳林展开（到 $x^3$ 项）是（　）`,
    options: [
      r`$x+\dfrac{x^3}{3}+o(x^3)$`,
      r`$x-\dfrac{x^3}{3}+o(x^3)$`,
      r`$x+\dfrac{x^3}{6}+o(x^3)$`,
      r`$1+x+\dfrac{x^3}{3}+o(x^3)$`,
    ],
    answer: 0,
    explain: r`套路：$\tan x=x+\dfrac{x^3}{3}+o(x^3)$，套已知展开。
这解释了第 1 关 $\lim\dfrac{\tan x-\sin x}{x^3}=\dfrac13+\dfrac16=\dfrac12$。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林（2025-2026、2024-2025）",
  }),
  f(8, {
    title: "cos x 系数填空",
    stem: r`$\cos x$ 的麦克劳林展开中 $x^4$ 项的系数是 ____（填数值）`,
    answer: "1/24",
    explain: r`套路：$\cos x=1-\dfrac{x^2}{2!}+\dfrac{x^4}{4!}-\cdots$，偶函数只有偶次项。
$4!=24$，系数 $\dfrac{1}{24}$。`,
    kp: "taylor", src: "历年卷常考 · 麦克劳林",
  }),
  s(8, {
    title: "反常积分大题·步骤",
    stem: r`计算 $\int_0^{+\infty}\dfrac{\ln x}{1+x^2}dx$ 型反常积分大题，标准顺序是？`,
    options: [
      "直接求原函数代限",
      "先判敛散（无穷远与瑕点分别用 p 标尺/比较），收敛再计算",
      "先换元再判敛散",
      "用洛必达",
    ],
    answer: 1,
    explain: r`套路：反常积分大题先说收敛再算——无穷远 $\sim x^{-p}$ 需 $p>1$，瑕点 $\sim x^{-p}$ 需 $p<1$，$\ln x$ 在 0 附近可积。
你做过的 19.(1) 就是这个顺序：先说收敛，再用对称性自引用算值。
不判敛散直接算，发散时算出的数毫无意义，整题不得分。`,
    kp: "improper", src: "你做过的同类 · 反常积分19.(1)",
  }),
  c(8, {
    title: "x e^-x 积分",
    stem: r`$\int_0^{+\infty}xe^{-x}\,dx=$（　）`,
    options: ["$0$", "$1$", "$2$", "发散"],
    answer: 1,
    opt: true,
    explain: r`套路：分部积分，原函数 $-(x+1)e^{-x}$，代限 $0-(-1)=1$。
这类 $\int_0^\infty x^n e^{-x}dx=n!$ 是伽马函数的特例，认得出即可。`,
    kp: "improper", src: "选做 · 反常积分",
    verify: "integrate(x*exp(-x),(x,0,oo))|1",
  }),
];

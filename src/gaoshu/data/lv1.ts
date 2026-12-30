import { c, f, s, r, type Q } from "./types";

export const lv1: Q[] = [
  c(1, {
    title: "等价无穷小第一题",
    stem: r`$\lim\limits_{x\to0}\dfrac{\sin 3x}{x}=$（　）`,
    options: ["$0$", "$1$", "$3$", r`$\dfrac13$`],
    answer: 2,
    explain: r`套路：$x\to0$ 时 $\sin(\text{小量})\sim\text{小量本身}$，这里小量是 $3x$。
$\sin 3x\sim 3x$，所以原式 $=\lim\dfrac{3x}{x}=3$。
符号说清：$\sim$ 读作「等价于」，意思是两者比值趋于 1，可以互相替换（只在乘除里换，加减里慎换）。`,
    kp: "equiv", src: "历年卷常考 · 等价无穷小", verify: "limit(sin(3*x)/x,x,0)|3",
  }),
  c(1, {
    title: "1-cos x 的等价",
    stem: r`$\lim\limits_{x\to0}\dfrac{1-\cos x}{x^2}=$（　）`,
    options: [r`$\dfrac12$`, "$1$", "$2$", "$0$"],
    answer: 0,
    explain: r`套路：背死一条 $1-\cos x\sim\dfrac{x^2}{2}$（$x\to0$）。
原式 $=\lim\dfrac{x^2/2}{x^2}=\dfrac12$。
为什么是二阶：$\cos x$ 在 0 附近弯得很平，离开 1 的速度是 $x^2$ 量级。`,
    kp: "equiv", src: "历年卷常考 · 等价无穷小", verify: "limit((1-cos(x))/x**2,x,0)|1/2",
  }),
  f(1, {
    title: "ln(1+2x) 填空",
    stem: r`$\lim\limits_{x\to0}\dfrac{\ln(1+2x)}{x}=$ ____（填数值）`,
    answer: "2",
    explain: r`套路：$\ln(1+u)\sim u$，这里 $u=2x$。
$\ln(1+2x)\sim2x$，原式 $=\lim\dfrac{2x}{x}=2$。`,
    kp: "equiv", src: "历年卷常考 · 等价无穷小", verify: "limit(log(1+2*x)/x,x,0)|2",
  }),
  c(1, {
    title: "重要极限 e",
    stem: r`$\lim\limits_{n\to\infty}\left(1+\dfrac1n\right)^{2n}=$（　）`,
    options: ["$e$", "$e^2$", "$2e$", r`$\sqrt e$`],
    answer: 1,
    explain: r`套路：$\left(1+\dfrac1n\right)^n\to e$ 是模板，指数多一倍就平方。
原式 $=\left[\left(1+\dfrac1n\right)^n\right]^2\to e^2$。
认型：底数 $1+$小量、指数 $\to\infty$，就是 $1^\infty$ 型，先往 $e$ 上凑。`,
    kp: "important-limit", src: "历年卷常考 · 重要极限", verify: "limit((1+1/n)**(2*n),n,oo)|E**2",
  }),
  c(1, {
    title: "1 的无穷次方凑 e",
    stem: r`$\lim\limits_{x\to\infty}\left(\dfrac{x+1}{x-1}\right)^{x}=$（　）`,
    options: ["$1$", "$e$", "$e^2$", "$+\infty$"],
    answer: 2,
    explain: r`套路：$1^\infty$ 型先把底数写成 $1+$小量：$\dfrac{x+1}{x-1}=1+\dfrac{2}{x-1}$。
指数凑成小量的倒数：$\left(1+\dfrac{2}{x-1}\right)^{\frac{x-1}{2}\cdot\frac{2x}{x-1}}\to e^{2}$，因为 $\dfrac{2x}{x-1}\to2$。
速算口诀：$1^\infty$ 的极限 $=e^{\text{小量}\times\text{指数的极限}}$，这里 $\dfrac{2}{x-1}\cdot x\to2$。`,
    kp: "important-limit", src: "历年卷常考 · 1^∞ 型", verify: "limit(((x+1)/(x-1))**x,x,oo)|E**2",
  }),
  f(1, {
    title: "e 的等价填空",
    stem: r`$\lim\limits_{x\to0}\dfrac{e^{2x}-1}{x}=$ ____（填数值）`,
    answer: "2",
    explain: r`套路：$e^{u}-1\sim u$，这里 $u=2x$。
$e^{2x}-1\sim2x$，原式 $=2$。`,
    kp: "equiv", src: "历年卷常考 · 等价无穷小", verify: "limit((exp(2*x)-1)/x,x,0)|2",
  }),
  c(1, {
    title: "洛必达三连",
    stem: r`$\lim\limits_{x\to0}\dfrac{x-\sin x}{x^3}=$（　）`,
    options: ["$0$", r`$\dfrac16$`, r`$\dfrac12$`, "$1$"],
    answer: 1,
    explain: r`套路：$0/0$ 型且等价无穷小在减法里不能直接换，就洛必达（分子分母分别求导）。
一洛：$\lim\dfrac{1-\cos x}{3x^2}$；再用 $1-\cos x\sim x^2/2$，得 $\dfrac{1/2}{3}=\dfrac16$。
写大题先写条件句「$0/0$ 型，由洛必达法则」，这句有步骤分。`,
    kp: "lhopital", src: "历年卷常考 · 洛必达", verify: "limit((x-sin(x))/x**3,x,0)|1/6",
  }),
  c(1, {
    title: "可去间断点",
    stem: r`函数 $f(x)=\dfrac{x^2-1}{x-1}$ 在 $x=1$ 处是（　）`,
    options: ["跳跃间断点", "可去间断点", "无穷间断点", "连续点"],
    answer: 1,
    explain: r`套路：间断点分类先看左右极限。$x\ne1$ 时 $f(x)=x+1$，$x\to1$ 时极限 $=2$，左右相等且有限。
但 $f(1)$ 无定义，所以是可去间断点——把 $f(1)$ 补定义成 2 就连续了，「可去」就是这个意思。`,
    kp: "discontinuity", src: "历年卷常考 · 间断点分类（2023-2024）",
  }),
  c(1, {
    title: "跳跃间断点",
    stem: r`函数 $f(x)=\arctan\dfrac1x$ 在 $x=0$ 处是（　）`,
    options: ["可去间断点", "无穷间断点", "跳跃间断点", "连续点"],
    answer: 2,
    explain: r`套路：左右极限都存在但不相等 = 跳跃间断。
$x\to0^+$ 时 $1/x\to+\infty$，$\arctan\to\dfrac\pi2$；$x\to0^-$ 时 $1/x\to-\infty$，$\arctan\to-\dfrac\pi2$。
左右差一截，图像在 0 处「跳」过去，所以叫跳跃。`,
    kp: "discontinuity", src: "历年卷常考 · 间断点分类",
  }),
  f(1, {
    title: "根号相减有理化",
    stem: r`$\lim\limits_{x\to\infty}\left(\sqrt{x+1}-\sqrt{x}\right)=$ ____（填数值）`,
    answer: "0",
    explain: r`套路：$\infty-\infty$ 型根号相减，先有理化（乘共轭）。
原式 $=\lim\dfrac{(x+1)-x}{\sqrt{x+1}+\sqrt{x}}=\lim\dfrac{1}{\sqrt{x+1}+\sqrt{x}}=0$。
共轭就是把减号换加号的那一串，乘完根号消失。`,
    kp: "lhopital", src: "历年卷常考 · ∞-∞ 型", verify: "limit(sqrt(x+1)-sqrt(x),x,oo)|0",
  }),
  c(1, {
    title: "收敛与有界",
    stem: "下列说法正确的是（　）",
    options: [
      "有界数列必收敛",
      "收敛数列必有界",
      "无界数列必是无穷大",
      "发散数列必无界",
    ],
    answer: 1,
    explain: r`套路：四句话背死——收敛必有界；有界未必收敛；无界必发散但未必是无穷大；发散未必无界。
反例：$(-1)^n$ 有界但发散（在 $-1,1$ 之间跳）；$1,2,1,3,1,4,\dots$ 无界但不是无穷大（总回来到 1）。
这是判断题固定节目（2025-2026、2024-2025 都出过同类）。`,
    kp: "sequence", src: "历年卷常考 · 数列收敛与有界",
  }),
  c(1, {
    title: "极限不存在的长相",
    stem: "下列极限存在的是（　）",
    options: [
      r`$\lim\limits_{x\to\infty}\sin x$`,
      r`$\lim\limits_{x\to0}\dfrac1x$`,
      r`$\lim\limits_{x\to\infty}\arctan x$`,
      r`$\lim\limits_{x\to0}e^{1/x}$`,
    ],
    answer: 2,
    explain: r`套路：先看左右极限/震荡，不存在的直接排除。
$\sin x$ 在无穷远震荡不存在；$1/x$ 左右 $-\infty/+\infty$ 不存在；$e^{1/x}$ 左 0 右 $+\infty$ 不存在。
$\arctan x\to\dfrac\pi2$（$x\to+\infty$），存在。`,
    kp: "discontinuity", src: "历年卷常考 · 极限存在性（2025-2026 第1题型）",
  }),
  s(1, {
    title: "等价无穷小求参数·关键一步",
    stem: r`已知 $\lim\limits_{x\to0}\dfrac{e^x-1-ax}{x^2}=\dfrac12$，求 $a$。第一步应该做什么？`,
    options: [
      r`直接洛必达两次，不用管 $a$`,
      r`把 $e^x$ 展开到 $x^2$ 项：$e^x=1+x+\dfrac{x^2}{2}+o(x^2)$，再对齐系数`,
      r`用 $e^x-1\sim x$ 替换，得到 $\dfrac{(1-a)x}{x^2}$ 再讨论`,
      r`两边同乘 $x^2$ 后令 $x=0$`,
    ],
    answer: 1,
    explain: r`套路：含参数的极限，把两边展开到同阶，系数对齐解参数。
$e^x-1-ax=(1-a)x+\dfrac{x^2}{2}+o(x^2)$。分母是 $x^2$，极限有限必须先让 $x$ 项消失：$1-a=0$，$a=1$，此时极限 $=\dfrac12$，吻合。
直接等价替换错在减法里用等价替换会丢掉 $x^2$ 项——这正是这类题的坑。`,
    kp: "equiv", src: "历年卷常考 · 等价无穷小求参数（2025-2026、2024-2025）",
  }),
  f(1, {
    title: "已知极限反求参数",
    stem: r`已知 $\lim\limits_{x\to1}\dfrac{x^2+ax+b}{x-1}=3$，则 $a=$ ____（填数值）`,
    answer: "1",
    explain: r`套路：分母 $\to0$ 而极限有限，分子必须也 $\to0$（否则比值爆掉）。
分子在 $x=1$ 处为 0：$1+a+b=0$。
再洛必达：$\lim\dfrac{2x+a}{1}=2+a=3$，得 $a=1$（顺带 $b=-2$）。`,
    kp: "lhopital", src: "历年卷常考 · 已知极限求参数（2023-2024、2024-2025）",
  }),
  c(1, {
    title: "夹逼定理",
    stem: r`$\lim\limits_{n\to\infty}\sum\limits_{k=1}^{n}\dfrac{n}{n^2+k}=$（　）`,
    options: ["$0$", r`$\dfrac12$`, "$1$", "$+\infty$"],
    answer: 2,
    explain: r`套路：$n$ 项和、每项大小接近，用夹逼——把分母换成最大/最小。
每项在 $\dfrac{n}{n^2+n}$ 与 $\dfrac{n}{n^2+1}$ 之间，$n$ 项求和夹在 $\dfrac{n^2}{n^2+n}$ 与 $\dfrac{n^2}{n^2+1}$ 之间，两边都 $\to1$。
夹逼就是「两边都到同一个数，中间只能跟着到」。`,
    kp: "squeeze", src: "历年卷常考 · 夹逼",
  }),
  c(1, {
    title: "定积分定义算极限",
    stem: r`$\lim\limits_{n\to\infty}\dfrac1n\sum\limits_{i=1}^{n}\left(\dfrac{i}{n}\right)^2=$（　）`,
    options: [r`$\dfrac12$`, r`$\dfrac13$`, "$1$", r`$\dfrac23$`],
    answer: 1,
    explain: r`套路：看到 $\dfrac1n\sum f\left(\dfrac in\right)$ 直接翻译成 $\int_0^1f(x)\,dx$：$i/n\to x$、$1/n\to dx$、$\sum\to\int$。
原式 $=\int_0^1x^2dx=\dfrac13$。
你做过的总习题五第 4 题就是这个长相，看到直接翻译。`,
    kp: "integral-def-limit", src: "你做过的同类 · 总习题五第4题",
    verify: "integrate(x**2,(x,0,1))|1/3",
  }),
  f(1, {
    title: "定积分定义填空",
    stem: r`$\lim\limits_{n\to\infty}\dfrac1n\sum\limits_{i=1}^{n}\sin\dfrac{i\pi}{n}=$ ____（填数值，π 可写 pi）`,
    answer: "2/pi",
    explain: r`套路：$\dfrac1n\sum\sin\dfrac{i\pi}{n}=\int_0^1\sin(\pi x)\,dx$。
$\int_0^1\sin(\pi x)dx=\left[-\dfrac{\cos\pi x}{\pi}\right]_0^1=\dfrac{2}{\pi}$。
填 $2/pi$ 或 $2/3.14159$ 都判对，写分数最稳。`,
    kp: "integral-def-limit", src: "历年卷常考 · 定积分定义",
    verify: "integrate(sin(pi*x),(x,0,1))|2/pi",
  }),
  c(1, {
    title: "连续补定义",
    stem: r`设 $f(x)=\begin{cases}\dfrac{e^x-1}{x},&x\ne0\\ a,&x=0\end{cases}$ 在 $x=0$ 处连续，则 $a=$（　）`,
    options: ["$0$", "$1$", "$e$", "$2$"],
    answer: 1,
    explain: r`套路：连续 = 极限值等于函数值。先算 $\lim\limits_{x\to0}\dfrac{e^x-1}{x}=1$（等价无穷小 $e^x-1\sim x$）。
所以 $a=1$。分段函数在分界点查连续，先算左右极限再对齐函数值。`,
    kp: "discontinuity", src: "历年卷常考 · 连续求参数",
  }),
  s(1, {
    title: "0 乘无穷型·关键一步",
    stem: r`求 $\lim\limits_{x\to0^+}x\ln x$。第一步应该做什么？`,
    options: [
      r`直接代 $x=0$，得 $0$`,
      r`改写成 $\dfrac{\ln x}{1/x}$，变成 $\infty/\infty$ 型再洛必达`,
      r`用等价无穷小 $\ln x\sim x$`,
      r`两边取对数`,
    ],
    answer: 1,
    explain: r`套路：$0\cdot\infty$ 型不能直接下结论，先改写成分式变成 $0/0$ 或 $\infty/\infty$。
$\dfrac{\ln x}{1/x}$ 洛必达：$\dfrac{1/x}{-1/x^2}=-x\to0$。
注意 $x\to0^+$ 是右极限，因为 $\ln x$ 只在 $x>0$ 有定义。`,
    kp: "lhopital", src: "历年卷常考 · 0·∞ 型",
    verify: "limit(x*log(x),x,0,'+')|0",
  }),
  c(1, {
    title: "无穷小的阶",
    stem: r`当 $x\to0$ 时，$1-\cos x$ 是 $x$ 的（　）`,
    options: ["一阶无穷小", "二阶无穷小", "三阶无穷小", "同阶但非等价"],
    answer: 1,
    explain: r`套路：阶数看比值 $\dfrac{1-\cos x}{x^k}$ 何时趋于非零常数。
$1-\cos x\sim\dfrac{x^2}{2}$，与 $x^2$ 同阶，所以是 $x$ 的二阶无穷小。
阶数就是「小得多快」：阶越高，小得越快。`,
    kp: "equiv", src: "历年卷常考 · 无穷小比较",
  }),
  f(1, {
    title: "tan 减 sin",
    stem: r`$\lim\limits_{x\to0}\dfrac{\tan x-\sin x}{x^3}=$ ____（填数值）`,
    answer: "1/2",
    explain: r`套路：减法里不能直接等价替换，先提公因子：$\tan x-\sin x=\sin x\left(\dfrac{1}{\cos x}-1\right)=\dfrac{\sin x(1-\cos x)}{\cos x}$。
$\sin x\sim x$，$1-\cos x\sim x^2/2$，$\cos x\to1$，原式 $=\dfrac{x\cdot x^2/2}{x^3}=\dfrac12$。`,
    kp: "equiv", src: "历年卷常考 · 等价无穷小（减法慎换）",
    verify: "limit((tan(x)-sin(x))/x**3,x,0)|1/2",
  }),
  c(1, {
    title: "cos 的 1/x² 次方",
    stem: r`$\lim\limits_{x\to0}(\cos x)^{1/x^2}=$（　）`,
    options: [r`$e^{-1/2}$`, "$1$", r`$e^{1/2}$`, "$0$"],
    answer: 0,
    opt: true,
    explain: r`套路：$1^\infty$ 型用速算 $e^{\text{小量}\times\text{指数}}$：$\cos x=1-(1-\cos x)$，小量 $=-(1-\cos x)\sim-\dfrac{x^2}{2}$。
小量乘指数：$-\dfrac{x^2}{2}\cdot\dfrac{1}{x^2}=-\dfrac12$，极限 $=e^{-1/2}$。`,
    kp: "important-limit", src: "选做 · 1^∞ 型进阶",
    verify: "limit(cos(x)**(1/x**2),x,0)|exp(-1/2)",
  }),
];

import { c, f, s, r, type Q } from "./types";

export const lv6: Q[] = [
  c(6, {
    title: "牛顿-莱布尼茨公式",
    stem: r`$\int_0^1x^2\,dx=$（　）`,
    options: [r`$\dfrac12$`, r`$\dfrac13$`, "$1$", r`$\dfrac23$`],
    answer: 1,
    explain: r`套路：定积分 = 原函数在上限的值减下限的值。
$\int_0^1x^2dx=\left[\dfrac{x^3}{3}\right]_0^1=\dfrac13$。
符号说清：$\left[F(x)\right]_a^b$ 就是 $F(b)-F(a)$ 的简写。`,
    kp: "definite-basic", src: "历年卷常考 · 定积分计算",
    verify: "integrate(x**2,(x,0,1))|1/3",
  }),
  f(6, {
    title: "sin 定积分填空",
    stem: r`$\int_0^\pi\sin x\,dx=$ ____（填数值）`,
    answer: "2",
    explain: r`套路：$\int_0^\pi\sin x\,dx=[-\cos x]_0^\pi=-\cos\pi+\cos0=1+1=2$。
这个 2 背下来，面积题里反复出现。`,
    kp: "definite-basic", src: "历年卷常考 · 定积分计算",
    verify: "integrate(sin(x),(x,0,pi))|2",
  }),
  c(6, {
    title: "奇函数积分为零",
    stem: r`$\int_{-1}^{1}x^3\,dx=$（　）`,
    options: ["$0$", r`$\dfrac12$`, r`$\dfrac14$`, "$2$"],
    answer: 0,
    explain: r`套路：对称区间先看奇偶——奇函数积分为 0，偶函数翻倍。
$x^3$ 是奇函数，左右两块面积一正一负抵消，结果 0。
先看奇偶能省一半计算，历年卷专门这样设题。`,
    kp: "symmetry", src: "历年卷常考 · 对称区间定积分（2024-2025、2021-2022）",
  }),
  c(6, {
    title: "偶函数翻倍",
    stem: r`$\int_{-1}^{1}x^2\,dx=$（　）`,
    options: [r`$\dfrac13$`, r`$\dfrac23$`, "$0$", "$2$"],
    answer: 1,
    explain: r`套路：偶函数在对称区间 $=2\int_0^1$。
$2\int_0^1x^2dx=2\cdot\dfrac13=\dfrac23$。`,
    kp: "symmetry", src: "历年卷常考 · 对称区间定积分",
    verify: "integrate(x**2,(x,-1,1))|2/3",
  }),
  f(6, {
    title: "拆开看奇偶填空",
    stem: r`$\int_{-1}^{1}\left(x^3+x^2\right)dx=$ ____（填数值）`,
    answer: "2/3",
    explain: r`套路：拆开看奇偶——$x^3$ 奇函数积分为 0，$x^2$ 偶函数翻倍。
原式 $=0+\dfrac23=\dfrac23$。
$\tan x+\dfrac{|x|}{1+x^2}$ 这类混合式也是拆开逐项判奇偶。`,
    kp: "symmetry", src: "历年卷常考 · 对称区间定积分",
    verify: "integrate(x**3+x**2,(x,-1,1))|2/3",
  }),
  c(6, {
    title: "变上限积分求导",
    stem: r`设 $\Phi(x)=\int_0^x t^2\,dt$，则 $\Phi'(x)=$（　）`,
    options: ["$x^2$", r`$\dfrac{x^3}{3}$`, "$2x$", "$0$"],
    answer: 0,
    explain: r`套路：变上限积分求导 = 把上限代进被积函数，积分号消失。
$\Phi'(x)=x^2$。符号说清：$\Phi$ 读作「大写 phi」，就是「积到 $x$ 为止的面积」这个函数。
注意积分变量用 $t$，上限用 $x$，别混。`,
    kp: "variable-limit", src: "历年卷常考 · 变上限积分（2022-2023、2025-2026）",
  }),
  f(6, {
    title: "复合上限求导填空",
    stem: r`设 $\Phi(x)=\int_0^{x^2}e^t\,dt$，则 $\Phi'(1)=$ ____（填数值，e 可直接写 e）`,
    answer: "2e",
    explain: r`套路：上限是 $x^2$ 这种复合的，先代上限再乘上限的导数（链式法则）。
$\Phi'(x)=e^{x^2}\cdot2x$，$\Phi'(1)=2e$。填 2e 或 5.4366 都判对。
漏乘 $2x$ 是这类题第一大坑。`,
    kp: "variable-limit", src: "历年卷常考 · 变上限积分",
  }),
  s(6, {
    title: "变上限极限·关键一步",
    stem: r`求 $\lim\limits_{x\to a}\dfrac{1}{x-a}\int_a^x f(t)\,dt$（$f$ 连续）。关键一步是？`,
    options: [
      "直接代 $x=a$ 得 0",
      r`认出 $0/0$ 型，洛必达：分子求导得 $f(x)$，极限 $=f(a)$`,
      "先求出 $f$ 的原函数",
      "用夹逼定理",
    ],
    answer: 1,
    explain: r`套路：含变上限积分的 $0/0$ 型极限，先洛必达，变上限求导去积分号。
你做过的总习题五第 5 题就是它：$\dfrac{1}{x-a}\int_a^xf$ 是 $f$ 在 $[a,x]$ 上的平均值，$x\to a$ 时趋于 $f(a)$。
写大题先写「$0/0$ 型且 $f$ 连续，由洛必达法则」，条件句拿步骤分。`,
    kp: "variable-limit", src: "你做过的同类 · 总习题五第5题",
  }),
  c(6, {
    title: "定积分比大小",
    stem: r`比较 $I_1=\int_0^1x^2dx$ 与 $I_2=\int_0^1x^3dx$ 的大小（　）`,
    options: ["$I_1<I_2$", "$I_1>I_2$", "$I_1=I_2$", "无法比较"],
    answer: 1,
    explain: r`套路：被积函数在区间上比大小，积分保序。
$[0,1]$ 上 $x^2\ge x^3$（如 $x=\dfrac12$：$\dfrac14>\dfrac18$），所以 $I_1>I_2$。
不用真算积分，比较被积函数即可（2024-2025 第13题型）。`,
    kp: "estimate", src: "历年卷常考 · 定积分比大小",
  }),
  s(6, {
    title: "积分估值·关键一步",
    stem: r`证明 $\dfrac{p}{p+1}<\int_0^1\dfrac{dx}{1+x^p}<1$（$p>0$）。关键一步是？`,
    options: [
      "先算出积分的精确值",
      r`在 $[0,1]$ 上夹被积函数：$\dfrac{1}{1+x^p}$ 介于 $\dfrac{1}{1+x}$ 型与 1 之间再积分`,
      "用洛必达",
      "用分部积分",
    ],
    answer: 1,
    explain: r`套路：证积分夹在两数之间，先夹被积函数再积分（积分保序）。
你做过的总习题五第 8 题：上界严格小于 1，是因为被积函数只在端点 $x=0$ 处等于 1，一段区间上严格小，积分就严格小。
严格不等号的来历要能说清，这是当时你追问的点。`,
    kp: "estimate", src: "你做过的同类 · 总习题五第8题",
  }),
  c(6, {
    title: "区间再现",
    stem: r`$\int_0^\pi x\sin x\,dx=$（　）`,
    options: [r`$\dfrac\pi2$`, r`$\pi$`, r`$\dfrac{\pi^2}{2}$`, "$2$"],
    answer: 1,
    explain: r`套路：$[0,\pi]$ 上带 $x$ 的积分，令 $t=\pi-x$（区间再现），两式相加消 $x$。
设 $I=\int_0^\pi x\sin x\,dx$，换元得 $I=\int_0^\pi(\pi-t)\sin t\,dt=\pi\int_0^\pi\sin t\,dt-I=2\pi-I$。
所以 $2I=2\pi$，$I=\pi$。你做过的 11.(6) 就是这一招。`,
    kp: "symmetry", src: "你做过的同类 · 区间再现11.(6)",
    verify: "integrate(x*sin(x),(x,0,pi))|pi",
  }),
  f(6, {
    title: "区间再现填空",
    stem: r`$\int_0^\pi x\sin x\,dx=$ ____（填数值，π 可写 pi）`,
    answer: "pi",
    explain: r`套路：同上一题区间再现，结果 $\pi$。填 pi 或 3.1416 都判对。
也可以分部硬算：$[-x\cos x+\sin x]_0^\pi=\pi$，两种方法对得上。`,
    kp: "symmetry", src: "历年卷常考 · 区间再现",
  }),
  c(6, {
    title: "sin² 的积分",
    stem: r`$\int_0^{\pi/2}\sin^2x\,dx=$（　）`,
    options: [r`$\dfrac\pi2$`, r`$\dfrac\pi4$`, r`$\dfrac12$`, "$1$"],
    answer: 1,
    explain: r`套路：降幂公式 $\sin^2x=\dfrac{1-\cos2x}{2}$，或用对称性 $\int_0^{\pi/2}\sin^2=\int_0^{\pi/2}\cos^2$、两者和为 $\dfrac\pi2$。
所以各为 $\dfrac\pi4$。这个值背下来，面积体积里常出现。`,
    kp: "symmetry", src: "历年卷常考 · 定积分计算",
    verify: "integrate(sin(x)**2,(x,0,pi/2))|pi/4",
  }),
  f(6, {
    title: "四分之一圆面积",
    stem: r`$\int_0^1\sqrt{1-x^2}\,dx=$ ____（填数值，π 可写 pi）`,
    answer: "pi/4",
    explain: r`套路：定积分的几何意义——$y=\sqrt{1-x^2}$ 是单位圆上半部分，$[0,1]$ 上是四分之一圆。
面积 $=\dfrac{\pi\cdot1^2}{4}=\dfrac\pi4$。认出圆就不用真积。`,
    kp: "definite-basic", src: "历年卷常考 · 定积分几何意义",
    verify: "integrate(sqrt(1-x**2),(x,0,1))|pi/4",
  }),
  c(6, {
    title: "换元必换限",
    stem: r`$\int_0^1 2xe^{x^2}\,dx=$（　）`,
    options: ["$e$", "$e-1$", "$1$", "$e+1$"],
    answer: 1,
    explain: r`套路：定积分换元，上下限跟着换。令 $u=x^2$，$x:0\to1$ 对应 $u:0\to1$。
原式 $=\int_0^1e^u du=e-1$。
换元不换限是选择题专门设的坑（易错点第 2 条）。`,
    kp: "substitution", src: "历年卷常考 · 定积分换元",
    verify: "integrate(2*x*exp(x**2),(x,0,1))|E-1",
  }),
  s(6, {
    title: "换元换限·选正确做法",
    stem: r`计算 $\int_0^1\dfrac{dx}{1+\sqrt{x}}$，令 $t=\sqrt{x}$ 后正确的是？`,
    options: [
      r`上下限不变，仍是 0 到 1，$dx$ 不变`,
      r`$x=t^2$，$dx=2t\,dt$，$t$ 从 0 到 1，原式 $=\int_0^1\dfrac{2t}{1+t}dt$`,
      r`上下限变成 0 到 $\sqrt1$ 以外的数`,
      r`令 $t=\sqrt{x}$ 后直接套公式不用换 $dx$`,
    ],
    answer: 1,
    explain: r`套路：换元三件事一起换——被积函数、$dx$、上下限。
$t=\sqrt{x}$ 时 $x=t^2$、$dx=2t\,dt$，$x=0\to t=0$，$x=1\to t=1$。
算完：$\int_0^1\dfrac{2t}{1+t}dt=2\int_0^1\left(1-\dfrac{1}{1+t}\right)dt=2(1-\ln2)$。`,
    kp: "substitution", src: "历年卷常考 · 定积分换元",
    verify: "integrate(1/(1+sqrt(x)),(x,0,1))|2*(1-log(2))",
  }),
  c(6, {
    title: "分部定积分",
    stem: r`$\int_0^1xe^x\,dx=$（　）`,
    options: ["$0$", "$1$", "$e$", "$e-1$"],
    answer: 1,
    explain: r`套路：先求原函数再代限。$\int xe^xdx=(x-1)e^x+C$（第 5 关练过）。
代限：$[(x-1)e^x]_0^1=0-(-1)=1$。`,
    kp: "parts", src: "历年卷常考 · 定积分分部",
    verify: "integrate(x*exp(x),(x,0,1))|1",
  }),
  f(6, {
    title: "ln 定积分填空",
    stem: r`$\int_1^e\ln x\,dx=$ ____（填数值）`,
    answer: "1",
    explain: r`套路：原函数 $x\ln x-x$（第 5 关背过）。
代限：$(e\cdot1-e)-(1\cdot0-1)=0+1=1$。`,
    kp: "parts", src: "历年卷常考 · 定积分分部",
    verify: "integrate(log(x),(x,1,E))|1",
  }),
  c(6, {
    title: "积分中值定理",
    stem: r`设 $f$ 在 $[0,1]$ 上连续，则（　）`,
    options: [
      r`存在 $\xi\in[0,1]$ 使 $\int_0^1f(x)dx=f(\xi)$`,
      r`$\int_0^1f(x)dx=f(0.5)$`,
      r`存在 $\xi$ 使 $f'(\xi)=\int_0^1f(x)dx$`,
      r`$\int_0^1f(x)dx=0$`,
    ],
    answer: 0,
    explain: r`套路：积分中值定理——积分值等于某点的函数值乘区间长度。
区间长度为 1，所以 $\int_0^1f=f(\xi)$。直观：曲边梯形面积等于某个矩形面积，高是 $f(\xi)$。`,
    kp: "integral-mvt", src: "历年卷常考 · 积分中值定理",
  }),
  s(6, {
    title: "积分中值推广·关键一步",
    stem: r`设 $m\le f(x)\le M$，$g$ 不变号，证明存在 $\xi$ 使 $\int_a^b f(x)g(x)dx=f(\xi)\int_a^b g(x)dx$。关键一步是？`,
    options: [
      "对 $f$ 用拉格朗日中值定理",
      r`比值 $\dfrac{\int fg}{\int g}$ 夹在 $m,M$ 之间，再用介值定理给出 $\xi$（$\int g=0$ 时单独处理）`,
      "把 $g$ 提到积分号外",
      "两边求导",
    ],
    answer: 1,
    explain: r`套路：你做过的总习题五第 16 题——乘不变号权重 $g$ 积分，比值夹在 $m,M$ 之间，介值定理给出 $\xi$。
$g$ 正负一样：两边同号负号约掉，或令 $h=|g|$ 统一处理；$\int h=0$ 时夹逼得中间项也为 0，别漏这个情形。
特殊情形漏讨论正是你当时追问的点。`,
    kp: "integral-mvt", src: "你做过的同类 · 总习题五第16题",
  }),
  c(6, {
    title: "变上限函数连续性",
    stem: r`设 $f$ 在 $[a,b]$ 上可积，$\Phi(x)=\int_a^x f(t)\,dt$，则 $\Phi$ 在 $[a,b]$ 上（　）`,
    options: ["必可导", "必连续", "必单调", "必有界但不连续"],
    answer: 1,
    explain: r`套路：变上限积分函数必连续；$f$ 连续处 $\Phi$ 可导且 $\Phi'=f$。
$f$ 有跳跃间断时 $\Phi$ 仍连续（面积不会跳），但在该点不可导。
分段函数在分界点查 $\Phi$ 连续性，是变上限讨论题的固定动作。`,
    kp: "variable-limit", src: "历年卷常考 · 变上限讨论（2023-2024、2025-2026）",
  }),
  c(6, {
    title: "ln sin 自引用",
    stem: r`$\int_0^{\pi/2}\ln(\sin x)\,dx=$（　）`,
    options: [
      r`$-\dfrac\pi2\ln2$`,
      r`$\dfrac\pi2\ln2$`,
      "$0$",
      r`$-\pi\ln2$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：对称性自引用——换元 $t=\dfrac\pi2-x$ 把 $\ln\sin x$ 变 $\ln\cos x$，两式相加用二倍角。
$2I=\int_0^{\pi/2}\ln(\sin x\cos x)dx=\int_0^{\pi/2}\ln(\sin2x)dx-\dfrac\pi2\ln2=I-\dfrac\pi2\ln2$。
解得 $I=-\dfrac\pi2\ln2$。你做过的 19.(1) 就是它。`,
    kp: "symmetry", src: "选做 · 你做过的同类19.(1)",
    verify: "integrate(log(sin(x)),(x,0,pi/2))|-pi/2*log(2)",
  }),
];

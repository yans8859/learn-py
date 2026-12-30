import { c, f, s, r, type Q } from "./types";

export const lv9: Q[] = [
  c(9, {
    title: "综合·1^∞",
    stem: r`$\lim\limits_{x\to0}(1+2x)^{1/x}=$（　）`,
    options: ["$e$", "$e^2$", "$2$", "$1$"],
    answer: 1,
    explain: r`套路：$1^\infty$ 速算 $e^{\text{小量}\times\text{指数}}=e^{2x\cdot\frac1x}=e^2$。
期末综合关按历年卷结构混排：客观题拼概念速度，先认型再动手。`,
    kp: "important-limit", src: "期末综合 · 极限",
    verify: "limit((1+2*x)**(1/x),x,0)|E**2",
  }),
  c(9, {
    title: "综合·奇偶判断",
    stem: "下列说法错误的是（　）",
    options: [
      "奇函数的导数是偶函数",
      "偶函数的导数是奇函数",
      "奇函数的原函数是偶函数",
      "偶函数的原函数是奇函数",
    ],
    answer: 3,
    explain: r`套路：奇偶四句话——奇导偶、偶导奇、奇的原函数偶、偶的原函数不一定奇。
错项错在没加「不一定」：$\cos x$ 的原函数 $\sin x+C$，$C\ne0$ 时不是奇函数。`,
    kp: "parity", src: "期末综合 · 导数概念",
  }),
  f(9, {
    title: "综合·隐函数斜率",
    stem: r`曲线 $y^2=4x$ 在点 $(1,2)$ 处的切线斜率是 ____（填数值）`,
    answer: "1",
    explain: r`套路：两边求导 $2yy'=4$，$y'=\dfrac2y$，代入 $y=2$ 得 $1$。`,
    kp: "implicit", src: "期末综合 · 隐函数",
  }),
  c(9, {
    title: "综合·极小值点个数",
    stem: r`函数 $f(x)=x^4-2x^2$ 的极小值点个数是（　）`,
    options: ["$0$", "$1$", "$2$", "$3$"],
    answer: 2,
    explain: r`套路：$f'(x)=4x^3-4x=4x(x-1)(x+1)$，驻点 $0,\pm1$，列表判符号。
$x=\pm1$ 先减后增是极小值点（2 个），$x=0$ 是极大值点。W 形图像，两个谷底。`,
    kp: "extrema", src: "期末综合 · 极值",
  }),
  s(9, {
    title: "综合·不等式构造",
    stem: r`证明 $x>0$ 时 $\ln x\le x-1$。应构造？`,
    options: [
      r`$F(x)=\ln x-x+1$，证 $F$ 在 $x=1$ 取最大值 0`,
      r`$F(x)=e^x-x$`,
      r`$F(x)=\dfrac{\ln x}{x}$`,
      r`$F(x)=x\ln x$`,
    ],
    answer: 0,
    explain: r`套路：移项构造 $F(x)=\ln x-x+1$，$F'(x)=\dfrac1x-1$。
$x<1$ 时 $F'>0$ 递增，$x>1$ 时 $F'<0$ 递减，$x=1$ 是最大值点，$F(1)=0$。
所以 $F(x)\le0$，即 $\ln x\le x-1$。`,
    kp: "mvt-proof", src: "期末综合 · 证明",
  }),
  c(9, {
    title: "综合·凑微分积分",
    stem: r`$\int\dfrac{x}{1+x^2}\,dx=$（　）`,
    options: [
      r`$\ln(1+x^2)+C$`,
      r`$\dfrac12\ln(1+x^2)+C$`,
      r`$\arctan x+C$`,
      r`$\dfrac{1}{2(1+x^2)}+C$`,
    ],
    answer: 1,
    explain: r`套路：分子 $x$ 是分母导数 $2x$ 的一半，凑系数 $\dfrac12$。
原式 $=\dfrac12\int\dfrac{2x}{1+x^2}dx=\dfrac12\ln(1+x^2)+C$。`,
    kp: "substitution", src: "期末综合 · 不定积分",
  }),
  f(9, {
    title: "综合·奇偶积分",
    stem: r`$\int_{-1}^{1}x^2\sin x\,dx=$ ____（填数值）`,
    answer: "0",
    explain: r`套路：$x^2$ 偶、$\sin x$ 奇，乘积是奇函数，对称区间积分为 0。
奇偶相乘：同号得偶、异号得奇。`,
    kp: "symmetry", src: "期末综合 · 定积分",
  }),
  c(9, {
    title: "综合·变上限求导",
    stem: r`设 $\Phi(x)=\int_0^{2x}\sin t\,dt$，则 $\Phi'(x)=$（　）`,
    options: [r`$\sin2x$`, r`$2\sin2x$`, r`$-\cos2x$`, r`$2\cos2x$`],
    answer: 1,
    explain: r`套路：代上限 $\sin2x$ 再乘上限导数 2，得 $2\sin2x$。
漏乘上限导数是固定坑，第 6 关练过。`,
    kp: "variable-limit", src: "期末综合 · 变上限",
  }),
  c(9, {
    title: "综合·面积",
    stem: r`曲线 $y=x^2$ 与直线 $y=2x$ 围成的面积是（　）`,
    options: [r`$\dfrac43$`, r`$\dfrac23$`, "$2$", r`$\dfrac83$`],
    answer: 0,
    explain: r`套路：交点 $x=0,2$，上减下 $2x-x^2$。
$S=\int_0^2(2x-x^2)dx=\left[x^2-\dfrac{x^3}{3}\right]_0^2=4-\dfrac83=\dfrac43$。`,
    kp: "area", src: "期末综合 · 面积",
    verify: "integrate(2*x-x**2,(x,0,2))|4/3",
  }),
  f(9, {
    title: "综合·体积填空",
    stem: r`曲线 $y=\sqrt{x}$（$0\le x\le1$）绕 $x$ 轴旋转的体积是 ____（填数值，π 可写 pi）`,
    answer: "pi/2",
    explain: r`套路：圆盘法 $V=\pi\int_0^1(\sqrt{x})^2dx=\pi\int_0^1x\,dx=\dfrac\pi2$。`,
    kp: "volume", src: "期末综合 · 体积",
    verify: "pi*integrate(x,(x,0,1))|pi/2",
  }),
  c(9, {
    title: "综合·反常敛散",
    stem: r`反常积分 $\int_2^{+\infty}\dfrac{dx}{x\ln x}$（　）`,
    options: ["收敛", "发散", "等于 1", "无法判断"],
    answer: 1,
    explain: r`套路：换元 $u=\ln x$ 化为 $\int_{\ln2}^\infty\dfrac{du}{u}$，$p=1$ 发散。
分母只多一个 $\ln x$ 救不回来——衰减要比 $\dfrac1x$ 快一个幂次才行。`,
    kp: "improper", src: "期末综合 · 反常积分",
  }),
  c(9, {
    title: "综合·展开系数",
    stem: r`$\dfrac{1}{1+x}$ 的麦克劳林展开中 $x^3$ 项系数是（　）`,
    options: ["$1$", "$-1$", r`$\dfrac13$`, r`$-\dfrac13$`],
    answer: 1,
    explain: r`套路：$\dfrac{1}{1+x}=1-x+x^2-x^3+\cdots$，符号交替、系数都是 $\pm1$。
$x^3$ 系数 $-1$。由 $\dfrac{1}{1-x}$ 把 $x$ 换成 $-x$ 得到。`,
    kp: "taylor", src: "期末综合 · 麦克劳林",
  }),
  s(9, {
    title: "综合·零点个数步骤",
    stem: r`求方程 $x^3-3x+2=0$ 的实根个数，正确做法是？`,
    options: [
      "用求根公式硬解",
      "设 $f(x)=x^3-3x+2$，单调分段看端点符号，或因式分解 $(x-1)^2(x+2)$",
      "画图数交点",
      "用洛必达",
    ],
    answer: 1,
    explain: r`套路：零点个数两条路——单调分段+介值定理，或能因式分解直接分解。
本题 $f(x)=(x-1)^2(x+2)$，实根 $x=1$（二重）、$x=-2$，共 2 个不同实根。
注意二重根处图像与轴相切不穿过，数根时别漏也别多。`,
    kp: "zeros", src: "期末综合 · 零点",
  }),
  f(9, {
    title: "综合·等价无穷小填空",
    stem: r`$\lim\limits_{x\to0}\dfrac{1-\cos2x}{x^2}=$ ____（填数值）`,
    answer: "2",
    explain: r`套路：$1-\cos2x\sim\dfrac{(2x)^2}{2}=2x^2$，原式 $=2$。`,
    kp: "equiv", src: "期末综合 · 极限",
    verify: "limit((1-cos(2*x))/x**2,x,0)|2",
  }),
  c(9, {
    title: "综合·高阶导数值",
    stem: r`设 $f(x)=x^2\sin x$，则 $f''(0)=$（　）`,
    options: ["$0$", "$2$", "$1$", "$-2$"],
    answer: 0,
    explain: r`套路：莱布尼茨或直接求导两次。$f'(x)=2x\sin x+x^2\cos x$。
$f''(x)=2\sin x+4x\cos x-x^2\sin x$，$f''(0)=0$。
系数 $x^2$ 二阶导是 2 那一项是 $2\sin x$，在 0 处为 0，别硬凑出 2。`,
    kp: "higher-deriv", src: "期末综合 · 高阶导数",
    verify: "diff(x**2*sin(x),x,2).subs(x,0)|0",
  }),
  c(9, {
    title: "综合·渐近线条数",
    stem: r`曲线 $y=\dfrac{x}{x^2-1}$ 的渐近线共有（　）`,
    options: ["$1$ 条", "$2$ 条", "$3$ 条", "$4$ 条"],
    answer: 2,
    explain: r`套路：三类逐个查。铅直：$x=\pm1$ 两条（分母为 0 且极限无穷）。
水平：$x\to\infty$ 时 $y\to0$，$y=0$ 一条。共 3 条。`,
    kp: "asymptote", src: "期末综合 · 渐近线",
  }),
  s(9, {
    title: "综合·辅助函数构造",
    stem: r`设 $f$ 可导，$f(0)=0$，且 $f'(x)\le f(x)$（$x\ge0$）。证明 $f(x)\le0$。应构造？`,
    options: [
      r`$F(x)=e^{-x}f(x)$，证 $F$ 单调递减`,
      r`$F(x)=e^{x}f(x)$`,
      r`$F(x)=f(x)-x$`,
      r`$F(x)=\ln f(x)$`,
    ],
    answer: 0,
    explain: r`套路：$f'-f$ 型还是令 $F=e^{-x}f(x)$，$F'=e^{-x}(f'-f)\le0$。
$F$ 递减，$F(0)=0$，$x\ge0$ 时 $F(x)\le0$，即 $f(x)\le0$。
和第 4 关 $f'=f$ 是同一构造的变形。`,
    kp: "mvt-proof", src: "期末综合 · 证明",
  }),
  f(9, {
    title: "综合·定积分填空",
    stem: r`$\int_0^1e^x\,dx=$ ____（填写表达式）`,
    answer: "e-1",
    explain: r`套路：$\left[e^x\right]_0^1=e-1$。填 e-1 或 1.7183 都判对。`,
    kp: "definite-basic", src: "期末综合 · 定积分",
  }),
  c(9, {
    title: "综合·间断点",
    stem: r`函数 $f(x)=\dfrac{\sin x}{x}$ 在 $x=0$ 处是（　）`,
    options: ["跳跃间断点", "可去间断点", "无穷间断点", "连续点"],
    answer: 1,
    explain: r`套路：$\lim\limits_{x\to0}\dfrac{\sin x}{x}=1$，左右极限相等有限，但 $f(0)$ 无定义。
可去间断点，补定义 $f(0)=1$ 就连续。`,
    kp: "discontinuity", src: "期末综合 · 间断点",
  }),
  c(9, {
    title: "综合·递推极限",
    stem: r`数列 $x_1=0$，$x_{n+1}=\dfrac{x_n+2}{2}$ 的极限是（　）`,
    options: ["$0$", "$1$", "$2$", "发散"],
    answer: 2,
    explain: r`套路：单调递增且有上界 2，收敛；极限 $A$ 代回 $A=\dfrac{A+2}{2}$，解得 $A=2$。`,
    kp: "sequence-limit", src: "期末综合 · 数列极限",
  }),
  f(9, {
    title: "综合·最小值填空",
    stem: r`函数 $f(x)=x+\dfrac1x$（$x>0$）的最小值是 ____（填数值）`,
    answer: "2",
    explain: r`套路：$f'(x)=1-\dfrac{1}{x^2}=0$ 得 $x=1$，先减后增是最小值点。
$f(1)=2$。也可以用均值不等式 $x+\dfrac1x\ge2\sqrt{x\cdot\dfrac1x}=2$。`,
    kp: "extrema", src: "期末综合 · 极值",
  }),
  s(9, {
    title: "综合·变上限应用",
    stem: r`设 $\Phi(x)=\int_0^x f(t)\,dt$，$f$ 连续。证明 $\Phi$ 在 $f$ 的零点处取得极值（设 $f$ 在该点两侧变号）。关键一步是？`,
    options: [
      r`$\Phi'(x)=f(x)$，$\Phi$ 的极值点就是 $f$ 的变号零点`,
      "对 $\Phi$ 用罗尔定理",
      r`先求 $f$ 的原函数`,
      "用夹逼定理",
    ],
    answer: 0,
    explain: r`套路：变上限求导 $\Phi'(x)=f(x)$，把 $\Phi$ 的极值问题转成 $f$ 的符号问题。
$f$ 由正变负 → $\Phi$ 先增后减 → 极大；由负变正 → 极小。
变上限讨论题（2025-2026 第18题型）都是这个转法。`,
    kp: "variable-limit", src: "选做 · 变上限综合",
    opt: true,
  }),
];

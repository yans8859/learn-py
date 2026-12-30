import { c, f, s, r, type Q } from "./types";

// 防冷门小包（2026-12-29 按历年卷范围补）：曲率、微分近似、壳法/截面体积、
// 微分方程擦边、图形综合与一致连续。全部选做，不计必做进度/星级，模拟考不抽。
// 本文件在 bank.ts 最后导入，题目按 lv 挂到对应关卡末尾，原题 id 与答案位置不变。
export const cold: Q[] = [
  // ---- 曲率（第 3 关导数应用末尾） ----
  c(3, {
    title: "曲率公式认读",
    stem: r`曲线 $y=y(x)$ 在一点处的曲率 $K=$（　）`,
    options: [
      r`$\dfrac{|y''|}{(1+y'^2)^{3/2}}$`,
      r`$\dfrac{|y''|}{(1+y'^2)^{1/2}}$`,
      r`$\dfrac{y''}{(1+y'^2)^{3/2}}$`,
      r`$\dfrac{|y'|}{(1+y''^2)^{3/2}}$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：曲率量的是弯曲程度，公式 $K=\dfrac{|y''|}{(1+y'^2)^{3/2}}$，分子带绝对值，分母指数是 $3/2$ 不是 $1/2$。
直线 $y''=0$，所以 $K=0$（不弯）；弯得越急 $K$ 越大。
曲率半径 $R=\dfrac1K$，是贴合曲线的圆的半径。`,
    kp: "curvature", src: "防冷门选做 · 曲率公式",
  }),
  c(3, {
    title: "抛物线顶点曲率",
    stem: r`曲线 $y=x^2$ 在 $x=0$ 处的曲率 $K=$（　）`,
    options: ["$0$", "$1$", "$2$", r`$\dfrac12$`],
    answer: 2,
    opt: true,
    explain: r`套路：先求一、二阶导再代公式。$y'=2x$，$y''=2$。
$x=0$ 时 $y'=0$，$K=\dfrac{|2|}{(1+0)^{3/2}}=2$。
顶点处切线水平，分母等于 1，是最省事的代入点。`,
    kp: "curvature", src: "防冷门选做 · 曲率计算",
    verify: "(2/(1+(2*x)**2)**Rational(3,2)).subs(x,0)|2",
  }),
  f(3, {
    title: "曲率半径填空",
    stem: r`曲线 $y=x^2$ 在点 $(1,1)$ 处的曲率半径 $R=$ ____（填数值，根号可写 sqrt）`,
    answer: "5*sqrt(5)/2",
    accept: ["(5/2)*sqrt(5)", "2.5*sqrt(5)"],
    opt: true,
    explain: r`套路：先算曲率 $K$，再取倒数得半径 $R=\dfrac1K$，别把两者答反。
$x=1$ 时 $y'=2$、$y''=2$，$K=\dfrac{2}{(1+4)^{3/2}}=\dfrac{2}{5\sqrt5}$。
所以 $R=\dfrac{5\sqrt5}{2}$。`,
    kp: "curvature", src: "防冷门选做 · 曲率半径",
    verify: "1/(2/(1+4)**Rational(3,2))|5*sqrt(5)/2",
  }),
  c(3, {
    title: "参数方程曲率公式",
    stem: r`参数方程 $x=x(t)$，$y=y(t)$ 给出的曲线，曲率 $K=$（　）`,
    options: [
      r`$\dfrac{|x'y''-y'x''|}{(x'^2+y'^2)^{3/2}}$`,
      r`$\dfrac{|x'y''+y'x''|}{(x'^2+y'^2)^{3/2}}$`,
      r`$\dfrac{|x'y''-y'x''|}{(x'^2+y'^2)^{1/2}}$`,
      r`$\dfrac{|x''|}{(1+x'^2)^{3/2}}$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：参数方程版分子是交叉相减 $|x'y''-y'x''|$，分母 $(x'^2+y'^2)^{3/2}$，指数还是 $3/2$。
拿单位圆验：$x=\cos t$、$y=\sin t$，分子 $=|(-\sin t)(-\sin t)-(\cos t)(-\cos t)|=1$，分母 $=1$，$K=1$。
半径 1 的圆曲率处处是 1，对得上。`,
    kp: "curvature", src: "防冷门选做 · 参数方程曲率（认读）",
  }),
  // ---- 微分近似（第 2 关导数与微分末尾） ----
  c(2, {
    title: "微分近似算根号",
    stem: r`用微分近似计算 $\sqrt{4.02}$，近似值是（　）`,
    options: ["$2.005$", "$2.05$", "$2.0025$", "$2.01$"],
    answer: 0,
    opt: true,
    explain: r`套路：$\Delta y\approx dy=f'(x_0)\Delta x$，在好算的点 $x_0=4$ 处展开。
$f(x)=\sqrt x$，$f'(x)=\dfrac{1}{2\sqrt x}$，$f'(4)=\dfrac14$，$\Delta x=0.02$。
$\sqrt{4.02}\approx2+\dfrac14\times0.02=2.005$。`,
    kp: "diff-approx", src: "防冷门选做 · 微分近似",
    verify: "2+1/(2*sqrt(4))*Rational(2,100)|Rational(401,200)",
  }),
  f(2, {
    title: "dy 近似增量填空",
    stem: r`设 $y=x^2$，当 $x=2$、$\Delta x=0.01$ 时，微分 $dy=$ ____（填数值）`,
    answer: "0.04",
    accept: ["4/100", "1/25"],
    opt: true,
    explain: r`套路：$dy=y'dx$，$y'=2x$，$x=2$ 时 $y'=4$，$dy=4\times0.01=0.04$。
真实增量 $\Delta y=2.01^2-2^2=0.0401$，和 $dy$ 只差 $0.0001$。
$\Delta x$ 越小，$dy$ 近似 $\Delta y$ 越准，这就是微分近似的道理。`,
    kp: "diff-approx", src: "防冷门选做 · 微分近似",
    verify: "2*2*Rational(1,100)|Rational(4,100)",
  }),
  c(2, {
    title: "微分估误差",
    stem: r`球的半径测得 $r=10$，测量误差 $|\Delta r|\le0.1$，用微分估计体积 $V$ 的误差约为（　）`,
    options: [r`$4\pi$`, r`$40\pi$`, r`$400\pi$`, r`$\dfrac{40}{3}\pi$`],
    answer: 1,
    opt: true,
    explain: r`套路：误差估计就是 $|\Delta V|\approx|dV|=|V'(r)\Delta r|$，先求导再代误差。
$V=\dfrac43\pi r^3$，$V'(r)=4\pi r^2$，$r=10$ 时 $V'=400\pi$。
$|dV|\approx400\pi\times0.1=40\pi$。$\dfrac43$ 求导后约掉，别带进答案。`,
    kp: "diff-approx", src: "防冷门选做 · 误差估计",
    verify: "4*pi*10**2*Rational(1,10)|40*pi",
  }),
  // ---- 壳法与截面体积（第 7 关定积分应用末尾） ----
  c(7, {
    title: "柱壳法公式认读",
    stem: r`区域 $0\le y\le f(x)$、$a\le x\le b$（$0\le a$，$f(x)\ge0$）绕 $y$ 轴旋转的体积是（　）`,
    options: [
      r`$2\pi\int_a^b xf(x)\,dx$`,
      r`$\pi\int_a^b x^2f(x)\,dx$`,
      r`$2\pi\int_a^b f(x)^2\,dx$`,
      r`$\pi\int_a^b f(x)^2\,dx$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：柱壳法把区域切成竖条，绕 $y$ 轴转成薄圆筒壳：半径 $x$、高 $f(x)$、厚 $dx$。
一层壳体积 $\approx$ 周长 $2\pi x$ 乘高 $f(x)$ 乘厚 $dx$，积起来 $V=2\pi\int_a^b xf(x)dx$。
绕 $y$ 轴又难反解出 $x$ 关于 $y$ 的函数时，就用壳法；$\pi\int f^2dx$ 是绕 $x$ 轴的圆盘法，别混。`,
    kp: "shell-volume", src: "防冷门选做 · 柱壳法",
  }),
  c(7, {
    title: "柱壳法算体积",
    stem: r`曲线 $y=x$ 与 $x$ 轴在 $[0,1]$ 上围成的区域绕 $y$ 轴旋转，体积是（　）`,
    options: [r`$\dfrac\pi3$`, r`$\dfrac{2\pi}{3}$`, r`$\pi$`, r`$\dfrac{4\pi}{3}$`],
    answer: 1,
    opt: true,
    explain: r`套路：绕 $y$ 轴用柱壳法，壳半径 $x$、高 $y=x$。
$V=2\pi\int_0^1 x\cdot x\,dx=2\pi\cdot\dfrac13=\dfrac{2\pi}{3}$。
注意这块区域转出来不是圆锥：竖条高度随 $x$ 变，中间是空的，$\dfrac\pi3$ 是圆锥体积的坑。`,
    kp: "shell-volume", src: "防冷门选做 · 柱壳法计算",
    verify: "2*pi*integrate(x*x,(x,0,1))|2*pi/3",
  }),
  f(7, {
    title: "已知截面面积体积填空",
    stem: r`一个立体夹在平面 $x=0$ 与 $x=3$ 之间，垂直于 $x$ 轴的截面面积 $A(x)=x^2$，则体积 $V=$ ____（填数值）`,
    answer: "9",
    opt: true,
    explain: r`套路：已知截面面积就切片累加，$V=\int_a^b A(x)dx$，不用管截面是什么形状。
$V=\int_0^3x^2dx=\left[\dfrac{x^3}{3}\right]_0^3=9$。
圆盘法其实是它的特例：那时 $A(x)=\pi f(x)^2$。`,
    kp: "shell-volume", src: "防冷门选做 · 截面体积",
    verify: "integrate(x**2,(x,0,3))|9",
  }),
  s(7, {
    title: "截面体积·关键一步",
    stem: r`立体夹在 $x=0$ 与 $x=2$ 之间，截面面积是 $A(x)$。求体积的关键一步是？`,
    options: [
      r`$V=\int_0^2A(x)\,dx$`,
      r`$V=\pi\int_0^2A(x)^2\,dx$`,
      r`$V=\int_0^2A'(x)\,dx$`,
      r`$V=2\pi\int_0^2xA(x)\,dx$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：切片厚度 $dx$，一片体积 $\approx A(x)dx$，从 0 到 2 累加就是定积分。
截面面积已经给了，就不要再平方、不要再乘 $\pi$——$\pi$ 只在截面是圆、面积要自己写 $\pi f^2$ 时出现。`,
    kp: "shell-volume", src: "防冷门选做 · 截面体积",
  }),
  // ---- 微分方程擦边（第 5 关不定积分末尾，两边积分是地基） ----
  c(5, {
    title: "可分离变量通解",
    stem: r`微分方程 $\dfrac{dy}{dx}=2xy$ 的通解是（　）`,
    options: [r`$y=Ce^{x^2}$`, r`$y=Ce^{2x}$`, r`$y=Cx^2$`, r`$y=e^{x^2}+C$`],
    answer: 0,
    opt: true,
    explain: r`套路：可分离变量就是把 $y$ 的挪一边、$x$ 的挪一边，两边积分。
$\dfrac{dy}{y}=2x\,dx$，积分得 $\ln|y|=x^2+C_1$，指数化 $y=Ce^{x^2}$。
常数 $C$ 是乘在指数函数前面，不是加在后面。`,
    kp: "ode-intro", src: "防冷门选做 · 可分离变量",
    verify: "diff(exp(x**2),x)|2*x*exp(x**2)",
  }),
  f(5, {
    title: "微分方程初值填空",
    stem: r`设 $y'=y$ 且 $y(0)=1$，则 $y(1)=$ ____（填数值，可写 e）`,
    answer: "e",
    opt: true,
    explain: r`套路：分离变量 $\dfrac{dy}{y}=dx$，积分得 $y=Ce^x$。
代初值 $y(0)=C=1$，所以 $y=e^x$，$y(1)=e$。
导数等于自身的函数就是指数函数，这是这类题的固定长相。`,
    kp: "ode-intro", src: "防冷门选做 · 初值问题",
    verify: "exp(1)|E",
  }),
  c(5, {
    title: "一阶线性认型",
    stem: r`方程 $y'+\dfrac1x y=x$（$x>0$）是（　）`,
    options: [
      r`一阶线性方程，$P(x)=\dfrac1x$，$Q(x)=x$`,
      "可分离变量方程",
      "二阶常系数方程",
      r`一阶线性方程，$P(x)=x$，$Q(x)=\dfrac1x$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：一阶线性标准形 $y'+P(x)y=Q(x)$，$y$ 和 $y'$ 都只出现一次方。
对照得 $P(x)=\dfrac1x$（$y$ 前面的系数）、$Q(x)=x$（右边），别对调。
认出标准形才能套积分因子公式。`,
    kp: "ode-intro", src: "防冷门选做 · 一阶线性认型",
  }),
  s(5, {
    title: "积分因子·关键一步",
    stem: r`解一阶线性方程 $y'+2y=e^x$，积分因子 $\mu(x)=$？`,
    options: [r`$e^{2x}$`, r`$e^{-2x}$`, "$2x$", r`$e^x$`],
    answer: 0,
    opt: true,
    explain: r`套路：积分因子 $\mu=e^{\int P(x)dx}$，这里 $P(x)=2$，$\mu=e^{2x}$。
两边乘 $e^{2x}$，左边恰好凑成 $(e^{2x}y)'$，积分得 $e^{2x}y=\dfrac13e^{3x}+C$。
通解 $y=\dfrac13e^x+Ce^{-2x}$。符号别反：$\mu$ 用 $+P$，通解里齐次部分是 $e^{-\int Pdx}$。`,
    kp: "ode-intro", src: "防冷门选做 · 一阶线性公式法",
    verify: "integrate(exp(3*x),x)|exp(3*x)/3",
  }),
  c(5, {
    title: "二阶常系数齐次通解",
    stem: r`方程 $y''-3y'+2y=0$ 的通解是（　）`,
    options: [
      r`$y=C_1e^x+C_2e^{2x}$`,
      r`$y=C_1e^{-x}+C_2e^{-2x}$`,
      r`$y=(C_1+C_2x)e^x$`,
      r`$y=C_1\cos x+C_2\sin x$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：二阶常系数齐次先写特征方程，把 $y''$、$y'$、$y$ 换成 $r^2$、$r$、$1$。
$r^2-3r+2=0$，根 $r=1,2$，两个不同实根对应 $y=C_1e^x+C_2e^{2x}$。
根的符号照抄特征方程的根，别自己加负号。`,
    kp: "ode-intro", src: "防冷门选做 · 特征方程",
    verify: "factor(x**2-3*x+2)|(x-1)*(x-2)",
  }),
  c(5, {
    title: "特征根为复数通解",
    stem: r`方程 $y''+4y=0$ 的通解是（　）`,
    options: [
      r`$y=C_1\cos2x+C_2\sin2x$`,
      r`$y=C_1\cos x+C_2\sin x$`,
      r`$y=C_1e^{2x}+C_2e^{-2x}$`,
      r`$y=(C_1+C_2x)\cos2x$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：特征方程 $r^2+4=0$，根 $r=\pm2i$ 是纯虚数。
复根 $\alpha\pm\beta i$ 对应 $e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x)$，这里 $\alpha=0$、$\beta=2$。
通解 $y=C_1\cos2x+C_2\sin2x$，频率是 2 不是 1。`,
    kp: "ode-intro", src: "防冷门选做 · 特征方程（复根）",
    verify: "diff(cos(2*x),x,2)+4*cos(2*x)|0",
  }),
  // ---- 图形综合与一致连续 ----
  c(3, {
    title: "函数图形综合认读",
    stem: r`关于函数 $f(x)=x^3-3x$ 的图形，正确的是（　）`,
    options: [
      "极大值点 $x=-1$，极小值点 $x=1$，拐点 $(0,0)$，无渐近线",
      "极大值点 $x=1$，极小值点 $x=-1$，拐点 $(0,0)$，无渐近线",
      "极大值点 $x=-1$，极小值点 $x=1$，拐点 $(1,-2)$，无渐近线",
      "极大值点 $x=-1$，极小值点 $x=1$，拐点 $(0,0)$，有水平渐近线 $y=0$",
    ],
    answer: 0,
    opt: true,
    explain: r`套路：作图综合题按顺序查：定义域、$f'$ 定单调极值、$f''$ 定凹凸拐点、极限查渐近线。
$f'(x)=3x^2-3$，驻点 $x=\pm1$，左侧 $f'$ 由正变负是极大、右侧由负变正是极小。
$f''(x)=6x$ 在 $x=0$ 变号，拐点 $(0,0)$；多项式 $x\to\infty$ 时 $|f|\to\infty$，没有渐近线。`,
    kp: "extrema", src: "防冷门选做 · 图形绘制综合",
    verify: "diff(x**3-3*x,x)|3*x**2-3",
  }),
  c(1, {
    title: "一致连续判断",
    stem: "下列函数在其区间上一致连续的是（　）",
    options: [
      r`$f(x)=\dfrac1x$，$x\in(0,1)$`,
      r`$f(x)=x^2$，$x\in(-\infty,+\infty)$`,
      r`$f(x)=\sin x$，$x\in(-\infty,+\infty)$`,
      r`$f(x)=\ln x$，$x\in(0,1)$`,
    ],
    answer: 2,
    opt: true,
    explain: r`套路：一致连续看全区间陡不陡——导数有界就一致连续，闭区间上连续也一致连续。
$\sin x$ 导数 $\cos x$ 有界，处处不陡，一致连续。
$\dfrac1x$、$\ln x$ 在 0 附近无限陡；$x^2$ 在无穷远处越来越陡，都不一致连续。`,
    kp: "discontinuity", src: "防冷门选做 · 一致连续",
  }),
  c(1, {
    title: "闭区间上连续的性质",
    stem: r`设 $f$ 在闭区间 $[a,b]$ 上连续，则下列说法中不一定成立的是（　）`,
    options: [
      r`$f$ 在 $[a,b]$ 上有界`,
      r`$f$ 在 $[a,b]$ 上取得最大值和最小值`,
      r`$f$ 在 $[a,b]$ 上一致连续`,
      r`$f$ 在 $(a,b)$ 内可导`,
    ],
    answer: 3,
    opt: true,
    explain: r`套路：闭区间连续三件套——有界、取最值、一致连续，再加介值定理，都是必成立的。
但连续不保证可导，$|x|$ 在 $[-1,1]$ 上连续，$x=0$ 处照样不可导。
开区间上这三件套全可能失效，这是判断题的固定坑。`,
    kp: "discontinuity", src: "防冷门选做 · 闭区间性质",
  }),
];

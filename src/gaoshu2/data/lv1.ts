import { c, f, s, r, type Q } from "./mk";

export const lv1: Q[] = [
  c(1, {
    title: "阶数与线性认读",
    stem: r`方程 $y''+3y'+2y=\sin x$ 是（　）`,
    options: ["一阶线性", "二阶线性", "二阶非线性", "一阶非线性"],
    answer: 1,
    explain: r`套路：阶数看最高阶导数，这里是 $y''$，二阶；$y$ 和各阶导数都是一次幂、没有乘积，就是线性。
通解里独立常数的个数等于阶数，这题通解带两个常数。`,
    kp: "ode-separable", src: "下册常考 · 方程认型",
  }),
  c(1, {
    title: "可分离变量通解",
    stem: r`微分方程 $\dfrac{dy}{dx}=\dfrac{y}{x}$ 的通解是（　）`,
    options: [r`$y=Cx$`, r`$y=Cx^2$`, r`$y=Ce^x$`, r`$y=C\ln x$`],
    answer: 0,
    explain: r`套路：可分离就把 $y$ 的挪左边、$x$ 的挪右边：$\dfrac{dy}{y}=\dfrac{dx}{x}$。
两边积分 $\ln|y|=\ln|x|+C_1$，化简得 $y=Cx$。和防冷门小包那道改了面，套路一样。`,
    kp: "ode-separable", src: "下册常考 · 可分离变量", verify: "diff(C1*x,x)-C1*x/x|0",
  }),
  c(1, {
    title: "可分离初值问题",
    stem: r`$y'=2xy$，$y(0)=1$，则 $y=$（　）`,
    options: [r`$e^{x^2}$`, r`$e^{2x}$`, r`$1+x^2$`, r`$e^{x^2/2}$`],
    answer: 0,
    explain: r`套路：分离 $\dfrac{dy}{y}=2x\,dx$，积分 $\ln|y|=x^2+C$，$y=Ce^{x^2}$。
代初值 $y(0)=C=1$，得 $y=e^{x^2}$。初值题先求通解再代，别一开始就代。`,
    kp: "ode-separable", src: "下册常考 · 可分离变量", verify: "diff(exp(x**2),x)-2*x*exp(x**2)|0",
  }),
  c(1, {
    title: "齐次方程换元",
    stem: r`方程 $y'=F\left(\dfrac{y}{x}\right)$ 令 $u=\dfrac{y}{x}$，则 $y'=$（　）`,
    options: [r`$u+xu'$`, r`$xu'$`, r`$u+u'$`, r`$\dfrac{u'}{x}$`],
    answer: 0,
    explain: r`套路：$y=ux$，两边对 $x$ 求导用乘积法则：$y'=u'x+u$。
代回原方程得 $u+xu'=F(u)$，整理成 $xu'=F(u)-u$ 就是可分离的了。齐次方程全靠这一步。`,
    kp: "ode-homog", src: "下册常考 · 齐次方程",
  }),
  c(1, {
    title: "一阶线性化标准形",
    stem: r`方程 $xy'+y=e^x$ 化成标准形 $y'+P(x)y=Q(x)$ 后，$P(x)=$（　）`,
    options: [r`$1$`, r`$\dfrac1x$`, r`$x$`, r`$e^x$`],
    answer: 1,
    explain: r`套路：一阶线性先除以 $y'$ 的系数化标准形：$y'+\dfrac1x y=\dfrac{e^x}{x}$。
所以 $P(x)=\dfrac1x$。积分因子公式里的 $P$ 必须是标准形的，没化标准直接套必错。`,
    kp: "ode-linear", src: "下册常考 · 一阶线性",
  }),
  c(1, {
    title: "伯努利方程认型",
    stem: r`方程 $y'+y=xy^2$ 是伯努利方程，应令（　）`,
    options: [r`$z=y^{-1}$`, r`$z=y^2$`, r`$z=\ln y$`, r`$z=y'$`],
    answer: 0,
    explain: r`套路：伯努利长相 $y'+P(x)y=Q(x)y^n$，这里 $n=2$。
令 $z=y^{1-n}=y^{-1}$，方程化成关于 $z$ 的一阶线性。记住指数是 $1-n$，别记成 $n-1$。`,
    kp: "ode-homog", src: "下册常考 · 伯努利方程",
  }),
  c(1, {
    title: "可降阶 y''=f(x)",
    stem: r`$y''=6x$ 的通解是（　）`,
    options: [r`$y=x^3+C_1x+C_2$`, r`$y=3x^2+C$`, r`$y=x^3+C$`, r`$y=6x+C_1x+C_2$`],
    answer: 0,
    explain: r`套路：$y''=f(x)$ 型直接积分两次：$y'=3x^2+C_1$，再积 $y=x^3+C_1x+C_2$。
每积一次多一个常数，二阶方程通解必须带两个独立常数，只写一个 $C$ 是错的。`,
    kp: "ode-reducible", src: "下册常考 · 可降阶", verify: "diff(x**3+C1*x+C2,x,2)-6*x|0",
  }),
  c(1, {
    title: "可降阶 y''=f(y')",
    stem: r`方程 $y''=2y'+x$ 应先令（　）降阶`,
    options: [r`$p=y'$`, r`$p=y$`, r`$p=y''$`, r`$p=x$`],
    answer: 0,
    explain: r`套路：方程不显含 $y$（只有 $y',y''$ 和 $x$），令 $p=y'$，则 $y''=p'$。
化成 $p'=2p+x$，这是一阶线性，解出 $p$ 再积分一次得 $y$。认型口诀：缺 $y$ 令 $p=y'$。`,
    kp: "ode-reducible", src: "下册常考 · 可降阶",
  }),
  c(1, {
    title: "二阶常系数特征根",
    stem: r`$y''-2y'-3y=0$ 的通解是（　）`,
    options: [
      r`$y=C_1e^{3x}+C_2e^{-x}$`, r`$y=C_1e^{-3x}+C_2e^{x}$`,
      r`$y=(C_1+C_2x)e^{x}$`, r`$y=C_1\cos3x+C_2\sin3x$`,
    ],
    answer: 0,
    explain: r`套路：写特征方程 $r^2-2r-3=0$，即 $(r-3)(r+1)=0$，根 $r_1=3,r_2=-1$。
两个不等实根，通解 $y=C_1e^{3x}+C_2e^{-x}$。根是几，指数就是几，别把符号写反。`,
    kp: "ode-const", src: "下册常考 · 二阶常系数",
    verify: "diff(exp(3*x),x,2)-2*diff(exp(3*x),x)-3*exp(3*x)|0",
  }),
  c(1, {
    title: "特征重根通解",
    stem: r`$y''-2y'+y=0$ 的通解是（　）`,
    options: [
      r`$y=(C_1+C_2x)e^x$`, r`$y=C_1e^x+C_2e^{-x}$`,
      r`$y=C_1e^x+C_2$`, r`$y=(C_1+C_2x)e^{-x}$`,
    ],
    answer: 0,
    explain: r`套路：特征方程 $r^2-2r+1=(r-1)^2=0$，重根 $r=1$。
重根时第二个解要乘 $x$：$y=(C_1+C_2x)e^x$。不乘 $x$ 两个解就重复了，常数个数不够。`,
    kp: "ode-const", src: "下册常考 · 二阶常系数",
    verify: "diff(x*exp(x),x,2)-2*diff(x*exp(x),x)+x*exp(x)|0",
  }),
  f(1, {
    title: "指数增长初值填空",
    stem: r`$y'=y$，$y(0)=2$，则 $y(1)=$ ____`,
    answer: "2e",
    explain: r`套路：分离积分得 $y=Ce^x$，代 $y(0)=2$ 得 $C=2$，$y=2e^x$。
$y(1)=2e$。填 2e、2*e、2pi 那种写法都认。`,
    kp: "ode-separable", src: "下册常考 · 可分离变量", verify: "diff(2*exp(x),x)-2*exp(x)|0",
  }),
  f(1, {
    title: "振动频率填空",
    stem: r`$y''+4y=0$ 的通解形如 $y=C_1\cos(kx)+C_2\sin(kx)$，则 $k=$ ____（填正数）`,
    answer: "2",
    explain: r`套路：特征方程 $r^2+4=0$，根 $r=\pm2i$，虚部是 2。
共轭复根 $\alpha\pm\beta i$ 对应 $e^{\alpha x}(C_1\cos\beta x+C_2\sin\beta x)$，这里 $\alpha=0,\beta=2$。`,
    kp: "ode-const", src: "下册常考 · 二阶常系数", verify: "diff(cos(2*x),x,2)+4*cos(2*x)|0",
  }),
  f(1, {
    title: "积分因子指数填空",
    stem: r`$y'+2y=x$ 的积分因子是 $\mu=e^{kx}$，则 $k=$ ____`,
    answer: "2",
    explain: r`套路：积分因子 $\mu=e^{\int P(x)dx}$，这里 $P(x)=2$，$\int2dx=2x$。
所以 $\mu=e^{2x}$，$k=2$。乘上 $\mu$ 后左边正好是 $(ye^{2x})'$。`,
    kp: "ode-linear", src: "下册常考 · 一阶线性",
  }),
  f(1, {
    title: "分离变量代值填空",
    stem: r`$\dfrac{dy}{y}=2dx$，$y(0)=3$，则 $y(\ln2)=$ ____`,
    answer: "12",
    explain: r`套路：积分 $\ln|y|=2x+C$，$y=Ce^{2x}$，代 $y(0)=3$ 得 $y=3e^{2x}$。
$y(\ln2)=3e^{2\ln2}=3\times4=12$。$e^{2\ln2}=(e^{\ln2})^2=4$，这步别算错。`,
    kp: "ode-separable", src: "下册常考 · 可分离变量", verify: "3*exp(2*log(2))|12",
  }),
  f(1, {
    title: "两次积分代值填空",
    stem: r`$y''=0$，$y(0)=1$，$y'(0)=2$，则 $y(3)=$ ____`,
    answer: "7",
    explain: r`套路：积两次 $y=C_1x+C_2$（直线）。$y(0)=C_2=1$，$y'=C_1=2$。
$y=2x+1$，$y(3)=7$。二阶方程定解要两个条件，缺一不可。`,
    kp: "ode-reducible", src: "下册常考 · 可降阶", verify: "2*3+1|7",
  }),
  f(1, {
    title: "非齐次特解系数填空",
    stem: r`$y''-y=e^x$ 的一个特解形如 $y^*=Axe^x$，则 $A=$ ____`,
    answer: "1/2",
    explain: r`套路：特征根 $r=\pm1$，右端 $e^x$ 的指数 1 是单根，特解要乘 $x$，设 $y^*=Axe^x$。
求导代回：$y^{*''}-y^*=2Ae^x=e^x$，得 $A=\dfrac12$。共振乘 $x$ 是这章最大的坑。`,
    kp: "ode-const", src: "下册常考 · 非齐次特解",
    verify: "diff(x*exp(x)/2,x,2)-x*exp(x)/2-exp(x)|0",
  }),
  s(1, {
    title: "一阶线性关键一步",
    stem: r`解 $y'+y=e^x$，乘积分因子 $e^x$ 后，关键一步是（　）`,
    options: [
      r`$(ye^x)'=e^{2x}$`, r`$(ye^x)'=e^x$`, r`$(ye^x)'=1$`, r`$(y/e^x)'=e^{2x}$`,
    ],
    answer: 0,
    explain: r`套路：$P(x)=1$，积分因子 $e^{\int dx}=e^x$，两边同乘：$e^xy'+e^xy=e^{2x}$。
左边正是 $(ye^x)'$（乘积求导倒着看），积分得 $ye^x=\dfrac12e^{2x}+C$。`,
    kp: "ode-linear", src: "下册常考 · 一阶线性", verify: "integrate(exp(2*x),x)-exp(2*x)/2|0",
  }),
  s(1, {
    title: "齐次方程关键一步",
    stem: r`解 $y'=\dfrac{x+y}{x}$，令 $u=\dfrac{y}{x}$ 后化为（　）`,
    options: [r`$xu'=1$`, r`$xu'=u$`, r`$u'=1+u$`, r`$xu'=1+u$`],
    answer: 0,
    explain: r`套路：右端 $=1+\dfrac{y}{x}=1+u$，左端 $y'=u+xu'$。
$u+xu'=1+u$，两边 $u$ 消掉得 $xu'=1$，分离积分 $u=\ln|x|+C$，即 $y=x\ln|x|+Cx$。`,
    kp: "ode-homog", src: "下册常考 · 齐次方程",
  }),
  s(1, {
    title: "非齐次特解代入一步",
    stem: r`$y''-3y'+2y=e^{3x}$，设特解 $y^*=Ae^{3x}$ 代入得 $A=$（　）`,
    options: [r`$\dfrac12$`, r`$1$`, r`$\dfrac19$`, r`$2$`],
    answer: 0,
    explain: r`套路：特征根是 1 和 2，右端指数 3 不是特征根，特解直接设 $Ae^{3x}$ 不用乘 $x$。
代入：$(9-9+2)Ae^{3x}=e^{3x}$，$2A=1$，$A=\dfrac12$。系数就是特征多项式在 3 处的值。`,
    kp: "ode-const", src: "下册常考 · 非齐次特解",
    verify: "diff(exp(3*x)/2,x,2)-3*diff(exp(3*x)/2,x)+2*exp(3*x)/2-exp(3*x)|0",
  }),
  s(1, {
    title: "可降阶关键一步",
    stem: r`解 $y''=2y'$，令 $p=y'$ 后先解得（　）`,
    options: [r`$p=Ce^{2x}$`, r`$p=2x+C$`, r`$p=Ce^x$`, r`$p=x^2+C$`],
    answer: 0,
    explain: r`套路：缺 $y$ 令 $p=y'$，方程变 $p'=2p$，分离积分 $p=Ce^{2x}$。
再积一次 $y=\dfrac{C}{2}e^{2x}+C_2$，常数改名就是通解 $y=C_1e^{2x}+C_2$。`,
    kp: "ode-reducible", src: "下册常考 · 可降阶", verify: "diff(exp(2*x),x)-2*exp(2*x)|0",
  }),
  c(1, {
    title: "共振特解设法",
    stem: r`$y''+y=\sin x$ 的特解应设为（　）`,
    options: [
      r`$y^*=x(A\cos x+B\sin x)$`, r`$y^*=A\cos x+B\sin x$`,
      r`$y^*=A\sin x$`, r`$y^*=x^2(A\cos x+B\sin x)$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：特征根 $\pm i$，右端 $\sin x$ 对应的 $\pm i$ 正好是特征根（共振），特解乘 $x$。
设 $y^*=x(A\cos x+B\sin x)$。不乘 $x$ 代回去左边恒为 0，永远凑不出 $\sin x$。`,
    kp: "ode-const", src: "选做 · 非齐次共振",
  }),
  s(1, {
    title: "伯努利化线性一步",
    stem: r`解 $y'-y=xy^2$，令 $z=\dfrac1y$ 后化为（　）`,
    options: [r`$z'+z=-x$`, r`$z'-z=x$`, r`$z'+z=x$`, r`$z'=xy$`],
    answer: 0,
    opt: true,
    explain: r`套路：两边除以 $y^2$：$\dfrac{y'}{y^2}-\dfrac1y=x$。$z=y^{-1}$ 时 $z'=-\dfrac{y'}{y^2}$。
代入得 $-z'-z=x$，即 $z'+z=-x$，一阶线性。符号最容易错，$z'$ 带负号记牢。`,
    kp: "ode-homog", src: "选做 · 伯努利方程",
  }),
];

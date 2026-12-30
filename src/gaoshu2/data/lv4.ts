import { c, f, s, r, type Q } from "./mk";

export const lv4: Q[] = [
  c(4, {
    title: "二重积分几何意义",
    stem: r`$f(x,y)\ge0$ 时，二重积分 $\iint_D f(x,y)\,d\sigma$ 的几何意义是（　）`,
    options: ["曲顶柱体的体积", "曲面面积", "平面区域面积", "弧长"],
    answer: 0,
    explain: r`套路：底是区域 $D$、顶是曲面 $z=f(x,y)$ 的曲顶柱体体积。
$f\equiv1$ 时退化成区域面积。定积分是曲边梯形面积，二重积分升一维是体积。`,
    kp: "double-rect", src: "下册常考 · 二重积分概念",
  }),
  c(4, {
    title: "矩形区域二重积分",
    stem: r`$D:0\le x\le1,\ 0\le y\le1$，则 $\iint_D(x+y)\,d\sigma=$（　）`,
    options: ["$1$", r`$\dfrac12$`, "$2$", "$0$"],
    answer: 0,
    explain: r`套路：化累次积分 $\int_0^1dx\int_0^1(x+y)dy=\int_0^1\left(x+\dfrac12\right)dx=\dfrac12+\dfrac12=1$。
矩形区域上下限都是常数，先积谁都行。`,
    kp: "double-rect", src: "下册常考 · 直角坐标计算",
    verify: "integrate(integrate(x+y,(y,0,1)),(x,0,1))|1",
  }),
  c(4, {
    title: "极坐标面积元素",
    stem: r`二重积分化极坐标时，面积元素 $d\sigma=$（　）`,
    options: [r`$r\,dr\,d\theta$`, r`$dr\,d\theta$`, r`$r^2dr\,d\theta$`, r`$\dfrac1r dr\,d\theta$`],
    answer: 0,
    explain: r`套路：$d\sigma=r\,dr\,d\theta$，多出来的 $r$ 是雅可比行列式。
漏掉 $r$ 是极坐标计算第一大错。$x=r\cos\theta$，$y=r\sin\theta$ 一起换。`,
    kp: "double-polar", src: "下册常考 · 极坐标",
  }),
  c(4, {
    title: "对称性判零",
    stem: r`$D$ 是单位圆 $x^2+y^2\le1$，则 $\iint_D x\,d\sigma=$（　）`,
    options: ["$0$", r`$\pi$`, r`$\dfrac\pi2$`, "$1$"],
    answer: 0,
    explain: r`套路：区域关于 $y$ 轴对称，被积函数 $x$ 关于 $x$ 是奇函数，积分抵消为 0。
先看对称再动手算，能省一大半计算。偶函数则等于半边区域的 2 倍。`,
    kp: "double-change", src: "下册常考 · 对称性",
    verify: "integrate(integrate(r**2*cos(t),(r,0,1)),(t,0,2*pi))|0",
  }),
  c(4, {
    title: "极坐标算面积",
    stem: r`$\iint_D1\,d\sigma$，其中 $D:x^2+y^2\le1$，其值是（　）`,
    options: [r`$\pi$`, r`$2\pi$`, "$1$", r`$\dfrac\pi2$`],
    answer: 0,
    explain: r`套路：被积函数为 1 就是区域面积，单位圆面积 $\pi$。
用极坐标验算：$\int_0^{2\pi}d\theta\int_0^1r\,dr=2\pi\cdot\dfrac12=\pi$。`,
    kp: "double-polar", src: "下册常考 · 极坐标",
    verify: "integrate(integrate(r,(r,0,1)),(t,0,2*pi))|pi",
  }),
  c(4, {
    title: "三重积分截面法",
    stem: r`三重积分用截面法（先二后一）时，先算的是（　）`,
    options: [
      "固定 $z$ 的截面上的二重积分",
      "固定 $x$ 的截面上的二重积分",
      "对 $z$ 的定积分",
      "投影区域的面积",
    ],
    answer: 0,
    explain: r`套路：截面法：先固定 $z$，在截面 $D_z$ 上算二重积分得关于 $z$ 的函数，再对 $z$ 积分。
被积函数只含 $z$、截面面积好求时用截面法；否则用投影法（先一后二）。`,
    kp: "triple", src: "下册常考 · 三重积分",
  }),
  c(4, {
    title: "柱面坐标体积元素",
    stem: r`三重积分化柱面坐标时，体积元素 $dV=$（　）`,
    options: [r`$r\,dr\,d\theta\,dz$`, r`$dr\,d\theta\,dz$`, r`$r^2\sin\varphi\,dr\,d\theta\,d\varphi$`, r`$r^2dr\,d\theta\,dz$`],
    answer: 0,
    explain: r`套路：柱面坐标是极坐标加 $z$：$dV=r\,dr\,d\theta\,dz$。
区域是圆柱、圆锥这类绕 $z$ 轴的旋转体时用柱面坐标。球面坐标那个带 $\sin\varphi$，别串。`,
    kp: "triple", src: "下册常考 · 柱面坐标",
  }),
  c(4, {
    title: "球面坐标体积元素",
    stem: r`三重积分化球面坐标时，体积元素 $dV=$（　）`,
    options: [
      r`$r^2\sin\varphi\,dr\,d\varphi\,d\theta$`, r`$r\sin\varphi\,dr\,d\varphi\,d\theta$`,
      r`$r^2dr\,d\varphi\,d\theta$`, r`$\sin\varphi\,dr\,d\varphi\,d\theta$`,
    ],
    answer: 0,
    explain: r`套路：$dV=r^2\sin\varphi\,dr\,d\varphi\,d\theta$，$\varphi$ 是与 $z$ 轴的夹角，范围 $[0,\pi]$。
区域是球体、被积函数含 $x^2+y^2+z^2$ 时用球面坐标。$r^2$ 和 $\sin\varphi$ 两个都不能漏。`,
    kp: "triple", src: "下册常考 · 球面坐标",
  }),
  c(4, {
    title: "换元雅可比",
    stem: r`二重积分换元 $u=x+y$，$v=x-y$，则 $\left|\dfrac{\partial(x,y)}{\partial(u,v)}\right|=$（　）`,
    options: [r`$\dfrac12$`, "$2$", "$1$", r`$-\dfrac12$`],
    answer: 0,
    explain: r`套路：先反解 $x=\dfrac{u+v}{2}$，$y=\dfrac{u-v}{2}$，雅可比行列式 $\begin{vmatrix}1/2&1/2\\1/2&-1/2\end{vmatrix}=-\dfrac12$。
取绝对值 $\dfrac12$。换元公式 $d\sigma=|J|\,du\,dv$，绝对值别忘。`,
    kp: "double-change", src: "下册常考 · 换元法",
  }),
  c(4, {
    title: "二重积分交换次序认读",
    stem: r`$\int_0^1dx\int_0^{x^2}f(x,y)\,dy$ 交换次序后内层积分的下限是（　）`,
    options: [r`$\sqrt y$`, r`$y^2$`, "$0$", r`$\sqrt x$`],
    answer: 0,
    explain: r`套路：区域由 $y=0$、$y=x^2$、$x=1$ 围成。改先积 $x$：$y$ 从 0 到 1，$x$ 从 $\sqrt y$ 到 1。
交换次序先画区域再定限，内层下限是 $\sqrt y$。`,
    kp: "double-rect", src: "下册常考 · 交换次序",
  }),
  f(4, {
    title: "常数二重积分填空",
    stem: r`$D:0\le x\le1,\ 0\le y\le2$，则 $\iint_D3\,d\sigma=$ ____`,
    answer: "6",
    explain: r`套路：常数提出：$3\times$ 区域面积 $=3\times(1\times2)=6$。
$\iint_Dc\,d\sigma=c\cdot$ 面积，先想几何意义再算。`,
    kp: "double-rect", src: "下册常考 · 直角坐标计算", verify: "3*1*2|6",
  }),
  f(4, {
    title: "单位正方形积分填空",
    stem: r`$D:0\le x\le1,\ 0\le y\le1$，则 $\iint_Dx\,d\sigma=$ ____`,
    answer: "1/2",
    explain: r`套路：$\int_0^1x\,dx\int_0^1dy=\dfrac12\times1=\dfrac12$。
被积函数只含 $x$、区域是矩形时，两个定积分直接相乘。`,
    kp: "double-rect", src: "下册常考 · 直角坐标计算",
    verify: "integrate(integrate(x,(y,0,1)),(x,0,1))|1/2",
  }),
  f(4, {
    title: "极坐标二重积分填空",
    stem: r`$D:x^2+y^2\le1$，则 $\iint_D(x^2+y^2)\,d\sigma=$ ____`,
    answer: "pi/2",
    explain: r`套路：极坐标下 $x^2+y^2=r^2$，$d\sigma=r\,dr\,d\theta$，被积变成 $r^3$。
$\int_0^{2\pi}d\theta\int_0^1r^3dr=2\pi\cdot\dfrac14=\dfrac\pi2$。填 pi/2 就认。`,
    kp: "double-polar", src: "下册常考 · 极坐标",
    verify: "integrate(integrate(r**3,(r,0,1)),(t,0,2*pi))|pi/2",
  }),
  f(4, {
    title: "三重积分体积填空",
    stem: r`$\Omega$ 是边长为 2 的立方体，则 $\iiint_\Omega1\,dV=$ ____`,
    answer: "8",
    explain: r`套路：被积函数为 1 就是体积：$2^3=8$。
三重积分几何意义是质量（密度为 1 时是体积），和二重积分面积对应。`,
    kp: "triple", src: "下册常考 · 三重积分", verify: "2**3|8",
  }),
  f(4, {
    title: "大圆二重积分填空",
    stem: r`$D:x^2+y^2\le4$，则 $\iint_D(x^2+y^2)\,d\sigma=$ ____`,
    answer: "8pi",
    explain: r`套路：极坐标 $r$ 从 0 到 2：$\int_0^{2\pi}d\theta\int_0^2r^3dr=2\pi\cdot4=8\pi$。
半径变 2，结果变 16 倍（$r^4$ 量级），填 8pi。`,
    kp: "double-polar", src: "下册常考 · 极坐标",
    verify: "integrate(integrate(r**3,(r,0,2)),(t,0,2*pi))|8*pi",
  }),
  f(4, {
    title: "截面法体积填空",
    stem: r`立体在高度 $z$（$0\le z\le1$）处截面面积 $A(z)=z^2$，则其体积是 ____`,
    answer: "1/3",
    explain: r`套路：截面法体积 $V=\int_0^1A(z)dz=\int_0^1z^2dz=\dfrac13$。
这和定积分应用里截面体积 $\int A(x)dx$ 是同一个想法，防冷门小包里练过。`,
    kp: "triple", src: "下册常考 · 截面法", verify: "integrate(z**2,(z,0,1))|1/3",
  }),
  s(4, {
    title: "交换次序关键一步",
    stem: r`$\int_0^1dx\int_0^xf(x,y)\,dy$ 交换次序得（　）`,
    options: [
      r`$\int_0^1dy\int_y^1f(x,y)\,dx$`, r`$\int_0^1dy\int_0^yf(x,y)\,dx$`,
      r`$\int_0^1dy\int_0^1f(x,y)\,dx$`, r`$\int_0^1dx\int_x^1f(x,y)\,dy$`,
    ],
    answer: 0,
    explain: r`套路：区域是三角形 $0\le y\le x\le1$。改先积 $x$：固定 $y$，$x$ 从 $y$ 到 1。
画出区域、对角线 $y=x$ 是关键，上下限照着图读。`,
    kp: "double-rect", src: "下册常考 · 交换次序",
  }),
  s(4, {
    title: "极坐标化积分一步",
    stem: r`$D:x^2+y^2\le1$，$\iint_De^{-(x^2+y^2)}d\sigma$ 化极坐标得（　）`,
    options: [
      r`$\int_0^{2\pi}d\theta\int_0^1e^{-r^2}r\,dr$`,
      r`$\int_0^{2\pi}d\theta\int_0^1e^{-r^2}dr$`,
      r`$\int_0^{\pi}d\theta\int_0^1e^{-r}r\,dr$`,
      r`$\int_0^{2\pi}d\theta\int_0^1e^{-r}dr$`,
    ],
    answer: 0,
    explain: r`套路：$x^2+y^2=r^2$，面积元素多一个 $r$：被积 $e^{-r^2}\cdot r$。
这个 $r$ 正好凑微分 $d(r^2)$，积分能算出来。漏 $r$ 就成了算不出的积分。`,
    kp: "double-polar", src: "下册常考 · 极坐标",
    verify: "integrate(integrate(exp(-r**2)*r,(r,0,1)),(t,0,2*pi))|pi*(1-exp(-1))",
  }),
  s(4, {
    title: "轮换对称一步",
    stem: r`$D:x^2+y^2\le1$，由轮换对称性 $\iint_Dx^2d\sigma=$（　）`,
    options: [r`$\dfrac\pi4$`, r`$\dfrac\pi2$`, r`$\pi$`, "$0$"],
    answer: 0,
    explain: r`套路：区域关于 $y=x$ 对称，$\iint x^2=\iint y^2$，两者和 $=\iint(x^2+y^2)=\dfrac\pi2$。
所以各占一半 $\dfrac\pi4$。轮换对称是重积分的省力大招。`,
    kp: "double-change", src: "下册常考 · 轮换对称",
    verify: "integrate(integrate(r**3*cos(t)**2,(r,0,1)),(t,0,2*pi))|pi/4",
  }),
  s(4, {
    title: "柱面坐标定限一步",
    stem: r`$\Omega$ 是圆柱 $x^2+y^2\le1$、$0\le z\le2$，用柱面坐标时 $z$ 的范围是（　）`,
    options: ["$0$ 到 $2$", "$0$ 到 $1$", r`$0$ 到 $\sqrt{1-r^2}$`, "$-2$ 到 $2$"],
    answer: 0,
    explain: r`套路：圆柱上下底是平面 $z=0$ 和 $z=2$，$z$ 范围与 $r,\theta$ 无关。
$\iiint_\Omega dV=\int_0^{2\pi}d\theta\int_0^1r\,dr\int_0^2dz=2\pi$，就是圆柱体积。`,
    kp: "triple", src: "下册常考 · 柱面坐标",
    verify: "integrate(integrate(integrate(r,(z,0,2)),(r,0,1)),(t,0,2*pi))|2*pi",
  }),
  c(4, {
    title: "二重积分估值",
    stem: r`$D$ 是单位圆，在 $D$ 上 $0\le f(x,y)\le1$，则 $\iint_Df\,d\sigma$ 的范围是（　）`,
    options: [r`$[0,\pi]$`, "$[0,1]$", r`$[0,2\pi]$`, r`$[\pi,2\pi]$`],
    answer: 0,
    opt: true,
    explain: r`套路：估值：最小值乘面积 $\le$ 积分 $\le$ 最大值乘面积。
面积是 $\pi$，所以 $0\le\iint_Df\,d\sigma\le\pi$。`,
    kp: "double-app", src: "选做 · 积分估值",
  }),
  s(4, {
    title: "质心公式一步",
    stem: r`平面薄片区域 $D$、面密度 $\rho(x,y)$，质心横坐标 $\bar x=$（　）`,
    options: [
      r`$\dfrac{\iint_Dx\rho\,d\sigma}{\iint_D\rho\,d\sigma}$`,
      r`$\dfrac{\iint_D\rho\,d\sigma}{\iint_Dx\rho\,d\sigma}$`,
      r`$\iint_Dx\rho\,d\sigma$`,
      r`$\dfrac{\iint_Dy\rho\,d\sigma}{\iint_D\rho\,d\sigma}$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：质心坐标 = 静力矩除以质量：分子 $\iint x\rho\,d\sigma$，分母总质量 $\iint\rho\,d\sigma$。
均匀薄片 $\rho$ 约掉，就是形心公式。`,
    kp: "double-app", src: "选做 · 质心",
  }),
];

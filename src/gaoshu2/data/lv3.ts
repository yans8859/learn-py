import { c, f, s, r, type Q } from "./mk";

export const lv3: Q[] = [
  c(3, {
    title: "偏导数计算",
    stem: r`$z=x^2y$，则 $\dfrac{\partial z}{\partial x}=$（　）`,
    options: ["$2xy$", r`$x^2$`, "$2x$", r`$2xy^2$`],
    answer: 0,
    explain: r`套路：对 $x$ 求偏导，把 $y$ 当常数：$z_x=2x\cdot y=2xy$。
偏导就是一元求导，只是别的变量装作常数站在旁边。`,
    kp: "partial", src: "下册常考 · 偏导数", verify: "diff(x**2*y,x)-2*x*y|0",
  }),
  c(3, {
    title: "对数函数偏导",
    stem: r`$z=\ln(x^2+y^2)$，则 $\dfrac{\partial z}{\partial y}=$（　）`,
    options: [
      r`$\dfrac{2y}{x^2+y^2}$`, r`$\dfrac{1}{x^2+y^2}$`,
      r`$\dfrac{2x}{x^2+y^2}$`, r`$\dfrac{y}{x^2+y^2}$`,
    ],
    answer: 0,
    explain: r`套路：链式法则：外层 $\ln u$ 导数 $\dfrac1u$，内层对 $y$ 求导 $2y$。
$z_y=\dfrac{1}{x^2+y^2}\cdot2y$。内层求导这一步最容易漏。`,
    kp: "partial", src: "下册常考 · 偏导数", verify: "diff(log(x**2+y**2),y)-2*y/(x**2+y**2)|0",
  }),
  c(3, {
    title: "全微分计算",
    stem: r`$z=e^{xy}$ 的全微分 $dz=$（　）`,
    options: [
      r`$e^{xy}(y\,dx+x\,dy)$`, r`$e^{xy}(dx+dy)$`,
      r`$ye^{xy}dx$`, r`$xe^{xy}dy$`,
    ],
    answer: 0,
    explain: r`套路：$dz=z_xdx+z_ydy$。$z_x=ye^{xy}$，$z_y=xe^{xy}$。
$dz=e^{xy}(y\,dx+x\,dy)$。全微分就是两个偏导各乘自己的增量再相加。`,
    kp: "partial", src: "下册常考 · 全微分",
  }),
  c(3, {
    title: "复合函数链式法则",
    stem: r`$z=f(x^2+y)$（$f$ 可导），则 $\dfrac{\partial z}{\partial x}=$（　）`,
    options: [r`$2xf'(x^2+y)$`, r`$f'(x^2+y)$`, r`$2xf'(x)$`, r`$(2x+1)f'(x^2+y)$`],
    answer: 0,
    explain: r`套路：外层 $f'$ 乘内层对 $x$ 的偏导：内层 $x^2+y$ 对 $x$ 求导是 $2x$（$y$ 当常数）。
$z_x=2xf'(x^2+y)$。对 $y$ 求则是 $1\cdot f'(x^2+y)$，对比着记。`,
    kp: "chain-implicit", src: "下册常考 · 复合函数求导",
  }),
  c(3, {
    title: "隐函数求偏导",
    stem: r`$z$ 由 $x^2+y^2+z^2=1$ 确定，则 $\dfrac{\partial z}{\partial x}=$（　）`,
    options: [r`$-\dfrac{x}{z}$`, r`$\dfrac{x}{z}$`, r`$-\dfrac{z}{x}$`, r`$-2x$`],
    answer: 0,
    explain: r`套路：隐函数公式 $z_x=-\dfrac{F_x}{F_z}$，$F=x^2+y^2+z^2-1$，$F_x=2x$，$F_z=2z$。
$z_x=-\dfrac{2x}{2z}=-\dfrac{x}{z}$。负号和谁在分母记牢：对谁求导谁在分子，被求的 $z$ 在分母。`,
    kp: "chain-implicit", src: "下册常考 · 隐函数求导",
  }),
  c(3, {
    title: "方向导数最大值",
    stem: r`函数在一点沿各方向的方向导数中，最大值等于（　）`,
    options: ["梯度的模", "梯度本身", "两个偏导之和", "全微分"],
    answer: 0,
    explain: r`套路：方向导数 $=\nabla f\cdot\vec l^{\,0}=|\nabla f|\cos\theta$，$\theta=0$ 时最大。
最大值 $=|\nabla f|$，在梯度方向取得。梯度是向量，方向导数是数，别混。`,
    kp: "grad-dir", src: "下册常考 · 方向导数",
  }),
  c(3, {
    title: "梯度方向含义",
    stem: r`梯度 $\nabla f$ 的方向是函数在该点（　）`,
    options: ["增长最快的方向", "减小最快的方向", "等值线方向", "任意方向"],
    answer: 0,
    explain: r`套路：梯度指向函数增长最快的方向，模是最大变化率。
负梯度方向减小最快；与梯度垂直的方向沿等值线，函数不变。`,
    kp: "grad-dir", src: "下册常考 · 梯度",
  }),
  c(3, {
    title: "切平面方程",
    stem: r`曲面 $z=x^2+y^2$ 在点 $(1,1,2)$ 处的切平面方程是（　）`,
    options: [
      r`$2(x-1)+2(y-1)-(z-2)=0$`, r`$(x-1)+(y-1)-(z-2)=0$`,
      r`$2x+2y-z=0$`, r`$x+y+z=4$`,
    ],
    answer: 0,
    explain: r`套路：$F=x^2+y^2-z$，法向量 $(F_x,F_y,F_z)=(2x,2y,-1)$，在点处 $(2,2,-1)$。
点法式：$2(x-1)+2(y-1)-1\cdot(z-2)=0$。切平面就是过切点、法向量为梯度的平面。`,
    kp: "tangent-plane", src: "下册常考 · 切平面",
  }),
  c(3, {
    title: "驻点必要条件",
    stem: r`可微函数 $f(x,y)$ 在点 $(x_0,y_0)$ 取极值，则必有（　）`,
    options: [
      r`$f_x=f_y=0$`, r`$f_{xx}=f_{yy}=0$`, r`$f(x_0,y_0)=0$`, r`$\nabla f$ 不存在`,
    ],
    answer: 0,
    explain: r`套路：极值点先是驻点：两个偏导同时为 0，这是必要条件。
反过来驻点不一定是极值（鞍点），还要用二阶判别。偏导不存在的点也可能是极值，单独看。`,
    kp: "multi-extreme", src: "下册常考 · 多元极值",
  }),
  c(3, {
    title: "极值二阶判别",
    stem: r`驻点处 $A=f_{xx}$，$B=f_{xy}$，$C=f_{yy}$。若 $AC-B^2>0$ 且 $A>0$，则该点是（　）`,
    options: ["极小值点", "极大值点", "鞍点", "不能判定"],
    answer: 0,
    explain: r`套路：判别式 $AC-B^2>0$ 是极值，再看 $A$：$A>0$ 极小，$A<0$ 极大。
$AC-B^2<0$ 是鞍点，等于 0 不能判定。一元的 $f''>0$ 极小在这里升级成这个。`,
    kp: "multi-extreme", src: "下册常考 · 极值判别",
  }),
  f(3, {
    title: "混合偏导填空",
    stem: r`$z=x^3y^2$，则 $z_{xy}$ 在点 $(1,1)$ 处的值是 ____`,
    answer: "6",
    explain: r`套路：先对 $x$：$z_x=3x^2y^2$；再对 $y$：$z_{xy}=6x^2y$。
代 $(1,1)$ 得 6。混合偏导在连续时与求导顺序无关，$z_{xy}=z_{yx}$。`,
    kp: "partial", src: "下册常考 · 高阶偏导", verify: "diff(x**3*y**2,x,y).subs({x:1,y:1})|6",
  }),
  f(3, {
    title: "偏导代值填空",
    stem: r`$z=\sin(xy)$，则 $z_x$ 在点 $(0,1)$ 处的值是 ____`,
    answer: "1",
    explain: r`套路：$z_x=y\cos(xy)$（内层 $xy$ 对 $x$ 求导得 $y$）。
代 $(0,1)$：$1\times\cos0=1$。`,
    kp: "partial", src: "下册常考 · 偏导数", verify: "diff(sin(x*y),x).subs({x:0,y:1})|1",
  }),
  f(3, {
    title: "梯度模填空",
    stem: r`$f(x,y)=x^2+y^2$ 在点 $(3,4)$ 处梯度的模是 ____`,
    answer: "10",
    explain: r`套路：$\nabla f=(2x,2y)$，在 $(3,4)$ 处 $(6,8)$。
模 $=\sqrt{36+64}=10$。这也是该点方向导数的最大值。`,
    kp: "grad-dir", src: "下册常考 · 梯度", verify: "sqrt(6**2+8**2)|10",
  }),
  f(3, {
    title: "方向导数填空",
    stem: r`$f(x,y)=x+y$ 沿单位向量 $\left(\dfrac{\sqrt2}{2},\dfrac{\sqrt2}{2}\right)$ 的方向导数是 ____`,
    answer: "sqrt(2)",
    explain: r`套路：方向导数 $=f_x\cos\alpha+f_y\cos\beta=1\times\dfrac{\sqrt2}{2}+1\times\dfrac{\sqrt2}{2}=\sqrt2$。
方向必须是单位向量，给的不是单位向量先单位化，这是常见坑。`,
    kp: "grad-dir", src: "下册常考 · 方向导数", verify: "sqrt(2)/2+sqrt(2)/2|sqrt(2)",
  }),
  f(3, {
    title: "全微分近似填空",
    stem: r`$z=\sqrt{x^2+y^2}$ 在点 $(3,4)$ 处，当 $\Delta x=0.1$，$\Delta y=0$ 时，$dz=$ ____`,
    answer: "0.06",
    explain: r`套路：$z_x=\dfrac{x}{\sqrt{x^2+y^2}}$，在 $(3,4)$ 处 $\dfrac35=0.6$。
$dz=z_x\Delta x+z_y\Delta y=0.6\times0.1+0=0.06$。全微分是增量的线性近似。`,
    kp: "partial", src: "下册常考 · 全微分近似", verify: "3/5*Rational(1,10)|Rational(6,100)",
  }),
  f(3, {
    title: "隐函数导数填空",
    stem: r`$y$ 由 $x^2+y^2=25$ 确定，则 $\dfrac{dy}{dx}$ 在点 $(3,4)$ 处的值是 ____`,
    answer: "-3/4",
    explain: r`套路：两边对 $x$ 求导：$2x+2yy'=0$，$y'=-\dfrac{x}{y}$。
代 $(3,4)$ 得 $-\dfrac34$。圆在该点切线斜率，几何上也对得上。`,
    kp: "chain-implicit", src: "下册常考 · 隐函数求导", verify: "-3/4|-3/4",
  }),
  s(3, {
    title: "复合函数关键一步",
    stem: r`$z=f(u,v)$，$u=x+y$，$v=xy$，则 $\dfrac{\partial z}{\partial x}=$（　）`,
    options: [
      r`$f_u+yf_v$`, r`$f_u+xf_v$`, r`$f_u+f_v$`, r`$yf_u+f_v$`,
    ],
    answer: 0,
    explain: r`套路：链式法则画树：$z_x=f_u\cdot u_x+f_v\cdot v_x$。
$u_x=1$，$v_x=y$，得 $f_u+yf_v$。每条路径乘起来再相加，漏一条就错。`,
    kp: "chain-implicit", src: "下册常考 · 复合函数求导",
  }),
  s(3, {
    title: "拉格朗日乘数一步",
    stem: r`求 $f(x,y)$ 在约束 $\varphi(x,y)=0$ 下的极值，构造拉格朗日函数 $L=$（　）`,
    options: [
      r`$f(x,y)+\lambda\varphi(x,y)$`, r`$f(x,y)\varphi(x,y)$`,
      r`$\lambda f(x,y)+\varphi(x,y)$`, r`$f(x,y)-\varphi(x,y)$`,
    ],
    answer: 0,
    explain: r`套路：$L=f+\lambda\varphi$，再解方程组 $L_x=0,L_y=0,\varphi=0$。
$\lambda$ 是待定乘数，和 $x,y$ 一起解。条件极值不用先解出约束，这是它的好处。`,
    kp: "multi-extreme", src: "下册常考 · 条件极值",
  }),
  s(3, {
    title: "极值判定计算一步",
    stem: r`$f(x,y)=x^2+y^2-2x$ 的驻点 $(1,0)$ 是（　）`,
    options: ["极小值点", "极大值点", "鞍点", "不能判定"],
    answer: 0,
    explain: r`套路：$A=f_{xx}=2$，$B=f_{xy}=0$，$C=f_{yy}=2$，$AC-B^2=4>0$ 且 $A>0$。
极小值点，极小值 $f(1,0)=-1$。配方 $f=(x-1)^2+y^2-1$ 也能直接看出来。`,
    kp: "multi-extreme", src: "下册常考 · 极值判别",
  }),
  s(3, {
    title: "可微与偏导关系一步",
    stem: r`下列说法正确的是（　）`,
    options: [
      "偏导数连续则函数可微",
      "偏导数存在则函数可微",
      "函数可微则偏导数连续",
      "函数连续则偏导数存在",
    ],
    answer: 0,
    explain: r`套路：关系链：偏导连续 $\Rightarrow$ 可微 $\Rightarrow$ 偏导存在且函数连续。
反向都不成立。多元里连续、偏导存在、可微是三回事，比一元麻烦，判断题固定节目。`,
    kp: "partial", src: "下册常考 · 可微概念",
  }),
  c(3, {
    title: "方向导数公式计算",
    stem: r`$f(x,y)=x^2y$ 在点 $(1,1)$ 处沿方向 $(1,0)$ 的方向导数是（　）`,
    options: ["$2$", "$1$", "$3$", "$0$"],
    answer: 0,
    opt: true,
    explain: r`套路：沿 $x$ 轴正向的方向导数就是 $f_x$。$f_x=2xy$，在 $(1,1)$ 处为 2。
偏导数是方向导数的特例：沿坐标轴方向。`,
    kp: "grad-dir", src: "选做 · 方向导数", verify: "diff(x**2*y,x).subs({x:1,y:1})|2",
  }),
  s(3, {
    title: "法向量求法一步",
    stem: r`曲面 $F(x,y,z)=0$ 在点 $(x_0,y_0,z_0)$ 处的法向量可取（　）`,
    options: [
      r`$(F_x,F_y,F_z)$（在该点的值）`, r`$(x_0,y_0,z_0)$`,
      r`$(F_y,F_x,F_z)$`, r`$(1,1,1)$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：隐式曲面的法向量就是 $F$ 的梯度 $(F_x,F_y,F_z)$ 在该点的值。
切平面用点法式，法线用点向式，方向都是这个向量，一次求出两处用。`,
    kp: "tangent-plane", src: "选做 · 切平面法线",
  }),
];

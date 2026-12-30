import { c, f, s, r, type Q } from "./mk";

export const lv5: Q[] = [
  c(5, {
    title: "第一类曲线积分方向",
    stem: r`第一类曲线积分 $\int_Lf\,ds$ 与积分方向的关系是（　）`,
    options: ["与方向无关", "反向变号", "反向变两倍", "方向决定正负"],
    answer: 0,
    explain: r`套路：$ds$ 是弧长微元，永远为正，第一类（对弧长）积分与方向无关。
第二类（对坐标）反向变号。两类积分最核心的区别就是这个。`,
    kp: "line1", src: "下册常考 · 两类曲线积分",
  }),
  c(5, {
    title: "第二类曲线积分方向",
    stem: r`$L^-$ 是 $L$ 的反向曲线，则 $\int_{L^-}Pdx+Qdy=$（　）`,
    options: [
      r`$-\int_LPdx+Qdy$`, r`$\int_LPdx+Qdy$`, "$0$", r`$2\int_LPdx+Qdy$`,
    ],
    answer: 0,
    explain: r`套路：第二类积分反向变号，因为 $dx,dy$ 随方向反号。
用格林公式时方向取正向（逆时针、区域在左手边），给的是反向先提负号。`,
    kp: "line2-green", src: "下册常考 · 两类曲线积分",
  }),
  c(5, {
    title: "格林公式形式",
    stem: r`$L$ 是区域 $D$ 的正向边界，则 $\oint_LPdx+Qdy=$（　）`,
    options: [
      r`$\iint_D\left(\dfrac{\partial Q}{\partial x}-\dfrac{\partial P}{\partial y}\right)d\sigma$`,
      r`$\iint_D\left(\dfrac{\partial P}{\partial x}+\dfrac{\partial Q}{\partial y}\right)d\sigma$`,
      r`$\iint_D\left(\dfrac{\partial P}{\partial y}-\dfrac{\partial Q}{\partial x}\right)d\sigma$`,
      r`$\iint_D(P+Q)d\sigma$`,
    ],
    answer: 0,
    explain: r`套路：格林公式 $\oint_LPdx+Qdy=\iint_D(Q_x-P_y)d\sigma$，$Q$ 对 $x$ 减 $P$ 对 $y$。
顺序记牢：交叉求导、$Q$ 在前。条件：$L$ 封闭、正向，$P,Q$ 在 $D$ 内有连续偏导。`,
    kp: "line2-green", src: "下册常考 · 格林公式",
  }),
  c(5, {
    title: "路径无关条件",
    stem: r`单连通区域内 $\int_LPdx+Qdy$ 与路径无关的充要条件是（　）`,
    options: [
      r`$\dfrac{\partial Q}{\partial x}=\dfrac{\partial P}{\partial y}$`,
      r`$\dfrac{\partial P}{\partial x}=\dfrac{\partial Q}{\partial y}$`,
      r`$P=Q$`,
      r`$\dfrac{\partial Q}{\partial x}+\dfrac{\partial P}{\partial y}=0$`,
    ],
    answer: 0,
    explain: r`套路：$Q_x=P_y$ 时格林公式右端为 0，封闭积分恒为 0，等价于路径无关。
这时存在势函数 $u$ 使 $du=Pdx+Qdy$。注意区域要单连通，有洞要小心。`,
    kp: "path-indep", src: "下册常考 · 路径无关",
  }),
  c(5, {
    title: "曲面面积元素",
    stem: r`曲面 $z=z(x,y)$ 的面积元素 $dS=$（　）`,
    options: [
      r`$\sqrt{1+z_x^2+z_y^2}\,dxdy$`, r`$dxdy$`,
      r`$\sqrt{z_x^2+z_y^2}\,dxdy$`, r`$(1+z_x+z_y)dxdy$`,
    ],
    answer: 0,
    explain: r`套路：第一类曲面积分化二重积分：$\iint_\Sigma f\,dS=\iint_Df(x,y,z(x,y))\sqrt{1+z_x^2+z_y^2}dxdy$。
根号里是 1 加两个偏导平方，投影区域 $D$ 是曲面在 $xOy$ 面的影子。`,
    kp: "surf1", src: "下册常考 · 第一类曲面积分",
  }),
  c(5, {
    title: "高斯公式形式",
    stem: r`$\Sigma$ 是立体 $\Omega$ 的外侧表面，则 $\oiint_\Sigma P\,dydz+Q\,dzdx+R\,dxdy=$（　）`,
    options: [
      r`$\iiint_\Omega(P_x+Q_y+R_z)dV$`,
      r`$\iiint_\Omega(P_y+Q_z+R_x)dV$`,
      r`$\iiint_\Omega(P+Q+R)dV$`,
      r`$\iiint_\Omega(P_x+Q_y-R_z)dV$`,
    ],
    answer: 0,
    explain: r`套路：高斯公式：通量等于散度 $P_x+Q_y+R_z$ 的三重积分。
每个分量对自己的变量求偏导再相加。条件：曲面封闭、取外侧；不封闭要补面。`,
    kp: "surf2-gauss", src: "下册常考 · 高斯公式",
  }),
  c(5, {
    title: "斯托克斯公式认读",
    stem: r`斯托克斯公式把空间曲线积分化为（　）`,
    options: [
      "以该曲线为边界的曲面上的积分（旋度通量）",
      "三重积分",
      "二重积分（格林公式）",
      "定积分",
    ],
    answer: 0,
    explain: r`套路：斯托克斯：$\oint_\Gamma Pdx+Qdy+Rdz=\iint_\Sigma(\text{rot}\,\vec F)\cdot\vec n\,dS$。
格林是它在平面上的特例。曲面任选以 $\Gamma$ 为边界的，方向与曲线成右手定则。`,
    kp: "surf2-gauss", src: "下册常考 · 斯托克斯公式",
  }),
  c(5, {
    title: "格林公式算面积型",
    stem: r`$L$ 是单位圆 $x^2+y^2=1$ 的正向，则 $\oint_Lx\,dy-y\,dx=$（　）`,
    options: [r`$2\pi$`, r`$\pi$`, "$0$", r`$-2\pi$`],
    answer: 0,
    explain: r`套路：$P=-y$，$Q=x$，$Q_x-P_y=1-(-1)=2$。
格林公式：积分 $=\iint_D2\,d\sigma=2\times$ 圆面积 $=2\pi$。这也是用曲线积分算面积的公式来源。`,
    kp: "line2-green", src: "下册常考 · 格林公式",
    verify: "integrate(integrate(2*r,(r,0,1)),(t,0,2*pi))|2*pi",
  }),
  c(5, {
    title: "势函数认读",
    stem: r`$P=2x$，$Q=2y$，则 $Pdx+Qdy$ 的一个势函数 $u=$（　）`,
    options: [r`$x^2+y^2$`, r`$2x+2y$`, r`$xy$`, r`$x^2-y^2$`],
    answer: 0,
    explain: r`套路：势函数满足 $u_x=P=2x$，$u_y=Q=2y$，逐个积分得 $u=x^2+y^2$。
验算 $Q_x=0=P_y$，确实路径无关。有势函数时积分只看起终点：$u(\text{终})-u(\text{起})$。`,
    kp: "path-indep", src: "下册常考 · 势函数",
  }),
  c(5, {
    title: "两类曲线积分联系",
    stem: r`两类曲线积分的联系公式中，$dx$ 等于（　）`,
    options: [
      r`$\cos\alpha\,ds$`, r`$\sin\alpha\,ds$`, r`$ds$`, r`$\cos\beta\,ds$`,
    ],
    answer: 0,
    explain: r`套路：$\int_LPdx+Qdy=\int_L(P\cos\alpha+Q\cos\beta)ds$，其中 $\alpha,\beta$ 是切线方向角。
所以 $dx=\cos\alpha\,ds$，$dy=\cos\beta\,ds$。方向余弦把坐标微元换成弧长微元。`,
    kp: "line1", src: "下册常考 · 两类积分联系",
  }),
  f(5, {
    title: "弧长积分填空",
    stem: r`$L$ 是从 $(0,0)$ 到 $(3,4)$ 的直线段，则 $\int_L1\,ds=$ ____`,
    answer: "5",
    explain: r`套路：$\int_L1\,ds$ 就是曲线长度：$\sqrt{3^2+4^2}=5$。
第一类积分被积为 1 时是弧长，和二重积分被积为 1 时是面积一个道理。`,
    kp: "line1", src: "下册常考 · 第一类曲线积分", verify: "sqrt(3**2+4**2)|5",
  }),
  f(5, {
    title: "第一类曲线积分填空",
    stem: r`$L$ 是 $x$ 轴上从 $(0,0)$ 到 $(2,0)$ 的线段，则 $\int_Lx\,ds=$ ____`,
    answer: "2",
    explain: r`套路：$L$ 上 $y=0$，$ds=dx$，积分化 $\int_0^2x\,dx=2$。
第一类积分参数化后 $ds=\sqrt{x'^2+y'^2}dt$，这题最简单的情况。`,
    kp: "line1", src: "下册常考 · 第一类曲线积分", verify: "integrate(x,(x,0,2))|2",
  }),
  f(5, {
    title: "格林公式填空",
    stem: r`$L$ 是单位圆正向，则 $\oint_Lx\,dy=$ ____`,
    answer: "pi",
    explain: r`套路：$P=0$，$Q=x$，$Q_x-P_y=1$，格林公式得积分 $=$ 圆面积 $=\pi$。
填 pi。曲线积分算面积公式 $S=\oint_Lx\,dy$（正向）就是这么来的。`,
    kp: "line2-green", src: "下册常考 · 格林公式",
    verify: "integrate(integrate(r,(r,0,1)),(t,0,2*pi))|pi",
  }),
  f(5, {
    title: "第二类曲线积分填空",
    stem: r`$C$ 是直线 $y=x$ 上从 $(0,0)$ 到 $(1,1)$ 的一段，则 $\int_Cy\,dx=$ ____`,
    answer: "1/2",
    explain: r`套路：代入 $y=x$，积分化 $\int_0^1x\,dx=\dfrac12$。
第二类积分直接把曲线方程代进去，化成定积分，上下限按方向定。`,
    kp: "line2-green", src: "下册常考 · 第二类曲线积分", verify: "integrate(x,(x,0,1))|1/2",
  }),
  f(5, {
    title: "球面面积积分填空",
    stem: r`$\Sigma$ 是半径为 2 的球面，则 $\iint_\Sigma1\,dS=$ ____`,
    answer: "16pi",
    explain: r`套路：被积为 1 就是曲面面积：球面面积 $4\pi R^2=4\pi\times4=16\pi$。
填 16pi。第一类曲面积分与侧无关，不用管内侧外侧。`,
    kp: "surf1", src: "下册常考 · 第一类曲面积分", verify: "4*pi*2**2|16*pi",
  }),
  f(5, {
    title: "高斯公式通量填空",
    stem: r`$\Sigma$ 是单位球面外侧，则 $\oiint_\Sigma x\,dydz+y\,dzdx+z\,dxdy=$ ____`,
    answer: "4pi",
    explain: r`套路：散度 $P_x+Q_y+R_z=1+1+1=3$，高斯公式得 $3\times$ 球体积 $=3\times\dfrac{4\pi}{3}=4\pi$。
填 4pi。封闭曲面通量先想高斯，别逐面算。`,
    kp: "surf2-gauss", src: "下册常考 · 高斯公式", verify: "3*4*pi/3|4*pi",
  }),
  s(5, {
    title: "格林公式关键一步",
    stem: r`$L$ 是单位圆正向，$\oint_L(x^2-y)dx+(x+y^2)dy$ 用格林公式化为（　）`,
    options: [
      r`$\iint_D2\,d\sigma$`, r`$\iint_D0\,d\sigma$`,
      r`$\iint_D(2x+2y)d\sigma$`, r`$\iint_D(-2)d\sigma$`,
    ],
    answer: 0,
    explain: r`套路：$P=x^2-y$，$Q=x+y^2$，$Q_x=1$，$P_y=-1$，差是 2。
化成 $\iint_D2\,d\sigma=2\pi$。$x^2$ 和 $y^2$ 交叉求导后消失，格林公式专治这种题。`,
    kp: "line2-green", src: "下册常考 · 格林公式",
  }),
  s(5, {
    title: "路径无关换路径一步",
    stem: r`积分与路径无关时，计算 $\int_{(0,0)}^{(1,1)}Pdx+Qdy$ 最省事的做法是（　）`,
    options: [
      "换成折线路径（先横后竖）再算",
      "必须沿直线 $y=x$ 算",
      "用格林公式",
      "参数化任意曲线硬算",
    ],
    answer: 0,
    explain: r`套路：路径无关就挑最简单的路：先沿 $x$ 轴到 $(1,0)$，再竖直上到 $(1,1)$。
每段上一个微元为 0，积分变一元定积分。或者求势函数直接代起终点。`,
    kp: "path-indep", src: "下册常考 · 路径无关",
  }),
  s(5, {
    title: "第一类曲面积分一步",
    stem: r`$\Sigma$ 是平面 $z=1$ 上 $x^2+y^2\le1$ 的部分，则 $\iint_\Sigma(x^2+y^2)dS$ 化二重积分时 $dS=$（　）`,
    options: [r`$dxdy$`, r`$\sqrt2\,dxdy$`, r`$2dxdy$`, r`$\dfrac{dxdy}{\sqrt{1-x^2-y^2}}$`],
    answer: 0,
    explain: r`套路：$z=1$ 是常数，$z_x=z_y=0$，$\sqrt{1+0+0}=1$，$dS=dxdy$。
曲面是水平面时面积元素不放大；越陡放大倍数越大。`,
    kp: "surf1", src: "下册常考 · 第一类曲面积分",
  }),
  s(5, {
    title: "高斯公式补面一步",
    stem: r`曲面 $\Sigma$ 不封闭，要用高斯公式计算通量，应先（　）`,
    options: [
      "补一个面使它封闭，算完再减去补面的通量",
      "直接套高斯公式",
      "改用格林公式",
      "把曲面投影到 $xOy$ 面",
    ],
    answer: 0,
    explain: r`套路：高斯公式要求封闭曲面。不封闭就补面（常补底面圆盘），整体用高斯，再减补面部分。
补面方向要与原曲面构成外侧，符号别搞反。`,
    kp: "surf2-gauss", src: "下册常考 · 高斯公式",
  }),
  c(5, {
    title: "旋度计算认读",
    stem: r`向量场 $\vec F=(-y,x,0)$ 的旋度 $\text{rot}\,\vec F=$（　）`,
    options: ["$(0,0,2)$", "$(0,0,0)$", "$(0,0,1)$", "$(2,0,0)$"],
    answer: 0,
    opt: true,
    explain: r`套路：旋度 $z$ 分量 $=Q_x-P_y=1-(-1)=2$，其余分量为 0。
这正是格林公式里 $Q_x-P_y$ 的来历：平面场的旋度只有 $z$ 分量。`,
    kp: "surf2-gauss", src: "选做 · 旋度",
  }),
  s(5, {
    title: "斯托克斯选面一步",
    stem: r`用斯托克斯公式计算空间曲线积分时，曲面 $\Sigma$ 应选（　）`,
    options: [
      "以该曲线为边界、计算最简单的曲面",
      "必须是球面",
      "必须是原曲面",
      "任意封闭曲面",
    ],
    answer: 0,
    opt: true,
    explain: r`套路：只要以曲线为边界，曲面任选，挑平面圆盘这种最简单的。
方向与曲线成右手定则：四指沿曲线方向，拇指是曲面法向。`,
    kp: "surf2-gauss", src: "选做 · 斯托克斯公式",
  }),
];

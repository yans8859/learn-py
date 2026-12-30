import { c, f, s, r, type Q } from "./types";

export const lv7: Q[] = [
  c(7, {
    title: "曲边梯形面积",
    stem: r`曲线 $y=x^2$ 与 $x$ 轴在 $[0,1]$ 上围成的面积是（　）`,
    options: [r`$\dfrac12$`, r`$\dfrac13$`, r`$\dfrac23$`, "$1$"],
    answer: 1,
    explain: r`套路：面积就是定积分（函数非负时）。$S=\int_0^1x^2dx=\dfrac13$。
这一章是你练得最透的，面积又是压轴常客，保持手感即可。`,
    kp: "area", src: "历年卷常考 · 面积（压轴常客）",
  }),
  c(7, {
    title: "两曲线之间面积",
    stem: r`曲线 $y=x$ 与 $y=x^2$ 围成的面积是（　）`,
    options: [r`$\dfrac16$`, r`$\dfrac13$`, r`$\dfrac12$`, r`$\dfrac23$`],
    answer: 0,
    explain: r`套路：先求交点定上下限，上减下。交点 $x=0,1$，$[0,1]$ 上 $x\ge x^2$。
$S=\int_0^1(x-x^2)dx=\dfrac12-\dfrac13=\dfrac16$。
上下限和上减下写反是面积题第一大坑，先求交点画草图。`,
    kp: "area", src: "历年卷常考 · 面积（2025-2026、2024-2025）",
    verify: "integrate(x-x**2,(x,0,1))|1/6",
  }),
  s(7, {
    title: "面积题·第一步",
    stem: "求两条曲线围成的面积，第一步应该做什么？",
    options: [
      "直接把两函数相减积分，上下限随便取",
      "先求交点坐标定积分上下限，再判断谁在上谁在下",
      "先求两函数的原函数",
      "先画精确图像",
    ],
    answer: 1,
    explain: r`套路：评分点第一步就是交点坐标——它决定积分上下限。
交点定限、上减下定被积函数，草图判断上下即可，不用画精确。
切线围成的面积同理：先求切点。`,
    kp: "area", src: "历年卷常考 · 面积",
  }),
  f(7, {
    title: "sin 面积填空",
    stem: r`曲线 $y=\sin x$ 与 $x$ 轴在 $[0,\pi]$ 上围成的面积是 ____（填数值）`,
    answer: "2",
    explain: r`套路：$S=\int_0^\pi\sin x\,dx=2$（第 6 关背过）。
注意面积恒正：函数在轴下方时面积取积分的绝对值，或用上减下（0 减函数）。`,
    kp: "area", src: "历年卷常考 · 面积",
  }),
  c(7, {
    title: "极坐标面积公式",
    stem: r`极坐标曲线 $\rho=\rho(\theta)$（$\alpha\le\theta\le\beta$）围成的面积是（　）`,
    options: [
      r`$\int_\alpha^\beta\rho\,d\theta$`,
      r`$\dfrac12\int_\alpha^\beta\rho^2\,d\theta$`,
      r`$\pi\int_\alpha^\beta\rho^2\,d\theta$`,
      r`$\dfrac12\int_\alpha^\beta\rho\,d\theta$`,
    ],
    answer: 1,
    explain: r`套路：极坐标面积 $S=\dfrac12\int_\alpha^\beta\rho^2d\theta$，扇形面积 $\dfrac12r^2\theta$ 的微元版。
符号说清：$\rho$ 读作「柔」，是极径（点到原点的距离）；$\theta$ 是极角。`,
    kp: "area", src: "历年卷常考 · 极坐标面积",
  }),
  f(7, {
    title: "对数螺线面积型",
    stem: r`曲线 $\rho=e^\theta$（$0\le\theta\le\pi$）与极轴围成的面积是 ____（填写表达式）`,
    answer: "(e^(2*pi)-1)/4",
    accept: ["(e^(2pi)-1)/4"],
    explain: r`套路：套极坐标面积公式 $S=\dfrac12\int_0^\pi e^{2\theta}d\theta=\dfrac12\cdot\dfrac{e^{2\pi}-1}{2}=\dfrac{e^{2\pi}-1}{4}$。
你做过的对数螺线面积题同型：$\theta=\pi$ 与 $-\pi$ 是同一条射线，积分限照抄题目给的，别自己改。`,
    kp: "area", src: "你做过的同类 · 对数螺线面积",
    verify: "integrate(exp(2*t)/2,(t,0,pi))|(exp(2*pi)-1)/4",
  }),
  c(7, {
    title: "圆盘法体积",
    stem: r`曲线 $y=f(x)\ge0$（$a\le x\le b$）绕 $x$ 轴旋转的体积是（　）`,
    options: [
      r`$\pi\int_a^b f(x)\,dx$`,
      r`$\pi\int_a^b f^2(x)\,dx$`,
      r`$2\pi\int_a^b f(x)\,dx$`,
      r`$\int_a^b f^2(x)\,dx$`,
    ],
    answer: 1,
    explain: r`套路：贴轴旋转用圆盘法——每个截面是半径 $f(x)$ 的圆，面积 $\pi f^2(x)$，沿 $x$ 积起来。
$V=\pi\int_a^b f^2(x)dx$。漏 $\pi$ 或漏平方是固定坑。`,
    kp: "volume", src: "历年卷常考 · 体积（公式认得出）",
  }),
  f(7, {
    title: "圆锥体积填空",
    stem: r`直线 $y=x$（$0\le x\le1$）绕 $x$ 轴旋转所得立体的体积是 ____（填数值，π 可写 pi）`,
    answer: "pi/3",
    explain: r`套路：圆盘法 $V=\pi\int_0^1x^2dx=\dfrac\pi3$。
这正是底半径 1、高 1 的圆锥体积 $\dfrac13\pi r^2h=\dfrac\pi3$，对得上。`,
    kp: "volume", src: "历年卷常考 · 体积",
    verify: "pi*integrate(x**2,(x,0,1))|pi/3",
  }),
  c(7, {
    title: "垫圈法",
    stem: r`两曲线 $y=R(x)$ 与 $y=r(x)$（$R\ge r\ge0$）之间区域绕 $x$ 轴旋转，体积是（　）`,
    options: [
      r`$\pi\int\left(R-r\right)^2dx$`,
      r`$\pi\int\left(R^2-r^2\right)dx$`,
      r`$\pi\int\left(R+r\right)^2dx$`,
      r`$2\pi\int\left(R-r\right)dx$`,
    ],
    answer: 1,
    explain: r`套路：有洞用垫圈法——大圆盘减去小圆盘：$V=\pi\int(R^2-r^2)dx$。
注意是平方之差，不是差的平方。`,
    kp: "volume", src: "历年卷常考 · 体积",
  }),
  s(7, {
    title: "绕 y 轴体积·选方法",
    stem: r`区域由 $y=x^2$、$x=1$、$y=0$ 围成，绕 $y$ 轴旋转求体积。较简便的方法是？`,
    options: [
      "圆盘法，先把 $x$ 解成 $y$ 的函数再积",
      r`柱壳法：$V=2\pi\int x\cdot f(x)\,dx$，不用反解`,
      "垫圈法对 $x$ 积分",
      "先求面积再乘周长",
    ],
    answer: 1,
    explain: r`套路：绕 $y$ 轴难反解时用柱壳法 $V=2\pi\int_a^b x f(x)dx$（半径 $x$、高 $f(x)$、周长 $2\pi x$）。
本题 $V=2\pi\int_0^1x\cdot x^2dx=\dfrac\pi2$。
体积近 5 套没出大题，公式认得出即可，降优先级。`,
    kp: "volume", src: "历年卷常考 · 体积（降优先级）",
    verify: "2*pi*integrate(x*x**2,(x,0,1))|pi/2",
  }),
  c(7, {
    title: "弧长公式",
    stem: r`曲线 $y=f(x)$（$a\le x\le b$）的弧长是（　）`,
    options: [
      r`$\int_a^b\sqrt{1+f(x)}\,dx$`,
      r`$\int_a^b\sqrt{1+[f'(x)]^2}\,dx$`,
      r`$\int_a^b\left(1+f'(x)\right)dx$`,
      r`$\int_a^b\sqrt{[f'(x)]^2}\,dx$`,
    ],
    answer: 1,
    explain: r`套路：弧长 $L=\int_a^b\sqrt{1+y'^2}\,dx$，来自勾股定理 $ds=\sqrt{dx^2+dy^2}$。
先化简根号再积——出题人会让 $1+y'^2$ 恰好是完全平方。`,
    kp: "arclength", src: "历年卷常考 · 弧长（2023-2024、2021-2022）",
  }),
  f(7, {
    title: "弧长计算填空",
    stem: r`曲线 $y=\dfrac23x^{3/2}$ 在 $[0,1]$ 上的弧长是 ____（填写表达式）`,
    answer: "(2/3)*(2*sqrt(2)-1)",
    accept: ["2*(2*sqrt(2)-1)/3"],
    explain: r`套路：$y'=\sqrt{x}$，$1+y'^2=1+x$，$L=\int_0^1\sqrt{1+x}\,dx$。
$=\left[\dfrac23(1+x)^{3/2}\right]_0^1=\dfrac23\left(2\sqrt2-1\right)$。
你做过的第 24 题同型：先化简根号再积。`,
    kp: "arclength", src: "你做过的同类 · 弧长题",
    verify: "integrate(sqrt(1+x),(x,0,1))|2*(2*sqrt(2)-1)/3",
  }),
  c(7, {
    title: "星形线周长",
    stem: r`星形线 $x^{2/3}+y^{2/3}=a^{2/3}$ 的全长是（　）`,
    options: ["$4a$", "$6a$", "$8a$", r`$2\pi a$`],
    answer: 1,
    explain: r`套路：经典结论直接背——星形线周长 $6a$，摆线一拱 $8a$。
算的话算第一象限再乘 4。你做过的第 26 题就是星形线。`,
    kp: "arclength", src: "你做过的同类 · 星形线6a",
  }),
  c(7, {
    title: "摆线一拱长",
    stem: "摆线一拱的弧长是（　）",
    options: ["$6a$", "$8a$", r`$2\pi a$`, "$4a$"],
    answer: 1,
    explain: r`套路：摆线一拱 $8a$（$a$ 是滚动圆半径），和星形线 $6a$ 一对背。
你做过的第 28 题：摆线一拱 $8a$、分点 $2a$。`,
    kp: "arclength", src: "你做过的同类 · 摆线8a",
  }),
  s(7, {
    title: "参数方程弧长·选公式",
    stem: r`参数方程 $\begin{cases}x=x(t)\\ y=y(t)\end{cases}$（$\alpha\le t\le\beta$）的弧长是？`,
    options: [
      r`$\int_\alpha^\beta\sqrt{x'(t)+y'(t)}\,dt$`,
      r`$\int_\alpha^\beta\sqrt{[x'(t)]^2+[y'(t)]^2}\,dt$`,
      r`$\int_\alpha^\beta\left(x'(t)+y'(t)\right)dt$`,
      r`$\int_\alpha^\beta\sqrt{1+[y'(t)]^2}\,dt$`,
    ],
    answer: 1,
    explain: r`套路：参数方程弧长 $L=\int\sqrt{x'^2+y'^2}\,dt$，还是勾股定理：$ds=\sqrt{(x'dt)^2+(y'dt)^2}$。
极坐标版是 $\int\sqrt{\rho^2+\rho'^2}\,d\theta$，三个版本成套记。`,
    kp: "arclength", src: "历年卷常考 · 弧长",
  }),
  c(7, {
    title: "切线围面积思路",
    stem: r`求曲线 $y=x^2$ 的切线与曲线及 $x$ 轴围成的面积，第一步是？`,
    options: [
      "先求切点坐标，再写切线方程，最后用上减下积分",
      "直接对 $x^2$ 积分",
      "先求法线方程",
      "用极坐标公式",
    ],
    answer: 0,
    explain: r`套路：切线围成的面积先求切点——切点决定切线方程，也决定积分分界。
你做过的法线围面积题（6-2 第4题）同理：先隐函数求导得斜率，法线斜率取负倒数，再积分。`,
    kp: "area", src: "你做过的同类 · 法线围面积",
  }),
  f(7, {
    title: "根号与直线面积",
    stem: r`曲线 $y=\sqrt{x}$ 与直线 $y=x$ 围成的面积是 ____（填数值）`,
    answer: "1/6",
    explain: r`套路：交点 $x=0,1$，$[0,1]$ 上 $\sqrt{x}\ge x$，上减下。
$S=\int_0^1(\sqrt{x}-x)dx=\dfrac23-\dfrac12=\dfrac16$。`,
    kp: "area", src: "历年卷常考 · 面积",
    verify: "integrate(sqrt(x)-x,(x,0,1))|1/6",
  }),
  c(7, {
    title: "对 y 积分",
    stem: r`曲线 $x=y^2$ 与直线 $x=1$ 围成的面积是（　）`,
    options: [r`$\dfrac23$`, r`$\dfrac43$`, "$2$", r`$\dfrac13$`],
    answer: 1,
    explain: r`套路：左右边界是 $y$ 的函数就对 $y$ 积，右减左。
交点 $y=\pm1$，$S=\int_{-1}^{1}(1-y^2)dy=2-\dfrac23=\dfrac43$。
对 $x$ 积要分两段，对 $y$ 积一段搞定——选积分变量看哪边顺。`,
    kp: "area", src: "历年卷常考 · 面积",
    verify: "integrate(1-y**2,(y,-1,1))|4/3",
  }),
  s(7, {
    title: "面积三等分·关键一步",
    stem: r`直线把某区域面积三等分求参数。关键的第一步是？`,
    options: [
      "先猜参数的值再验证",
      "先把面积写成参数的函数 $S(k)$，再令 $S(k)$ 等于总面积的 1/3、2/3 解 $k$",
      "先求两条切线",
      "用极坐标面积公式",
    ],
    answer: 1,
    explain: r`套路：你做过的 6-2 第 5 题——先算 $S(k)=\sqrt{1+k^2}-k$，再令 $=1/3$、$2/3$ 解 $k$。
含参数的面积题都是这个顺序：面积先写成参数的函数，再解方程。`,
    kp: "area", src: "你做过的同类 · 面积三等分",
  }),
  c(7, {
    title: "旋转体侧面积公式",
    stem: r`曲线 $y=f(x)\ge0$ 绕 $x$ 轴旋转的侧面积是（　）`,
    options: [
      r`$2\pi\int_a^b f(x)\sqrt{1+[f'(x)]^2}\,dx$`,
      r`$\pi\int_a^b f^2(x)\,dx$`,
      r`$2\pi\int_a^b f(x)\,dx$`,
      r`$\int_a^b\sqrt{1+[f'(x)]^2}\,dx$`,
    ],
    answer: 0,
    explain: r`套路：侧面积 = 周长 $2\pi f(x)$ 沿弧长 $ds=\sqrt{1+y'^2}dx$ 积起来。
近几年没出大题，公式认得出即可。`,
    kp: "volume", src: "历年卷常考 · 旋转体表面积（认得出）",
  }),
  f(7, {
    title: "直线弧长填空",
    stem: r`直线 $y=3x$ 在 $[0,1]$ 上的弧长是 ____（填数值，根号可写 sqrt）`,
    answer: "sqrt(10)",
    explain: r`套路：$y'=3$，$L=\int_0^1\sqrt{1+9}\,dx=\sqrt{10}$。
也是勾股定理：底 1、高 3，斜边 $\sqrt{10}$，对得上。`,
    kp: "arclength", src: "历年卷常考 · 弧长",
    verify: "sqrt(10)|sqrt(10)",
  }),
  c(7, {
    title: "极坐标弧长公式",
    stem: r`极坐标曲线 $\rho=\rho(\theta)$ 的弧长微元 $ds=$（　）`,
    options: [
      r`$\sqrt{\rho^2+(\rho')^2}\,d\theta$`,
      r`$\rho\,d\theta$`,
      r`$\sqrt{1+(\rho')^2}\,d\theta$`,
      r`$\dfrac12\rho^2d\theta$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：极坐标弧长 $L=\int\sqrt{\rho^2+\rho'^2}\,d\theta$。
对数螺线 $\rho=ae^\theta$ 代入得 $\sqrt2\,ae^\theta$，积分很顺——2021-2022 出过对数螺线弧长。`,
    kp: "arclength", src: "选做 · 极坐标弧长（2021-2022）",
  }),
];

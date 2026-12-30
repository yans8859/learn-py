import { c, f, s, r, type Q } from "./types";

export const lv2: Q[] = [
  c(2, {
    title: "幂函数求导",
    stem: r`设 $f(x)=x^3-2x$，则 $f'(1)=$（　）`,
    options: ["$0$", "$1$", "$3$", "$-1$"],
    answer: 1,
    explain: r`套路：$(x^n)'=nx^{n-1}$，指数落下来当系数、指数减 1。
$f'(x)=3x^2-2$，$f'(1)=3-2=1$。
符号说清：$f'(1)$ 是曲线在 $x=1$ 处切线的斜率。`,
    kp: "deriv-rules", src: "历年卷常考 · 求导法则", verify: "diff(x**3-2*x,x).subs(x,1)|1",
  }),
  c(2, {
    title: "链式法则",
    stem: r`$\left(\sin x^2\right)'=$（　）`,
    options: [r`$\cos x^2$`, r`$2x\cos x^2$`, r`$-2x\cos x^2$`, r`$2x\sin x^2$`],
    answer: 1,
    explain: r`套路：复合函数像剥洋葱，外层导数乘内层导数。
外层 $\sin u$ 求导得 $\cos u$，内层 $u=x^2$ 求导得 $2x$，相乘：$2x\cos x^2$。
漏乘内层导数是链式法则第一大坑。`,
    kp: "deriv-rules", src: "历年卷常考 · 链式法则",
  }),
  f(2, {
    title: "ln 复合求导填空",
    stem: r`设 $f(x)=\ln(1+x^2)$，则 $f'(1)=$ ____（填数值）`,
    answer: "1",
    explain: r`套路：$(\ln u)'=\dfrac{u'}{u}$。
$f'(x)=\dfrac{2x}{1+x^2}$，$f'(1)=\dfrac{2}{2}=1$。`,
    kp: "deriv-rules", src: "历年卷常考 · 链式法则",
    verify: "diff(log(1+x**2),x).subs(x,1)|1",
  }),
  c(2, {
    title: "奇函数的导数",
    stem: "设 $f(x)$ 是可导的奇函数，则 $f'(x)$ 是（　）",
    options: ["奇函数", "偶函数", "非奇非偶", "常数"],
    answer: 1,
    explain: r`套路：奇导偶、偶导奇——求导一次，奇偶翻面。
奇函数图像关于原点对称，各点斜率左右对称，所以导数是偶函数。例：$\sin x$（奇）导数 $\cos x$（偶）。
判断题固定节目，背死四句话（见知识库速记）。`,
    kp: "parity", src: "历年卷常考 · 奇偶性（2025-2026、2024-2025）",
  }),
  c(2, {
    title: "偶函数的原函数",
    stem: "下列说法正确的是（　）",
    options: [
      "偶函数的原函数都是奇函数",
      "奇函数的原函数都是偶函数",
      "偶函数的原函数都是偶函数",
      "奇函数的原函数都是奇函数",
    ],
    answer: 1,
    explain: r`套路：奇的原函数偶；偶的原函数不一定奇（差个常数）。
例：$\cos x$（偶）的原函数 $\sin x+C$，$C\ne0$ 时就不是奇函数了。
错选项专门设在「都」字上，年年考。`,
    kp: "parity", src: "历年卷常考 · 奇偶性（判断题固定节目）",
  }),
  c(2, {
    title: "可导与连续",
    stem: "下列说法正确的是（　）",
    options: [
      "连续必可导",
      "可导必连续",
      "可微与可导不等价",
      "左右导数存在必可导",
    ],
    answer: 1,
    explain: r`套路：可微 $\Leftrightarrow$ 可导 $\Rightarrow$ 连续，反过来都不成立。
连续不可导的例子：$|x|$ 在 0 处有尖角。左右导数存在还要相等才可导，$|x|$ 左导数 $-1$、右导数 $1$，不相等。`,
    kp: "differentiable", src: "历年卷常考 · 可导/可微/连续（2023-2024、2024-2025）",
  }),
  c(2, {
    title: "绝对值尖角",
    stem: r`函数 $f(x)=|x|$ 在 $x=0$ 处（　）`,
    options: ["连续且可导", "连续但不可导", "不连续", "可导但不连续"],
    answer: 1,
    explain: r`套路：带 $|x|$ 先分段。$x>0$ 时 $f=x$ 斜率 1；$x<0$ 时 $f=-x$ 斜率 $-1$。
左右斜率不等，0 处是尖角，不可导；但函数值接得上，连续。
极值/最值题里这种不可导点必须单独算，别漏。`,
    kp: "differentiable", src: "历年卷常考 · 不可导点",
  }),
  f(2, {
    title: "导数定义式认出来",
    stem: r`已知 $f'(2)=3$，则 $\lim\limits_{h\to0}\dfrac{f(2+3h)-f(2)}{h}=$ ____（填数值）`,
    answer: "9",
    explain: r`套路：导数定义式 $f'(x_0)=\lim\dfrac{f(x_0+\Delta)-f(x_0)}{\Delta}$，分母要和增量 $\Delta$ 一致。
这里增量是 $3h$，分母只有 $h$，补一个 3：原式 $=3\lim\dfrac{f(2+3h)-f(2)}{3h}=3f'(2)=9$。`,
    kp: "deriv-def", src: "历年卷常考 · 导数定义（2023-2024、2024-2025）",
  }),
  c(2, {
    title: "隐函数求导·圆",
    stem: r`曲线 $x^2+y^2=25$ 在点 $(3,4)$ 处的切线斜率是（　）`,
    options: [r`$\dfrac34$`, r`$-\dfrac34$`, r`$\dfrac43$`, r`$-\dfrac43$`],
    answer: 1,
    explain: r`套路：隐函数两边对 $x$ 求导，$y$ 当 $x$ 的函数。
$2x+2yy'=0$，$y'=-\dfrac{x}{y}$，代入 $(3,4)$ 得 $-\dfrac34$。
你做过的法线围面积题，第一步就是这个求导。`,
    kp: "implicit", src: "你做过的同类 · 习题6-2法线题",
  }),
  f(2, {
    title: "隐函数求导填空",
    stem: r`曲线 $x^2+xy+y^2=3$ 在点 $(1,1)$ 处的切线斜率是 ____（填数值）`,
    answer: "-1",
    explain: r`套路：逐项求导，$xy$ 是乘积：$(xy)'=y+xy'$；$y^2$ 求导是 $2yy'$。
$2x+y+xy'+2yy'=0$，代入 $(1,1)$：$2+1+y'+2y'=0$，$y'=-1$。`,
    kp: "implicit", src: "历年卷常考 · 隐函数求导（2025-2026、2021-2022）",
  }),
  c(2, {
    title: "参数方程求导",
    stem: r`参数方程 $\begin{cases}x=t^2\\ y=t^3\end{cases}$ 在 $t=1$ 处的 $\dfrac{dy}{dx}=$（　）`,
    options: [r`$\dfrac23$`, r`$\dfrac32$`, "$3$", "$2$"],
    answer: 1,
    explain: r`套路：$\dfrac{dy}{dx}=\dfrac{dy/dt}{dx/dt}$，上下都先对参数 $t$ 求导再相除。
$\dfrac{dy}{dt}=3t^2$，$\dfrac{dx}{dt}=2t$，比值 $=\dfrac{3t}{2}$，$t=1$ 时 $=\dfrac32$。`,
    kp: "parametric", src: "历年卷常考 · 参数方程（2025-2026、2021-2022）",
  }),
  s(2, {
    title: "参数方程切线·步骤顺序",
    stem: r`求参数方程 $\begin{cases}x=\cos t\\ y=\sin t\end{cases}$ 在 $t=\dfrac\pi4$ 处的切线方程，正确的步骤顺序是？`,
    options: [
      "先算斜率，再算点坐标，最后写方程",
      "先算点坐标，再算斜率，最后写方程",
      "先写方程，再代点定常数",
      "先消参数化成普通方程，再求导",
    ],
    answer: 1,
    explain: r`套路：参数方程切线三步——先算点坐标，再算斜率，最后写方程。
点：$\left(\dfrac{\sqrt2}{2},\dfrac{\sqrt2}{2}\right)$；斜率 $\dfrac{dy}{dx}=\dfrac{\cos t}{-\sin t}=-1$；方程 $y-\dfrac{\sqrt2}{2}=-\left(x-\dfrac{\sqrt2}{2}\right)$。
先算点再算斜率，是评分点顺序，别反。`,
    kp: "parametric", src: "历年卷常考 · 参数方程切线法线",
  }),
  c(2, {
    title: "高阶导数找规律",
    stem: r`$\left(xe^x\right)^{(n)}=$（　）`,
    options: [
      r`$xe^x$`,
      r`$(x+n)e^x$`,
      r`$ne^x$`,
      r`$(x+n+1)e^x$`,
    ],
    answer: 1,
    explain: r`套路：高阶导先算前两阶找规律。$(xe^x)'=(x+1)e^x$，$(xe^x)''=(x+2)e^x$。
每求导一次括号里多 1，所以 $n$ 阶是 $(x+n)e^x$。
符号说清：$f^{(n)}$ 是求导 $n$ 次，不是 $n$ 次方。`,
    kp: "higher-deriv", src: "历年卷常考 · 高阶导数（2025-2026、2024-2025）",
  }),
  f(2, {
    title: "莱布尼茨系数别丢",
    stem: r`设 $f(x)=x^2e^x$，则 $f''(0)=$ ____（填数值）`,
    answer: "2",
    explain: r`套路：乘积求导两次，系数最容易丢——$x^2$ 的二阶导是 2 不是 1。
$f'(x)=(2x+x^2)e^x$，$f''(x)=(2+4x+x^2)e^x$，$f''(0)=2$。
莱布尼茨公式里这一项就是 $(x^2)''\cdot e^x=2e^x$。`,
    kp: "higher-deriv", src: "历年卷常考 · 莱布尼茨公式",
    verify: "diff(x**2*exp(x),x,2).subs(x,0)|2",
  }),
  c(2, {
    title: "微分 dy",
    stem: r`设 $y=x^2$，则 $dy=$（　）`,
    options: [r`$2x$`, r`$2x\,dx$`, r`$x^2dx$`, r`$dx$`],
    answer: 1,
    explain: r`套路：微分 $dy=y'dx$，导数后面必须带 $dx$。
$y'=2x$，所以 $dy=2x\,dx$。只写 $2x$ 是导数不是微分，选项专门设这个坑。
符号说清：$dx$ 是 $x$ 的微小增量，$dy$ 是 $y$ 相应的微小增量（线性近似）。`,
    kp: "deriv-rules", src: "历年卷常考 · 微分",
  }),
  c(2, {
    title: "切线方程",
    stem: r`曲线 $y=x^2$ 在点 $(1,1)$ 处的切线方程是（　）`,
    options: ["$y=2x-1$", "$y=2x+1$", "$y=x$", "$y=-2x+3$"],
    answer: 0,
    explain: r`套路：切线三件套——点、斜率、点斜式。$y'=2x$，$x=1$ 时斜率 2。
$y-1=2(x-1)$，即 $y=2x-1$。`,
    kp: "tangent", src: "历年卷常考 · 切线法线",
  }),
  f(2, {
    title: "法线斜率填空",
    stem: r`曲线 $y=e^x$ 在点 $(0,1)$ 处的法线斜率是 ____（填数值）`,
    answer: "-1",
    explain: r`套路：法线与切线垂直，斜率互为负倒数。
切线斜率 $y'=e^0=1$，法线斜率 $=-1$。
符号错一位全题错：负倒数 = 先取倒数再变号。`,
    kp: "tangent", src: "历年卷常考 · 切线法线",
  }),
  c(2, {
    title: "对数求导法",
    stem: r`设 $y=x^x\ (x>0)$，则 $y'=$（　）`,
    options: [
      r`$x\cdot x^{x-1}$`,
      r`$x^x\ln x$`,
      r`$x^x(\ln x+1)$`,
      r`$x^x$`,
    ],
    answer: 2,
    explain: r`套路：底数指数都带 $x$，两边取对数再求导。
$\ln y=x\ln x$，两边求导：$\dfrac{y'}{y}=\ln x+1$，所以 $y'=x^x(\ln x+1)$。
前两个选项分别是「当幂函数求」和「当指数函数求」，都只对一半。`,
    kp: "implicit", src: "历年卷常考 · 对数求导",
  }),
  s(2, {
    title: "隐函数求导·关键一步",
    stem: r`方程 $y^2=x+\sin y$ 确定 $y$ 是 $x$ 的函数，求 $y'$。对 $y^2$ 求导（对 $x$）的结果是？`,
    options: ["$2y$", "$2yy'$", r`$(y')^2$`, "$2x$"],
    answer: 1,
    explain: r`套路：$y$ 是 $x$ 的函数，$y^2$ 是复合函数，链式法则：外层 $2y$ 乘内层 $y'$。
所以 $(y^2)'=2yy'$。同理 $(\sin y)'=\cos y\cdot y'$。
整题：$2yy'=1+\cos y\cdot y'$，解出 $y'=\dfrac{1}{2y-\cos y}$。`,
    kp: "implicit", src: "历年卷常考 · 隐函数求导",
  }),
  c(2, {
    title: "导数定义变式",
    stem: r`已知 $f'(x_0)$ 存在，则 $\lim\limits_{h\to0}\dfrac{f(x_0+2h)-f(x_0-h)}{h}=$（　）`,
    options: [r`$f'(x_0)$`, r`$2f'(x_0)$`, r`$3f'(x_0)$`, "$0$"],
    answer: 2,
    explain: r`套路：拆成两个定义式。分子 $=[f(x_0+2h)-f(x_0)]+[f(x_0)-f(x_0-h)]$。
第一块 $=2\cdot\dfrac{f(x_0+2h)-f(x_0)}{2h}\to2f'(x_0)$；第二块 $=\dfrac{f(x_0)-f(x_0-h)}{h}\to f'(x_0)$。合计 $3f'(x_0)$。
系数就是两个增量之差：$2h-(-h)=3h$。`,
    kp: "deriv-def", src: "历年卷常考 · 导数定义",
  }),
  f(2, {
    title: "arctan 求导填空",
    stem: r`设 $f(x)=\arctan x$，则 $f'(1)=$ ____（填数值）`,
    answer: "1/2",
    explain: r`套路：$(\arctan x)'=\dfrac{1}{1+x^2}$，求导表背死。
$f'(1)=\dfrac{1}{1+1}=\dfrac12$。填 0.5 也判对。`,
    kp: "deriv-rules", src: "历年卷常考 · 求导表",
    verify: "diff(atan(x),x).subs(x,1)|1/2",
  }),
  c(2, {
    title: "参数方程二阶导",
    stem: r`参数方程 $\begin{cases}x=\cos t\\ y=\sin t\end{cases}$ 在 $t=\dfrac\pi2$ 处的 $\dfrac{d^2y}{dx^2}=$（　）`,
    options: ["$0$", "$1$", "$-1$", r`$\dfrac12$`],
    answer: 2,
    opt: true,
    explain: r`套路：二阶导 $=\dfrac{d}{dt}\left(\dfrac{dy}{dx}\right)\div\dfrac{dx}{dt}$，再除一次 $dx/dt$ 是关键。
$\dfrac{dy}{dx}=-\cot t$，对 $t$ 求导得 $\csc^2t$，再除以 $\dfrac{dx}{dt}=-\sin t$：$\dfrac{d^2y}{dx^2}=-\dfrac{1}{\sin^3t}$，$t=\dfrac\pi2$ 时 $=-1$。`,
    kp: "parametric", src: "选做 · 参数方程二阶导（2021-2022）",
  }),
];

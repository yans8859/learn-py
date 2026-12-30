import { c, f, s, r, type Q } from "./types";

export const lv5: Q[] = [
  c(5, {
    title: "幂函数积分",
    stem: r`$\int x^2\,dx=$（　）`,
    options: [
      r`$2x+C$`,
      r`$\dfrac{x^3}{3}+C$`,
      r`$x^3+C$`,
      r`$\dfrac{x^2}{2}+C$`,
    ],
    answer: 1,
    explain: r`套路：积分是求导的逆运算，指数加 1 再除以新指数。
$\int x^n dx=\dfrac{x^{n+1}}{n+1}+C$（$n\ne-1$）。
符号说清：$+C$ 是任意常数，因为常数求导为 0，原函数不唯一，漏写就是错。`,
    kp: "integral-basic", src: "历年卷常考 · 不定积分",
  }),
  c(5, {
    title: "1/x 的积分",
    stem: r`$\int\dfrac1x\,dx=$（　）`,
    options: [
      r`$\ln x+C$`,
      r`$\ln|x|+C$`,
      r`$-\dfrac{1}{x^2}+C$`,
      r`$\dfrac{1}{x^2}+C$`,
    ],
    answer: 1,
    explain: r`套路：$\int\dfrac1x dx=\ln|x|+C$，绝对值不能丢——$x<0$ 时 $\ln x$ 无定义，但 $\ln|x|$ 求导仍是 $1/x$。
幂函数公式在 $n=-1$ 时失效（分母为 0），这一格由对数补上。`,
    kp: "integral-basic", src: "历年卷常考 · 不定积分",
  }),
  c(5, {
    title: "原函数概念",
    stem: r`$\int f'(x)\,dx=$（　）`,
    options: ["$f(x)$", "$f(x)+C$", r`$f''(x)+C$`, "$0$"],
    answer: 1,
    explain: r`套路：先积分再求导（或反过来）要分清：$\int f'(x)dx=f(x)+C$，漏 $+C$ 就是错选项。
对比：$\left(\int f(x)dx\right)'=f(x)$，这个方向没有 $C$。`,
    kp: "integral-basic", src: "历年卷常考 · 原函数概念（2023-2024、2024-2025）",
  }),
  f(5, {
    title: "凑系数填空",
    stem: r`$\int e^{2x}\,dx=k e^{2x}+C$，则 $k=$ ____（填数值）`,
    answer: "1/2",
    explain: r`套路：内层是 $2x$，积分后要除以 2 补偿——因为 $(e^{2x})'=2e^{2x}$，多出一个 2。
$\int e^{2x}dx=\dfrac12e^{2x}+C$，$k=\dfrac12$。
验算习惯：对结果求导，应该回到被积函数。`,
    kp: "substitution", src: "历年卷常考 · 凑微分",
  }),
  c(5, {
    title: "凑微分认得出",
    stem: r`$\int 2x\cos(x^2)\,dx=$（　）`,
    options: [
      r`$\sin(x^2)+C$`,
      r`$-\sin(x^2)+C$`,
      r`$2x\sin(x^2)+C$`,
      r`$\cos(x^2)+C$`,
    ],
    answer: 0,
    explain: r`套路：看到 $2x$ 正好是 $x^2$ 的导数，就把 $2x\,dx$ 凑成 $d(x^2)$。
原式 $=\int\cos(x^2)\,d(x^2)=\sin(x^2)+C$。
凑微分就是「被积函数里藏着内层函数的导数」，认出来一步到位。`,
    kp: "substitution", src: "历年卷常考 · 凑微分",
  }),
  s(5, {
    title: "换元法·关键一步",
    stem: r`求 $\int x e^{x^2}\,dx$。第一步应该做什么？`,
    options: [
      r`分部积分，令 $u=x$`,
      r`令 $u=x^2$，则 $x\,dx=\dfrac12du$，化为 $\dfrac12\int e^u du$`,
      r`令 $u=e^{x^2}$`,
      r`直接套 $\int e^x dx$ 公式`,
    ],
    answer: 1,
    explain: r`套路：$x\,dx$ 和 $x^2$ 是一对（导数关系），令 $u=x^2$。
$du=2x\,dx$，原式 $=\dfrac12\int e^u du=\dfrac12e^{x^2}+C$。
选换元看谁的导数在旁边站着。`,
    kp: "substitution", src: "历年卷常考 · 换元法",
  }),
  c(5, {
    title: "分部积分 xe^x",
    stem: r`$\int x e^x\,dx=$（　）`,
    options: [
      r`$xe^x+C$`,
      r`$(x-1)e^x+C$`,
      r`$(x+1)e^x+C$`,
      r`$\dfrac{x^2}{2}e^x+C$`,
    ],
    answer: 1,
    explain: r`套路：分部积分 $\int u\,dv=uv-\int v\,du$，多项式乘指数，令 $u=x$（求导变简单）。
$\int xe^x dx=xe^x-\int e^x dx=(x-1)e^x+C$。
选 $u$ 口诀：对数、反三角、幂、三角、指数，排前面的当 $u$。`,
    kp: "parts", src: "历年卷常考 · 分部积分",
  }),
  s(5, {
    title: "分部积分选 u",
    stem: r`求 $\int x\ln x\,dx$ 用分部积分，应令 $u=$？`,
    options: ["$x$", r`$\ln x$`, r`$x\ln x$`, "$1$"],
    answer: 1,
    explain: r`套路：$\ln x$ 求导变 $\dfrac1x$（简单了），$x$ 积分变 $\dfrac{x^2}{2}$，正好约掉。
$\int x\ln x\,dx=\dfrac{x^2}{2}\ln x-\int\dfrac{x}{2}dx=\dfrac{x^2}{2}\ln x-\dfrac{x^2}{4}+C$。
选 $u$ 原则：求导后变简单的当 $u$。`,
    kp: "parts", src: "历年卷常考 · 分部积分",
  }),
  f(5, {
    title: "ln x 的积分填空",
    stem: r`$\int\ln x\,dx=$ ____（填写表达式）`,
    answer: "xlnx-x+C",
    accept: ["x*lnx-x+C", "xln(x)-x+C", "x*ln(x)-x+C","x(ln(x)-1)+C","x*(ln(x)-1)+C","-x+x*ln(x)+C","x*(lnx-1)+C"],
    explain: r`套路：单独一个 $\ln x$ 也用分部，令 $u=\ln x$、$dv=dx$。
$\int\ln x\,dx=x\ln x-\int x\cdot\dfrac1x dx=x\ln x-x+C$。
这个结果背下来，定积分里反复用。`,
    kp: "parts", src: "历年卷常考 · 分部积分",
  }),
  c(5, {
    title: "arctan 型积分",
    stem: r`$\int\dfrac{dx}{1+x^2}=$（　）`,
    options: [
      r`$\ln(1+x^2)+C$`,
      r`$\arctan x+C$`,
      r`$\arcsin x+C$`,
      r`$-\dfrac{1}{1+x^2}+C$`,
    ],
    answer: 1,
    explain: r`套路：积分表背死：$\int\dfrac{dx}{1+x^2}=\arctan x+C$。
和 $\int\dfrac{dx}{\sqrt{1-x^2}}=\arcsin x+C$ 长得像，分清：分母带根号的是 arcsin，不带的是 arctan。`,
    kp: "integral-basic", src: "历年卷常考 · 积分表",
  }),
  c(5, {
    title: "有理函数拆项",
    stem: r`$\int\dfrac{dx}{x(x+1)}=$（　）`,
    options: [
      r`$\ln|x(x+1)|+C$`,
      r`$\ln\left|\dfrac{x}{x+1}\right|+C$`,
      r`$\arctan x+C$`,
      r`$\dfrac{1}{x+1}+C$`,
    ],
    answer: 1,
    explain: r`套路：拆项 $\dfrac{1}{x(x+1)}=\dfrac1x-\dfrac{1}{x+1}$，逐项积。
原式 $=\ln|x|-\ln|x+1|+C=\ln\left|\dfrac{x}{x+1}\right|+C$。
拆项验算：右边通分 $\dfrac{(x+1)-x}{x(x+1)}=\dfrac{1}{x(x+1)}$，对。`,
    kp: "rational", src: "历年卷常考 · 有理函数积分",
  }),
  s(5, {
    title: "有理函数拆项·步骤",
    stem: r`求 $\int\dfrac{x+3}{x^2+2x+5}\,dx$，标准处理顺序是？`,
    options: [
      "分子凑分母导数（出 ln）+ 剩余配方（出 arctan）",
      "直接分部积分",
      "令 $u=x^2+2x+5$ 一步换元",
      "拆成两个分式相乘",
    ],
    answer: 0,
    explain: r`套路：有理函数两步走——分子先凑分母的导数，剩下的常数部分分母配方。
分母导数 $2x+2$，分子 $x+3=\dfrac12(2x+2)+2$。
前半出 $\dfrac12\ln(x^2+2x+5)$，后半 $\int\dfrac{2\,dx}{(x+1)^2+4}=\arctan\dfrac{x+1}{2}$。`,
    kp: "rational", src: "历年卷常考 · 有理函数积分（2025-2026、2023-2024）",
  }),
  f(5, {
    title: "凑分母导数填空",
    stem: r`$\int\dfrac{2x}{x^2+1}\,dx=$ ____（填写表达式）`,
    answer: "ln(x^2+1)+C",
    accept: ["ln|x^2+1|+C", "ln(1+x^2)+C"],
    explain: r`套路：分子 $2x$ 正是分母 $x^2+1$ 的导数，$\int\dfrac{u'}{u}dx=\ln|u|+C$。
原式 $=\ln(x^2+1)+C$（分母恒正，绝对值可省）。`,
    kp: "substitution", src: "历年卷常考 · 凑微分",
  }),
  c(5, {
    title: "sin 的积分符号",
    stem: r`$\int\sin x\,dx=$（　）`,
    options: [r`$\cos x+C$`, r`$-\cos x+C$`, r`$\sin x+C$`, r`$-\sin x+C$`],
    answer: 1,
    explain: r`套路：$(\cos x)'=-\sin x$，所以 $\int\sin x\,dx=-\cos x+C$。
符号验算：对 $-\cos x$ 求导得 $\sin x$，对。积分表里带负号的就这一两个，盯紧。`,
    kp: "integral-basic", src: "历年卷常考 · 积分表",
  }),
  c(5, {
    title: "tan 的积分",
    stem: r`$\int\tan x\,dx=$（　）`,
    options: [
      r`$\ln|\cos x|+C$`,
      r`$-\ln|\cos x|+C$`,
      r`$\ln|\sin x|+C$`,
      r`$\sec^2x+C$`,
    ],
    answer: 1,
    explain: r`套路：$\tan x=\dfrac{\sin x}{\cos x}$，分子是分母导数的相反数。
$\int\dfrac{\sin x}{\cos x}dx=-\int\dfrac{d(\cos x)}{\cos x}=-\ln|\cos x|+C$。`,
    kp: "substitution", src: "历年卷常考 · 凑微分",
  }),
  f(5, {
    title: "sec² 积分填空",
    stem: r`$\int\dfrac{dx}{\cos^2x}=$ ____（填写表达式）`,
    answer: "tanx+C",
    accept: ["tan(x)+C"],
    explain: r`套路：$\int\sec^2x\,dx=\tan x+C$，因为 $(\tan x)'=\dfrac{1}{\cos^2x}$。
求导表和积分表是一张表正反读。`,
    kp: "integral-basic", src: "历年卷常考 · 积分表",
  }),
  c(5, {
    title: "arcsin 型积分",
    stem: r`$\int\dfrac{dx}{\sqrt{1-x^2}}=$（　）`,
    options: [
      r`$\arctan x+C$`,
      r`$\arcsin x+C$`,
      r`$\ln|x+\sqrt{1-x^2}|+C$`,
      r`$2\sqrt{1-x^2}+C$`,
    ],
    answer: 1,
    explain: r`套路：$\int\dfrac{dx}{\sqrt{1-x^2}}=\arcsin x+C$。
分母带根号 → arcsin；不带根号 → arctan。这一对年年有人记反。`,
    kp: "integral-basic", src: "历年卷常考 · 积分表",
  }),
  s(5, {
    title: "分部循环·关键一步",
    stem: r`求 $\int e^x\sin x\,dx$，分部两次后原积分又出现在等式右边。下一步是？`,
    options: [
      "放弃，换换元法",
      "把右边的原积分移项到左边，解方程求出它",
      "再分部第三次",
      "两边求导",
    ],
    answer: 1,
    explain: r`套路：指数乘三角分部两次会「循环」回来，移项解方程。
设 $I=\int e^x\sin x\,dx$，分部两次得 $I=e^x(\sin x-\cos x)-I$。
移项：$2I=e^x(\sin x-\cos x)$，$I=\dfrac{e^x(\sin x-\cos x)}{2}+C$。
你做过的 8.(7) 就是这类，符号系数每步标清。`,
    kp: "parts", src: "你做过的同类 · 积分题8.(7)",
  }),
  c(5, {
    title: "拆项出对数比",
    stem: r`$\int\dfrac{dx}{x^2-1}=$（　）`,
    options: [
      r`$\dfrac12\ln\left|\dfrac{x-1}{x+1}\right|+C$`,
      r`$\ln|x^2-1|+C$`,
      r`$\arctan x+C$`,
      r`$\dfrac12\ln\left|\dfrac{x+1}{x-1}\right|+C$`,
    ],
    answer: 0,
    explain: r`套路：$\dfrac{1}{x^2-1}=\dfrac12\left(\dfrac{1}{x-1}-\dfrac{1}{x+1}\right)$。
逐项积：$\dfrac12\left(\ln|x-1|-\ln|x+1|\right)+C=\dfrac12\ln\left|\dfrac{x-1}{x+1}\right|+C$。
符号方向靠拆项验算：右边通分分子 $(x+1)-(x-1)=2$，乘 $\dfrac12$ 正好。`,
    kp: "rational", src: "历年卷常考 · 有理函数积分",
  }),
  f(5, {
    title: "凑微分系数填空",
    stem: r`$\int 3x^2e^{x^3}\,dx=k e^{x^3}+C$，则 $k=$ ____（填数值）`,
    answer: "1",
    explain: r`套路：$3x^2$ 正是 $x^3$ 的导数，凑成 $d(x^3)$ 后系数不多不少。
原式 $=\int e^{x^3}d(x^3)=e^{x^3}+C$，$k=1$。`,
    kp: "substitution", src: "历年卷常考 · 凑微分",
  }),
  c(5, {
    title: "lnx/x 凑微分",
    stem: r`$\int\dfrac{\ln x}{x}\,dx=$（　）`,
    options: [
      r`$\dfrac{(\ln x)^2}{2}+C$`,
      r`$(\ln x)^2+C$`,
      r`$\dfrac1x+C$`,
      r`$\ln(\ln x)+C$`,
    ],
    answer: 0,
    explain: r`套路：$\dfrac1x dx=d(\ln x)$，原式 $=\int\ln x\,d(\ln x)=\dfrac{(\ln x)^2}{2}+C$。
把 $\ln x$ 当整体 $u$，就是 $\int u\,du$。`,
    kp: "substitution", src: "历年卷常考 · 凑微分",
  }),
  c(5, {
    title: "配方出 arctan",
    stem: r`$\int\dfrac{dx}{x^2+2x+2}=$（　）`,
    options: [
      r`$\arctan(x+1)+C$`,
      r`$\ln(x^2+2x+2)+C$`,
      r`$\arctan x+C$`,
      r`$\dfrac{1}{x+1}+C$`,
    ],
    answer: 0,
    opt: true,
    explain: r`套路：分母配方 $x^2+2x+2=(x+1)^2+1$，化成 arctan 型。
令 $u=x+1$：$\int\dfrac{du}{u^2+1}=\arctan(x+1)+C$。`,
    kp: "rational", src: "选做 · 有理函数配方",
  }),
];

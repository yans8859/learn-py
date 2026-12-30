import { c, f, s, r, type Q } from "./mk";

export const lv6: Q[] = [
  c(6, {
    title: "收敛必要条件",
    stem: r`级数 $\sum u_n$ 收敛的必要条件是（　）`,
    options: [
      r`$\lim\limits_{n\to\infty}u_n=0$`,
      r`$u_n$ 单调递减`,
      r`$\sum|u_n|$ 收敛`,
      r`$u_n>0$`,
    ],
    answer: 0,
    explain: r`套路：通项不趋于 0 必发散，这是第一道筛子。
但通项趋于 0 不保证收敛，$\sum\dfrac1n$ 就是反例。必要不充分，判断题常考。`,
    kp: "series-test", src: "下册常考 · 敛散判别",
  }),
  c(6, {
    title: "p 级数收敛",
    stem: r`级数 $\sum\limits_{n=1}^\infty\dfrac{1}{n^2}$（　）`,
    options: ["收敛", "发散", "条件收敛", "不能判定"],
    answer: 0,
    explain: r`套路：$p$ 级数 $\sum\dfrac{1}{n^p}$，$p>1$ 收敛，$p\le1$ 发散。
这里 $p=2>1$ 收敛。和反常积分 $p$ 标尺方向一致：$\int_1^\infty\dfrac{dx}{x^p}$ 也是 $p>1$ 收敛，高数上背过。`,
    kp: "series-test", src: "下册常考 · p 级数",
  }),
  c(6, {
    title: "比值判别法",
    stem: r`正项级数满足 $\lim\limits_{n\to\infty}\dfrac{u_{n+1}}{u_n}=\dfrac12$，则级数（　）`,
    options: ["收敛", "发散", "不能判定", "条件收敛"],
    answer: 0,
    explain: r`套路：比值判别：极限 $\rho<1$ 收敛，$\rho>1$ 发散，$\rho=1$ 失效。
$\rho=\dfrac12<1$ 收敛。含阶乘、指数的级数优先用比值法。`,
    kp: "series-test", src: "下册常考 · 比值判别",
  }),
  c(6, {
    title: "交错级数莱布尼茨",
    stem: r`交错级数 $\sum(-1)^{n-1}u_n$（$u_n>0$）收敛的莱布尼茨条件是（　）`,
    options: [
      r`$u_n$ 单调递减且 $\lim u_n=0$`,
      r`$\sum u_n$ 收敛`,
      r`$u_n$ 单调递增`,
      r`$\lim u_n=1$`,
    ],
    answer: 0,
    explain: r`套路：莱布尼茨：绝对值单调递减并趋于 0，交错级数就收敛。
两个条件缺一不可。$\sum\dfrac{(-1)^{n-1}}{n}$ 满足，所以收敛（条件收敛）。`,
    kp: "series-cond", src: "下册常考 · 交错级数",
  }),
  c(6, {
    title: "绝对收敛推论",
    stem: r`若 $\sum|u_n|$ 收敛，则 $\sum u_n$（　）`,
    options: ["必收敛", "必发散", "条件收敛", "不能判定"],
    answer: 0,
    explain: r`套路：绝对收敛必收敛，这是定理。
反过来收敛不一定绝对收敛，中间状态叫条件收敛。判别顺序：先查绝对值级数。`,
    kp: "series-cond", src: "下册常考 · 绝对收敛",
  }),
  c(6, {
    title: "条件收敛判定",
    stem: r`级数 $\sum\limits_{n=1}^\infty\dfrac{(-1)^{n-1}}{n}$ 是（　）`,
    options: ["条件收敛", "绝对收敛", "发散", "不能判定"],
    answer: 0,
    explain: r`套路：本身由莱布尼茨收敛；取绝对值是调和级数 $\sum\dfrac1n$ 发散。
收敛但不绝对收敛，就是条件收敛。这个例子是条件收敛的招牌。`,
    kp: "series-cond", src: "下册常考 · 条件收敛",
  }),
  c(6, {
    title: "收敛半径公式",
    stem: r`幂级数 $\sum a_nx^n$ 的收敛半径 $R$ 满足（　）`,
    options: [
      r`$\dfrac1R=\lim\limits_{n\to\infty}\left|\dfrac{a_{n+1}}{a_n}\right|$`,
      r`$R=\lim\limits_{n\to\infty}\left|\dfrac{a_{n+1}}{a_n}\right|$`,
      r`$R=\lim\limits_{n\to\infty}|a_n|$`,
      r`$\dfrac1R=\lim\limits_{n\to\infty}|a_n|$`,
    ],
    answer: 0,
    explain: r`套路：$\dfrac1R=\lim\left|\dfrac{a_{n+1}}{a_n}\right|$（或根值 $\lim\sqrt[n]{|a_n|}$）。
最容易记反：比值的极限是半径的倒数。缺项级数（如只有偶次幂）改用比值法对 $x$ 直接算。`,
    kp: "power-radius", src: "下册常考 · 收敛半径",
  }),
  c(6, {
    title: "收敛域判定",
    stem: r`幂级数 $\sum\limits_{n=1}^\infty\dfrac{x^n}{n}$ 的收敛域是（　）`,
    options: ["$[-1,1)$", "$(-1,1)$", "$[-1,1]$", "$(-1,1]$"],
    answer: 0,
    explain: r`套路：半径 $R=1$，开区间 $(-1,1)$ 内收敛。再查端点：$x=1$ 是调和级数发散；$x=-1$ 是交错级数收敛。
收敛域 $[-1,1)$。求收敛域三步：半径、开区间、逐个查端点，端点漏查扣分。`,
    kp: "power-radius", src: "下册常考 · 收敛域",
  }),
  c(6, {
    title: "逐项求导半径",
    stem: r`幂级数逐项求导或逐项积分后，收敛半径（　）`,
    options: ["不变", "变大", "变小", "变为 0"],
    answer: 0,
    explain: r`套路：逐项求导、逐项积分不改变收敛半径，但端点敛散性可能变。
求和函数就靠这个：先积分或求导化成几何级数，再反着运算回来，端点单独查。`,
    kp: "power-sum", src: "下册常考 · 逐项求导积分",
  }),
  c(6, {
    title: "麦克劳林与幂级数展开",
    stem: r`函数在 $x_0=0$ 处的泰勒级数叫麦克劳林级数。高数上背的 $e^x=1+x+\dfrac{x^2}{2!}+\cdots$ 在下册里（　）`,
    options: [
      "是幂级数展开的特例，收敛域为 $(-\infty,+\infty)$",
      "只在 $x=0$ 处成立",
      "收敛半径为 1",
      "不是幂级数",
    ],
    answer: 0,
    explain: r`套路：麦克劳林展开就是幂级数展开在 $x_0=0$ 的特例，下册补上收敛域这件事。
$e^x$ 的展开对一切 $x$ 成立；$\ln(1+x)$ 的展开只在 $(-1,1]$ 成立。展开式离开收敛域就不是原函数了。`,
    kp: "taylor-expand", src: "下册常考 · 幂级数展开",
  }),
  f(6, {
    title: "几何级数求和填空",
    stem: r`$\sum\limits_{n=0}^\infty\left(\dfrac12\right)^n=$ ____`,
    answer: "2",
    explain: r`套路：等比级数和 $=\dfrac{\text{首项}}{1-\text{公比}}=\dfrac{1}{1-1/2}=2$。
$|q|<1$ 才收敛。幂级数求和最后都化到 $\sum x^n=\dfrac{1}{1-x}$ 这一步。`,
    kp: "power-sum", src: "下册常考 · 级数求和", verify: "1/(1-Rational(1,2))|2",
  }),
  f(6, {
    title: "裂项求和填空",
    stem: r`$\sum\limits_{n=1}^\infty\dfrac{1}{n(n+1)}=$ ____`,
    answer: "1",
    explain: r`套路：裂项 $\dfrac{1}{n(n+1)}=\dfrac1n-\dfrac{1}{n+1}$，部分和 $S_N=1-\dfrac{1}{N+1}$。
$N\to\infty$ 得和为 1。裂项相消是求和的标准套路。`,
    kp: "series-test", src: "下册常考 · 级数求和",
    verify: "summation(1/(n*(n+1)),(n,1,oo))|1",
  }),
  f(6, {
    title: "收敛半径填空",
    stem: r`幂级数 $\sum\limits_{n=0}^\infty\dfrac{x^n}{2^n}$ 的收敛半径是 ____`,
    answer: "2",
    explain: r`套路：$\dfrac1R=\lim\left|\dfrac{a_{n+1}}{a_n}\right|=\dfrac12$，所以 $R=2$。
也可以看成公比 $\dfrac{x}{2}$ 的几何级数，$|x/2|<1$ 即 $|x|<2$。`,
    kp: "power-radius", src: "下册常考 · 收敛半径",
  }),
  f(6, {
    title: "展开式代值填空",
    stem: r`$\sum\limits_{n=0}^\infty\dfrac{1}{n!}=$ ____（用 e 表示）`,
    answer: "e",
    explain: r`套路：这是 $e^x$ 展开式在 $x=1$ 处的值：$e^1=e$。
填 e。已知展开式代特殊值求和，是级数求和的快捷方式。`,
    kp: "taylor-expand", src: "下册常考 · 幂级数展开",
    verify: "summation(1/factorial(n),(n,0,oo))|E",
  }),
  f(6, {
    title: "展开系数填空",
    stem: r`$\ln(1+x)$ 的幂级数展开中 $x^2$ 项的系数是 ____`,
    answer: "-1/2",
    explain: r`套路：$\ln(1+x)=x-\dfrac{x^2}{2}+\dfrac{x^3}{3}-\cdots$，$x^2$ 系数 $-\dfrac12$。
符号交错、分母是次数。高数上背过展开式，下册要知道它在 $(-1,1]$ 才成立。`,
    kp: "taylor-expand", src: "下册常考 · 幂级数展开",
    verify: "series(log(1+x),x,0,3).removeO().coeff(x,2)|-1/2",
  }),
  f(6, {
    title: "求和函数代值填空",
    stem: r`$\sum\limits_{n=1}^\infty n\left(\dfrac12\right)^{n-1}=$ ____`,
    answer: "4",
    explain: r`套路：$\sum nx^{n-1}=\dfrac{1}{(1-x)^2}$（几何级数逐项求导），代 $x=\dfrac12$ 得 $\dfrac{1}{(1/2)^2}=4$。
带 $n$ 的级数求和，先想逐项求导或积分化回几何级数。`,
    kp: "power-sum", src: "下册常考 · 求和函数",
    verify: "summation(n*Rational(1,2)**(n-1),(n,1,oo))|4",
  }),
  s(6, {
    title: "求和函数关键一步",
    stem: r`求 $\sum\limits_{n=1}^\infty nx^n$（$|x|<1$）的和函数，关键一步是（　）`,
    options: [
      r`对 $\sum x^n=\dfrac{1}{1-x}$ 两边求导再乘 $x$`,
      r`对 $\sum x^n$ 两边积分`,
      r`用比值判别法`,
      r`裂项相消`,
    ],
    answer: 0,
    explain: r`套路：$\sum_{n=1}^\infty x^n=\dfrac{x}{1-x}$，求导得 $\sum nx^{n-1}=\dfrac{1}{(1-x)^2}$，再乘 $x$。
和函数 $\dfrac{x}{(1-x)^2}$。通项带 $n$ 就求导，带 $\dfrac1n$ 就积分，方向记牢。`,
    kp: "power-sum", src: "下册常考 · 求和函数",
    verify: "summation(n*Rational(1,2)**n,(n,1,oo))|2",
  }),
  s(6, {
    title: "间接展开一步",
    stem: r`把 $\dfrac{1}{1+x}$ 展开成 $x$ 的幂级数，关键一步是（　）`,
    options: [
      r`写成 $\dfrac{1}{1-(-x)}$，套 $\dfrac{1}{1-t}=1+t+t^2+\cdots$`,
      r`先求导再展开`,
      r`用麦克劳林公式逐项算系数`,
      r`先积分再展开`,
    ],
    answer: 0,
    explain: r`套路：间接展开：套已知展开式。$\dfrac{1}{1+x}=\dfrac{1}{1-(-x)}=1-x+x^2-\cdots$，$|x|<1$。
能套公式就不直接算泰勒系数，间接法快得多。`,
    kp: "taylor-expand", src: "下册常考 · 间接展开",
    verify: "series(1/(1+x),x,0,4).removeO()|1-x+x**2-x**3",
  }),
  s(6, {
    title: "端点敛散一步",
    stem: r`幂级数 $\sum\limits_{n=1}^\infty\dfrac{x^n}{n^2}$ 在端点 $x=-1$ 处（　）`,
    options: ["绝对收敛", "条件收敛", "发散", "不能判定"],
    answer: 0,
    explain: r`套路：$x=-1$ 时级数 $\sum\dfrac{(-1)^n}{n^2}$，取绝对值是 $p=2$ 的 $p$ 级数收敛。
所以绝对收敛，收敛域是 $[-1,1]$。端点逐个代进去当常数项级数判。`,
    kp: "power-radius", src: "下册常考 · 收敛域",
  }),
  s(6, {
    title: "比较判别一步",
    stem: r`判别 $\sum\limits_{n=1}^\infty\dfrac{1}{n^2+n}$ 的敛散性，关键一步是（　）`,
    options: [
      r`与 $\sum\dfrac{1}{n^2}$ 比较：$\dfrac{1}{n^2+n}<\dfrac{1}{n^2}$`,
      r`与 $\sum\dfrac1n$ 比较`,
      r`用莱布尼茨判别法`,
      r`通项不趋于 0`,
    ],
    answer: 0,
    explain: r`套路：比较判别：小的被大的压住、大的收敛则小的收敛。
$\dfrac{1}{n^2+n}<\dfrac{1}{n^2}$ 且 $\sum\dfrac{1}{n^2}$ 收敛，所以原级数收敛。找参照系先看分母最高次。`,
    kp: "series-test", src: "下册常考 · 比较判别",
  }),
  c(6, {
    title: "根值判别认读",
    stem: r`正项级数满足 $\lim\limits_{n\to\infty}\sqrt[n]{u_n}=\dfrac13$，则级数（　）`,
    options: ["收敛", "发散", "不能判定", "条件收敛"],
    answer: 0,
    opt: true,
    explain: r`套路：根值判别和比值判别同理：极限小于 1 收敛，大于 1 发散，等于 1 失效。
通项带 $n$ 次幂（如 $\left(\dfrac{n}{2n+1}\right)^n$）优先用根值法。`,
    kp: "series-test", src: "选做 · 根值判别",
  }),
  s(6, {
    title: "逐项积分展开一步",
    stem: r`由 $\dfrac{1}{1+x}=1-x+x^2-\cdots$ 推出 $\ln(1+x)$ 的展开，关键一步是（　）`,
    options: [
      "两边从 0 到 $x$ 逐项积分",
      "两边求导",
      "两边乘 $x$",
      "代入 $x=1$",
    ],
    answer: 0,
    opt: true,
    explain: r`套路：$\ln(1+x)=\int_0^x\dfrac{dt}{1+t}$，把展开式逐项积分得 $x-\dfrac{x^2}{2}+\dfrac{x^3}{3}-\cdots$。
积分后收敛域端点要重新查：$x=1$ 处变成交错级数收敛，所以是 $(-1,1]$。`,
    kp: "taylor-expand", src: "选做 · 间接展开",
  }),
];

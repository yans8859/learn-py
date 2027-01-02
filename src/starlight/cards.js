// Short recall prompts keyed by the original knowledge IDs. Card self-ratings are
// intentionally not submissions. Keep the content separate from the graded bank.
const python = `for-range|range(1, 4) 会生成哪些数？|1、2、3|包含起点 1，不包含终点 4。
symbols|17 // 5 和 17 % 5 各是多少？|3 和 2|前者整除，后者求余数。17 = 5 × 3 + 2。
io-basics|输入 5 后，input() 得到的数据是什么类型？|字符串 str|要用于数值计算，还需 int() 或 float()。
eval-convert|字符串 "3.5" 怎样转成小数？|float("3.5")|不要用 eval 处理来源不明的输入。
branch|两个条件都为真，if 和 elif 会执行几段？|只执行 if 这一段|同一条判断链命中后，后面的分支不会再判断。
while-break|如何跳过本次循环剩下的代码？|continue|break 会结束整个当前循环。
truthy-shorthand|while x: 和 if not x % 2: 分别是什么意思？x=10 时 while x: x-=1; if not x%2: continue; print(x, end="") 输出什么？|x 非 0 就循环；x 是偶数；输出 97531|0、空字符串、空列表、None 是假，其他是真。奇数余 1 为真，偶数余 0，not 取反为真；end="" 不换行，奇数连成一串。
accumulator|求和与求积，初值分别是什么？|0 和 1|加 0 不改变和，乘 1 不改变积。
input-until-zero|用 0 作为输入结束标记，要先统计还是先判断？|先判断是否为 0|遇到 0 就退出，结束标记不参与统计。
digit-extract|怎样取出正整数 n 的个位，再去掉它？|n % 10，然后 n //= 10|例如 326 的个位是 6，去尾后是 32。
split-int|怎样把一行空格分隔的整数读成列表？|list(map(int, input().split()))|先分隔，再逐项转换，最后保存为列表。
index-traverse|长度为 n 的非空列表，最后一个正向下标是多少？|n - 1|下标从 0 开始，也可用 -1 访问末项。
list-methods|怎样把另一个列表中的元素逐个追加？|a.extend(b)|append(b) 会把整个 b 当作一个元素。
reverse|怎样用切片判断字符串 s 是否回文？|s == s[::-1]|步长 -1 表示反向取值。
filter-chars|怎样只保留 s 中的数字字符？|"".join(c for c in s if c.isdigit())|先逐个判断，再把匹配的字符拼在一起。
sort-sorted|想保留原列表并得到排序结果，用哪个函数？|sorted(a)|a.sort() 原地排序，返回 None。
count|循环里怎样统计符合条件的元素个数？|先令 count = 0，命中时加 1|初值放在循环外，避免每一轮都归零。
max-min|一组数可能全部为负，求最大值时初值怎么设？|用非空序列的首项|初值设成 0 会让全负序列得到错误的结果。
flag|发现第一个匹配项后，怎样记住结果并停止查找？|先设 found = True，再 break|循环前把标志设为 False，结束后检查它。
char-count|不用循环，怎样统计 s 中字母 a 的次数？|s.count('a')|区分大小写，'A' 不会计入。
dict-count|字典 d 初次遇到键 x 时，如何安全累加？|d[x] = d.get(x, 0) + 1|键不存在时 get 返回给定的初值 0。
prime|判断 n 是否为素数，为什么只需试除到平方根？|因子成对出现，至少一个不超过根号 n|只对大于 1 的整数判断，平方根本身要试到。
factorial|0 的阶乘等于多少？|1|阶乘从 1 连乘到 n，没有因子时保留初值 1。
fibonacci|a、b 是相邻两项，怎样同时更新？|a, b = b, a + b|右侧会先用旧值完成计算，再分别赋值。
gcd-lcm|辗转相除法何时结束？|余数变为 0|每步用 a, b = b, a % b，最后取 a 的绝对值。
matrix|怎样访问二维列表中第 2 行第 3 列的元素？|a[1][2]|先取行，再取列，两次下标都从 0 开始。
bubble|升序冒泡一趟从左到右比较后，最大值在哪里？|当前未排序区间的最右端|相邻元素逆序就交换。
function|函数执行到末尾，没有 return 时返回什么？|None|print 只产生输出，不会代替返回值。
errors|列表下标超出范围会出现哪种异常？|IndexError|先核对长度和循环终点，尤其是最后一次访问。
map-filter|map 和 filter 各做什么？|map 变换元素，filter 筛选元素|在 Python 3 中两者都返回迭代器。
comprehension|怎样得到列表 a 中所有正数的平方？|[x*x for x in a if x > 0]|尾部 if 负责筛选，开头的表达式负责变换。
fstring-format|如何用 f-string 把 x 显示为两位小数？|f"{x:.2f}"|只改变显示格式，不会修改原来的 x。
builtins|列表 a 非空时，平均数怎么算？|sum(a) / len(a)|空列表需要先处理，避免除以 0。
sort-key-lambda|怎样把字符串列表按长度从短到长排列？|sorted(a, key=len)|key 接受函数，按函数在各元素上的结果比较。
slice-adv|a[1:6:2] 在长度足够时取哪些下标？|1、3、5|步长为 2，右端 6 不取。
set-ops|两个集合共有的元素怎样取出？|A & B|集合交集只保留同时出现在两边的元素。
str-methods|s.strip() 会去掉字符串中间的空格吗？|不会|默认只去掉两端的空白字符。
dict-adv|如何同时遍历字典的键和值？|for k, v in d.items()|items() 提供键值对，再用两个变量拆包。
enumerate-zip|zip 的两个输入长度不同，默认以谁为准？|以较短的为准|任一输入耗尽就停止生成配对。
func-adv|函数中的 *args 收集成什么类型？|元组 tuple|收集多余的位置参数，关键字参数由 **kwargs 收集。
try-except|int("abc") 应该捕获哪种异常？|ValueError|类型可以接受，但文本内容无法解析为整数。
traceback|报错刷了一长串，先看哪一行？|最后一行：报错名 + 原因|再看它指的行号和 ^ 位置，按报错名照着改。
file-io|with open(...) 退出代码块时会发生什么？|文件会自动关闭|即使块中出现异常，也会执行退出时的清理。
recursion|递归需要满足哪两个基本条件？|有终止条件，每次调用都靠近它|否则可能一直调用直到超过递归深度。
matrix-comp|矩阵转置时下标如何变化？|行列互换，b[j][i] = a[i][j]|原来的 m 行 n 列变成 n 行 m 列。
copy-is|is 和 == 分别比较什么？|对象身份与值是否相等|两个不同的列表可以内容相同。
judge-system|严格判题时，行末多打一个空格有影响吗？|会影响结果|严格模式保留空格和制表符。对照输出时逐行看，也要检查多余提示语。`;

const upper = String.raw`cheatsheet|当 x 趋于 0，等价无穷小在什么结构中可以直接替换？|乘法或除法中的因子|加减可能抵消主项，需要检查更高阶。
equiv|当 $x\to 0$，$1-\cos x$ 等价于什么？|$\dfrac{x^2}{2}$|用半角公式化成 $2\sin^2(x/2)$。
important-limit|当 $x\to 0$，$\dfrac{\sin x}{x}$ 的极限是多少？|$1$|这里的角度按弧度计算。
lhopital|洛必达法则可直接处理哪两类未定式？|$\dfrac{0}{0}$ 和 $\dfrac{\infty}{\infty}$|还要检查可导性、分母导数非零和导数比的极限。
discontinuity|左右极限相等且有限，但函数值不同，是什么间断点？|可去间断点|把该点的函数值改成极限即可连续。
sequence|收敛数列一定有界吗？|一定有界|尾项靠近极限，前面有限项也可以一起界定。
integral-def-limit|$\dfrac1n\sum_{i=1}^n f(i/n)$ 的极限对应哪个积分？|$\int_0^1 f(x)\,dx$|当 f 在该区间可积时，这就是等分区间的右端点和。
squeeze|夹逼定理的上下界需要满足什么条件？|在目标点附近夹住原式，并趋于同一极限|只知道有界，不能推出原式极限存在。
deriv-rules|乘积 $(uv)'$ 怎么求？|$u'v+uv'$|每次只对一个因子求导，另一个保持不变。
parity|可导偶函数的导函数是什么奇偶性？|奇函数|对 $f(-x)=f(x)$ 两边求导，左侧还要乘以 -1。
differentiable|一元函数在某点可导，能否推出连续？|能|反过来不一定，如绝对值函数在零点连续但不可导。
deriv-def|写出 $f'(a)$ 的增量定义。|$\lim_{h\to0}\dfrac{f(a+h)-f(a)}{h}$|分子和分母必须对应同一自变量增量。
implicit|对 $F(x,y)=0$ 求导，$y'$ 是什么？|$-\dfrac{F_x}{F_y}$|在满足隐函数条件且 $F_y\ne0$ 时成立。
parametric|给定 $x=x(t),y=y(t)$，怎样求斜率？|$\dfrac{dy}{dx}=\dfrac{y'(t)}{x'(t)}$|要求 $x'(t)\ne0$。
higher-deriv|乘积的二阶导数中，交叉项系数是多少？|$2$|$(uv)''=u''v+2u'v'+uv''$。
tangent|切线斜率为非零数 k，法线斜率是多少？|$-1/k$|互相垂直的两条非竖直直线斜率乘积为 -1。
extrema|导数从正变负，对应哪种极值？|极大值|函数先增后减，需核对两侧导数的符号。
inflection|二阶导数为 0，一定是拐点吗？|不一定|要看凹凸性是否改变，如 $x^4$ 在原点没有拐点。
monotonic|区间内恒有 $f'(x)>0$，函数怎样变化？|严格递增|由拉格朗日中值定理可知任意两点间的差商为正。
asymptote|当 $x\to+\infty$，$f(x)\to b$，渐近线是什么？|$y=b$|这是一条水平渐近线。
zeros|连续函数在区间两端异号，能保证几个零点？|至少一个|若再有严格单调性，就能确定只有一个。
mvt|拉格朗日中值定理的几何含义是什么？|存在一点，切线与端点连线平行|闭区间连续，开区间可导。
mvt-proof|想用罗尔定理，辅助函数在两端要满足什么？|两端函数值相等|还要保证闭区间连续、开区间可导。
sequence-limit|单调递增数列只要再具备什么条件就收敛？|有上界|极限等于全体数列项的上确界。
ivt|连续函数能否跳过两端函数值之间的数？|不能|介值定理保证中间的每个值都能取到。
integral-basic|$\int e^x\,dx$ 等于什么？|$e^x+C$|不定积分要写任意常数。
substitution|$\int 2x\cos(x^2)\,dx$ 怎么换元？|令 $u=x^2$|$du=2x\,dx$，结果为 $\sin(x^2)+C$。
parts|分部积分公式是什么？|$\int u\,dv=uv-\int v\,du$|选择 u 时，尽量让它求导后更简单。
rational|假分式积分时，通常先做什么？|多项式除法|分成多项式和真分式后，再做部分分式分解。
definite-basic|已知 $F'=f$ 且 f 连续，定积分如何计算？|$\int_a^b f(x)\,dx=F(b)-F(a)$|先代上限再减去下限。
symmetry|奇函数在对称区间上的定积分是多少？|$0$|前提是该积分存在，左右贡献相互抵消。
variable-limit|连续函数 f 的变上限积分对 x 求导是什么？|$\dfrac{d}{dx}\int_a^x f(t)\,dt=f(x)$|若上限换成复合函数，还要乘以上限的导数。
estimate|若 $m\le f(x)\le M$，怎样估计积分？|$m(b-a)\le\int_a^b f(x)dx\le M(b-a)$|这里 $a<b$，用上下界构造两个矩形。
integral-mvt|区间上连续函数的平均值怎样算？|$\dfrac{1}{b-a}\int_a^b f(x)\,dx$|当 $a<b$ 时，区间内至少一点取到该平均值。
area|两条曲线之间的面积，用竖条怎么列式？|高度取上方函数减下方函数，再对 x 积分|若上下关系发生变化，按交点分段。
volume|圆环法的截面积是什么？|$\pi(R^2-r^2)$|先算外圆面积，再减去内圆面积。
arclength|曲线 $y=f(x)$ 的弧长微元是什么？|$ds=\sqrt{1+[f'(x)]^2}\,dx$|用直角三角形的斜边近似微小弧段。
improper|$\int_1^\infty x^{-p}\,dx$ 何时收敛？|$p>1$|当 $p=1$ 时按对数发散。
taylor|$e^x$ 在零点展开到二阶是什么？|$1+x+\dfrac{x^2}{2}+o(x^2)$|各阶导数在零点都等于 1。
diff-approx|增量很小时，怎样近似 $f(a+h)$？|$f(a)+f'(a)h$|用 a 点附近的切线近似原函数。
curvature|已知非零曲率 K，曲率半径是多少？|$1/K$|曲率越大，局部弯曲得越厉害。
ode-intro|微分方程的阶由什么决定？|出现的最高阶导数|导数的幂次不决定方程的阶。
shell-volume|圆柱壳法的体积微元如何构成？|圆周长 × 高 × 厚度|以半径 r、高 h、厚度 dr 为例，$dV=2\pi rh\,dr$。`;
const lower = String.raw`cheatsheet2|二元函数在内点取得极值，且偏导数存在，必有什么条件？|两个一阶偏导数都为 0|这是必要条件，还需要进一步判断是否为极值。
ode-separable|分离变量时除以含 y 的因子，有什么风险？|可能漏掉常数解|先检查让该因子等于 0 的解，再做除法。
ode-homog|求解 $y'=F(y/x)$，通常作什么代换？|令 $u=y/x$|于是 $y=ux$，且 $y'=u+xu'$。
ode-linear|$y'+P(x)y=Q(x)$ 的积分因子是什么？|$e^{\int P(x)dx}$|两边同乘积分因子，左边成为乘积的导数。
ode-reducible|二阶方程中不显含 y，如何降阶？|令 $p(x)=y'$|用 $p'$ 代替二阶导，先求 p 再积分。
ode-const|二阶齐次常系数方程有重根 r，通解怎么写？|$(C_1+C_2x)e^{rx}$|第二个线性无关解要多乘一个 x。
vec-dot-cross|怎样用数量积判断两个非零向量垂直？|$\mathbf a\cdot\mathbf b=0$|数量积等于两个模与夹角余弦的乘积。
plane-line|平面 $Ax+By+Cz+D=0$ 的一个法向量是什么？|$(A,B,C)$|三个坐标系数不能同时为 0。
dist-angle|求点到平面的距离时，代入平面方程后还要做什么？|取绝对值，再除以法向量的长度|平面方程整体乘以非零常数不改变距离。
surface|$x^2+y^2+z^2=9$ 是什么曲面？|球心在原点、半径为 3 的球面|右侧的常数等于半径的平方。
rotate-cylinder|$x^2+y^2=4$ 在三维空间表示什么？|轴为 z 轴的圆柱面|方程没有限制 z，圆沿 z 轴方向延伸。
partial|对 $f(x,y)=x^2y+y^3$ 求关于 x 的偏导。|$2xy$|把 y 当作常数，第二项对 x 的偏导为 0。
chain-implicit|$z=f(x(t),y(t))$ 怎样对 t 求导？|$\dfrac{dz}{dt}=f_x x'+f_y y'$|每条路径先相乘，最后相加。
grad-dir|梯度非零时，函数沿哪个方向增长最快？|梯度方向|最大方向导数等于梯度的模。
tangent-plane|在正则曲面 $F(x,y,z)=0$ 上，切平面的法向量如何求？|取该点的 $\nabla F$|对三个坐标分别求偏导，再代入点的坐标。
multi-extreme|二元函数在驻点处，二阶判别式小于零意味着什么？|鞍点|在二阶连续可偏导时，$f_{xx}f_{yy}-f_{xy}^2<0$ 排除极值。
double-rect|交换二重积分次序，第一步做什么？|画出原积分区域|把区域向新的外层坐标轴投影，再确定内层界限。
double-polar|极坐标下，面积微元是什么？|$dA=r\,dr\,d\theta$|容易遗漏雅可比因子 r。
double-change|区域关于 y 轴对称，被积函数关于 x 为奇函数，积分是多少？|0|可积时，对称点上的贡献恰好抵消。
triple|柱面坐标下，体积微元如何写？|$dV=r\,dr\,d\theta\,dz$|底面用极坐标，高度仍是 z。
double-app|已知上、下曲面和投影区域，怎样求夹层体积？|在投影区域上对高度差做二重积分|沿 z 轴切分时，高度为上曲面减去下曲面。
line1|第一类曲线积分会因路径反向而变号吗？|不会|弧长微元 ds 与方向无关。
line2-green|平面闭曲线取正向时，格林公式的面积分中用哪个差？|$\dfrac{\partial Q}{\partial x}-\dfrac{\partial P}{\partial y}$|对应边界积分 $\oint P\,dx+Q\,dy$，正向行进时区域在左边。
path-indep|若 $Pdx+Qdy=du$，路径积分取决于什么？|起点和终点|从 A 到 B 的积分为 $u(B)-u(A)$。
surf1|第一类曲面积分的面积微元是否带方向？|不带方向|换曲面取向，面积分的数值保持不变。
surf2-gauss|高斯公式把闭曲面的外向通量化成什么？|内部区域上散度的三重积分|使用前要核对封闭性、取向及场的光滑性。
series-test|级数收敛时，通项必须满足什么条件？|$\lim_{n\to\infty} a_n=0$|通项趋于 0 不能保证收敛，调和级数就是例子。
series-cond|怎样区分条件收敛和绝对收敛？|看取绝对值后的级数能否收敛|原级数收敛而绝对值级数发散时，称为条件收敛。
power-radius|求出有限正收敛半径后，还要检查什么？|分别代入两个端点|端点的敛散性可能不同。
power-sum|幂级数逐项积分后，收敛半径怎么变？|保持不变|收敛区间的端点仍需重新判断。
taylor-expand|麦克劳林展开在哪一点进行？|$x=0$|它是展开中心取 0 的泰勒展开。`;

function parse(source) {
  return source
    .trim()
    .split('\n')
    .map((line) => {
      const [id, ask, answer, hint] = line.split('|');
      return { id, ask, answer, hint };
    });
}
export const decks = { python: parse(python), gaoshu: parse(upper), gaoshu2: parse(lower) };

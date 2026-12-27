# Python 零基础刷题

面向大学 Python 期末考试的零基础刷题应用：先看套路讲解，再刷题判分，错题自动进错题本重做。

**在线体验：https://yans8859.github.io/learn-py/**（GitHub Pages 启用后生效，见下方部署说明）

纯静态站点，没有后端：题目、套路、知识点总结和判题解释器全在前端，答题进度保存在浏览器 `localStorage` 里。注意进度只存在当前浏览器，换设备、换浏览器或清缓存都不会同步。

## 内容

- **9 关**：第 1–5 关打地基（输入输出与分支、循环与累加器、拆数字/列表/字符串、计数/最值/标志位、综合混排），第 6–8 关是考试写法专项（map/filter、列表推导式、f-string、sorted 的 key+lambda、切片、集合、字符串方法、字典进阶、enumerate/zip、默认参数与 \*args、try/except、文件读写、递归、浅拷贝与 is 等），第 9 关是判题实战（严格逐字符判题双档：学习档显示期望与实际差异，模拟档盲判只报第几条对错；含找错题与方法名默写）。
- **144 道题**：88 道选择题 + 56 道程序题，按「引导 → 变式 → 混排」排布；程序题带多组测试用例，错题重做会换数字/打乱选项。
- **42 个套路**：每个套路一句话要点 + 代码 + 具体数字逐步走 + 常见坑；多处提供「原理版（基础循环展开）+ 考试版（压缩写法）」双对照，并点明压缩在哪一步。
- **知识点总结**：一页 30 节可搜索，含判题系统避坑与 PEP 8 代码规范，以及修饰器、生成器各一节「认得出就行」（不出题）。
- **页面内判题**：内置一个 Python 子集解释器（`src/py.ts`），程序题直接在浏览器里多组测试判分，报错用中文解释。
- **进度与错题本**：答题记录存浏览器 `localStorage`，派生每题状态、答对率和错题本，刷新不丢；换设备不同步。

## 本地运行

需要 Node.js 20+（CI 用 22）。

```bash
npm install
npm run dev      # 开发服务器，默认 http://localhost:5173
npm run build    # 类型检查 + 构建到 dist/
npm run preview  # 预览构建产物
```

构建产物是纯静态文件，`dist/` 丢到任何静态托管（GitHub Pages、Netlify、自己的服务器）都能跑。资源路径用相对路径（`base: "./"`），放在域名根目录或 `/learn-py/` 这类子路径下都可以，不用改配置。页面内导航是状态切换、不走 URL 路由，刷新不会 404。

## 部署到 GitHub Pages

仓库带了 GitHub Actions 工作流（`.github/workflows/pages.yml`）：push 到 `main` 后自动 `npm ci` + 构建并部署到 Pages。

第一次需要在仓库里启用一次：**Settings → Pages → Build and deployment → Source 选「GitHub Actions」**。启用后每次 push 自动更新，在线地址就是 https://yans8859.github.io/learn-py/ 。

## 目录结构

```
index.html                  入口页
vite.config.ts              Vite 配置（React + Tailwind CSS 4，相对路径 base）
src/
  App.tsx                   界面 + 知识点总结（30 节）
  data.ts                   题库（144 题）+ 套路库（42 个）+ 关卡定义
  py.ts                     Python 子集解释器（页面内判题）
  api.ts                    进度存储层（localStorage 实现）
  main.tsx                  React 入口
  theme.css                 主题样式
.github/workflows/pages.yml GitHub Pages 自动部署
```

## 关于平台版

这个项目最初是 Muse 平台上的一个 Space：进度存在服务端 SQLite 里，客户端通过平台 SDK 调服务端 actions。当前仓库是它的纯静态版——界面、题库、套路、总结、判题逻辑与平台版一致，只是把进度存储换成了浏览器 `localStorage`，构建换成了 Vite，所以 clone 下来就能跑、也能直接部署。

## 许可证

[MIT](LICENSE)

# Python 零基础刷题

面向大学 Python 期末考试的零基础刷题应用：先看套路讲解，再刷题判分，错题自动进错题本重做。

## 内容

- **8 关**：第 1–5 关打地基（输入输出与分支、循环与累加器、拆数字/列表/字符串、计数/最值/标志位、综合混排），第 6–8 关是考试写法专项（map/filter、列表推导式、f-string、sorted 的 key+lambda、切片、集合、字符串方法、字典进阶、enumerate/zip、默认参数与 \*args、try/except、文件读写、递归、浅拷贝与 is 等）。
- **105 道题**：55 道选择题 + 50 道程序题，按「引导 → 变式 → 混排」排布；程序题带多组测试用例，错题重做会换数字/打乱选项。
- **41 个套路**：每个套路一句话要点 + 代码 + 具体数字逐步走 + 常见坑；多处提供「原理版（基础循环展开）+ 考试版（压缩写法）」双对照，并点明压缩在哪一步。
- **知识点总结**：一页 29 节可搜索，含 PEP 8 代码规范，以及修饰器、生成器各一节「认得出就行」（不出题）。
- **页面内判题**：内置一个 Python 子集解释器（`client/src/py.ts`），程序题直接在浏览器里多组测试判分，报错用中文解释。
- **进度与错题本**：答题记录存数据库，派生每题状态、答对率和错题本，刷新不丢。

题目、套路、知识点总结全部写在前端代码里（`client/src/data.ts` 与 `client/src/App.tsx`），数据库只存学习者自己的答题进度。

## 运行说明（重要）

这个项目原本是 **Muse 平台上的一个 Space**，不是开箱即用的独立网站：

- 客户端通过 `@hatch/space-sdk/client` 调服务端 actions（`client/src/api.ts`、`client/src/main.tsx`），服务端 actions 用 `@hatch/space-sdk` 的 `defineAction` 定义（`server/src/actions.ts`），数据库由平台注入（`ctx.db`，底层 SQLite + Drizzle）。
- `package.json` 里 `@hatch/space-sdk` 指向 Muse 平台内部的本地包路径，公开 npm 上没有这个包，`bun install` 在平台外会失败；`client/build.mjs` 的打包也由该 SDK 提供。
- `space.json` 是 Muse Space 的元数据（名称、入口、slug）。

想脱离 Muse 平台独立运行，需要自己补三块，工作量不大：

1. **服务端**：把 `server/src/actions.ts` 的三个 action（`getProgress` / `recordAttempt` / `resetProgress`）改写成普通 HTTP 接口（任意 Node/Bun 框架均可），数据库换成自己的 SQLite，表结构见 `server/src/schema.ts` 与 `drizzle/` 迁移。
2. **客户端请求层**：把 `client/src/api.ts` 的 `createActionClient` 换成对上述 HTTP 接口的 `fetch` 封装，类型定义可保留；`client/src/main.tsx` 里平台的 `spaceQueryClient` 换成 `@tanstack/react-query` 自己的 `QueryClient`，`App.tsx` 里的 `SafeAreaTopScrim` 可直接删掉。
3. **构建**：用 Vite 等常规工具打包 `client/`（React 19 + Tailwind CSS 4），入口是 `client/index.html`。

纯前端部分（题库、套路、知识点总结、Python 解释器判题）不依赖平台，改造后即可静态部署；只有进度保存需要后端，也可以改存 `localStorage` 做成纯静态站。

## 目录结构

```
client/
  index.html          入口页
  build.mjs           平台 SDK 打包脚本（独立运行时需替换）
  src/
    App.tsx           界面 + 知识点总结（29 节）
    data.ts           题库（105 题）+ 套路库（41 个）+ 关卡定义
    py.ts             Python 子集解释器（页面内判题）
    api.ts            服务端 actions 的类型化 RPC 客户端
    main.tsx          React 入口
    theme.css         主题样式
server/
  src/
    actions.ts        三个 action：读进度 / 记答题 / 清空进度
    schema.ts         attempts 表结构（只存答题进度）
drizzle/              数据库迁移 SQL
space.json            Muse Space 元数据
icon.webp             图标
```

## 许可证

[MIT](LICENSE)

declare module "*.css";
declare module "*.woff2" {
  const src: string;
  export default src;
}
declare module "*.webp" {
  const src: string;
  export default src;
}
// V7 引擎用 import ... with { type: "file" / "text" } 拿 Pyodide 资源
declare module "*.wasm" {
  const src: string;
  export default src;
}
declare module "*.zip" {
  const src: string;
  export default src;
}
declare module "*.txt" {
  const src: string;
  export default src;
}
declare module "*.py" {
  const src: string;
  export default src;
}
// V8 的 .jsx/.js 模块无类型声明，静态版按 any 引入（运行时行为不变）。
declare module "*.jsx" {
  const mod: any;
  export = mod;
}
declare module "*.js" {
  const mod: any;
  export = mod;
}

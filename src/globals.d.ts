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

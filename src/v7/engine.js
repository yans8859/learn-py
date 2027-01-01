// Space 版加载方式：Pyodide 0.27.7 的文件作为空间静态资源随包发布，
// 打开编程题/实验室时才 fetch（wasm 约 10MB、stdlib 约 2.4MB），
// 拼成 blob Worker 在浏览器内真运行 CPython，不走 CDN。
// 两个 loader JS 在包里改名 .txt 作静态资源（.js 资源会被构建当成额外
// bundle 拒绝，文本导入 .js 又会被打包成模块），与 wasm/stdlib/lock
// 一起打开编程题时才 fetch，主包不背这 1.3MB。
import pyodideLoaderUrl from './pyodide-loader.txt?url';
import pyodideAsmUrl from './pyodide-asm.txt?url';
import wasmUrl from 'pyodide/pyodide.asm.wasm?url';
import stdlibUrl from 'pyodide/python_stdlib.zip?url';
import lockUrl from 'pyodide/pyodide-lock.json?url';
import harness from './runner.py?raw';
import workerSource from './worker.js?raw';

let pack;
async function fetchAsset(url, binary) {
  if (url.startsWith('packed:')) {
    const bytes = await globalThis.unpackStudy(url);
    return binary ? bytes : new TextDecoder().decode(bytes);
  }
  const res = await fetch(url);
  if (!res.ok) throw Error('Python 运行环境加载失败（' + res.status + '），请检查网络后重试。');
  return binary ? new Uint8Array(await res.arrayBuffer()) : res.text();
}
async function prepare() {
  if (!pack)
    pack = Promise.all([
      fetchAsset(pyodideLoaderUrl),
      fetchAsset(pyodideAsmUrl),
      fetchAsset(wasmUrl, true),
      fetchAsset(stdlibUrl, true),
      fetchAsset(lockUrl, true),
    ])
      .then(([pyodideLoader, pyodideAsm, wasm, stdlib, lock]) => ({
        url: URL.createObjectURL(
          new Blob(
            [
              [
                pyodideLoader.replace(/^\/\/# sourceMappingURL=.*$/gm, ''),
                pyodideAsm.replace(/^\/\/# sourceMappingURL=.*$/gm, ''),
                'const harness=' + JSON.stringify(harness) + ';',
                workerSource,
              ].join('\n'),
            ],
            { type: 'text/javascript' },
          ),
        ),
        boot: { 'pyodide.asm.wasm': wasm, 'python_stdlib.zip': stdlib, 'pyodide-lock.json': lock },
      }))
      .catch((e) => {
        pack = undefined;
        throw e;
      });
  return pack;
}
// 每次运行后都会销毁并重建 Worker 保证判题隔离，重建要几秒。
// 记住已确认的 Python 版本：重建期间状态显示「Python x.y.z · 准备中」，
// 不再退回「正在加载」让人以为编辑器卡死；首次加载仍显示「正在加载」。
let knownVersion;
export function initialPythonState() {
  return knownVersion ? 'Python ' + knownVersion + ' · 准备中' : '正在加载 · 首次较慢';
}
export function session(onState = () => {}) {
  let worker,
    closing = false,
    working = false,
    pending,
    timer,
    version;
  function stop(reason) {
    closing = true;
    clearTimeout(timer);
    if (worker) worker.terminate();
    if (pending) pending.reject(Error(reason || '已停止运行'));
    pending = undefined;
  }
  const ready = new Promise((resolve, reject) => {
    onState(initialPythonState());
    pending = { reject };
    // 首次加载要下载约 14MB 环境资源，电脑端无缓存、网络慢时
    // 38 秒不够（手机已缓存时没事，电脑首次就超时）；首次给
    // 3 分钟，资源进浏览器缓存后重建仍是几秒。已确认过版本
    // 的重建不下载，给 60 秒足够。
    timer = setTimeout(
      () => stop('加载超时，网络较慢时首次下载需要更久，请检查网络后点运行重试。'),
      knownVersion ? 60000 : 180000,
    );
    prepare()
      .then(({ url, boot }) => {
        if (closing) return;
        worker = new Worker(url);
        worker.onerror = (e) => stop(e.message || 'Python 加载失败，请检查网络后重新打开本题重试。');
        worker.onmessage = ({ data }) => {
          if (data.error) return stop(data.error);
          if (data.ready) {
            clearTimeout(timer);
            version = data.ready;
            knownVersion = version;
            pending = undefined;
            onState('Python ' + version);
            resolve(version);
          } else if (data.results && working) {
            clearTimeout(timer);
            working = false;
            pending.resolve(data.results);
            pending = undefined;
          }
        };
        worker.postMessage({ boot });
      })
      .catch((e) => stop(e.message || 'Python 加载失败，请检查网络后重试。'));
  });
  ready.catch((e) => {
    if (e.message !== '已停止运行') onState('加载失败');
  });
  return {
    ready,
    stop,
    async run(code, cases) {
      await ready;
      if (closing) throw Error('已停止运行');
      if (working) throw Error('程序正在运行');
      if (code.length > 50000) throw Error('每次最多运行 50,000 个字符。');
      working = true;
      return new Promise((resolve, reject) => {
        pending = { resolve, reject };
        timer = setTimeout(
          () => stop('运行超过 5 秒，已自动停止。检查循环条件、递归出口或输入次数。'),
          5000,
        );
        worker.postMessage({ code, cases });
      });
    },
  };
}
export const clean = (s, strict) => {
  let t = s.replace(/\r\n/g, '\n');
  if (!strict) t = t.replace(/[ \t]+$/gm, '');
  return t;
};
export function compare(t, r, strict) {
  const a = clean(r.output, strict);
  const b = clean(t.output, strict);
  // Permit exactly one print terminator. Never erase a required empty line.
  const actual = a.endsWith('\n') ? a.slice(0, -1) : a;
  let i = 0;
  while (i < Math.min(actual.length, b.length) && actual[i] === b[i]) i++;
  return { ...r, input: t.input, expected: b, actual, ok: !r.kind && actual === b, at: i };
}

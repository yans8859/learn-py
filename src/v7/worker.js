// The worker receives local binaries. No CDN is used, including on file://.
let py;
const send = self.postMessage.bind(self);
self.onmessage = async ({ data }) => {
  try {
    if (data.boot) {
      const files = data.boot;
      self.fetch = async function (url) {
        const key = String(url.url || url)
          .split('/')
          .pop();
        if (!Object.hasOwn(files, key)) throw Error('离线环境不能加载外部资源');
        return new Response(files[key], {
          headers: {
            'Content-Type': key.endsWith('.wasm')
              ? 'application/wasm'
              : key.endsWith('.json')
                ? 'application/json'
                : 'application/zip',
          },
        });
      };
      py = await self.loadPyodide({
        indexURL: 'https://offline.invalid/',
        jsglobals: Object.create(null),
        stdout: () => {},
        stderr: () => {},
      });
      py.runPython(harness);
      send({ ready: py.runPython('sys.version.split()[0]') });
    } else {
      const raw = py.globals.get('run_batch')(JSON.stringify(data));
      send({ results: JSON.parse(raw) });
    }
  } catch (error) {
    send({ error: String(error).slice(0, 500) });
  }
};

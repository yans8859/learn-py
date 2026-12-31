// Web 版存储层：学习记录走浏览器 localStorage，键名与 V8/V9 完全一致，旧进度原样读回。
export const studyStorage = {
  getItem: (name: string) => localStorage.getItem(name),
  setItem: (name: string, value: string) => localStorage.setItem(name, value),
  removeItem: (name: string) => localStorage.removeItem(name),
  keys: () => Object.keys(localStorage),
};

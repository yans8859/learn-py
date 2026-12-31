import { studyStorage } from '../starlight/storage';
// Web 版：IndexedDB 为主、localStorage 兜底，键名与旧版一致。
let database;
const prefix = 'penguin.cache8:';
export function warnStorage(message = '未能保存到本机。请先导出备份，检查可用存储空间。') {
  window.dispatchEvent(new CustomEvent('study-warning', { detail: message }));
}
function connect() {
  return (database ??= new Promise((resolve) => {
    try {
      const open = indexedDB.open('penguin-study-v8', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('records');
      open.onsuccess = () => resolve(open.result);
      open.onblocked = open.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  }));
}
function localKeys() {
  return studyStorage
    .keys()
    .filter((k) => k.startsWith(prefix))
    .map((k) => k.slice(prefix.length));
}
export async function mutate(key, updater, readOnly = false) {
  const db = await connect();
  if (!db) {
    let v = updater(JSON.parse(studyStorage.getItem(prefix + key) || 'null'));
    if (!readOnly)
      v == null
        ? studyStorage.removeItem(prefix + key)
        : studyStorage.setItem(prefix + key, JSON.stringify(v));
    return v;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', readOnly ? 'readonly' : 'readwrite');
    const store = tx.objectStore('records');
    const request = store.get(key);
    let value;
    request.onsuccess = () => {
      try {
        value = updater(request.result);
        if (!readOnly) value == null ? store.delete(key) : store.put(value, key);
      } catch (e) {
        tx.abort();
        reject(e);
      }
    };
    tx.oncomplete = () => resolve(value);
    tx.onabort = () => reject(tx.error || new Error('保存失败'));
  });
}
export const fetchItem = (key) => mutate(key, (v) => v, true);
export const storeItem = (key, value) => mutate(key, () => value);
export async function entries(scope = '') {
  const db = await connect();
  if (!db)
    return Object.fromEntries(
      localKeys()
        .filter((k) => k.startsWith(scope))
        .map((k) => [k, JSON.parse(studyStorage.getItem(prefix + k))]),
    );
  return indexedEntries(db, scope);
}
function indexedEntries(db, scope) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readonly'),
      s = tx.objectStore('records');
    const range = IDBKeyRange.bound(scope, scope + '\uffff');
    const ks = s.getAllKeys(range),
      vs = s.getAll(range);
    tx.oncomplete = () => resolve(Object.fromEntries(ks.result.map((k, i) => [k, vs.result[i]])));
    tx.onabort = () => reject(tx.error);
  });
}
export async function replaceEntries(scope, data) {
  const db = await connect();
  if (!db) {
    for (const k of localKeys()) if (k.startsWith(scope)) studyStorage.removeItem(prefix + k);
    for (const [k, v] of Object.entries(data))
      if (k.startsWith(scope)) studyStorage.setItem(prefix + k, JSON.stringify(v));
    return;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite'),
      s = tx.objectStore('records');
    s.delete(IDBKeyRange.bound(scope, scope + '\uffff'));
    for (const [k, v] of Object.entries(data)) if (k.startsWith(scope)) s.put(v, k);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
export function read(key, fallback = null) {
  try {
    const v = JSON.parse(studyStorage.getItem('penguin.v8.' + key) || 'null');
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key, v) {
  try {
    v == null
      ? studyStorage.removeItem('penguin.v8.' + key)
      : studyStorage.setItem('penguin.v8.' + key, JSON.stringify(v));
    return true;
  } catch {
    warnStorage();
    return false;
  }
}

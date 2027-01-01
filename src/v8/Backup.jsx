import { studyStorage } from '../starlight/storage';
import {
  courseBundle,
  validBundle,
  installBundle,
  exportOptions,
  validOptions,
  applyOptions,
  saveTransient,
} from '../starlight/transfer';
import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { api } from '../api';
import { COURSE_UP, COURSE_DOWN } from '../gaoshu/course';
import { byId, examById } from '../v7/bank';
import { KEY, restore, load, download, today } from '../v7/store';
import { entries, replaceEntries, read, write } from './storage';
import { labels, reasons } from './learning';
import { plans, FIXED_PLAN } from './paperModel';
const courses = [COURSE_UP, COURSE_DOWN];
const all = Object.keys(labels);
const offline = () => !!window.__PENGUIN_OFFLINE__;
const prefix = 'penguin.v8.';
const group = (s) => courses.find((c) => c.subject === s);
const validId = (s, id) => (s === 'python' ? Object.hasOwn(byId, id) : group(s)?.byId.has(id));
// 试卷/成绩/作答历史里可以有固定卷题目（不在题库）；进度与收藏仍只认题库。
const validExamId = (s, id) =>
  s === 'python' ? Object.hasOwn(examById, id) : group(s)?.examById.has(id);
const scopes = (s) => ['sheet:', 'paper:', 'log:'].map((x) => x + s + ':');
const matchKey = (s, k) => scopes(s).some((scope) => k.startsWith(scope));
const isObject = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const demand = (ok, message = '文件不完整或数据格式不匹配。') => {
  if (!ok) throw Error(message);
};
function validDraft(d) {
  return (
    isObject(d) &&
    ['hand', 'type'].includes(d.mode) &&
    typeof d.text === 'string' &&
    Array.isArray(d.strokes) &&
    d.strokes.every(
      (x) =>
        Array.isArray(x.pts) &&
        x.pts.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) &&
        Number.isFinite(x.w),
    )
  );
}
function parseMath(c, d) {
  const msg = '请导入' + c.label + '的备份，原有记录未更改。';
  demand(isObject(d) && d.app === c.backupApp, msg);
  demand([d.attempts, d.favorites, d.exams].every(Array.isArray));
  const seen = new Set();
  const attempts = d.attempts.map((a) => {
    const q = c.byId.get(a?.problemId);
    demand(q && q.kind === a.kind, msg);
    demand(
      typeof a.correct === 'boolean' &&
        typeof a.answer === 'string' &&
        a.answer.length <= 500 &&
        typeof a.viewedSolution === 'boolean' &&
        Number.isFinite(Date.parse(a.createdAt)),
    );
    return {
      problemId: q.id,
      problemTitle: q.title,
      kind: q.kind,
      correct: a.correct,
      answer: a.answer,
      viewedSolution: a.viewedSolution,
      createdAt: a.createdAt,
    };
  });
  const favorites = d.favorites.map((a) => {
    demand(c.byId.has(a?.problemId) && !seen.has(a.problemId), msg);
    seen.add(a.problemId);
    demand(typeof a.starred === 'boolean' && typeof a.note === 'string' && a.note.length <= 2000);
    return { problemId: a.problemId, starred: a.starred, note: a.note };
  });
  const exams = d.exams.map((e) => {
    demand(
      [e.score, e.total, e.correctCount, e.questionCount, e.secondsUsed].every(
        (x) => Number.isInteger(x) && x >= 0,
      ),
    );
    demand(
      e.score <= e.total &&
        e.total === 100 &&
        e.correctCount <= e.questionCount &&
        [18, 20].includes(e.questionCount) &&
        Number.isFinite(Date.parse(e.createdAt)) &&
        typeof e.detail === 'string' &&
        e.detail.length <= 20000,
    );
    const parsed = JSON.parse(e.detail),
      items = Array.isArray(parsed) ? parsed : parsed.items;
    demand(
      Array.isArray(items) &&
        items.length === e.questionCount &&
        items.every(
          (x) => c.examById.has(x.id) && typeof x.given === 'string' && typeof x.correct === 'boolean',
        ),
      msg,
    );
    const { score, total, correctCount, questionCount, secondsUsed, detail, createdAt } = e;
    return { score, total, correctCount, questionCount, secondsUsed, detail, createdAt };
  });
  return { attempts, favorites, exams };
}
function validateExtras(s, rec) {
  demand(isObject(rec.settings) && isObject(rec.files));
  for (const [k, x] of Object.entries(rec.settings)) {
    demand(k.startsWith(s + '.'));
    if (k === 'python.drills') demand(Array.isArray(x) && x.every((v) => typeof v === 'string'));
    else if (k === s + '.compact') demand(typeof x === 'boolean');
    else if (k === s + '.pins') demand(Array.isArray(x) && x.every((v) => typeof v === 'string'));
    else if (k === s + '.last') demand(validId(s, x));
    else if (k.startsWith(s + '.minutes.')) demand(Number.isFinite(x) && x >= 0);
    else if (k.startsWith(s + '.feedback.'))
      demand(
        isObject(x) &&
          (!x.reason || reasons.includes(x.reason)) &&
          (x.rate == null || [0, 1, 2].includes(x.rate)),
      );
    else demand(false);
  }
  for (const [k, x] of Object.entries(rec.files)) {
    demand(matchKey(s, k));
    const id = k.split(':').pop();
    if (k.startsWith('sheet:')) {
      demand(
        s !== 'python' &&
          id === 'current' &&
          isObject(x) &&
          (Object.hasOwn(plans, x.mode) || x.mode === 'fixed') &&
          ['work', 'mark', 'ready'].includes(x.phase),
      );
      demand(
        Array.isArray(x.questions) &&
          x.questions.length === (x.mode === 'mixed' ? 18 : 20) &&
          new Set(x.questions.map((q) => q.id)).size === x.questions.length &&
          x.questions.every((q) => validExamId(s, q.id) && Number.isInteger(q.points)),
      );
      const expected = (x.mode === 'fixed' ? FIXED_PLAN : plans[x.mode]).parts.flatMap(
        ([kind, n, points]) => Array(n).fill({ kind, points }),
      );
      demand(
        x.questions.every(
          (q, i) =>
            group(s).examById.get(q.id).kind === expected[i].kind && q.points === expected[i].points,
        ),
      );
      if (x.marked != null)
        demand(
          Array.isArray(x.marked) &&
            x.marked.length <= x.questions.length &&
            new Set(x.marked).size === x.marked.length &&
            x.marked.every((id) => x.questions.some((q) => q.id === id)),
        );
      demand(typeof x.ticket === 'string' && x.ticket.length > 0 && x.ticket.length <= 80);
      demand(
        Number.isInteger(x.index) &&
          x.questions[x.index] &&
          Number.isFinite(x.until) &&
          Number.isFinite(x.started) &&
          isObject(x.answers) &&
          isObject(x.checks),
      );
      for (const [qid, a] of Object.entries(x.answers))
        demand(
          validExamId(s, qid) &&
            (group(s).examById.get(qid).kind === 'big' ? validDraft(a) : typeof a === 'string'),
        );
      for (const arr of Object.values(x.checks))
        demand(Array.isArray(arr) && arr.every((x) => x === null || typeof x === 'boolean'));
    } else {
      demand(validExamId(s, id));
      if (k.startsWith('paper:')) demand(validDraft(x));
      else
        demand(
          Array.isArray(x) &&
            x.every(
              (a) =>
                typeof a.answer === 'string' &&
                Number.isFinite(a.time) &&
                (!a.draft || validDraft(a.draft)) &&
                (!a.lost || Array.isArray(a.lost)),
            ),
        );
    }
  }
}
function parseData(input, subject) {
  if (input?.app === 'penguin-study') {
    demand(input.version === 8 && isObject(input.data));
    const ids = Object.keys(input.data);
    demand(
      (ids.length === 3 && all.every((s) => ids.includes(s))) ||
        (ids.length === 1 && ids[0] === subject),
      '学科不匹配，请切换到对应学科再导入。',
    );
    for (const s of ids) {
      const rec = input.data[s];
      validateExtras(s, rec);
      if (rec.starlight !== undefined)
        demand(validBundle(s, rec.starlight), '速记、勋章或彩蛋记录有误，本机原记录未更改。');
      if (s === 'python') {
        demand(Object.keys(rec.content.history || {}).every((id) => validId(s, id)));
        rec.content = restore(JSON.stringify(rec.content));
      } else rec.content = parseMath(group(s), rec.content);
    }
    if (input.options9 !== undefined)
      demand(validOptions(input.options9) && ids.length === 3, 'V9 设置无法识别，原记录未更改。');
    if (input.sizes)
      demand(
        [
          ['formula', 90, 150],
          ['question', 14, 23],
          ['explain', 14, 23],
        ].every(
          ([k, a, b]) => Number.isFinite(input.sizes[k]) && input.sizes[k] >= a && input.sizes[k] <= b,
        ),
      );
    return input;
  }
  if (subject === 'python') {
    demand(!input.app && !input.subject, '请选择 Python 进度文件。');
    if (input.attempts) demand(input.attempts.every((a) => validId(subject, a.problemId)));
    return { legacy: true, data: { python: { content: restore(JSON.stringify(input)) } } };
  }
  return { legacy: true, data: { [subject]: { content: parseMath(group(subject), input) } } };
}
async function snapshot(ids) {
  const data = {},
    cache = await entries();
  for (const s of ids) {
    const c = group(s);
    const content = c ? { ...(await c.getState()), app: c.backupApp } : load();
    const settings = Object.fromEntries(
      studyStorage.keys()
        .filter((k) => k.startsWith(prefix + s + '.'))
        .map((k) => [k.slice(prefix.length), JSON.parse(studyStorage.getItem(k))]),
    );
    const files = Object.fromEntries(Object.entries(cache).filter(([k]) => matchKey(s, k)));
    if (c)
      for (const q of c.bank.filter((q) => q.kind === 'big')) {
        const k = 'paper:' + s + ':' + q.id,
          old = studyStorage.getItem('penguin.big.' + s + '.' + q.id);
        if (!files[k] && old) files[k] = JSON.parse(old);
      }
    data[s] = { content, settings, files, starlight: courseBundle(s) };
  }
  return {
    app: 'penguin-study',
    version: 8,
    exportedAt: new Date().toISOString(),
    data,
    sizes: read('sizes'),
    ...(ids.length === 3 ? { options9: exportOptions() } : {}),
  };
}
export async function clearExtras(subject) {
  for (const scope of scopes(subject)) await replaceEntries(scope, {});
  for (const k of studyStorage.keys())
    if (
      k.startsWith(prefix + subject + '.') ||
      k.startsWith('penguin.big.' + subject + '.') ||
      k.startsWith('penguin.v9.' + subject + '.')
    )
      studyStorage.removeItem(k);
}
async function apply(data) {
  for (const [s, x] of Object.entries(data.data)) {
    if (s === 'python') {
      const count = offline() ? 0 : (await api.getProgress({})).attempts.length;
      studyStorage.setItem(KEY, JSON.stringify(x.content));
      studyStorage.setItem('penguin.python.v6.serverSynced', String(count));
    } else await group(s).importState(x.content);
    if (!data.legacy) {
      await clearExtras(s);
      if (x.starlight) installBundle(s, x.starlight);
      for (const [k, v] of Object.entries(x.settings)) demand(write(k, v), '本机存储不足。');
      for (const scope of scopes(s)) await replaceEntries(scope, x.files);
    }
  }
  if (!data.legacy && data.sizes) demand(write('sizes', data.sizes), '阅读偏好未能写入。');
  if (data.options9 || !data.data.python?.starlight)
    applyOptions(data.options9, data.data.python?.content);
}
export function Backup({ subject }) {
  const el = useRef();
  const [busy, lock] = useState(false),
    [msg, note] = useState(''),
    [staged, stage] = useState(null);
  async function save(ids) {
    lock(true);
    note('');
    try {
      const data = await snapshot(ids);
      parseData(JSON.parse(JSON.stringify(data)), subject);
      download(
        '企鹅刷题-' + (ids.length === 3 ? '三科' : labels[subject]) + '-' + today() + '.json',
        JSON.stringify(data),
      );
      note('备份已生成，请妥善保管含个人作答的文件。');
    } catch (e) {
      note('未能完整导出。' + e.message);
    } finally {
      lock(false);
    }
  }
  async function choose(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    note('');
    stage(null);
    try {
      const d = parseData(JSON.parse(await f.text()), subject);
      stage(d);
    } catch (err) {
      note('已拦截导入。' + err.message);
    }
  }
  async function restoreAll() {
    lock(true);
    let prev, restoreTransient;
    try {
      restoreTransient = saveTransient(Object.keys(staged.data));
      const snap = await snapshot(Object.keys(staged.data));
      prev = parseData(JSON.parse(JSON.stringify(snap)), subject);
      await apply(staged);
      location.reload();
    } catch (e) {
      let m = '导入失败。';
      if (prev)
        try {
          await apply(prev);
          restoreTransient();
          m += '已恢复原记录。';
        } catch {
          download('企鹅刷题-导入前备份.json', JSON.stringify(prev));
          m += '部分数据未恢复，请保留刚生成的导入前备份。';
        }
      note(m);
      stage(null);
      lock(false);
    }
  }
  return (
    <div className="v-backup">
      <p>
        {offline()
          ? '进度只保存在本机。清理浏览器数据或换设备前请先导出。V8 的备份可以在这里导入。'
          : '空间同步作答进度。Python 草稿、手写过程、错因和学习日历保存在本机，换设备前请导出。'}
      </p>
      <div className="v-flex">
        <button disabled={busy} className="primary" onClick={() => save(all)}>
          <Download size={16} />
          备份三科
        </button>
        <button className="secondary" disabled={busy} onClick={() => save([subject])}>
          仅备份{labels[subject]}
        </button>
        <button className="secondary" disabled={busy} onClick={() => el.current.click()}>
          <Upload size={16} />
          导入备份
        </button>
        <input
          ref={el}
          type="file"
          accept="application/json,.json"
          aria-label="选择备份文件"
          hidden
          onChange={choose}
        />
      </div>
      {staged && (
        <div className="hint" role="alert">
          <b>确认替换下列记录？</b>
          {Object.entries(staged.data).map(([s, v]) => (
            <p key={s}>
              {labels[s]} ·{' '}
              {s === 'python'
                ? Object.keys(v.content.history).length + ' 道题'
                : v.content.attempts.length + ' 次作答'}
            </p>
          ))}
          {staged.options9 && <p>将同时导入三科共用设置及装扮，保留本机的生日设置。</p>}
          <p>
            将覆盖所列科目的进度{staged.legacy ? '' : '、本机草稿、历史、速记与勋章记录'}。
            {!offline() && '高数会替换空间记录，Python 备份仅恢复到本机。'}
          </p>
          <div className="v-flex">
            <button className="secondary" disabled={busy} onClick={() => stage(null)}>
              取消
            </button>
            <button className="primary" disabled={busy} onClick={restoreAll}>
              确认导入
            </button>
          </div>
        </div>
      )}
      {msg && <p role="status">{msg}</p>}
    </div>
  );
}

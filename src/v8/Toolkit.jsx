import { studyStorage } from '../starlight/storage';
import { useState, useEffect, useLayoutEffect } from 'react';
import {
  Bookmark,
  Focus,
  Minimize,
  History,
  Lightbulb,
  ChevronRight,
  TriangleAlert,
  X,
  BookMarked,
} from 'lucide-react';
import { Modal } from '../v7/shared';
import { Paper } from './Paper';
import { Tex } from '../gaoshu/Tex';
import { read, write, fetchItem, warnStorage } from './storage';
import { historyKey, keyOf, topicOf, pinKey, reasons, rates, studyDay } from './learning';
export function Tracker({ subject }) {
  const [warning, setWarning] = useState('');
  useEffect(() => {
    let start = document.hidden || document.querySelector('[data-no-study][open]') ? 0 : Date.now(),
      last = Date.now();
    let background = false;
    const mark = (e) => {
      if (
        background ||
        document.hidden ||
        e?.isTrusted === false ||
        document.querySelector('[data-no-study][open]') ||
        e?.target?.closest?.('.p-greet,[data-no-study]')
      )
        return;
      const now = Date.now();
      // A gesture just after the idle cutoff must not buy back the time
      // since the previous flush. Stop the old interval before resuming.
      if (start && now > last + 90000) flush();
      last = now;
    };
    const flush = () => {
      const now = Date.now(),
        s = Math.max(0, Math.min(now, last + 90000) - start) / 1000;
      if (s > 0 && start > 0) write(studyDay(subject), Math.round(read(studyDay(subject), 0) + s));
      start = document.hidden || background || document.querySelector('[data-no-study][open]') ? 0 : now;
    };
    const visibility = () => {
      flush();
      if (!document.hidden) mark();
    };
    const foreground = ({ detail }) => {
      background = !detail;
      visibility();
    };
    window.addEventListener('polar-foreground', foreground);
    window.addEventListener('polar-timer', flush);
    const warn = (e) => setWarning(e.detail);
    window.addEventListener('study-warning', warn);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', flush);
    const events = ['pointerdown', 'keydown', 'scroll', 'pointermove'];
    for (const evt of events) window.addEventListener(evt, mark, { passive: true });
    const t = setInterval(flush, 10000);
    let ok = true;
    try {
      studyStorage.setItem('penguin.writable', 'yes');
      studyStorage.removeItem('penguin.writable');
    } catch {
      ok = false;
    }
    if (!ok) warnStorage('本机无法保存记录，请检查可用空间并及时导出备份。');
    return () => {
      clearInterval(t);
      window.removeEventListener('polar-foreground', foreground);
      window.removeEventListener('polar-timer', flush);
      flush();
      for (const e of events) window.removeEventListener(e, mark);
      window.removeEventListener('study-warning', warn);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [subject]);
  return warning ? (
    <div className="v-warn" role="alert">
      <TriangleAlert size={17} />
      {warning}
      <button aria-label="关闭提醒" onClick={() => setWarning('')}>
        <X />
      </button>
    </div>
  ) : null;
}
export function FocusToggle({ focus, set }) {
  useLayoutEffect(() => {
    const escape = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) set(false);
    };
    document.documentElement.classList.toggle('v-focused', focus);
    window.addEventListener('keydown', escape);
    return () => {
      document.documentElement.classList.remove('v-focused');
      window.removeEventListener('keydown', escape);
    };
  }, [focus]);
  return (
    <button
      className={'icon ' + (focus ? 'marked' : '')}
      aria-label={focus ? '退出专注' : '专注刷题'}
      title={focus ? '退出专注' : '专注刷题'}
      aria-pressed={focus}
      onClick={() => set(!focus)}
    >
      {focus ? <Minimize /> : <Focus />}
    </button>
  );
}
export function ReadingPrefs() {
  const [sizes, set] = useState(() => read('sizes', { question: 18, explain: 16, formula: 105 }));
  useEffect(() => {
    applySizes(sizes);
    write('sizes', sizes);
  }, [sizes]);
  return (
    <div className="v-options">
      <h3>阅读字号</h3>
      {[
        ['question', '题干', 14, 23],
        ['explain', '解析', 14, 23],
        ['formula', '公式', 90, 150],
      ].map(([k, label, min, max]) => (
        <label key={k}>
          {label}
          <input
            aria-label={label + '字号'}
            type="range"
            min={min}
            max={max}
            step={k === 'formula' ? 5 : 1}
            value={sizes[k]}
            onChange={(e) => set({ ...sizes, [k]: +e.target.value })}
          />
          <b>
            {sizes[k]}
            {k === 'formula' ? '%' : 'px'}
          </b>
        </label>
      ))}
    </div>
  );
}
export function applySizes(s = read('sizes', {})) {
  const style = document.documentElement.style;
  style.setProperty('--v-question', (Number(s.question) || 18) + 'px');
  style.setProperty('--v-explain', (Number(s.explain) || 16) + 'px');
  style.setProperty('--v-formula', (Number(s.formula) || 105) + '%');
}
export function BookmarkToggle({ subject, id }) {
  const key = pinKey(subject);
  const [items, set] = useState(() => read(key, []));
  const yes = items.includes(id);
  return (
    <button
      className={'soft ' + (yes ? 'marked' : '')}
      aria-pressed={yes}
      onClick={() => {
        const next = yes ? items.filter((x) => x !== id) : [...items, id];
        set(next);
        write(key, next);
        window.dispatchEvent(new Event('polar-pin'));
      }}
    >
      <Bookmark size={15} fill={yes ? 'currentColor' : 'none'} />
      {yes ? '已收藏知识点' : '收藏知识点'}
    </button>
  );
}
export function Bookmarks({ subject, articles, open }) {
  const [, redraw] = useState(0);
  useEffect(() => {
    const update = () => redraw((n) => n + 1);
    window.addEventListener('polar-pin', update);
    return () => window.removeEventListener('polar-pin', update);
  }, []);
  const saved = new Set(read(pinKey(subject), []));
  const list = articles.filter((a) => saved.has(a.id));
  return list.length ? (
    <section className="panel topic v-pins">
      <h3>
        <BookMarked size={17} /> 我的知识点 · {list.length}
      </h3>
      {list.map((a) => (
        <button key={a.id} onClick={() => open(a.id)}>
          {a.title}
          <ChevronRight size={16} />
        </button>
      ))}
    </section>
  ) : null;
}
export function HintSteps(props) {
  const { q, article, onReveal } = props;
  const [n, set] = useState(0);
  const py = !!q.patternId;
  const title = article?.title || q.title;
  const firstLine = q.explain?.split('\n')[0].replace(/^套路：?/, '') || '';
  const noResult =
    firstLine.length < 145 &&
    q.explain?.includes('\n') &&
    !/因此|所以|故|答案|选[ABCD]|结果|最后|得到|原式|解得|得出/.test(firstLine);
  const firstStep =
    q.steps?.[0]?.text ||
    (noResult ? firstLine : null) ||
    (q.kind === 'fill'
      ? '先写出已知条件，代入上面的规则，化简后再填最终结果。'
      : '先遮住选项，按上面的规则写出起始式，再排除不满足条件的选项。');
  const ideas = py
    ? [
        title,
        article?.oneLiner || q.hint || article?.steps?.[0],
        q.hint || q.steps?.[0] || article?.steps?.[0],
      ]
    : [
        title,
        (article?.body || '').split('\n').find((s) => s.includes('$')) || article?.tags,
        firstStep,
      ];
  return (
    <div className="v-hints">
      {n > 0 && (
        <div className="v-tips">
          {ideas.slice(0, Math.min(n, 3)).map((s, i) => (
            <div key={i}>
              <b>{['考点', '关键规则', '第一步'][i]}</b>
              {py ? <span>{s}</span> : <Tex text={String(s)} />}
            </div>
          ))}
        </div>
      )}
      <div className="v-flex">
        {n < 4 && (
          <button
            className="soft"
            onClick={() => {
              if (n === 3) onReveal();
              set(n + 1);
            }}
          >
            <Lightbulb size={15} />
            {['提示 1 · 想考点', '提示 2 · 看规则', '提示 3 · 第一步', '查看完整解法'][n]}
          </button>
        )}
        {n > 0 && (
          <button className="subtle" onClick={() => set(0)}>
            收起提示
          </button>
        )}
      </div>
    </div>
  );
}
export { MathKeys } from './MathKeys';
export function AnswerLog({ subject, q }) {
  const [history, show] = useState(null);
  return (
    <>
      {' '}
      <button
        className="subtle"
        onClick={async () => {
          try {
            show((await fetchItem(historyKey(subject, q.id))) || []);
          } catch {
            warnStorage();
          }
        }}
      >
        <History size={15} /> 历次作答
      </button>{' '}
      {history && (
        <Modal title="历次作答" close={() => show(null)} wide>
          <p>
            本机共 {history.length} 次 · 答错 {history.filter((x) => !x.ok).length} 次，按时间倒序
          </p>
          <div className="v-history">
            {history.map((a, i) => (
              <section key={i}>
                <b className={a.ok ? 'ok' : 'bad'}>{a.ok ? (a.help ? '参考后答对' : '答对') : '答错'}</b>{' '}
                <small>{new Date(a.time).toLocaleString('zh-CN')}</small>
                {(a.ticket || a.exam) && <small> · 模拟考</small>}
                <pre>{a.answer || '未作答'}</pre>
                {a.draft && <Paper page={a.draft} locked />}
                {a.lost?.length > 0 && <p>失分步骤 {a.lost.join('、')}</p>}
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
export function Reflection(props) {
  const { subject, q, bank, onPractice, correct, help = false } = props;
  const key = keyOf(subject, q.id);
  const [state, set] = useState(() => ({ reason: read(key, {})?.reason }));
  const related = bank.filter((item) => topicOf(item) === topicOf(q) && item.id !== q.id);
  function patch(delta) {
    const s = { ...state, ...delta };
    set(s);
    write(key, s);
  }
  return (
    <div className="v-reflect">
      <div className="v-flex">
        <b>这题记住了吗？</b>
        <AnswerLog subject={subject} q={q} />
      </div>
      <div className="v-pick">
        {rates.map((v, i) => (
          <button
            key={v}
            aria-pressed={state.rate === i}
            onClick={() => patch({ rate: i, when: Date.now() })}
          >
            {v}
          </button>
        ))}
      </div>
      {!correct && (
        <details open>
          <summary>记录错因</summary>
          <div className="v-chips">
            {reasons.map((r) => (
              <button key={r} aria-pressed={state.reason === r} onClick={() => patch({ reason: r })}>
                {r}
              </button>
            ))}
          </div>
        </details>
      )}
      {state.rate != null && (
        <small>
          {!correct || state.rate === 0
            ? '今天再试一次'
            : help
              ? '看过解析，明天独立重做'
              : state.rate === 1
                ? '明天回顾'
                : '延长回顾间隔'}
        </small>
      )}
      {related.length > 0 && (
        <button className="plain v-similar" onClick={() => onPractice(related)}>
          练同一考点 · {related.length} 题 <ChevronRight size={15} />
        </button>
      )}
    </div>
  );
}
export function ReviewSummary({ subject, bank, hist, practice }) {
  const [reason, select] = useState('');
  const list = bank
    .filter((q) => hist[q.id]?.misses > 0)
    .sort((a, b) => hist[b.id].misses - hist[a.id].misses);
  if (!list.length) return null;
  const groups = reasons
    .map((r) => [r, list.filter((q) => read(keyOf(subject, q.id))?.reason === r)])
    .filter((x) => x[1].length);
  const matching = groups.find((g) => g[0] === reason)?.[1] || list;
  return (
    <details className="panel v-weak">
      <summary>
        <History size={17} />
        错因分析 <span>曾答错 {list.length} 题</span>
        <ChevronRight size={16} />
      </summary>
      <div className="v-chips">
        {groups.map(([r, qs]) => (
          <button aria-pressed={r === reason} key={r} onClick={() => select(reason === r ? '' : r)}>
            {r} · {qs.length}
          </button>
        ))}
      </div>
      {matching.map((q) => (
        <div className="v-logrow" key={q.id}>
          <button onClick={() => practice([q])} className="v-statrow">
            <span>
              {q.title}
              <small>
                {hist[q.id].lastWrong ? '上次答错' : '上次作答'}{' '}
                {new Date(hist[q.id].lastWrong || hist[q.id].date).toLocaleDateString('zh-CN')}
              </small>
            </span>
            <b>错 {hist[q.id].misses} 次</b>
            <ChevronRight size={14} />
          </button>
          <AnswerLog subject={subject} q={q} />
        </div>
      ))}
    </details>
  );
}

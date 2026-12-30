import { createContext, useContext, useEffect, useRef } from 'react';
import {
  Code2,
  ListChecks,
  Bug,
  TextCursorInput,
  ArrowLeft,
  X,
  CheckCircle2,
  History,
  Star,
  ChevronRight,
  CircleX,
} from 'lucide-react';
import { typeOf } from './bank';
import { isDone } from './store';
export const Context = createContext(null);
export const useApp = () => useContext(Context);
export const pad = (n) => String(n).padStart(2, '0');
export const icons = { 选择: ListChecks, 编程: Code2, 填空: TextCursorInput, 找错: Bug };
export const types = Object.keys(icons);
export function Top({ label, children }) {
  const { back } = useApp();
  return (
    <div className="toolbar">
      <button className="back" onClick={back}>
        <ArrowLeft />
        {label || '返回'}
      </button>
      <div className="row">{children}</div>
    </div>
  );
}
export function Tabs({ items, value, change, name = '分类' }) {
  return (
    <div className="tabs" role="group" aria-label={name}>
      {items.map((x) => (
        <button
          key={x}
          aria-pressed={value === x}
          className={value === x ? 'active' : ''}
          onClick={() => change(x)}
        >
          {x}
        </button>
      ))}
    </div>
  );
}
export function Modal({ title, children, close, wide = false, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      aria-label={title}
      className={(wide ? 'wide ' : '') + className}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
export function StarButton({ id }) {
  const { db, patch, toast } = useApp(),
    on = db.stars.includes(id);
  return (
    <button
      className={'icon ' + (on ? 'gold' : '')}
      title={on ? '取消收藏' : '收藏题目'}
      aria-label={on ? '取消收藏' : '收藏题目'}
      aria-pressed={on}
      onClick={() => {
        patch({ stars: on ? db.stars.filter((x) => x !== id) : [...db.stars, id] });
        toast(on ? '已取消收藏' : '已加入收藏');
      }}
    >
      <Star fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}
export function Status({ id }) {
  const { db } = useApp(),
    h = db.history[id];
  if (!h) return <span className="status">未开始</span>;
  return isDone(h) ? (
    <span className="status ok">
      <CheckCircle2 />
      已掌握
    </span>
  ) : h.help ? (
    <span className="status gold">
      <History />
      待独立完成
    </span>
  ) : (
    <span className="status bad">
      <CircleX />
      需复习
    </span>
  );
}
export function ProblemRows({ list, scope = list }) {
  const { open, db } = useApp();
  return (
    <div className="questions">
      {list.map((p, i) => {
        const kind = typeOf(p),
          Icon = icons[kind];
        return (
          <button
            key={p.id}
            className="qrow"
            onClick={() => open(p.id, scope)}
            style={{ animationDelay: Math.min(i, 5) * 28 + 'ms' }}
          >
            <span className={'tile c' + types.indexOf(kind)}>
              <Icon />
            </span>
            <span className="qname">
              <b>
                {p.title}{' '}
                {db.stars.includes(p.id) && <Star size={13} className="gold" fill="currentColor" />}
              </b>
              <small>
                第 {pad(p.level)} 关 · {kind} · {p.stage}
                {p.optional ? ' · 选做' : ''}
                {p.strictJudge ? ' · 严格判题' : ''}
              </small>
            </span>
            <Status id={p.id} />
            <ChevronRight className="fade" />
          </button>
        );
      })}
    </div>
  );
}
export function Text({ children }) {
  return String(children)
    .split('`')
    .map((s, i) => (i % 2 ? <code key={i}>{s}</code> : s));
}
export function Blank({ children, action }) {
  return (
    <div className="empty">
      <h3>{children}</h3>
      {action}
    </div>
  );
}

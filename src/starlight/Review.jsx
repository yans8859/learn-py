import { useState, useRef } from 'react';
import {
  Search,
  ArrowRight,
  ListFilter,
  ChevronRight,
  Star, Lightbulb,
  Check,
  BookOpen
} from 'lucide-react';
import { CourseHeading } from './CourseHeading';
import { useSky } from './Context';
import { Penguin } from './Penguin';
import { keyOf, topicOf, dueDay, reasons, schedule } from '../v8/learning';
import { read, write } from '../v8/storage';
import { ReviewSummary } from '../v8/Toolkit';
import { todayKey } from '../sharedSettings';
import { Tabs } from '../v7/shared';

const forms = ['待复习', '已掌握', '全部'];
const need = (h) => h && (!h.ok || h.help);
const reasonOf = (s, q) => read(keyOf(s, q.id))?.reason || '';
const levelOf = (q) => q.lv ?? q.level;
const recent = new Map();

function Select({ label, options, value, onChange }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{label}</option>
      {options.map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
}

export function Review({ bank, articles, hist, notes, stars, practice, toBank, typeOf, children }) {
  const { subject, cfg } = useSky();
  const empty = {
    tab: forms[0],
    query: '',
    reason: '',
    kind: '',
    topic: '',
    state: '',
    level: '',
    limit: 20,
    show: false,
  };
  const [f, update] = useState(() => recent.get(subject) || empty);
  const patch = (delta) => {
    const next = { ...f, limit: 20, ...delta };
    recent.set(subject, next);
    update(next);
  };
  const [search, open] = useState(!!f.query);
  const field = useRef(null);
  const [, refresh] = useState(0);
  const day = todayKey();
  const plan = schedule(subject, bank, hist, day);
  const pending = bank.filter((q) => need(hist[q.id]));
  const pendingHelp = pending.filter((q) => hist[q.id].help);
  const name = (q) => articles.find((a) => a.id === topicOf(q))?.title;
  const scope = bank.filter((q) => {
    const h = hist[q.id];
    if (!h) return false;
    const mastered = !need(h) && (h.misses > 0 || h.assisted || h.reviewed);
    return f.tab === forms[0] ? need(h) : f.tab === forms[1] ? mastered : need(h) || mastered;
  });
  const list = scope
    .filter((q) => {
      const h = hist[q.id],
        reason = reasonOf(subject, q);
      if (
        (f.kind && typeOf(q) !== f.kind) ||
        (f.level && f.level !== '第 ' + levelOf(q) + ' 关') ||
        (f.topic && name(q) !== f.topic)
      )
        return false;
      if (f.reason && (reason || '未标注') !== f.reason) return false;
      if (
        f.state &&
        !{
          待独立完成: h.help,
          答错: !h.ok,
          已到期: dueDay(h, read(keyOf(subject, q.id))) <= day,
          已收藏: stars.has(q.id),
          有笔记: notes[q.id],
        }[f.state]
      )
        return false;
      return [q.title, q.prompt, q.stem, q.code, q.tag, name(q), notes[q.id], reason]
        .join(' ')
        .toLowerCase()
        .includes(f.query.trim().toLowerCase());
    })
    .sort(
      (a, b) =>
        Number(!!hist[a.id].help) - Number(!!hist[b.id].help) ||
        hist[b.id].misses - hist[a.id].misses ||
        hist[b.id].date - hist[a.id].date,
    );
  const hasFilter = !!(f.query || f.kind || f.reason || f.state || f.level || f.topic);
  const todayPlan = plan.list.length ? plan.list : pending.slice(0, 5);
  const action = () => practice(todayPlan, 0);
  function item(q, index, rows, scheduled = false) {
    const h = hist[q.id],
      reason = reasonOf(subject, q);
    const due = h && dueDay(h, read(keyOf(subject, q.id)));
    const label = !h ? '未练' : h.help ? '待独立完成' : h.ok ? '已掌握' : '错 ' + h.misses + ' 次';
    return (
      <div className="p-redo-row" key={q.id}>
        <button type="button" onClick={() => practice(rows, index)}>
          <span>
            <b>{q.title}</b>
            <small>
              {scheduled
                ? plan.why[q.id]
                : [name(q), label, due && due <= day ? '已到期' : due?.slice(5) + ' 复习']
                    .filter(Boolean)
                    .join(' · ')}
            </small>
          </span>
          {stars.has(q.id) && <Star fill="currentColor" size={16} aria-label="已收藏" />}
          <ChevronRight size={16} />
        </button>
        {!scheduled && (
          <label className="p-reason">
            <span>{reason || '标注错因'}</span>
            <select
              value={reason}
              aria-label={'修改错因 · ' + q.title}
              onChange={(e) => {
                const key = keyOf(subject, q.id),
                  data = { ...read(key, {}) };
                if (e.target.value) data.reason = e.target.value;
                else delete data.reason;
                if (write(key, data)) refresh((n) => n + 1);
              }}
            >
              <option value="">未标注</option>
              {reasons.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
        )}
      </div>
    );
  }
  return (
    <div className="narrow review-page p-review">
      <CourseHeading title="错题本">
        <button
          type="button"
          className="icon"
          aria-label="搜索错题"
          aria-expanded={search}
          onClick={() => {
            if (search) patch({ query: '' });
            else requestAnimationFrame(() => field.current?.focus());
            open(!search);
          }}
        >
          <Search size={21} />
        </button>
      </CourseHeading>
      {search && (
        <label className="search">
          <Search size={17} />
          <input
            aria-label="搜索错题内容"
            placeholder="题目、错因或笔记"
            type="search"
            ref={field}
            value={f.query}
            onChange={(e) => patch({ query: e.target.value })}
          />
        </label>
      )}
      <Tabs name="复习状态" items={forms} value={f.tab} change={(tab) => patch({ tab, state: '' })} />
      {f.tab === forms[0] && !hasFilter && (
        <>
          {todayPlan.length ? (
            <div className="p-redo-now">
              <div>
                <h2>
                  {plan.list.length
                    ? '今日复习 ' + plan.list.length + ' 题'
                    : '待独立完成 ' + pending.length + ' 题'}
                </h2>
                <p>{plan.list.length ? '优先复习到期和反复答错的题' : '还没到期，也可以提前重练'}</p>
                <button type="button" className="primary" onClick={action}>
                  开始复习 <ArrowRight size={16} />
                </button>
              </div>
              <span aria-hidden="true" className="p-redo-art">
                <i />
                <i />
                <i />
                {cfg.companion ? <Penguin small action="read" /> : <BookOpen size={46} />}
              </span>
            </div>
          ) : (
            <div className="p-clean">
              {cfg.companion && <Penguin action="sleep" small />}
              <h2>{Object.keys(hist).length ? '今天没有待复习的题' : '还没有错题'}</h2>
              <p>{Object.keys(hist).length ? '到复习日再来看看。' : '先做几道题，再按记录安排复习。'}</p>
              <button className="primary" onClick={toBank}>
                去练习 <ArrowRight size={16} />
              </button>
            </div>
          )}
          {plan.list.length > 0 && (
            <div className="p-plan">
              <h3>今日清单</h3>
              {plan.list.map((q, i) => item(q, i, plan.list, true))}
            </div>
          )}
        </>
      )}
      <div className="p-list-head">
        <h3>
          {f.tab} · {list.length} 题
        </h3>
        <button
          type="button"
          className="plain"
          aria-expanded={f.show}
          onClick={() => patch({ show: !f.show })}
        >
          <ListFilter size={17} />
          筛选{hasFilter && <Check size={14} />}
        </button>
      </div>
      {f.show && (
        <div className="p-filters">
          <Select
            label="全部错因"
            options={[...reasons, '未标注']}
            value={f.reason}
            onChange={(reason) => patch({ reason })}
          />
          <Select
            label="全部类型"
            options={[...new Set(bank.map(typeOf))]}
            value={f.kind}
            onChange={(kind) => patch({ kind })}
          />
          <Select
            label="全部关卡"
            options={[...new Set(bank.map((q) => '第 ' + levelOf(q) + ' 关'))]}
            value={f.level}
            onChange={(level) => patch({ level })}
          />
          <Select
            label="全部知识点"
            options={articles.map((a) => a.title)}
            value={f.topic}
            onChange={(topic) => patch({ topic })}
          />
          <Select
            label="全部状态"
            options={['答错', '待独立完成', '已到期', '已收藏', '有笔记']}
            value={f.state}
            onChange={(state) => patch({ state })}
          />
          <button className="soft" onClick={() => patch({ ...empty, tab: f.tab, show: true })}>
            清空筛选
          </button>
        </div>
      )}
      {pendingHelp.length > 0 && f.tab === forms[0] && (
        <p className="p-cue">
          <Lightbulb size={18} />
          待独立完成（{pendingHelp.length}）<small>参考解析后答对</small>
        </p>
      )}
      {list.length > 0 && (
        <button type="button" className="p-link" onClick={() => practice(list, 0)}>
          开始重练（{list.length} 题）
          <ChevronRight size={16} />
        </button>
      )}
      {list.slice(0, f.limit).map((q, i) => item(q, i, list))}
      {!list.length &&
        (hasFilter ? (
          <button type="button" className="p-link" onClick={() => patch({ ...empty, tab: f.tab })}>
            没有匹配的题，清空筛选
          </button>
        ) : f.tab !== forms[0] ? (
          <p>还没有符合这个状态的错题。</p>
        ) : null)}
      {list.length > f.limit && (
        <button className="p-link" onClick={() => patch({ limit: f.limit + 20 })}>
          显示更多
        </button>
      )}
      {(pending.length > 0 || f.tab !== forms[0]) && (
        <p className="p-cue">
          <Lightbulb size={18} />
          独立答对后移入已掌握
        </p>
      )}
      <ReviewSummary {...{ subject, bank, hist, practice }} />
      {children}
    </div>
  );
}

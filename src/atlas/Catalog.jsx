import { useSky } from '../starlight/Context';
import { lastViewed } from '../v8/learning';
import { Penguin } from '../starlight/Penguin';
import { Code2, Sigma } from 'lucide-react';
import { ChevronLeft, ChevronRight, Search, LayoutList } from 'lucide-react';
import { Tabs, Blank, pad } from '../v7/shared';

const SIZE = 20;

// Pagination changes which rows are mounted. Opening a question still passes
// the complete filtered set into the practice view, including off-page items.
export function Catalog(props) {
  const { levels, modes, kinds, all, list, value, change, renderRows, placeholder, clear, side } = props;
  const { subject, cfg } = useSky();
  const previous = side && lastViewed(subject, list);
  const pages = Math.ceil(list.length / SIZE);
  const page = Math.min(Math.max(value.page || 1, 1), Math.max(1, pages));
  const offset = (page - 1) * SIZE;
  function pick(delta) {
    change({ page: 1, ...delta });
  }
  function turn(n) {
    pick({ page: n });
    window.scrollTo(0, 0);
  }
  function chooseLevel(n) {
    pick({ level: n });
    window.scrollTo(0, 0);
  }
  const rows = list.slice(offset, offset + SIZE);
  return (
    <div className={side ? 'catalog catalog-wide' : 'catalog'}>
      {side && (
        <aside className="catalog-index panel">
          <h2>按关卡浏览</h2>
          <button type="button" aria-pressed={!value.level} onClick={() => chooseLevel(0)}>
            <LayoutList size={17} />
            全部关卡 <small>{all.length}</small>
          </button>
          {levels.map((level, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={value.level === i + 1}
              onClick={() => chooseLevel(i + 1)}
            >
              <span>{pad(i + 1)}</span>
              {level.name}
              <small>{all.filter((q) => (q.level ?? q.lv) === i + 1).length}</small>
            </button>
          ))}
        </aside>
      )}
      <section className="panel listbox">
        <div className="filters">
          <label className="search">
            <Search size={17} />
            <input
              type="search"
              aria-label="搜索题目"
              placeholder={placeholder}
              value={value.q}
              onChange={(e) => pick({ q: e.target.value })}
            />
          </label>
          {levels && (
            <select
              className="by-level"
              aria-label="按关卡筛选"
              value={value.level}
              onChange={(e) => pick({ level: +e.target.value })}
            >
              <option value={0}>全部关卡</option>
              {levels.map((_, i) => (
                <option key={i} value={i + 1}>
                  第 {i + 1} 关
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="按状态筛选"
            value={value.mode}
            onChange={(e) => pick({ mode: e.target.value })}
          >
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="catalog-kinds">
          {kinds && (
            <Tabs
              name="按题型筛选"
              items={['全部', ...kinds]}
              value={value.kind}
              change={(kind) => pick({ kind })}
            />
          )}
          <div className="catalog-total">
            <small aria-live="polite">{list.length} 题</small>
            {pages > 1 && (
              <select aria-label="题库页码" value={page} onChange={(e) => turn(+e.target.value)}>
                {Array.from({ length: pages }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} / {pages} 页
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        {previous &&
          page === 1 &&
          !value.q &&
          !value.level &&
          value.mode === '全部状态' &&
          value.kind === '全部' && (
            <button className="p-recent" onClick={() => props.resume(previous)}>
              {cfg.companion && (
                <span className="p-folder" aria-hidden="true">
                  <Penguin small action="idle" still />
                  <i>{subject === 'python' ? <Code2 /> : <Sigma />}</i>
                </span>
              )}
              <span className="p-again">
                <small>上次练到</small>
                <strong>{previous.title}</strong>
                <span>
                  继续 <ChevronRight size={16} />
                </span>
              </span>
            </button>
          )}
        {list.length ? (
          renderRows(rows, offset)
        ) : (
          <Blank
            action={
              <button className="secondary" onClick={clear}>
                清空筛选
              </button>
            }
          >
            没找到符合条件的题目
          </Blank>
        )}
        {pages > 1 && (
          <div className="book-pages">
            <button className="secondary" onClick={() => turn(page - 1)} disabled={page === 1}>
              <ChevronLeft size={16} />
              上一页
            </button>
            <span>
              第 {page} / {pages} 页
            </span>
            <button className="secondary" onClick={() => turn(page + 1)} disabled={page === pages}>
              下一页
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export function ClearDesk({ go }) {
  return (
    <section className="panel empty clear-desk">
      <svg className="rest-bird" viewBox="0 0 180 130" aria-hidden="true">
        <ellipse fill="var(--track)" cx="90" cy="115" rx="79" ry="8" />
        <g fill="#ec942f">
          <ellipse cx="74" cy="110" rx="17" ry="6" transform="rotate(-13 74 110)" />
          <ellipse cx="108" cy="110" rx="17" ry="6" transform="rotate(13 108 110)" />
        </g>
        <path d="M90 17Q125 15 132 65q4 47-40 46T49 68q3-49 41-51" fill="#193960" />
        <path d="M91 46Q74 25 61 48t6 27q-18 34 24 33t22-33q17-16 5-31T91 46" fill="#fff7e9" />
        <g stroke="#162e50" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M68 57q6 8 12 0m20 0q6 8 12 0" />
        </g>
        <path d="M81 63q8-7 18 0-8 9-18 0" fill="#ff9c17" />
        <path d="M57 70Q97 83 121 70q10-1 7 8-32 16-74 1-7-11 3-9" fill="#f45c28" />
        <path d="m120 75 24 9-7 5 2 6-25-14Z" fill="#f45c28" />
        <path d="M53 63q-23 27-18 37 11 3 21-21m73-16q20 26 16 36-8 7-21-17" fill="#193960" />
        <g stroke="var(--dim)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M128 33h7l-7 7h7m7-20h9l-9 9h10M157 5h10l-10 11h11" />
        </g>
      </svg>
      <h2>暂时没有错题</h2>
      <p>答错的题和看过解析才答对的题会收在这里。</p>
      <button type="button" className="secondary" onClick={go}>
        去题库练习
      </button>
    </section>
  );
}

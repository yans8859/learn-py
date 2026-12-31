import { useState, useLayoutEffect, useRef } from 'react';
import { ArrowLeft, Grid3X3, Keyboard, ChevronRight } from 'lucide-react';
import { Modal } from '../v7/shared';
import { FocusToggle } from '../v8/Toolkit';

const labels = { new: '未做', done: '已掌握', wrong: '需复习', pending: '待独立完成' };
const wideScreen = '(min-width: 1050px)';

function Numbers({ rows, at, jump, keys }) {
  const box = useRef(null);
  const [tab, setTab] = useState(at);
  useLayoutEffect(() => {
    setTab(at);
    const grid = box.current;
    const current = grid?.children[at];
    if (current)
      grid.scrollTop = Math.max(0, current.offsetTop - (grid.clientHeight - current.offsetHeight) / 2);
  }, [at]);
  function arrows(e, i) {
    const cols = Number(getComputedStyle(box.current).getPropertyValue('--columns')) || 5;
    const move = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -cols,
      ArrowDown: cols,
      Home: -i,
      End: rows.length - i - 1,
    }[e.key];
    if (move == null) return;
    e.preventDefault();
    const next = Math.min(rows.length - 1, Math.max(0, i + move));
    setTab(next);
    box.current.children[next]?.focus();
  }
  return (
    <div className="question-index">
      <div className="question-grid" role="group" aria-label="按题号跳转" ref={box}>
        {rows.map(({ status, title, id }, i) => (
          <button
            type="button"
            key={id}
            aria-current={i === at ? 'step' : undefined}
            tabIndex={i === tab ? 0 : -1}
            className={status}
            onFocus={() => setTab(i)}
            onKeyDown={(e) => arrows(e, i)}
            aria-label={'第 ' + (i + 1) + ' 题，' + title + '，' + labels[status]}
            title={title + ' · ' + labels[status]}
            onClick={() => jump(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="question-legend">
        <span className="now">当前</span>
        <span className="new">未做</span>
        <span className="done">已掌握</span>
        <span className="wrong">需复习</span>
        <span className="pending">待独立</span>
      </div>
      {keys && (
        <div className="question-keys">
          <span>
            <Keyboard size={16} /> 键盘操作
          </span>
          {keys === 'choice' && (
            <div>
              选择答案{' '}
              <span>
                <kbd>A</kbd> – <kbd>D</kbd>
              </span>
            </div>
          )}
          <div>
            提交或下一题 <kbd>Enter</kbd>
          </div>
        </div>
      )}
    </div>
  );
}

export function QuestionNav(props) {
  const { rows, at, jump, back, course, children, side, keys } = props;
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(() => document.documentElement.classList.contains('v-focused'));
  const single = rows.length === 1;
  const [wide, setWide] = useState(() => matchMedia(wideScreen).matches);
  useLayoutEffect(() => {
    const mq = matchMedia(wideScreen);
    const update = () => {
      setWide(mq.matches);
      if (side && !focus && mq.matches) setOpen(false);
    };
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [side, focus]);
  const grid = (
    <Numbers
      rows={rows}
      at={at}
      keys={keys}
      jump={(n) => {
        setOpen(false);
        if (n !== at) jump(n);
      }}
    />
  );
  const info = (
    <>
      <b>{at + 1}</b> / {rows.length}
      <span className="bar">
        <i style={{ width: (100 * (at + 1)) / rows.length + '%' }} />
      </span>
    </>
  );
  return (
    <>
      <div
        className={'toolbar study-head' + (single ? ' single-question' : '')}
        style={{ '--progress': ((at + 1) * 100) / rows.length + '%' }}
      >
        <button className="back" type="button" onClick={back} aria-label="返回">
          <ArrowLeft />
          <span>返回</span>
        </button>
        <div className="study-course">{course}</div>
        <div className="row">
          {single || (side && wide && !focus) ? (
            <span className="position">{info}</span>
          ) : (
            <button
              type="button"
              className="position"
              onClick={() => setOpen(true)}
              aria-label={'打开答题卡，当前第 ' + (at + 1) + ' 题，共 ' + rows.length + ' 题'}
              title="打开答题卡"
            >
              <Grid3X3 size={16} />
              {info}
            </button>
          )}
          <FocusToggle focus={focus} set={setFocus} />
          {children}
        </div>
      </div>
      {side && wide && !focus && !single && (
        <aside className="question-panel panel">
          <div>
            <h2>答题卡</h2>
            <small>
              {rows.filter((x) => x.status !== 'new').length} / {rows.length} 已做
            </small>
          </div>
          {grid}
        </aside>
      )}
      {open && (
        <Modal title="答题卡" close={() => setOpen(false)}>
          {grid}
        </Modal>
      )}
    </>
  );
}

export function NextQuestion({ next }) {
  return (
    <button type="button" className="subtle skip" onClick={next}>
      跳过
      <ChevronRight size={16} />
    </button>
  );
}

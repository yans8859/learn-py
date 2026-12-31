import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  RefreshCw,
  Undo2, BookOpen,
  ChevronRight
} from 'lucide-react';
import { useSky } from './Context';
import { get, put, flashStack, flashRate, fling } from './model';
import { decks } from './cards';
import { labels, pinKey } from '../v8/learning';
import { read, write } from '../v8/storage';
import { todayKey } from '../sharedSettings';
import { Tex } from '../gaoshu/Tex';
import { Penguin } from './Penguin';
import { Mountain, StarPaper } from './Scenery';
import { Panel } from './Panel';
import { chime } from './Audio';

function CardLandscape() {
  return (
    <span className="p-flash-land" aria-hidden="true">
      <Mountain scene="day" />
      <span className="p-ring-paper">
        <i />
        <b />
        <b />
        <b />
      </span>
      <span className="p-flash-bird">
        <Penguin small action="side" />
      </span>
    </span>
  );
}
export function DailyCards({ articles, onOpen }) {
  const { subject } = useSky();
  const [show, open] = useState(false);
  const [scores, save] = useState(() => get(subject, 'cards', {}));
  const day = todayKey();
  const cards = decks[subject];
  const used = Object.values(scores).filter((s) => s.day === day).length;
  const stack = flashStack(cards, scores, day).slice(0, Math.max(0, 10 - used));
  const [round, start] = useState([]);
  const [preview, all] = useState(false);
  const [seen, setSeen] = useState(0);
  return (
    <>
      <div className="p-daily">
        <div>
          <h2>每日速记</h2>
          <p>
            {stack.length
              ? '今天还有 ' + stack.length + ' 张'
              : used
                ? '今天已看 ' + used + ' 张'
                : '今天没有到期卡片'}
          </p>
          <button
            className="primary"
            type="button"
            onClick={() => {
              all(!stack.length);
              start(stack.length ? stack : cards);
              open(true);
            }}
          >
            {stack.length ? '翻开卡片' : '浏览卡片'} <ArrowRight size={17} />
          </button>
        </div>
        <CardLandscape />
      </div>
      {show && (
        <Flash
          {...{ subject, round, scores, articles, preview, day }}
          close={() => {
            open(false);
            setSeen((x) => x + 1);
          }}
          update={(data) => {
            if (put(subject, 'cards', data)) {
              save(data);
              return true;
            }
            return false;
          }}
          readMore={(id) => {
            open(false);
            onOpen(id);
          }}
        />
      )}
    </>
  );
}
function Walk() {
  return (
    <div className="p-walk" aria-label="企鹅依次经过 1、2、3，虚线表示取不到 4">
      <Mountain scene="day" />
      <div className="p-traveler">
        <Penguin action="side" small flip />
      </div>
      <div className="p-counts">
        {[1, 2, 3, 4].map((k) => (
          <b key={k}>{k}</b>
        ))}
      </div>
    </div>
  );
}
function Flash({ subject, round, scores, articles, day, update, close, preview, readMore }) {
  const { still } = useSky();
  const [at, go] = useState(0),
    [flip, turn] = useState(false);
  const [pins, store] = useState(() => read(pinKey(subject), []));
  const [drag, setDrag] = useState(0),
    [out, slide] = useState(0);
  const dragRef = useRef(null),
    skip = useRef(false),
    timer = useRef(),
    timeline = useRef([]),
    moving = useRef(false);
  const item = round[at],
    card = useRef(null);
  const topic = articles.find((a) => a.id === item?.id);
  const boundary = item?.id === 'for-range';
  const pinned = !!item && pins.includes(item.id);
  function star() {
    if (!item) return;
    const next = pinned ? pins.filter((k) => k !== item.id) : [...pins, item.id];
    if (write(pinKey(subject), next)) {
      store(next);
      window.dispatchEvent(new Event('polar-pin'));
    }
  }
  function swap() {
    if (!item || moving.current || String(window.getSelection()).length) return;
    chime('page');
    turn((x) => !x);
  }
  function next(sign) {
    if (!item || moving.current) return;
    if (!preview) {
      const record = flashRate(scores[item.id], sign > 0, day);
      if (!update({ ...scores, [item.id]: record })) return;
    }
    timeline.current.push({ at, prior: scores });
    chime('page');
    moving.current = true;
    setDrag(0);
    const finish = () => {
      go(at + 1);
      slide(0);
      turn(false);
      moving.current = false;
      requestAnimationFrame(() => {
        if (card.current) card.current.scrollTop = 0;
      });
    };
    if (still) finish();
    else {
      slide(sign);
      timer.current = setTimeout(finish, 220);
    }
  }
  function undo() {
    if (moving.current) return;
    const last = timeline.current.at(-1);
    if (!last || (!preview && !update(last.prior))) return;
    timeline.current.pop();
    go(last.at);
    turn(false);
    slide(0);
    setDrag(0);
    chime('page');
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    function key(e) {
      if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (preview && e.key === 'ArrowLeft') undo();
        else next(e.key === 'ArrowRight' ? 1 : -1);
      }
      if (e.key === 'Backspace' || e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      }
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.target.closest('button') && !e.target.closest('.p-back')) return;
        e.preventDefault();
        swap();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  function down(e) {
    skip.current = false;
    if (
      e.button !== 0 ||
      moving.current ||
      !e.isPrimary ||
      e.target.closest('pre,code,.tex,.p-card-text,[data-select]')
    )
      return;
    dragRef.current = { x: e.clientX, y: e.clientY, time: e.timeStamp, id: e.pointerId, dir: null };
  }
  function move(e) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (!d.dir) {
      if (Math.hypot(dx, dy) < 9) return;
      if (Math.abs(dy) * 1.35 > Math.abs(dx) || String(window.getSelection()).length) {
        dragRef.current = null;
        skip.current = true;
        return;
      }
      d.dir = 'h';
      e.currentTarget.setPointerCapture(e.pointerId);
      skip.current = true;
    }
    setDrag(dx);
  }
  function end(e) {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(0);
    if (!d || d.dir !== 'h' || e.type === 'pointercancel') return;
    const dx = e.clientX - d.x,
      speed = dx / Math.max(1, e.timeStamp - d.time);
    const sign = fling(dx, speed, e.currentTarget.clientWidth);
    if (sign) {
      if (preview && sign === -1) undo();
      else next(sign);
    }
  }
  return (
    <Panel
      title="知识卡片"
      close={close}
      extra="p-deck"
      action={
        item && (
          <button
            type="button"
            aria-label={pinned ? '取消收藏知识点' : '收藏知识点'}
            onClick={star}
            aria-pressed={pinned}
          >
            <Bookmark fill={pinned ? 'currentColor' : 'none'} size={21} />
          </button>
        )
      }
      foot={
        <>
          {item && (
            <div className="p-judge">
              <button
                type="button"
                className="secondary"
                onClick={() => (preview ? undo() : next(-1))}
                disabled={preview && at === 0}
              >
                <ArrowLeft size={17} />
                {preview ? '上一张' : '再复习'}
              </button>
              <button type="button" className="primary" onClick={() => next(1)}>
                {preview ? '下一张' : '已掌握'}
                <ArrowRight size={17} />
              </button>
            </div>
          )}
          <div className="p-card-tools">
            {item && (
              <button onClick={() => readMore(item.id)}>
                <BookOpen size={15} />
                查看知识点
              </button>
            )}
            <button type="button" disabled={!timeline.current.length || !!out} onClick={undo}>
              <Undo2 size={16} />
              撤销
            </button>
          </div>
        </>
      }
    >
      <div className="p-row p-countdown">
        <div className="p-track">
          <i style={{ width: Math.min(1, (at + 1) / round.length) * 100 + '%' }} />
        </div>
        <span>
          {Math.min(at + 1, round.length)} / {round.length}
        </span>
      </div>
      {item ? (
        <div className={'p-stack ' + (out ? 'shifting' : '')} key={item.id}>
          <div className="p-below last" />
          <div className="p-below" />
          <div
            ref={card}
            className={'p-card ' + (drag ? 'dragging' : '')}
            data-side={flip ? 'back' : 'front'}
            role="button"
            tabIndex={0}
            aria-label={flip ? '翻回问题' : '翻面查看答案'}
            aria-pressed={flip}
            onClick={() => {
              if (!skip.current) swap();
              skip.current = false;
            }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            style={{
              '--dx': out ? out * 125 + 'vw' : drag + 'px',
              '--tilt': (out ? out * 16 : Math.max(-13, Math.min(13, drag / 20))) + 'deg',
            }}
          >
            <div className="p-flipper">
              {[false, true].map((back) => (
                <div
                  key={String(back)}
                  aria-hidden={flip !== back}
                  className={'p-face ' + (back ? 'answer-side' : '')}
                >
                  <b className="p-card-kicker">
                    {labels[subject]} · {boundary ? '循环边界' : topic?.title}
                  </b>
                  <div className={'p-card-text ' + (back ? 'p-snug' : '')}>
                    {boundary ? (
                      <>
                        <code>range(1, 4)</code>
                        <br />
                        会生成哪些数？
                      </>
                    ) : (
                      <Tex text={item.ask} />
                    )}
                  </div>
                  {back ? (
                    <div className="p-card-result">
                      {boundary ? (
                        <Walk />
                      ) : (
                        <svg className="p-little-star" viewBox="0 0 60 54">
                          <StarPaper x={30} y={27} r={18} />
                        </svg>
                      )}
                      <div className="p-solution p-card-text">
                        <Tex text={item.answer} />
                      </div>
                      <div className="p-card-note" data-select>
                        <Tex text={item.hint} />
                      </div>
                    </div>
                  ) : (
                    <div className="p-paper-question">?</div>
                  )}
                  <span className="p-turn">
                    <RefreshCw size={16} />
                    {back ? '翻回问题' : '点击翻面'}
                  </span>
                </div>
              ))}
            </div>
            {Math.abs(drag) > 36 && (
              <span className="p-verdict">
                {drag > 0 ? (preview ? '下一张' : '已掌握') : preview ? '上一张' : '再复习'}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="p-finished">
          <Penguin action="good" small />
          <h3>{preview ? '浏览完毕' : '本轮速记完成'}</h3>
          <p>
            {preview
              ? '浏览不影响复习安排。'
              : '共 ' +
                round.length +
                ' 张，已掌握 ' +
                round.filter((q) => scores[q.id]?.level).length +
                ' 张。需要再复习的卡片会在明天出现。'}
          </p>
          <button className="primary" onClick={close}>
            返回知识库 <ChevronRight size={15} />
          </button>
        </div>
      )}
      <div className="p-caption">
        {preview ? '只浏览，不记录自评' : '左滑再复习，右滑已掌握 · 自评不计入答题成绩'}
      </div>
    </Panel>
  );
}

import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronUp, ArrowRight } from 'lucide-react';
import { useSky } from './Context';
import { Mountain, StarPaper } from './Scenery';
import { Penguin } from './Penguin';

export function Panel({
  title,
  children,
  close,
  action,
  banner,
  header = true,
  extra = '',
  foot,
  quiet = false,
  sub,
  screenRef,
}) {
  const ref = useRef();
  useLayoutEffect(() => {
    const el = ref.current,
      prev = document.body.style.overflow;
    const focus = document.activeElement;
    el.showModal();
    document.body.style.overflow = 'hidden';
    if (quiet) window.dispatchEvent(new Event('polar-timer'));
    return () => {
      el.close();
      document.body.style.overflow = prev;
      if (quiet) window.dispatchEvent(new Event('polar-timer'));
      if (focus?.isConnected) focus.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <dialog
      aria-label={title}
      ref={ref}
      className={'p-dialog ' + extra}
      data-no-study={quiet ? 'true' : undefined}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="p-window">
        {header && (
          <div className="p-top">
            <button type="button" className="p-back" aria-label="关闭" onClick={close}>
              <ChevronLeft />
            </button>
            <div>
              <h2>{title}</h2>
              {sub && <small>{sub}</small>}
            </div>
            <div className="p-top-end">{action}</div>
          </div>
        )}
        {banner}
        <div className="p-body" ref={screenRef}>
          {children}
        </div>
        {foot && <div className="p-foot">{foot}</div>}
      </div>
    </dialog>,
    document.body,
  );
}
export function Intro() {
  const { intro, land, still, cfg, quiet } = useSky();
  const [value, set] = useState(0),
    ref = useRef(null);
  useEffect(() => {
    if (!intro) set(0);
  }, [intro]);
  if (!intro || quiet) return null;
  const actual = still ? 0 : value;
  function move(to) {
    const v = ref.current;
    v.scrollTo({
      top: Math.max(0, Math.min(1, to)) * (v.scrollHeight - v.clientHeight),
      behavior: still ? 'instant' : 'smooth',
    });
  }
  function keys(e) {
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'End') {
      e.preventDefault();
      move(e.key === 'End' ? 1 : value + 0.34);
    }
    if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') {
      e.preventDefault();
      move(e.key === 'Home' ? 0 : value - 0.34);
    }
    if (e.key === 'Enter' && !e.target.closest('button')) land();
  }
  return (
    <Panel title="极地星光" close={land} header={false} extra="p-welcome" quiet>
      <div className="p-voyage" onKeyDown={keys}>
        <div
          className="p-journey"
          ref={ref}
          tabIndex={0}
          aria-label="向上滑动或按下方向键穿越，向下滑动可倒放"
          onScroll={(e) => {
            const el = e.currentTarget;
            set(Math.max(0, Math.min(1, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight))));
          }}
        >
          <div className="p-port-stage" style={{ '--arrive': actual }}>
            <div
              className="p-portal"
              style={{
                transform: 'translateY(' + actual * 8 + '%) scale(' + (1 + 0.62 * actual) + ')',
                borderRadius: 50 - 36 * actual + '% / ' + (36 - 23 * actual) + '%',
              }}
            >
              <div
                className="p-horizon"
                style={{ borderRadius: 50 - 35 * actual + '% / ' + (33 - 23 * actual) + '%' }}
              >
                <Mountain scene="day" windowView depth={actual} night={false} />
                {cfg.companion && (
                  <div
                    className="p-passenger"
                    style={{
                      transform:
                        'translate(' +
                        6 * actual +
                        '%,' +
                        10 * actual +
                        '%) scale(' +
                        (1 + 0.16 * actual) +
                        ')',
                    }}
                  >
                    <Penguin back small />
                  </div>
                )}
              </div>
            </div>
            <div className="p-name" style={{ opacity: 1 - Math.min(1, actual * 1.6) }}>
              <h1>企鹅刷题</h1>
              <span>
                <svg viewBox="0 0 42 46">
                  <StarPaper x={21} y={23} />
                </svg>
                极地星光
              </span>
            </div>
          </div>
          <div className="p-travel-height" />
        </div>
        <button className="p-skip" onClick={land}>
          跳过
        </button>
        <div className="p-enter">
          <div aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} className={Math.round(value * 2) === i ? 'on' : ''} />
            ))}
          </div>
          <button
            className="p-link"
            onClick={() => {
              if (value >= 0.66 || still) land();
              else move(1);
            }}
          >
            {value >= 0.66 || still ? (
              <>
                开始学习 <ArrowRight size={18} />
              </>
            ) : (
              <>
                <ChevronUp size={17} />
                上滑探索
              </>
            )}
          </button>
        </div>
      </div>
    </Panel>
  );
}

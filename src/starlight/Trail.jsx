import { useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, List, Star, ArrowRight, ChevronLeft } from 'lucide-react';
import { Panel } from './Panel';
import { Mountain, Pine, Cabin, Sheet, PaperDefs } from './Scenery';
import { Penguin } from './Penguin';
import { useSky } from './Context';
import { labels } from '../v8/learning';
const pad = (n) => String(n).padStart(2, '0');

function Valley({ bridge = false, s = 0, flip = false, through = false }) {
  const { dark } = useSky();
  const id = 'valley' + s;
  const light = dark ? '#31486f' : '#e7effc',
    front = dark ? '#243758' : '#fffefd';
  return (
    <svg
      className={'p-valley ' + (flip ? 'p-reflect' : '')}
      aria-hidden="true"
      viewBox="0 0 360 162"
      preserveAspectRatio="none"
    >
      <defs>
        <PaperDefs id={id} />
        <linearGradient id={id + 'field'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={light} />
          <stop offset=".66" stopColor={front} stopOpacity=".45" />
          <stop offset="1" stopColor={front} stopOpacity="0" />
        </linearGradient>
      </defs>
      <Sheet d="M0 50L39 24L81 46L113 50L182 82L0 97Z" fiber={id} tone={dark ? '#426397' : '#acc7ed'} />
      <path d="M0 51L39 24L84 48L60 42L35 32L15 45Z" fill={front} />
      <Sheet
        d="M0 39Q56 65 123 57Q207 57 286 109L364 84L369 170H0Z"
        tone={front}
        shadow={false}
        edge={false}
      />
      <path d="M0 73Q118 45 223 83Q301 96 370 61V163H0Z" fill={'url(#' + id + 'field)'} />
      {bridge ? (
        <>
          <path
            d="M103 38Q84 58 142 69C258 92 54 101 184 165H237C118 109 315 90 151 64Q95 62 103 38Z"
            fill="#7ea6dc"
            opacity=".61"
          />
          <Pine x={17} y={122} s={0.8} />
          <Pine x={42} y={119} s={0.56} />
          <Pine x={320} y={81} s={0.63} />
          <Pine x={343} y={83} s={0.79} />
          <Cabin x={286} y={101} s={0.82} />
          <g transform="translate(109 113) rotate(-9)" stroke="#445678" fill="none">
            <path d="M0 10 Q31 -16 79 6" strokeWidth="6" />
            <path
              d="M-1 0 Q34 -23 79 -3M2 8V-5M17 1V-13M33 -2V-15M50 -3V-16M66 0V-12M78 5V-8"
              strokeWidth="2.2"
            />
          </g>
          <Sheet d="M0 123Q67 72 146 126T361 97V173H0Z" fiber={id} tone={front} />
        </>
      ) : (
        <>
          {s % 3 === 2 ? (
            <>
              <Pine x={16} y={91} s={0.72} />
              <Pine x={40} y={89} s={0.48} />
            </>
          ) : null}
          {s % 4 === 0 && (
            <g transform="translate(312 100)">
              <path d="M-21 2L-7 -21L15 -19L31 2Z" fill="#d9844b" />
              <path d="M-5 2L15 -19L31 2Z" fill="#efa35a" />
              <path d="M6 2L15 -10L21 2Z" fill="#603952" />
            </g>
          )}
        </>
      )}
    </svg>
  );
}
export function Trail({ levels, current, close, openLevel, subject, goList }) {
  const idx = current?.lv ?? current?.level ?? levels.length;
  const { cfg, scene, weather } = useSky();
  const [active, select] = useState(levels[idx - 1]);
  const [details, expand] = useState(false);
  const viewport = useRef(null),
    markers = useRef([]);
  useLayoutEffect(() => {
    const el = markers.current[idx],
      screen = viewport.current;
    if (el && screen) {
      const position = () => {
        const box = screen.getBoundingClientRect();
        screen.scrollTop += el.getBoundingClientRect().top - box.top - screen.clientHeight * 0.55 + 75;
      };
      position();
      const handle = requestAnimationFrame(position);
      return () => cancelAnimationFrame(handle);
    }
  }, []);
  function key(e, n) {
    const move = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = levels[n - 1 + move];
    if (next) {
      markers.current[next.n].focus();
      select(next);
      expand(false);
    }
  }
  const onPath = active.n === idx && !!current;
  return (
    <Panel
      title="闯关地图"
      sub={labels[subject] + ' · 共 ' + levels.length + ' 关'}
      close={close}
      extra="p-map"
      action={
        <button aria-label="紧凑列表" onClick={goList}>
          <List size={22} />
        </button>
      }
      banner={
        <div className="p-map-top">
          <Mountain scene={scene} weather={weather} panorama lamp={false} />
        </div>
      }
      screenRef={viewport}
      foot={
        <>
          {details && (
            <div className="p-map-summary">
              <h3>
                第 {pad(active.n)} 关 · {active.name}
              </h3>
              <button aria-label="收起预览" className="icon" onClick={() => expand(false)}>
                <ChevronLeft />
              </button>
              <p>{active.desc ?? active.goal ?? active.sub}</p>
              <small>
                {active.req.length} 道必做 · {active.items.length - active.req.length} 道选做 · 已掌握{' '}
                {active.ma} 道必做
              </small>
            </div>
          )}
          <button
            className="primary"
            onClick={() => {
              close();
              openLevel(active.n);
            }}
          >
            {onPath ? '继续' : '进入'}第 {pad(active.n)} 关 <ArrowRight size={19} />
          </button>
        </>
      }
    >
      <div className="p-path">
        {[...levels].reverse().map((l) => {
          const n = l.n,
            even = n % 2 === 0,
            now = n === idx && !!current,
            cleared = l.ma === l.req.length;
          return (
            <div className={'p-pass ' + (even ? 'p-west' : 'p-east')} key={n}>
              {n > 1 && <Valley flip={even} s={n} />}
              {n > 1 && (
                <svg
                  className={'p-trail-prints ' + (even ? 'p-reflect' : '')}
                  viewBox="0 0 360 157"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M65 0C56 105 300 44 293 158"
                    stroke="currentColor"
                    strokeDasharray={cleared ? '' : '3 9'}
                    strokeLinecap="round"
                    fill="none"
                    strokeWidth={cleared ? 3.7 : 2.8}
                  />
                  {n === idx + 1 &&
                    [0, 1, 2, 3].map((i) => (
                      <ellipse
                        key={i}
                        cx={102 + 14 * i}
                        cy={57 + 4 * i + (i % 2) * 5}
                        transform={'rotate(24 ' + (102 + i * 14) + ' ' + (57 + i * 4) + ')'}
                        rx="5"
                        ry="2.3"
                        fill="currentColor"
                      />
                    ))}
                </svg>
              )}
              <button
                className={'p-pass-target ' + (now ? 'p-next ' : '') + (cleared ? 'p-done' : '')}
                ref={(node) => {
                  markers.current[n] = node;
                }}
                type="button"
                aria-pressed={active.n === n}
                aria-label={'预览第 ' + n + ' 关 ' + l.name + '，已掌握 ' + l.ma + ' / ' + l.req.length}
                onClick={() => {
                  select(l);
                  expand(active !== l || !details);
                }}
                onKeyDown={(e) => key(e, n)}
              >
                <span className="p-platform">
                  {now && cfg.companion && <Penguin back small />}
                  {!now && l.starCount > 0 && (
                    <span className="p-rating">
                      {Array.from({ length: l.starCount }, (_, i) => (
                        <Star key={i} fill="#f4bc54" stroke="#c57c2b" strokeWidth="1" size={20} />
                      ))}
                    </span>
                  )}
                  <b>{pad(n)}</b>
                </span>
                <span className="p-pass-title">
                  <b>
                    {l.name}
                    {cleared && <CheckCircle2 size={18} />}
                  </b>
                  <small>
                    {l.ma} / {l.req.length} 题{now && ' · 当前'}
                  </small>
                  {now && (
                    <span className="p-track">
                      <i style={{ width: (l.ma * 100) / l.req.length + '%' }} />
                    </span>
                  )}
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <div className="p-map-base">
        <Valley bridge s={0} />
      </div>
    </Panel>
  );
}

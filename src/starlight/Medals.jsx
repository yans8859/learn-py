import { useId, useState } from 'react';
import { ChevronRight, Info, Lock, MountainSnow, Check } from 'lucide-react';
import { Panel } from './Panel';
import { useSky } from './Context';
import { Sheet, PaperDefs, StarPaper } from './Scenery';
import { Penguin } from './Penguin';
import { get, badgeDefs } from './model';
import { labels } from '../v8/learning';
import { todayKey } from '../sharedSettings';

function Emblem({ which, small = false }) {
  const { cfg } = useSky();
  const id = 'emblem' + useId().replace(/[^a-z0-9]/gi, '');
  const fiber = id + 'grain',
    gold = 'url(#' + id + 'gold)',
    blue = 'url(#' + id + 'navy)';
  const terrain = (
    <>
      <Sheet d="M3 102L39 77L53 84L80 61L113 90L130 83L162 101V158H3Z" tone="#89a8de" fiber={fiber} />
      <Sheet
        d="M1 104L39 76L53 84L80 60L121 93L102 88L81 75L55 98L38 90L11 109Z"
        tone="#f6f8fe"
        fiber={fiber}
      />
      <Sheet
        d="M3 128L31 109L48 113L62 98L81 107L103 91L145 111L168 133V162H0Z"
        tone="#365894"
        fiber={fiber}
      />
      <Sheet d="M-10 132Q34 105 95 109T173 110V197H-10Z" tone="#fbf9ef" fiber={fiber} />
      <Sheet d="M22 152Q61 136 129 142L155 175H0Z" tone="#bcd0eb" fiber={fiber} />
    </>
  );
  return (
    <div className={'p-medal' + (small ? ' mini' : '')} aria-hidden="true">
      <svg viewBox={small ? '0 0 160 160' : '0 -53 160 216'}>
        <defs>
          <PaperDefs id={fiber} />
          <linearGradient id={id + 'gold'} x1="0" y1="0" x2="1" y2=".9">
            <stop stopColor="#b97a31" />
            <stop offset=".18" stopColor="#ffda82" />
            <stop offset=".38" stopColor="#e9ab55" />
            <stop offset=".6" stopColor="#ffe7a9" />
            <stop offset=".82" stopColor="#dda14a" />
            <stop offset="1" stopColor="#bd7a31" />
          </linearGradient>
          <linearGradient id={id + 'navy'} x1=".2" y1="0" x2=".9" y2=".86">
            <stop stopColor="#234b91" />
            <stop offset=".42" stopColor="#355694" />
            <stop offset="1" stopColor="#193672" />
          </linearGradient>
          <clipPath id={id + 'disc'}>
            <circle cx="80" cy="80" r="69" />
          </clipPath>
        </defs>
        {!small && (
          <>
            <Sheet d="M36 -51H124L104 -6H54Z" tone="#152e61" fiber={fiber} />
            <Sheet d="M48 -51H110L96 -4H62Z" tone={blue} fiber={fiber} alpha={0.48} />
            <rect
              x="53"
              y="-11"
              width="54"
              height="21"
              rx="6"
              fill="none"
              stroke={gold}
              strokeWidth="7"
            />
            <Sheet d="M45 -51H106L92 -7H62Z" tone={blue} fiber={fiber} alpha={0.5} />
            <path
              d="M51 -48L65 -10M103 -48L90 -10"
              stroke="#b6cce867"
              strokeWidth=".8"
              strokeDasharray="2 2"
            />
          </>
        )}
        <circle cx="80" cy="82.6" r="76" fill="#9d652b" />
        <circle cx="80" cy="80" r="76.5" fill={gold} stroke="#fff6d7" strokeWidth="1" />
        <circle
          cx="80"
          cy="80"
          r="72"
          fill="none"
          stroke="#fff0c5"
          strokeWidth="1.2"
          strokeDasharray="1 2.5"
        />
        <circle cx="80" cy="80" r="69.5" fill={blue} stroke="#c5914c" strokeWidth="2.5" />
        <circle
          cx="80"
          cy="80"
          r="76"
          fill={'url(#' + fiber + ')'}
          opacity=".57"
          style={{ mixBlendMode: 'soft-light' }}
        />
        <g clipPath={'url(#' + id + 'disc)'}>
          {[0, 2, 5].includes(which) && terrain}
          {which === 0 && (
            <g transform="rotate(9 71 84)">
              <path d="M59 42V120" stroke="#ffe297" strokeWidth="5" />
              <circle cx="59" cy="40" r="5" fill={gold} />
              <Sheet
                d="M62 43Q79 30 96 39Q113 47 126 41L119 56L126 71Q109 79 99 72Q76 65 62 75Z"
                tone="#92bdff"
                fiber={fiber}
              />
              <Sheet d="M75 39L78 67L97 71L91 38Z" tone="#477ed9" fiber={fiber} />
            </g>
          )}
          {which === 1 && (
            <g>
              <path
                d="M34 118Q54 109 81 116T112 112T94 117T120 128"
                stroke="#b3c9ff"
                strokeWidth="2.5"
                fill="none"
              />
              <Sheet
                d="M36 122L48 98Q47 68 80 48Q96 37 124 32Q121 50 104 63L116 61Q100 82 85 84L97 83Q78 100 53 102Z"
                tone={gold}
                fiber={fiber}
              />
              <path d="M35 121Q71 68 118 37" fill="none" stroke="#916126" strokeWidth="2.5" />
              <path d="M52 99L76 89M64 80L66 66M86 63L103 55" stroke="#a77124" strokeWidth="1.5" />
            </g>
          )}
          {which === 2 && (
            <>
              <StarPaper x={105} y={41} r={13} />
              {Array.from({ length: 6 }, (_, i) => (
                <ellipse
                  key={i}
                  cx={90 - i * 6}
                  cy={113 + i * 5}
                  rx={i * 0.25 + 1.5}
                  ry={i * 0.12 + 0.6}
                  transform={'rotate(-22 ' + (90 - i * 6) + ' ' + (113 + i * 5) + ')'}
                  fill="#46609a"
                />
              ))}
            </>
          )}
          {which === 3 && (
            <g transform="rotate(31 80 80)">
              <circle cx="80" cy="80" r="46" fill="none" stroke={gold} strokeWidth="6" />
              <circle
                cx="80"
                cy="80"
                r="38"
                fill="none"
                stroke="#f9cf7c"
                strokeWidth="4"
                strokeDasharray="1 6.95"
              />
              <Sheet d="M80 17L96 80L80 143L64 80Z" tone="#fff2ce" fiber={fiber} />
              <path d="M80 17L96 80H80ZM64 80H80V143Z" fill="#ce8638" />
              <circle cx="80" cy="80" r="7" fill="#345393" stroke={gold} strokeWidth="4" />
            </g>
          )}
          {which === 4 && (
            <g transform="rotate(9 80 80)">
              <Sheet d="M40 43H121V129H40Z" tone="#ceb062" fiber={fiber} />
              <Sheet d="M39 40H118V123H39Z" tone="#fff7d9" fiber={fiber} />
              {[53, 80, 105].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="49" r="5" fill="#233864" />
                  <path d={'M' + x + ' 33V48'} stroke={gold} strokeWidth="7" strokeLinecap="round" />
                </g>
              ))}
              <path
                d="M53 70H102M53 83H89M53 96H77"
                stroke="#607ab0"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path d="M88 104L96 112L114 88" fill="none" stroke="#c48235" strokeWidth="6" />
            </g>
          )}
          {which === 5 && (
            <>
              <path d="M80 60V27" stroke="#ffdd8e" strokeWidth="3.5" />
              <Sheet d="M81 26L108 33L81 44Z" tone="#ed7c4b" fiber={fiber} />
              <StarPaper x={51} y={51} r={9} />
              <StarPaper x={114} y={68} r={6} />
            </>
          )}
          {which !== 2 && <StarPaper x={which === 3 ? 38 : 127} y={which === 3 ? 46 : 66} r={5.5} />}
        </g>
      </svg>
      {which === 2 && <Penguin small back still={small} wear={{ ...cfg, cap: 0, item: 0 }} />}
    </div>
  );
}
export function Medals({ close, calendar, original }) {
  const { subject } = useSky();
  const badges = get(subject, 'badges', {});
  const owned = badgeDefs
    .map((_, i) => i)
    .filter((i) => badges[i])
    .sort((a, b) => badges[b].localeCompare(badges[a]) || b - a);
  const [which, pick] = useState(owned[0] ?? 0);
  const [help, info] = useState(false);
  const locked = badgeDefs.map((_, i) => i).filter((i) => !badges[i]);
  const active = !!badges[which];
  const select = (i) => {
    pick(i);
    info(false);
  };
  return (
    <Panel
      title="我的勋章"
      close={close}
      extra="p-medals"
      action={
        <button aria-label="勋章说明" aria-expanded={help} onClick={() => info(!help)}>
          <Info size={20} />
        </button>
      }
    >
      <div className="p-ribbon-tabs">
        <button
          aria-pressed={active}
          onClick={() => {
            if (owned.length) select(owned[0]);
            else info(true);
          }}
        >
          已获得 {owned.length}
        </button>
        <button
          aria-pressed={!active}
          onClick={() => {
            if (locked.length) select(locked[0]);
            else info(true);
          }}
        >
          待解锁 {locked.length}
        </button>
      </div>
      {help && (
        <p className="p-cue">
          {labels[subject]} ·
          按你的练习进度自动解锁。勋章按科目记录，装扮可以共用。旧记录的日期取现有数据中能确认达成条件的日期。
        </p>
      )}
      <section className="p-trophy">
        <div className="p-medal-art" key={which}>
          <Emblem which={which} />
        </div>
        <h2>{badgeDefs[which][0]}</h2>
        <p>{badgeDefs[which][1]}</p>
        <small>
          {active ? (
            <>
              <Check size={15} />
              获得于 {badges[which]}
            </>
          ) : (
            <>
              <Lock size={14} />
              待解锁
            </>
          )}
        </small>
        <button className="p-link" onClick={() => calendar(badges[which] || todayKey())}>
          查看学习日历 <ChevronRight size={16} />
        </button>
      </section>
      <h3>勋章册</h3>
      <div className="p-book">
        {badgeDefs.map(([title], i) => (
          <button
            key={title}
            className={badges[i] ? '' : 'locked'}
            aria-pressed={i === which}
            aria-label={title + (badges[i] ? '，已获得' : '，待解锁')}
            onClick={() => select(i)}
          >
            <Emblem which={i} small />
            {!badges[i] && <Lock size={16} />}
            <span>{title}</span>
          </button>
        ))}
      </div>
      <button
        className="p-setting"
        onClick={() => {
          close();
          original();
        }}
      >
        <MountainSnow size={20} />
        关卡星级与成就
        <ChevronRight size={17} />
      </button>
    </Panel>
  );
}

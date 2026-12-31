import { useMemo, useState } from 'react';
import {
  Check,
  Lock,
  BookOpen,
  Hand,
  Star,
  RotateCcw,
  Pause,
  Play,
  Repeat,
  ChevronRight,
  Sun,
  Sparkle,
  Shirt,
} from 'lucide-react';
import { useSky } from './Context';
import { get, weatherNames, badgeDefs } from './model';
import { Panel } from './Panel';
import { Penguin } from './Penguin';
import { Mountain } from './Scenery';
import sunset from './sunset';

const slots = [
  ['scarf', '围巾'],
  ['cap', '帽子'],
  ['item', '道具'],
];
const pieces = {
  scarf: [['朱红'], ['冰蓝'], ['极光', 1]],
  cap: [['不戴帽子'], ['雪绒帽', 0], ['纸皇冠', 3]],
  item: [['不带道具'], ['热可可', 0], ['星形别针', 2]],
};
function Accessory({ kind, index }) {
  return (
    <svg
      viewBox="0 0 100 60"
      className="p-item"
      aria-hidden="true"
      style={{ color: ['#e05c40', '#6599d9', '#9381cc'][index] }}
    >
      {kind === 'scarf' ? (
        <g transform="translate(0 3)">
          <path d="M45 22Q61 34 82 22Q99 15 97 28L95 43Q78 39 58 51L41 34" fill="currentColor" />
          <path d="M45 22Q61 34 82 22Q99 15 97 28L95 43Q78 39 58 51L41 34" fill="#101c4944" />
          <path d="M52 22Q67 30 87 33Q94 35 91 39L84 51Q55 47 46 36Z" fill="currentColor" />
          <path d="M51 23Q72 34 91 35" fill="none" stroke="#ffffff73" strokeWidth="1.2" />
          <ellipse cx="33" cy="16" rx="28" ry="12" fill="currentColor" />
          <ellipse
            cx="33"
            cy="16"
            rx="24"
            ry="9"
            fill="#391d351f"
            stroke="#33203970"
            strokeWidth="2.1"
          />
          <path d="M5 15C11 29 57 25 61 13L64 29C61 45 4 46 2 30Z" fill="currentColor" />
          <path d="M4 29C12 40 56 39 64 27L63 32C54 45 6 44 2 31Z" fill="#491b2c35" />
          <path d="M6 16Q25 31 61 15" stroke="#fff5dc77" strokeWidth="1.6" fill="none" />
        </g>
      ) : index === 0 ? (
        <g stroke="#91a1be" strokeWidth="2" fill="none">
          <circle cx="50" cy="30" r="18" />
          <path d="M38 43L62 17" />
        </g>
      ) : kind === 'cap' ? (
        index === 1 ? (
          <g>
            <circle cx="50" cy="10" r="8" fill="#fffaf3" stroke="#ccdae5" />
            <path d="M22 44Q24 13 50 12Q77 12 78 44Z" fill="#3761a3" />
            <path d="M28 40Q34 18 50 13Q43 31 44 44Z" fill="#6597cb" />
            <path d="M21 37Q47 44 79 37L81 49Q45 56 20 49Z" fill="#f9f5ea" stroke="#e5d9ca" />
          </g>
        ) : (
          <g>
            <path d="M23 47L18 15L38 26L50 5L63 26L82 15L77 47Q50 56 23 47Z" fill="#f2b543" />
            <path d="M19 15L50 46L51 5L38 26Z" fill="#ffe598" />
            <path d="M24 43Q50 50 77 43" fill="none" stroke="#8f5418" strokeWidth="2" />
          </g>
        )
      ) : index === 1 ? (
        <g>
          <path d="M66 20Q95 21 75 38H65" fill="none" stroke="#cc732a" strokeWidth="6" />
          <path d="M26 18H72L67 47Q48 56 31 47Z" fill="#eca447" />
          <ellipse cx="49" cy="18" rx="23" ry="6" fill="#643f2e" stroke="#f9d199" strokeWidth="2" />
          <path d="M42 11Q38 7 42 3M53 11Q49 7 53 2" fill="none" stroke="#A6B4CA" strokeWidth="3" />
        </g>
      ) : (
        <g>
          <path d="M50 4L58 21L79 23L64 36L68 55L50 45L33 55L36 36L21 23L42 21Z" fill="#f1b350" />
          <path d="M50 4V31L21 23L42 21ZM50 31L68 55L64 36L79 23Z" fill="#ffe9aa" />
        </g>
      )}
    </svg>
  );
}
export function Toggle({ label, value, onChange, icon: Icon, desc }) {
  return (
    <div className="p-setting">
      {Icon && <Icon size={20} />}
      <div>
        <b>{label}</b>
        {desc && <small>{desc}</small>}
      </div>
      <button
        className="p-toggle"
        role="switch"
        type="button"
        aria-label={label}
        aria-checked={value}
        onClick={() => onChange(!value)}
      >
        <i />
      </button>
    </div>
  );
}
export function Pick({ label, value, onChange, options, icon: Icon }) {
  return (
    <label className="p-setting p-select">
      {Icon && <Icon size={20} />}
      <b>{label}</b>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
      <ChevronRight size={17} />
    </label>
  );
}
export function Wardrobe({ close }) {
  const { cfg, patch, still, low, scene } = useSky();
  const [draft, set] = useState({ ...cfg });
  const [kind, tab] = useState('scarf');
  const [mode, act] = useState('idle'),
    [token, tick] = useState(0);
  const [paused, pause] = useState(false);
  const earned = useMemo(
    () => Object.assign({}, ...['python', 'gaoshu', 'gaoshu2'].map((s) => get(s, 'badges', {}))),
    [],
  );
  const locked = (k, n) => pieces[k][n][1] != null && !earned[pieces[k][n][1]];
  const blocked = slots.find(([k]) => locked(k, draft[k]));
  const wear = (d) => set((prev) => ({ ...prev, ...d }));
  function save() {
    if (blocked) return;
    const { scarf, cap, item, companion, eggs, scene } = draft;
    patch({ scarf, cap, item, companion, eggs, scene });
    close();
  }
  const play = (a) => {
    act(a);
    tick((n) => n + 1);
    pause(false);
  };
  const s = draft.scene === 'auto' ? 'sunset' : draft.scene;
  return (
    <Panel
      title="企鹅装扮"
      extra="p-dressing"
      close={close}
      quiet
      action={
        <button disabled={!!blocked} onClick={save}>
          保存
        </button>
      }
    >
      <div className="p-mirror">
        {s === 'sunset' ? (
          <img src={sunset} alt="" draggable={false} />
        ) : (
          <Mountain cabin scene={s} weather={s === 'night' ? 'aurora' : 'clear'} lamp={false} />
        )}
        <Penguin
          action={mode}
          token={token}
          paused={paused}
          wear={draft}
          full
          onEnd={() => act('idle')}
          label="装扮预览"
          hidden={false}
        />
        <button className="p-greet" aria-label="预览挥手" onClick={() => play('wave')} />
      </div>
      <div className="p-show">
        <button aria-pressed={mode === 'auto'} onClick={() => play(mode === 'auto' ? 'idle' : 'auto')}>
          <Repeat size={16} />
          {mode === 'auto' ? '结束演示' : '自动演示'}
        </button>
        <button disabled={still} onClick={() => pause(!paused)}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
          {paused ? '恢复' : '暂停'}
        </button>
      </div>
      <div className="p-moves">
        {[
          ['wave', '打招呼', Hand],
          ['book', '读书', BookOpen],
          ['star', '接星星', Star],
        ].map(([v, t, Icon]) => (
          <button key={v} aria-pressed={mode === v} onClick={() => play(v)}>
            <Icon size={17} />
            {t}
          </button>
        ))}
      </div>
      {still && <small className="p-tip">当前已减少动态效果，动作以静态姿势展示。</small>}
      <div className="p-row">
        <h3>我的装扮</h3>
        <button className="p-link" onClick={() => wear({ scarf: 0, cap: 0, item: 0 })}>
          <RotateCcw size={15} />
          恢复初始
        </button>
      </div>
      <div className="p-tabs" role="group" aria-label="装扮类型">
        {slots.map(([k, label]) => (
          <button key={k} aria-pressed={kind === k} onClick={() => tab(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className="p-garments">
        {pieces[kind].map(([name, mark], i) => (
          <button
            key={name}
            className="p-tile"
            aria-pressed={draft[kind] === i}
            aria-label={name + (locked(kind, i) ? '，预览，' + badgeDefs[mark][1] + '后解锁' : '')}
            onClick={() => wear({ [kind]: i })}
          >
            <Accessory kind={kind} index={i} />
            <span>{name}</span>
            {locked(kind, i) ? (
              <Lock size={15} className="p-lock" />
            ) : (
              draft[kind] === i && <Check size={14} />
            )}
          </button>
        ))}
      </div>
      {blocked && (
        <p className="p-lock-info" role="status">
          {pieces[blocked[0]][draft[blocked[0]]][0]}正在试穿，
          {badgeDefs[pieces[blocked[0]][draft[blocked[0]]][1]][1]}后可保存。
        </p>
      )}
      <Pick
        label="场景"
        icon={Sun}
        options={weatherNames}
        value={draft.scene}
        onChange={(scene) => wear({ scene })}
      />
      <Toggle
        label="学习陪伴"
        icon={Shirt}
        value={draft.companion}
        onChange={(companion) => wear({ companion })}
      />
      <Toggle label="隐藏彩蛋" icon={Sparkle} value={draft.eggs} onChange={(eggs) => wear({ eggs })} />
      <div className="p-row p-outfit-actions">
        <button className="secondary" onClick={close}>
          取消
        </button>
        <button className="primary" disabled={!!blocked} onClick={save}>
          保存装扮
        </button>
      </div>
    </Panel>
  );
}

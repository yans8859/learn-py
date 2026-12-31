import { useRef, useState } from 'react';
import {
  Sun,
  Blocks,
  Book,
  Moon,
  Check,
  ChevronRight,
  Folder,
  Volume2,
  Music,
  Wind,
  BatteryCharging,
  CloudSun,
  Pause,
  Shirt,
  Sparkles,
  Cake,
  Eye,
} from 'lucide-react';
import { Tabs } from '../v7/shared';
import { ReadingPrefs } from '../v8/Toolkit';
import { Backup } from '../v8/Backup';
import { labels } from '../v8/learning';
import { Panel } from '../starlight/Panel';
import { useSky } from '../starlight/Context';
import { Landscape } from '../starlight/Scenery';
import { Toggle, Pick, Wardrobe } from '../starlight/Wardrobe';
import { PenguinMark } from '../starlight/Marks';
import { tracks, strength, weatherNames, isBirthday } from '../starlight/model';

const subjects = Object.keys(labels);
const themes = [
  ['clear', '清爽', Sun],
  ['blocks', '积木', Blocks],
  ['paper', '纸墨', Book],
  ['night', '极光', Moon],
];
const light = [
  ['auto', '自动', 'dawn'],
  ['day', '日间', 'day'],
  ['night', '夜间', 'night'],
];
function Level({ name, value, change }) {
  return (
    <label className="p-volume">
      {name}
      <input
        type="range"
        aria-label={name}
        min="0"
        max="100"
        value={value}
        onChange={(e) => change(+e.target.value)}
      />
      <span>{value}%</span>
    </label>
  );
}
function Birthday() {
  const { cfg, patch } = useSky();
  const [md, set] = useState(cfg.birthday);
  const valid = isBirthday(md);
  return (
    <details className="p-birthday">
      <summary>
        <Cake size={19} />
        生日彩蛋<span>{cfg.birthday ? cfg.birthday.replace('-', ' 月 ') + ' 日' : '未设置'}</span>
        <ChevronRight size={16} />
      </summary>
      <p>自愿填写月日，仅在本机使用。留空或清除即可关闭。</p>
      <div className="p-row">
        <input
          aria-label="生日月日"
          type="text"
          inputMode="numeric"
          maxLength={5}
          placeholder="月-日"
          value={md}
          onChange={(e) =>
            set(
              e.target.value
                .replace(/[^0-9]/g, '')
                .slice(0, 4)
                .replace(/^(\d{2})(\d)/, '$1-$2'),
            )
          }
        />
        <button
          className="secondary"
          onClick={() => {
            patch({ birthday: '' });
            set('');
          }}
        >
          清除
        </button>
        <button className="primary" disabled={!valid} onClick={() => patch({ birthday: md })}>
          保存月日
        </button>
      </div>
      {md.length === 5 && !valid && <small role="alert">请填写有效的月日，如 03-15。</small>}
    </details>
  );
}
export function StudyPreferences({ subject, settings, patch, onSubjectChange, close, children }) {
  const { cfg, patch: save, reduce, preview } = useSky();
  const [coat, show] = useState(false);
  const backup = useRef(null);
  const jump = () => {
    backup.current?.focus({ preventScroll: true });
    backup.current?.scrollIntoView({ block: 'start' });
  };
  const motion = (n) => {
    save({ intensity: n });
    patch({ motion: n ? 'auto' : 'off' });
  };
  const toggle = (key, label, icon, desc) => (
    <Toggle {...{ label, icon, desc }} value={cfg[key]} onChange={(v) => save({ [key]: v })} />
  );
  return (
    <Panel
      title="学习设置"
      close={close}
      extra="p-preferences"
      action={<button onClick={close}>完成</button>}
    >
      <div className="p-options">
        <h3>外观</h3>
        <div className="p-garments p-theme-cards">
          {light.map(([k, name, s]) => (
            <button
              type="button"
              className="p-tile"
              key={k}
              aria-pressed={cfg.light === k}
              onClick={() => save({ light: k })}
            >
              <Landscape preview={s} interactive={false} />
              <span>{name}</span>
              {cfg.light === k && <Check size={14} />}
            </button>
          ))}
        </div>
        <div className="p-setting p-prefline">
          <b>界面主题</b>
          <div className="swatches">
            {themes.map(([id, label, Icon]) => (
              <button
                type="button"
                key={id}
                aria-pressed={id === settings.theme}
                onClick={() => {
                  patch({ theme: id });
                  if (id === 'night') save({ light: 'night' });
                  else if (settings.theme === 'night') save({ light: 'day' });
                }}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-setting p-prefline">
          <b>学习科目</b>
          <Tabs
            items={Object.values(labels)}
            value={labels[subject]}
            name="学习科目"
            change={(n) => onSubjectChange(subjects.find((s) => labels[s] === n))}
          />
        </div>
        <details className="p-fonts">
          <summary>
            阅读字号 <span>题干、解析与代码</span>
            <ChevronRight size={17} />
          </summary>
          <ReadingPrefs />
          <h4>Python 编辑器字号</h4>
          <Tabs
            items={['14', '15', '16', '18', '20']}
            value={String(settings.font)}
            name="代码编辑器字号"
            change={(s) => patch({ font: Number(s) })}
          />
        </details>
        <div className="p-setting p-goal-setup">
          <b>每日目标</b>
          <Tabs
            items={['3 题', '5 题', '10 题', '15 题', '20 题']}
            value={settings.goal + ' 题'}
            name="每日目标"
            change={(s) => patch({ goal: parseInt(s, 10) })}
          />
        </div>
        <small className="p-tip">每天合计三科练过的不同题目。</small>
        <h3>声音与动效</h3>
        {toggle('fx', '操作音效', Volume2)}
        {cfg.fx && (
          <Level name="音效音量" value={cfg.fxVolume} change={(fxVolume) => save({ fxVolume })} />
        )}
        {toggle('ambience', '环境音', Music, cfg.ambience ? undefined : tracks[cfg.track])}
        {cfg.ambience && (
          <>
            <Pick
              label="选择环境音"
              options={tracks}
              value={cfg.track}
              onChange={(track) => save({ track })}
            />
            <Level name="环境音量" value={cfg.volume} change={(volume) => save({ volume })} />
          </>
        )}
        <Pick
          icon={Wind}
          label="动效强度"
          options={strength}
          value={settings.motion === 'off' ? 0 : cfg.intensity}
          onChange={(n) => motion(+n)}
        />
        {reduce && <p className="p-tip">系统已减少动态效果，当前使用静态反馈。</p>}
        {toggle('weather', '自动天气', CloudSun)}
        <Pick
          label="固定场景"
          icon={Sun}
          value={cfg.scene}
          options={weatherNames}
          onChange={(scene) => save({ scene })}
        />
        {toggle('power', '省电模式', BatteryCharging)}
        {toggle('paused', '暂停动效', Pause)}
        <button className="p-setting" onClick={() => show(true)}>
          <PenguinMark />
          <b>企鹅装扮</b>
          <ChevronRight size={18} />
        </button>
        {toggle('companion', '学习陪伴', Shirt)}
        {toggle('eggs', '隐藏彩蛋', Sparkles)}
        <Birthday />
        <button className="p-setting" onClick={preview}>
          <Eye size={20} />
          <b>重看舷窗启动</b>
          <ChevronRight size={18} />
        </button>
        <button className="p-setting" onClick={jump}>
          <Folder size={20} />
          <b>进度与备份</b>
          <ChevronRight size={18} />
        </button>
        <div tabIndex={-1} className="preferences-backup" ref={backup}>
          <Backup subject={subject} />
        </div>
        <details className="about review-rules">
          <summary>
            复习安排
            <ChevronRight size={18} />
          </summary>
          <p>
            答错当天重练，参考完整解析后答对的题次日独立重做。独立答对后，默认在 3、7、14、30
            天后复习，每轮最多推荐 5 题。当天只推进一次。
          </p>
        </details>
        {children}
        {subject !== 'python' && <p className="p-edition">企鹅刷题 V9 · 极地星光</p>}
      </div>
      {coat && <Wardrobe close={() => show(false)} />}
    </Panel>
  );
}

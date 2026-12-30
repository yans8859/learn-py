import { useRef } from 'react';
import { Sun, Blocks, Book, Moon, ArrowDown } from 'lucide-react';
import { Modal, Tabs } from '../v7/shared';
import { ReadingPrefs } from '../v8/Toolkit';
import { Backup } from '../v8/Backup';
import { labels } from '../v8/learning';

const subjects = ['python', 'gaoshu', 'gaoshu2'];
const themes = [
  ['clear', '清爽', Sun],
  ['blocks', '积木', Blocks],
  ['paper', '纸墨', Book],
  ['night', '极光', Moon],
];

export function StudyPreferences({ subject, settings, patch, onSubjectChange, close, children }) {
  const backup = useRef(null);
  const jump = () => {
    backup.current?.focus({ preventScroll: true });
    backup.current?.scrollIntoView({ block: 'start' });
  };
  return (
    <Modal title="学习设置" close={close} className="study-preferences">
      <div className="preferences-grid">
        <div>
          <div className="preference-title">
            <h3>学习科目</h3>
            <button type="button" onClick={jump}>
              进度与备份
              <ArrowDown size={14} />
            </button>
          </div>
          <Tabs
            items={subjects.map((s) => labels[s])}
            value={labels[subject]}
            name="学习科目"
            change={(name) => onSubjectChange(subjects.find((s) => labels[s] === name))}
          />
          <h3>每日目标</h3>
          <Tabs
            items={['3 题', '5 题', '10 题', '15 题', '20 题']}
            value={settings.goal + ' 题'}
            name="每日目标"
            change={(s) => patch({ goal: parseInt(s, 10) })}
          />
          <p>三科答题数合并计算。</p>
          <h3>界面主题</h3>
          <div className="swatches">
            {themes.map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                aria-pressed={settings.theme === id}
                className={'theme-' + id + (settings.theme === id ? ' chosen' : '')}
                onClick={() => patch({ theme: id })}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>
          <div className="prefmotion">
            <div>
              <h3>动态效果</h3>
              <small>开启后跟随系统的减弱动态效果设置。</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="动态效果"
              aria-checked={settings.motion !== 'off'}
              className="switch"
              onClick={() => patch({ motion: settings.motion === 'off' ? 'auto' : 'off' })}
            >
              <span />
            </button>
          </div>
        </div>
        <div>
          <ReadingPrefs />
          <h3>Python 编辑器字号</h3>
          <Tabs
            items={['14', '15', '16', '18', '20']}
            value={String(settings.font)}
            name="代码编辑器字号"
            change={(s) => patch({ font: Number(s) })}
          />
          <div tabIndex={-1} className="preferences-backup" ref={backup}>
            <Backup subject={subject} />
          </div>
        </div>
      </div>
      <details className="about review-rules">
        <summary>复习安排</summary>
        <p>
          错题当天重练，参考解析后答对的题次日重做。独立答对后，按 3、7、14、30 天的间隔复习，每轮最多推荐
          5 题。同一天多次答对只推进一次。
        </p>
      </details>
      {children}
    </Modal>
  );
}

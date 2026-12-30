import { useRef } from 'react';
import {
  BookOpen,
  Compass,
  LayoutGrid,
  NotebookTabs,
  SquareTerminal,
  PenLine,
  Timer,
  Moon,
  Sun,
  Settings,
} from 'lucide-react';
import { Bird } from '../v7/Art';
import { labels } from '../v8/learning';
import { read, write } from '../v8/storage';

const common = [
  ['home', '学习地图', Compass],
  ['bank', '题库', LayoutGrid],
  ['knowledge', '知识库', BookOpen],
  ['review', '错题本', NotebookTabs],
];

export function Header(props) {
  const { subject, current, navigate, review, exam, running, theme, setTheme, settings, children } =
    props;
  const dayTheme = useRef(read('lastDayTheme', 'clear'));
  const night = theme === 'night';
  function changeLight() {
    if (night) {
      setTheme(['clear', 'paper', 'blocks'].includes(dayTheme.current) ? dayTheme.current : 'clear');
    } else {
      dayTheme.current = theme;
      write('lastDayTheme', theme);
      setTheme('night');
    }
  }
  if (props.immersive) return children;
  const entries = [
    ...common,
    subject === 'python' ? ['lab', '实验室', SquareTerminal] : ['written', '大题练习', PenLine],
  ];
  const links = entries.map(([id, label, Icon]) => (
    <button
      key={id}
      type="button"
      aria-current={current === id ? 'page' : undefined}
      onClick={() => navigate(id)}
    >
      <Icon aria-hidden="true" />
      <span>{label}</span>
      {id === 'review' && review > 0 && <i aria-label={review + ' 题待复习'} />}
    </button>
  ));
  const toggleLabel = night ? '切换到浅色' : '切换到深色';
  return (
    <>
      <header className="topbar">
        <div className="wrap">
          <button
            type="button"
            className="brand"
            onClick={() => navigate('home')}
            aria-label="企鹅刷题，返回学习地图"
          >
            <Bird />
            企鹅刷题
          </button>
          <nav aria-label="主导航">{links}</nav>
          <div className="tools">
            <button
              type="button"
              className={'examtop' + (running ? ' running' : '')}
              onClick={exam}
              aria-current={current === 'exam' ? 'page' : undefined}
            >
              <Timer aria-hidden="true" />
              <span>{running ? '续考' : '模拟考'}</span>
            </button>
            <button
              type="button"
              className="icon"
              onClick={changeLight}
              aria-label={toggleLabel}
              title={toggleLabel}
            >
              {night ? <Sun /> : <Moon />}
            </button>
            <button type="button" className="icon" aria-label="设置" title="设置" onClick={settings}>
              <Settings />
            </button>
          </div>
        </div>
      </header>
      {children}
      <nav className="mobile" aria-label={labels[subject] + ' 主导航'}>
        {links}
      </nav>
    </>
  );
}

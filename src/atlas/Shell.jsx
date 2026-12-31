import { useSky } from '../starlight/Context';
import { PenguinMark } from '../starlight/Marks';
import {
  BookOpen,
  Compass,
  LayoutGrid,
  NotebookTabs,
  SquareTerminal,
  PenLine,
  Clock3,
  Search,
  Moon,
  Sun,
  Settings,
} from 'lucide-react';
import { labels } from '../v8/learning';

const common = [
  ['home', '学习地图', Compass],
  ['bank', '题库', LayoutGrid],
  ['knowledge', '知识库', BookOpen],
  ['review', '错题本', NotebookTabs],
];

export function Header(props) {
  const { subject, current, navigate, review, exam, running, theme, setTheme, settings, children } =
    props;
  const { dark: night, patch } = useSky();
  function changeLight() {
    patch({ light: night ? 'day' : 'night' });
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
            <PenguinMark />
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
              <Clock3 aria-hidden="true" />
              <span>{running ? '续考' : '模拟考'}</span>
            </button>
            <button
              className="icon p-search"
              aria-label="搜索题目或知识点"
              aria-keyshortcuts="Control+k Meta+k"
              onClick={() => window.dispatchEvent(new Event('open-search'))}
            >
              <Search />
            </button>
            <button
              type="button"
              className="icon p-light"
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

import { Dashboard } from '../v8/Hub';
import { Bookmarks, BookmarkToggle, ReviewSummary } from '../v8/Toolkit';
import { useState, useEffect } from 'react';
import {
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Repeat2,
  Braces,
  Code2,
  BookOpen,
  Terminal,
  Target,
  Layers,
  Boxes,
  Trophy,
  Search,
  ArrowUpRight,
  GraduationCap,
  Play,
} from 'lucide-react';
import { bank, required, LEVELS, PATTERNS, typeOf } from './bank';
import { today, isDone, redo } from './store';
import { useApp, Tabs, ProblemRows, types, Top, pad, Text, Blank, Modal } from './shared';
import {
  SUMMARY_SECTIONS as sections,
  summaryShortTitle,
  summaryGroupOf,
  SUMMARY_CATEGORIES as categories,
} from './summary';
import { Star, MountainSnow, Snowflake, Gem, Rocket } from 'lucide-react';
import { awards, starsFor } from './goals';
import { Catalog, ClearDesk } from '../atlas/Catalog';
import { Snippet } from './editor';
const motifs = [Terminal, Repeat2, Braces, Target, Layers, Code2, Boxes, GraduationCap, Trophy];
const names = [
  '输入输出与分支',
  '循环与累加器',
  '数字、列表与字符串',
  '计数、最值与判断',
  '综合练习',
  '高效的考试写法',
  '方法、集合与字典',
  '进阶综合',
  '判题实战',
];
const subs = [
  '读写数据与条件判断',
  '用循环处理重复任务',
  '下标与切片',
  '从数据中找规律',
  '函数与二维遍历',
  '推导式与格式化',
  '集合运算与数据配对',
  '递归、文件和异常处理',
  '期末题型与严格判题',
];
const levels = LEVELS.map((l, i) => ({
  ...l,
  name: names[i],
  sub: subs[i],
  Icon: motifs[i],
  items: bank.filter((p) => p.level === l.level),
  req: required.filter((p) => p.level === l.level),
}));
const doneCount = (items, d) => items.filter((p) => isDone(d.history[p.id])).length;
export function Home() {
  const { db, go, open, pattern, setFilters, patch, onSubjectChange, gaoshuToday, settings } = useApp();
  const [medals, showMedals] = useState(false);
  function goto(filter) {
    setFilters({ mode: filter, q: '', kind: '全部', level: 0 });
    go('bank');
  }
  return (
    <>
      <Dashboard
        subject="python"
        onSubjectChange={onSubjectChange}
        articles={PATTERNS}
        bank={bank}
        hist={db.history}
        settings={settings}
        days={Object.fromEntries(Object.entries(db.days).map(([d, list]) => [d, list.length]))}
        goal={db.goal}
        count={(db.days[today()]?.length || 0) + gaoshuToday}
        medals={() => showMedals(true)}
        practice={(list, i = 0) => open(list[i].id, list)}
        special={() => go('training')}
        openArticle={pattern}
        levels={levels}
        stage={(lv) => (lv <= 4 ? '基础篇' : lv < 9 ? '进阶篇' : '实战篇')}
        compact={db.mapList}
        setCompact={(mapList) => patch({ mapList })}
        openLevel={(lv) => go('level/' + lv)}
        wrong={() => go('review')}
        notes={db.notes}
        stars={db.stars}
        openNotes={() => goto('有笔记')}
        openStars={() => goto('已收藏')}
        exam={() => go(db.exam ? 'test' : 'exam')}
        examRunning={!!db.exam}
        examHint={db.exam ? '考试计时中' : '25 单选 + 5 编程 · 交卷看解析'}
      />
      {medals && <MedalRoom close={() => showMedals(false)} />}
    </>
  );
}
function MedalRoom({ close }) {
  const { db } = useApp();
  const items = awards(db);
  return (
    <Modal title="我的勋章" close={close}>
      <div className="medalIntro">
        <div className="starset">
          {[1, 2, 3].map((n) => (
            <Star className="earned" size={20} key={n} fill="currentColor" />
          ))}
        </div>
        <p>
          每关独立完成三分之一、三分之二和全部题目时，各点亮一颗星。当前共获得{' '}
          <b>{levels.reduce((s, l) => s + starsFor(doneCount(l.req, db), l.req.length), 0)} / 27</b>{' '}
          颗星。
        </p>
      </div>
      <div className="awardGrid">
        {items.map(([name, note, current, max], i) => {
          const Icon = [Rocket, Snowflake, Terminal, MountainSnow, Gem, Trophy][i];
          return (
            <div key={name} className={current >= max ? 'unlocked' : ''}>
              <span>
                <Icon />
              </span>
              <b>{name}</b>
              <small>{note}</small>
              <em>{current >= max ? '已点亮' : current + ' / ' + max}</em>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
function Weaknesses({ scope }) {
  const { open } = useApp();
  const groups = PATTERNS.map((p) => ({ ...p, qs: scope.filter((q) => q.patternId === p.id) }))
    .filter((p) => p.qs.length)
    .sort((a, b) => b.qs.length - a.qs.length);
  return (
    <div className="focusgroups">
      <b>
        <Target />
        薄弱知识点
      </b>
      {groups.slice(0, 3).map((g) => (
        <button className="soft" key={g.id} onClick={() => open(g.qs[0].id, g.qs)}>
          {g.title} · {g.qs.length} 题 <ArrowRight size={14} />
        </button>
      ))}
    </div>
  );
}
export function Library({ level, review }) {
  const { db, filters, setFilters, open, go, pattern, perGroup } = useApp();
  const l = levels[level - 1],
    scope = l ? l.items : review ? bank.filter((p) => redo(db.history[p.id])) : bank;
  const group = review ? 'review' : String(level);
  const [local, setLocal] = useState(
    perGroup.current[group] || { mode: '全部状态', q: '', kind: '全部', level: 0 },
  );
  useEffect(() => {
    if (level || review) perGroup.current[group] = local;
  }, [local]);
  const [f, update] = level || review ? [local, setLocal] : [filters, setFilters];
  const change = (v) => update((prev) => ({ ...prev, ...v }));
  const modes = review
    ? ['全部状态', '需复习', '待独立完成']
    : ['全部状态', '未开始', '已掌握', '需复习', '待独立完成', '已收藏', '有笔记'];
  const list = scope.filter((p) => {
    const h = db.history[p.id];
    return (
      (!f.level || p.level === f.level) &&
      (f.kind === '全部' || typeOf(p) === f.kind) &&
      (f.mode === '全部状态' ||
        {
          未开始: !h,
          已掌握: isDone(h),
          需复习: h && !h.ok,
          待独立完成: h?.help,
          已收藏: db.stars.includes(p.id),
          有笔记: db.notes[p.id],
        }[f.mode]) &&
      [p.title, p.prompt, p.code, p.tag, db.notes[p.id]]
        .join(' ')
        .toLowerCase()
        .includes(f.q.trim().toLowerCase())
    );
  });
  if (review) list.sort((a, b) => db.history[b.id].date - db.history[a.id].date);
  const next = list.find((p) => !isDone(db.history[p.id])) || list[0];
  const patterns = l ? PATTERNS.filter((p) => p.level === level) : [];
  return (
    <div className={'narrow library ' + (l ? 'levelpage' : review ? 'review-page' : 'catalog-page')}>
      {l && <Top label="返回地图" />}
      <div className="pageTitle">
        <div>
          {l && <span className="eyebrow">第 {pad(level)} 关</span>}
          <h1>{l ? l.name : review ? '错题本' : 'Python 题库'}</h1>
          <p>
            {l
              ? l.desc
              : review
                ? '独立答对后自动移出'
                : levels.length +
                  ' 关 · ' +
                  required.length +
                  ' 道必做 · ' +
                  (bank.length - required.length) +
                  ' 道选做'}
          </p>
        </div>
        {next && (
          <button className="primary" onClick={() => open(next.id, list)}>
            <Play size={16} fill="currentColor" />
            {review ? '开始复习' : l ? '练习本关' : '开始练习'}
          </button>
        )}
      </div>
      {review && (
        <ReviewSummary
          subject="python"
          bank={bank}
          hist={db.history}
          practice={(l) => open(l[0].id, l)}
        />
      )}
      {l && (
        <div className="chips">
          <span>
            <BookOpen size={16} /> 刷前预习
          </span>
          {patterns.map((p) => (
            <button key={p.id} onClick={() => pattern(p.id)}>
              {p.title}
            </button>
          ))}
        </div>
      )}
      {review && scope.length > 0 && <Weaknesses scope={scope} />}
      {review && !scope.length ? (
        <ClearDesk go={() => go('bank')} />
      ) : (
        <Catalog
          levels={l ? null : levels}
          modes={modes}
          kinds={types}
          list={list}
          all={scope}
          value={f}
          change={change}
          placeholder={l ? '搜索本关题目' : '搜索题目、代码或笔记'}
          clear={() => change({ mode: '全部状态', level: 0, q: '', kind: '全部', page: 1 })}
          side={!review && !l}
          renderRows={(rows) => <ProblemRows list={rows} scope={list} />}
        />
      )}
    </div>
  );
}
export function Knowledge() {
  const { pattern, db, perGroup } = useApp(),
    saved = perGroup.current.knowledge || {},
    [term, set] = useState(saved.term || ''),
    [mode, switcher] = useState(saved.mode || '速记'),
    [tab, choose] = useState(saved.tab || '全部'),
    [level, pick] = useState(saved.level || 0),
    [expanded, expand] = useState(saved.expanded || []);
  const labels = ['全部', '基础', '考试', '进阶', '识读', '避坑'];
  useEffect(() => {
    perGroup.current.knowledge = { term, mode, tab, level, expanded };
  }, [term, mode, tab, level, expanded]);
  const toggle = (id, on) => expand((x) => (on ? [...new Set([...x, id])] : x.filter((e) => e !== id)));
  const contains = (s) => s.toLowerCase().includes(term.trim().toLowerCase());
  const list = sections.filter(
    (s) =>
      (tab === '全部' || summaryGroupOf(s.title) === categories.find((x) => x.label === tab)?.key) &&
      contains(
        [
          s.title,
          ...s.points,
          ...PATTERNS.filter((p) => s.patternIds.includes(p.id)).map((p) => p.title),
        ].join(' '),
      ),
  );
  return (
    <div className="narrow">
      <div className="pageTitle">
        <div>
          <h1>Python 知识库</h1>
          <p>
            {sections.length} 篇速记 · {PATTERNS.length} 个知识点详解
          </p>
        </div>
        <label className="search">
          <Search />
          <input
            type="search"
            value={term}
            aria-label="搜索知识点或语法"
            placeholder="搜索知识点或语法"
            onChange={(e) => set(e.target.value)}
          />
        </label>
      </div>
      <Bookmarks subject="python" articles={PATTERNS} open={pattern} />
      <div className="kinds">
        {['速记', '知识点'].map((m, i) => (
          <button key={m} onClick={() => switcher(m)} aria-pressed={mode === m}>
            {i ? <Layers /> : <BookOpen />}
            {m}
            <small>{i ? PATTERNS.length : sections.length}</small>
          </button>
        ))}
      </div>
      {mode === '速记' ? (
        <>
          <div className="kfilters">
            <Tabs
              items={labels}
              value={labels[categories.findIndex((c) => c.label === tab)]}
              change={(x) => choose(categories[labels.indexOf(x)].label)}
            />
          </div>
          <div className="articles panel">
            {list.map((s) => (
              <details
                className="article"
                key={s.title}
                open={expanded.includes(s.title)}
                onToggle={(e) => toggle(s.title, e.currentTarget.open)}
              >
                <summary>
                  <span className="article-no">{pad(sections.indexOf(s) + 1)}</span>
                  <span>{summaryShortTitle(s.title)}</span>
                  <small>{labels[categories.findIndex((c) => c.key === summaryGroupOf(s.title))]}</small>
                  <ChevronDown />
                </summary>
                <ul>
                  {s.points.map((x, i) => (
                    <li key={i}>
                      <Text>{x}</Text>
                    </li>
                  ))}
                </ul>
                <div className="chips">
                  {s.patternIds.map((id) => (
                    <button key={id} onClick={() => pattern(id)}>
                      {PATTERNS.find((p) => p.id === id)?.title}
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              </details>
            ))}
          </div>
          {!list.length && <Blank>没有匹配的速记</Blank>}
          {term && (
            <button className="plain marked" onClick={() => switcher('知识点')}>
              在知识点中搜索 <ArrowRight />
            </button>
          )}
        </>
      ) : (
        <>
          <div className="indexfilter">
            <span>按关卡浏览</span>
            <select aria-label="按关卡浏览" value={level} onChange={(e) => pick(+e.target.value)}>
              <option value="0">全部关卡</option>
              {levels.map((l) => (
                <option key={l.level} value={l.level}>
                  {pad(l.level)} · {l.name}
                </option>
              ))}
            </select>
          </div>
          {levels.map((l) => {
            const items = PATTERNS.filter(
              (p) =>
                p.level === l.level &&
                (!level || p.level === level) &&
                contains([p.title, p.oneLiner, p.code, p.pitfall, p.examCode].join(' ')),
            );
            if (!items.length) return null;
            return (
              <div className="panel topic" key={l.level}>
                <h3>
                  <l.Icon /> {pad(l.level)}　{l.name}
                </h3>
                {items.map((p) => {
                  const group = bank.filter((q) => q.patternId === p.id);
                  return (
                    <button key={p.id} onClick={() => pattern(p.id)}>
                      <span>{p.title}</span>
                      <small>
                        {doneCount(group, db)} / {group.length} 题
                      </small>
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
            );
          })}
          <div className="noTopic">
            <Blank
              action={
                <button
                  className="secondary"
                  onClick={() => {
                    pick(0);
                    set('');
                  }}
                >
                  清空筛选
                </button>
              }
            >
              没有匹配的知识点
            </Blank>
          </div>
        </>
      )}
    </div>
  );
}
export function Pattern({ id, close }) {
  const p = PATTERNS.find((p) => p.id === id),
    { open, route } = useApp();
  const [code, setCode] = useState('原理版'),
    related = bank.filter((q) => q.patternId === id);
  return (
    <Modal title={p.title} close={close} wide>
      <BookmarkToggle subject="python" id={id} />
      <p>{p.oneLiner}</p>
      {p.examCode && <Tabs items={['原理版', '考试版']} value={code} change={setCode} />}
      <Snippet code={code === '考试版' ? p.examCode : p.code} />
      {code === '考试版' && <p>{p.compressNote}</p>}
      <h3>{p.example}</h3>
      <ol>
        {p.steps.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ol>
      <div className="hint">{p.pitfall}</div>
      {related.length > 0 && route !== 'practice' && (
        <button
          className="secondary"
          onClick={() => {
            close();
            open(related[0].id, related);
          }}
        >
          练习相关题目 · {related.length} 题 <ArrowRight />
        </button>
      )}
    </Modal>
  );
}

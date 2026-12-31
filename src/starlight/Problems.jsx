import { explainSteps } from './model';
import { Flag, Bookmark, Lightbulb, ArrowRight } from 'lucide-react';
import { Tex } from '../gaoshu/Tex';
import { useSky } from './Context';
import { decks } from './cards';

// Flags are independent of answers. Toggling a flag must never submit an answer.
export function FlagQuestion({ id, sheet, change }) {
  const marked = sheet.marked || [],
    active = marked.includes(id);
  function toggle() {
    if (Date.now() >= sheet.until) return;
    change({ ...sheet, marked: active ? marked.filter((k) => k !== id) : [...marked, id] });
  }
  return (
    <button
      type="button"
      className="p-flag"
      aria-pressed={active}
      aria-label={active ? '取消标记' : '标记本题'}
      onClick={toggle}
    >
      <Flag size={17} fill={active ? 'currentColor' : 'none'} />
      {active ? '已标记' : '标记'}
    </button>
  );
}
export function FlagSummary({ sheet, ids }) {
  const numbers = ids.flatMap((id, i) => (sheet.marked?.includes(id) ? [i + 1] : []));
  if (!numbers.length) return null;
  return (
    <p className="p-flags">
      <Flag size={16} />
      已标记第 {numbers.join('、')} 题。交卷前可以返回检查。
    </p>
  );
}

function approach(q, article, card) {
  const trap = article?.body
    .split('\n')
    .find((l) =>
      /^\*\*(易错点?|易混|注意|大坑|坑|陷阱|提醒|别忘|小心|易错提醒|常见错误)\*\*/.test(l.trim()),
    )
    ?.replace(/^\*\*.+?\*\*[：:]\s*/, '');
  if (q.kp === 'partial' && /偏导/.test(q.title))
    return '先看清对哪个变量求导。对一个自变量求偏导时，其余自变量按常数处理。';
  if (trap) return trap;
  if (card?.hint) return card.hint;
  return q.kind === 'fill'
    ? '代回题目检查符号、定义域和题目要求的答案形式。'
    : '对照题设检查计算结果，尤其注意条件、符号和取值范围。';
}
export function Steps({ q, article, starred, toggle, bank, practice, children }) {
  const { subject } = useSky();
  const card = decks[subject].find((a) => a.id === q.kp);
  const lines = explainSteps(q.explain);
  const related = bank.filter((x) => x.kp === q.kp && x.id !== q.id);
  return (
    <div className="p-steps solution">
      <div className="p-step-title">
        <h2>分步解析</h2>
        <button type="button" aria-pressed={starred} onClick={toggle}>
          <Bookmark size={18} fill={starred ? 'currentColor' : 'none'} />
          {starred ? '已收藏解析' : '收藏解析'}
        </button>
      </div>
      <ol>
        {lines.map((line, i) => (
          <li key={i}>
            <div>
              <Tex
                text={line.replace(/：$/, '')}
                className={/^\s*\$[^$]+\$[。.]?$/.test(line) ? 'p-formula-line' : ''}
              />
            </div>
          </li>
        ))}
      </ol>
      <div className="p-pitfall">
        <Lightbulb size={22} />
        <div>
          <b>易错点</b>
          <Tex text={approach(q, article, card)} />
        </div>
      </div>
      <div className="p-step-buttons">
        {children}
        {related.length > 0 && (
          <button type="button" className="p-link" onClick={() => practice(related.map((x) => x.id))}>
            同类练习 <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

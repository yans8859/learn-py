import { Reader } from '../starlight/Penguin';
import { useLayoutEffect, useState, type ReactNode } from 'react';
import { BookOpen, Check, ChevronRight, Eye, RotateCcw, Star, NotebookPen } from 'lucide-react';
import { Paper, usePage, blankPage, hasInk } from '../v8/Paper';
import { logAnswer } from '../v8/learning';
import { QuestionNav } from '../atlas/QuestionNav';
import { Reflection, HintSteps } from '../v8/Toolkit';
import type { Course } from './course';
import type { Q } from './data/types';
import { STATUS_LABEL, type Status } from './store';
import { Tex } from './Tex';

const PASS = 8;

export interface ScoreDraft {
  revealed: boolean;
  checked: boolean[];
  submitted: number | null;
  seenFirst: boolean;
  hasLost: number[];
}

interface Props {
  course: Course;
  q: Q;
  rows: { id: string; title: string; status: Status }[];
  jump: (index: number) => void;
  index: number;
  total: number;
  isLast: boolean;
  status: Status;
  starred: boolean;
  note: string;
  articleTitle?: string;
  onBack: () => void;
  onNext: () => void;
  onToggleStar: () => void;
  noteEditor: ReactNode;
  onEditNote: () => void;
  scoring: Map<number, ScoreDraft>;
  onOpenArticle: () => void;
  onPractice: (ids: string[]) => void;
  onRecord: (correct: boolean, answer: string, viewedSolution: boolean) => void;
}

export function BigPractice(p: Props) {
  const { q } = p;
  const subject = p.course.subject;
  const [draft, setDraft] = usePage(
    'paper:' + subject + ':' + q.id,
    'penguin.big.' + subject + '.' + q.id,
  );
  const saved = p.scoring.get(p.index);
  const [hasLost, setLost] = useState<number[]>(saved?.hasLost ?? []);
  const [mist, setMist] = useState(false);
  const [revealed, setRevealed] = useState(saved?.revealed ?? false);
  const [checked, setChecked] = useState<boolean[]>(
    () => saved?.checked ?? (q.steps ?? []).map(() => false),
  );
  const [submitted, setSubmitted] = useState<number | null>(saved?.submitted ?? null);
  // 没写就看解析、或看完解析重做：这次做对只算待独立完成（与错题本规则一致）
  const [seenFirst, setSeenFirst] = useState(saved?.seenFirst ?? false);
  // 在同一份题单里切换时，保留自评进度和已查看解析的标记。
  useLayoutEffect(() => {
    p.scoring.set(p.index, { revealed, checked, submitted, seenFirst, hasLost });
  }, [p.index, p.scoring, revealed, checked, submitted, seenFirst, hasLost]);
  const steps = q.steps ?? [];
  const score = steps.reduce((s, st, i) => s + (checked[i] ? st.points : 0), 0);
  const hasWork = hasInk(draft);
  function reveal() {
    if (!hasWork) setSeenFirst(true);
    setRevealed(true);
  }
  function submitScore() {
    if (submitted !== null) return;
    setSubmitted(score);
    const lost = steps.flatMap((_, i) => (checked[i] ? [] : [i + 1]));
    setLost(lost);
    void logAnswer(subject, q.id, '自评 ' + score + '/10', score >= PASS, seenFirst, { lost, draft });

    p.onRecord(score >= PASS, `自评 ${score}/10`, seenFirst);
  }
  function redo() {
    // 清空重写；这次已经看过解析，做对算待独立完成
    setDraft(blankPage());
    setLost([]);
    setMist(false);
    setChecked(steps.map(() => false));
    setRevealed(false);
    setSubmitted(null);
    setSeenFirst(true);
    window.scrollTo(0, 0);
  }
  return (
    <div className={'narrow pb-24 math-big ' + (revealed ? 'v-side' : '')}>
      <QuestionNav course={p.course.label} back={p.onBack} rows={p.rows} jump={p.jump} at={p.index}>
        <button
          type="button"
          className={'icon' + (p.note ? ' marked' : '')}
          aria-label="题目笔记"
          title="题目笔记"
          onClick={p.onEditNote}
        >
          <NotebookPen />
        </button>
        <button
          type="button"
          aria-label={p.starred ? '取消收藏' : '收藏'}
          aria-pressed={p.starred}
          onClick={p.onToggleStar}
          className={`icon ${p.starred ? 'gold' : ''}`}
        >
          <Star fill={p.starred ? 'currentColor' : 'none'} />
        </button>
      </QuestionNav>

      <section className="panel statement big-prompt">
        <div className="qmeta">
          <span>第 {q.lv} 关 · 10 分</span>
          <em>{q.src}</em>
        </div>
        <h1>{q.title}</h1>
        {(p.status !== 'new' || seenFirst) && (
          <div className="mb-1 flex items-center gap-2 text-xs">
            <span
              className={`rounded-full px-2 py-0.5 ${
                p.status === 'done'
                  ? 'bg-[var(--good)]/20 text-[var(--good)]'
                  : p.status === 'wrong'
                    ? 'bg-[var(--bad)]/20 text-[var(--bad)]'
                    : p.status === 'pending'
                      ? 'bg-[var(--gold)]/20 text-[var(--gold)]'
                      : 'bg-[var(--surface2)] text-[var(--dim)]'
              }`}
            >
              {STATUS_LABEL[p.status]}
            </span>
            {seenFirst && submitted === null && (
              <span className="text-[var(--gold)]">已看解析 · 做对算待独立完成</span>
            )}
          </div>
        )}
        <div className="overflow-x-auto leading-relaxed" style={{ fontSize: 'var(--gs-font, 15px)' }}>
          <Tex text={q.stem} />
        </div>
        <p className="big-how">写出解题过程，完成后按步骤自评。{PASS} 分及以上通过。</p>
        {!revealed && (
          <HintSteps
            q={q}
            article={p.course.articles.find((a) => a.id === q.kp)}
            onReveal={() => {
              setSeenFirst(true);
              reveal();
            }}
          />
        )}
        {p.noteEditor}
      </section>

      <section className="panel statement big-work">
        {revealed && <h2>我的作答</h2>}
        <Paper page={draft} update={setDraft} locked={revealed} stem={q.stem} />
        {revealed && submitted === null && !hasWork && <small>本次未作答，记为参考解析。</small>}
      </section>

      {revealed && (
        <section className="panel statement big-solution">
          <h2 className="big-sol-title">分步标准解答 · 逐项自评</h2>
          <div className="solution">
            <Tex text={q.explain} />
          </div>
          <div className="big-steps">
            {steps.map((st, i) => (
              <label key={i} className={`big-step ${checked[i] ? 'got' : ''}`}>
                <input
                  type="checkbox"
                  checked={!!checked[i]}
                  disabled={submitted !== null}
                  aria-label={`第 ${i + 1} 步得分点，${st.points} 分`}
                  onChange={(e) =>
                    setChecked((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))
                  }
                />
                <span className="big-step-body">
                  <span className="big-step-head">
                    第 {i + 1} 步 <em>{st.points} 分</em>
                    {checked[i] && <Check size={15} />}
                  </span>
                  <span className="block overflow-x-auto">
                    <Tex text={st.text} />
                  </span>
                </span>
              </label>
            ))}
          </div>
          <div className="big-score" role="status">
            自评 <b>{score}</b> / 10 分
            <span>
              {score >= PASS
                ? '达到过线分'
                : score >= 5
                  ? '半对，提交后进错题本'
                  : '还没拿下，提交后进错题本'}
            </span>
          </div>
          <div className="p-assist">
            <span>按步骤核对得分</span>
            <Reader subject={subject} id={q.id} />
          </div>
          <p className="big-final">
            最终结论：
            <Tex text={String(q.answer)} />
          </p>
          {p.articleTitle && (
            <button type="button" onClick={p.onOpenArticle} className="soft mt-2">
              <BookOpen size={14} /> 知识点：{p.articleTitle}
            </button>
          )}
        </section>
      )}

      {submitted !== null && (
        <div className={`pop hint ${submitted >= PASS ? 'ok' : 'bad'}`} role="status">
          {submitted >= PASS
            ? seenFirst
              ? `自评 ${submitted}/10，过线。这次看过解析，记为待独立完成——之后不看解析独立写对才从错题本移出。`
              : `自评 ${submitted}/10，整道拿下。`
            : `自评 ${submitted}/10，没过线，已进错题本。看清丢分的那一步，重做一遍或之后回来独立写。`}
        </div>
      )}

      {submitted !== null && (
        <section className="panel statement big-note">
          {hasLost.length > 0 && <p>本次失分在第 {hasLost.join('、')} 步</p>}
          <Reflection
            subject={subject}
            bank={p.course.bank}
            q={q}
            correct={submitted >= PASS}
            help={seenFirst}
            onPractice={(list: Q[]) => p.onPractice(list.map((x) => x.id))}
          />
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-20 pb-safe big-actions">
        <div className="wrap flex gap-2 pb-3">
          {!revealed ? (
            <button type="button" disabled={!draft} onClick={reveal} className="primary flex-1">
              <Eye size={16} /> {hasWork ? '写完了，对照解析自评' : '直接看解析（记为参考）'}
            </button>
          ) : submitted === null ? (
            <button type="button" onClick={submitScore} className="primary flex-1">
              <Check size={16} /> 提交自评（{score}/10）
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  if (mist) redo();
                  else setMist(true);
                }}
                className="secondary"
              >
                <RotateCcw size={16} /> {mist ? '确认重做' : '清空重做'}
              </button>
              <button type="button" onClick={p.onNext} className="primary flex-1">
                {p.isLast ? '完成，返回' : '下一题'} <ChevronRight size={17} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

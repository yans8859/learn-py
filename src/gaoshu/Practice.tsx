import { Steps } from '../starlight/Problems';
import { Reader } from '../starlight/Penguin';
import { logAnswer, touch } from '../v8/learning';
import { QuestionNav, NextQuestion } from '../atlas/QuestionNav';
import { HintSteps, MathKeys, Reflection } from '../v8/Toolkit';
import { warnStorage } from '../v8/storage';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Check, ChevronRight, Eye, RotateCcw, Star, X, NotebookPen } from 'lucide-react';
// Static build: note field limit matches the space version's action field.
const FIELDS = {
  setGaoshuFavorite: { note: { maxLength: 2000 } },
  setGaoshu2Favorite: { note: { maxLength: 2000 } },
};
import type { Course } from './course';
import { gradeFill } from './grade';
import { KIND_LABEL, STATUS_LABEL, type State, type Status } from './store';
import { Tex } from './Tex';
import { BigPractice, type ScoreDraft } from './BigPractice';

interface Props {
  course: Course;
  ids: string[];
  start: number;
  state: State;
  status: Map<string, Status>;
  onPractice: (ids: string[]) => void;
  onBack: () => void;
  onOpenArticle: (id: string) => void;
}

export function Practice({
  course,
  ids,
  start,
  state,
  status,
  onPractice,
  onBack,
  onOpenArticle,
}: Props) {
  const queryClient = useQueryClient();
  const [index, setIndex] = useState(start);
  const [selected, setSelected] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [showExplain, setShowExplain] = useState(false);
  const [viewed, setViewed] = useState(false);
  const [noteDraft, setNoteDraft] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const scoring = useRef(new Map<number, ScoreDraft>());
  const pending = useRef(
    new Map<number, { choice: number | null; text: string; seen: boolean; note: string | null }>(),
  );

  const q = course.byId.get(ids[index] ?? '');
  const fav = state.favorites.find((f) => f.problemId === q?.id);
  const article = course.articles.find((a) => a.id === q?.kp);

  function chooseQuestion(at: number) {
    if (at === index || !ids[at]) return;
    if (result === null || noteDraft !== null) {
      pending.current.set(index, {
        choice: result === null ? selected : null,
        text: result === null ? input : '',
        seen: result === null && viewed,
        note: noteDraft,
      });
    } else pending.current.delete(index);
    setIndex(at);
    window.scrollTo(0, 0);
  }
  useLayoutEffect(() => {
    if (q) touch(course.subject, q.id);
    const entry = pending.current.get(index);
    setSelected(entry?.choice ?? null);
    setInput(entry?.text ?? '');
    setViewed(entry?.seen ?? false);
    setResult(null);
    setShowExplain(false);
    setNoteDraft(entry?.note ?? null);
    setShake(false);
  }, [index]);
  useEffect(() => {
    if (result === null) return;
    const raf = requestAnimationFrame(() =>
      feedback.current?.scrollIntoView({
        block: 'nearest',
        behavior:
          document.documentElement.dataset.motion === 'off' ||
          matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
      }),
    );
    return () => cancelAnimationFrame(raf);
  }, [result]);
  useEffect(() => {
    if (!q || q.kind === 'big') return;
    function keydown(e: KeyboardEvent) {
      const el = e.target;
      if (
        !(el instanceof HTMLElement) ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.repeat ||
        e.isComposing ||
        document.querySelector('dialog[open]') ||
        el.closest('textarea,input,[contenteditable],select')
      )
        return;
      if (result === null && q?.options && q.kind !== 'fill' && /^[abcd1-4]$/i.test(e.key)) {
        const pos = /^\d$/.test(e.key) ? Number(e.key) - 1 : 'ABCD'.indexOf(e.key.toUpperCase());
        if (pos < q.options.length) {
          e.preventDefault();
          if (el !== document.body && !el.closest('.opt')) el.blur();
          setSelected(pos);
        }
      }
      if (e.key === 'Enter' && (!el.closest('button,summary') || el.closest('.opt.selected'))) {
        e.preventDefault();
        if (result === null) submit();
        else if (index + 1 < ids.length) chooseQuestion(index + 1);
        else onBack();
      }
    }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  });

  const record = useMutation({
    mutationFn: (args: Parameters<Course['recordAttempt']>[0]) => course.recordAttempt(args),
    onError: () => {
      warnStorage('本次作答未同步，已保留在本机历史。请检查连接后重试。');
      void queryClient.invalidateQueries({ queryKey: [course.queryKey] });
    },
  });
  const saveFav = useMutation({
    mutationFn: (args: Parameters<Course['setFavorite']>[0]) => course.setFavorite(args),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [course.queryKey] }),
    onError: () => warnStorage('笔记或收藏保存失败，请重试。'),
  });

  const correctText = useMemo(() => {
    if (!q) return '';
    if (q.kind === 'fill') return String(q.answer);
    return q.options?.[Number(q.answer)] ?? '';
  }, [q]);

  if (!q) {
    return (
      <div className="narrow py-10 text-center text-sm text-[var(--dim)]">
        没有题目了。
        <button type="button" className="ml-2 text-[var(--accent)]" onClick={onBack}>
          返回
        </button>
      </div>
    );
  }

  const st = status.get(q.id) ?? 'new';
  const isLast = index >= ids.length - 1;

  const qq = q;
  function recordAttempt(correct: boolean, answerText: string, viewedSolution: boolean) {
    const attempt = {
      problemId: qq.id,
      problemTitle: qq.title,
      kind: qq.kind,
      correct,
      answer: answerText,
      viewedSolution,
      createdAt: new Date().toISOString(),
    };
    queryClient.setQueryData<State>([course.queryKey], (old) =>
      old ? { ...old, attempts: [...old.attempts, attempt] } : old,
    );
    record.mutate({
      problemId: qq.id,
      problemTitle: qq.title,
      kind: qq.kind,
      correct,
      answer: answerText,
      viewedSolution,
    });
  }

  function editNote() {
    setNoteDraft(noteDraft ?? fav?.note ?? '');
    requestAnimationFrame(() => {
      const field = document.querySelector<HTMLInputElement>('.study-note input');
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: 'center' });
    });
  }
  const noteEditor = (
    <div className="study-note">
      {noteDraft === null ? (
        fav?.note && (
          <button type="button" onClick={editNote}>
            <NotebookPen size={15} />
            {fav.note}
          </button>
        )
      ) : (
        <div className="flex gap-2">
          <input
            {...(course.subject === 'gaoshu2'
              ? FIELDS.setGaoshu2Favorite.note
              : FIELDS.setGaoshuFavorite.note)}
            aria-label="笔记"
            value={noteDraft}
            maxLength={2000}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="记一句自己的提醒"
            className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="button"
            className="primary shrink-0 px-3"
            onClick={() => {
              saveFav.mutate({ problemId: q.id, starred: fav?.starred ?? false, note: noteDraft });
              setNoteDraft(null);
            }}
          >
            保存
          </button>
          <button
            type="button"
            className="icon"
            aria-label="取消编辑笔记"
            onClick={() => setNoteDraft(null)}
          >
            <X />
          </button>
        </div>
      )}
    </div>
  );

  const entries = ids.map((id) => ({
    id,
    title: course.byId.get(id)?.title ?? id,
    status: status.get(id) ?? 'new',
  }));
  if (q.kind === 'big') {
    return (
      <BigPractice
        onPractice={onPractice}
        rows={entries}
        jump={chooseQuestion}
        key={q.id}
        course={course}
        q={q}
        index={index}
        total={ids.length}
        isLast={isLast}
        status={st}
        starred={!!fav?.starred}
        note={fav?.note ?? ''}
        articleTitle={article?.title}
        onBack={onBack}
        onNext={() => (isLast ? onBack() : chooseQuestion(index + 1))}
        onToggleStar={() =>
          saveFav.mutate({ problemId: q.id, starred: !fav?.starred, note: fav?.note ?? '' })
        }
        onEditNote={editNote}
        noteEditor={noteEditor}
        scoring={scoring.current}
        onOpenArticle={() => article && onOpenArticle(article.id)}
        onRecord={recordAttempt}
      />
    );
  }

  function submit() {
    if (!q || result !== null) return;
    let correct = false;
    let answerText = '';
    if (q.kind === 'fill') {
      if (!input.trim()) return;
      correct = gradeFill(input, String(q.answer), q.accept);
      answerText = input.trim();
    } else {
      if (selected === null) return;
      correct = selected === q.answer;
      answerText = 'ABCD'[selected] ?? '';
    }
    setResult(correct);
    setShowExplain(true);
    if (!correct) {
      setShake(true);
      setTimeout(() => setShake(false), 260);
    }
    void logAnswer(
      course.subject,
      q.id,
      answerText + (q.options && selected != null ? ' · ' + q.options[selected] : ''),
      correct,
      viewed,
    );
    recordAttempt(correct, answerText, viewed);
  }

  function retry() {
    // 看过解析后重做：这次做对算「待独立完成」，错题本里还要独立做对才移出
    setResult(null);
    setSelected(null);
    setInput('');
    setShowExplain(false);
    setViewed(true);
    inputRef.current?.focus();
  }

  return (
    <div className="narrow math-quiz study-board">
      <QuestionNav
        rows={entries}
        jump={chooseQuestion}
        back={onBack}
        course={course.label}
        at={index}
        keys={q.kind === 'fill' ? 'fill' : 'choice'}
        side
      >
        <button
          type="button"
          className={'icon' + (fav?.note ? ' marked' : '')}
          aria-label="题目笔记"
          title="题目笔记"
          onClick={editNote}
        >
          <NotebookPen />
        </button>
        <button
          type="button"
          aria-label={fav?.starred ? '取消收藏' : '收藏'}
          aria-pressed={!!fav?.starred}
          onClick={() =>
            saveFav.mutate({ problemId: q.id, starred: !fav?.starred, note: fav?.note ?? '' })
          }
          className={`icon ${fav?.starred ? 'gold' : ''}`}
        >
          <Star fill={fav?.starred ? 'currentColor' : 'none'} />
        </button>
      </QuestionNav>

      <section className={`panel statement ${shake ? 'shake' : ''}`}>
        <div className="qmeta">
          <span>
            第 {q.lv} 关 · {KIND_LABEL[q.kind]}
            {q.opt ? ' · 选做' : ''}
          </span>
          <em>{q.src}</em>
          {st !== 'new' && (
            <span
              className={`rounded-full px-2 py-0.5 ${
                st === 'done'
                  ? 'bg-[var(--good)]/20 text-[var(--good)]'
                  : st === 'wrong'
                    ? 'bg-[var(--bad)]/20 text-[var(--bad)]'
                    : st === 'pending'
                      ? 'bg-[var(--gold)]/20 text-[var(--gold)]'
                      : 'bg-[var(--surface2)] text-[var(--dim)]'
              }`}
            >
              {STATUS_LABEL[st]}
            </span>
          )}
        </div>
        <h1>{q.title}</h1>
        <div className="status mb-1 text-xs">
          {viewed && result === null && (
            <span className="text-[var(--gold)]">已看解析 · 做对算待独立完成</span>
          )}
        </div>
        <div className="overflow-x-auto leading-relaxed" style={{ fontSize: 'var(--gs-font, 15px)' }}>
          <Tex text={q.stem} />
        </div>

        {q.kind !== 'fill' && q.options && (
          <div className="options" role="group" aria-label="选择答案">
            {q.options.map((opt, i) => {
              const isSel = selected === i;
              const isRight = result !== null && i === q.answer;
              const isWrongSel = result === false && isSel;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={result !== null}
                  aria-label={`选项 ${'ABCD'[i]}`}
                  aria-pressed={isSel}
                  onClick={() => setSelected(i)}
                  className={`opt ${isRight ? 'right' : isWrongSel ? 'wrong' : isSel ? 'selected' : ''}`}
                >
                  <strong>{'ABCD'[i]}</strong>
                  <span className="min-w-0 overflow-x-auto">
                    <Tex text={opt} />
                  </span>
                  {isSel && result === null && <Check className="p-picked" />}
                  {isRight && <Check />}
                  {isWrongSel && <X />}
                </button>
              );
            })}
          </div>
        )}

        {q.kind === 'fill' && (
          <div className="mt-4">
            <label htmlFor="fill-input" className="mb-1 block text-xs text-[var(--dim)]">
              填答案（分数 1/3、小数、pi、sqrt(2) 都可以）
            </label>
            <input
              id="fill-input"
              ref={inputRef}
              value={input}
              disabled={result !== null}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit();
              }}
              maxLength={500}
              placeholder="在这里填"
              className="answer"
            />
            <MathKeys input={inputRef} value={input} change={setInput} disabled={result !== null} />
          </div>
        )}

        <div
          ref={feedback}
          className={
            result === null ? 'p-assist' : 'p-assist p-answer-result pop hint ' + (result ? 'ok' : 'bad')
          }
          role={result === null ? undefined : 'status'}
        >
          {result === null ? (
            showExplain ? (
              <span>已查看完整解析</span>
            ) : (
              <HintSteps
                key={q.id}
                q={q}
                article={article}
                onReveal={() => {
                  setShowExplain(true);
                  setViewed(true);
                }}
              />
            )
          ) : (
            <div className="p-answer-text">
              <b>{result ? (viewed ? '参考后答对' : '回答正确') : '正确答案'}</b>
              <Tex text={correctText.includes('$') ? correctText : `$${correctText}$`} />
              {result && viewed && <small>待独立完成。独立做对后才从错题本移出。</small>}
              {!result && <small>对照下方解析，试着找出错在哪一步。</small>}
            </div>
          )}
          <Reader subject={course.subject} id={q.id} />
        </div>

        {showExplain && (
          <Steps
            q={q}
            article={article}
            starred={!!fav?.starred}
            bank={course.bank}
            practice={onPractice}
            toggle={() =>
              saveFav.mutate({ problemId: q.id, starred: !fav?.starred, note: fav?.note ?? '' })
            }
          >
            {article && (
              <button type="button" onClick={() => onOpenArticle(article.id)} className="soft mt-2">
                <BookOpen size={14} /> 知识点：{article.title}
              </button>
            )}
          </Steps>
        )}

        {result !== null && (
          <Reflection
            key={q.id}
            q={q}
            subject={course.subject}
            bank={course.bank}
            correct={result}
            help={viewed}
            onPractice={(list: typeof course.bank) => onPractice(list.map((x) => x.id))}
          />
        )}
        {noteEditor}
        <div className="choiceBar math-actions">
          {result === null ? (
            <>
              {!showExplain && (
                <button
                  type="button"
                  onClick={() => {
                    setShowExplain(true);
                    setViewed(true);
                  }}
                  className="secondary"
                >
                  <Eye size={16} /> 看解析
                </button>
              )}
              <button
                type="button"
                onClick={submit}
                disabled={q.kind === 'fill' ? !input.trim() : selected === null}
                className="primary flex-1"
              >
                提交
              </button>
              {!isLast && <NextQuestion next={() => chooseQuestion(index + 1)} />}
            </>
          ) : (
            <>
              {!result && (
                <button type="button" onClick={retry} className="secondary">
                  <RotateCcw size={16} /> 再做一遍
                </button>
              )}
              <button
                type="button"
                onClick={() => (isLast ? onBack() : chooseQuestion(index + 1))}
                className="primary flex-1"
              >
                {isLast ? '完成，返回' : '下一题'} <ChevronRight size={17} />
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

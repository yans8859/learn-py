import { logAnswer, touch } from '../v8/learning';
import { FocusToggle, HintSteps, MathKeys, Reflection } from '../v8/Toolkit';
import { warnStorage } from '../v8/storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Check, ChevronRight, Eye, RotateCcw, Star, X } from 'lucide-react';
// Static build: note field limit matches the space version's action field.
const FIELDS = {
  setGaoshuFavorite: { note: { maxLength: 2000 } },
  setGaoshu2Favorite: { note: { maxLength: 2000 } },
};
import type { Course } from './course';
import { gradeFill } from './grade';
import { KIND_LABEL, STATUS_LABEL, type State, type Status } from './store';
import { Tex } from './Tex';
import { BigPractice } from './BigPractice';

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

export function Practice({ course, ids, start, state, status, onPractice, onBack, onOpenArticle }: Props) {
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

  const q = course.byId.get(ids[index] ?? '');
  const fav = state.favorites.find((f) => f.problemId === q?.id);
  const article = course.articles.find((a) => a.id === q?.kp);

  useEffect(() => {
    if (q) touch(course.subject, q.id);
    setSelected(null);
    setInput('');
    setResult(null);
    setShowExplain(false);
    setViewed(false);
    setNoteDraft(null);
  }, [index]);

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

  if (q.kind === 'big') {
    return (
      <BigPractice
        onPractice={onPractice}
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
        onNext={() => (isLast ? onBack() : setIndex(index + 1))}
        onToggleStar={() =>
          saveFav.mutate({ problemId: q.id, starred: !fav?.starred, note: fav?.note ?? '' })
        }
        onSaveNote={(note) => saveFav.mutate({ problemId: q.id, starred: fav?.starred ?? false, note })}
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
    <div className="narrow pb-24">
      <div className="toolbar">
        <button type="button" className="back" onClick={onBack}>
          <ArrowLeft /> 返回
        </button>
        <FocusToggle />
        <span className="position">
          <b>{index + 1}</b> / {ids.length}
          <span className="bar">
            <i style={{ width: `${((index + (result !== null ? 1 : 0)) / ids.length) * 100}%` }} />
          </span>
        </span>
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
      </div>

      <section className={`panel statement ${shake ? 'shake' : ''}`}>
        <div className="qmeta">
          <span>
            第 {q.lv} 关 · {KIND_LABEL[q.kind]}
            {q.opt ? ' · 选做' : ''}
          </span>
          <em>{q.src}</em>
        </div>
        <h1>{q.title}</h1>
        <div className="mb-1 flex items-center gap-2 text-xs">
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
          {viewed && result === null && (
            <span className="text-[var(--gold)]">已看解析 · 做对算待独立完成</span>
          )}
        </div>
        <div className="overflow-x-auto leading-relaxed" style={{ fontSize: 'var(--gs-font, 15px)' }}>
          <Tex text={q.stem} />
        </div>

        {q.kind !== 'fill' && q.options && (
          <div className="options">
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
                  onClick={() => setSelected(i)}
                  className={`opt ${isRight ? 'right' : isWrongSel ? 'wrong' : isSel ? 'selected' : ''}`}
                >
                  <strong>{'ABCD'[i]}</strong>
                  <span className="min-w-0 overflow-x-auto">
                    <Tex text={opt} />
                  </span>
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
                if (e.key === 'Enter') submit();
              }}
              maxLength={500}
              placeholder="在这里填"
              className="answer"
            />
            <MathKeys input={inputRef} value={input} change={setInput} disabled={result !== null} />
          </div>
        )}

        {result === null && !showExplain && (
          <HintSteps
            key={q.id}
            q={q}
            article={article}
            onReveal={() => {
              setShowExplain(true);
              setViewed(true);
            }}
          />
        )}
        {result !== null && (
          <div className={`pop hint ${result ? 'ok' : 'bad'}`} role="status">
            {result ? (
              viewed ? (
                '对了。这次看过解析，记为待独立完成——之后独立做对才从错题本移出。'
              ) : (
                '对了。'
              )
            ) : (
              <>
                不对。正确答案：
                <Tex text={correctText.includes('$') ? correctText : `$${correctText}$`} />
              </>
            )}
          </div>
        )}

        {showExplain && (
          <div className="solution">
            <Tex text={q.explain} />
            {article && (
              <button type="button" onClick={() => onOpenArticle(article.id)} className="soft mt-2">
                <BookOpen size={14} /> 知识点：{article.title}
              </button>
            )}
          </div>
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
        <div className="mt-3">
          {noteDraft === null ? (
            <button
              type="button"
              onClick={() => setNoteDraft(fav?.note ?? '')}
              className="text-xs text-[var(--dim)]"
            >
              {fav?.note ? `笔记：${fav.note}` : '＋ 写笔记'}
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                {...(course.subject === 'gaoshu2'
                  ? FIELDS.setGaoshu2Favorite.note
                  : FIELDS.setGaoshuFavorite.note)}
                aria-label="笔记"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="记一句自己的提醒"
                className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1.5 text-sm outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => {
                  saveFav.mutate({ problemId: q.id, starred: fav?.starred ?? false, note: noteDraft });
                  setNoteDraft(null);
                }}
                className="primary shrink-0 px-3"
              >
                保存
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 pb-safe">
        <div className="wrap flex gap-2 pb-3">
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
                onClick={() => (isLast ? onBack() : setIndex(index + 1))}
                className="primary flex-1"
              >
                {isLast ? '完成，返回' : '下一题'} <ChevronRight size={17} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

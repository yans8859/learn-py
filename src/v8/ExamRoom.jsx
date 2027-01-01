import { FlagQuestion, FlagSummary } from '../starlight/Problems';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Timer,
  ArrowLeft,
  Trophy,
  PenLine,
  ChevronRight,
  Pause,
  LayoutGrid,
  ChevronDown,
} from 'lucide-react';
import { api } from '../api';
import { Tex } from '../gaoshu/Tex';
import { KIND_LABEL } from '../gaoshu/store';
import { MathKeys, AnswerLog } from './Toolkit';
import { Paper, hasInk, blankPage } from './Paper';
import { fetchItem, storeItem, mutate, warnStorage } from './storage';
import { historyKey } from './learning';
import {
  answerForReview,
  plans,
  FIXED_PLAN,
  freeze,
  newPaper,
  newFixedPaper,
  gradeSheet,
  testKey,
} from './paperModel';
import { Modal } from '../v7/shared';
import { ExamHeader, ExamPlan } from '../atlas/ExamPage';
const pad = (n) => String(n).padStart(2, '0');
function canRead(s, c) {
  return (
    s &&
    (plans[s.mode] || s.mode === 'fixed') &&
    s.questions?.every((q) => c.examById.has(q.id)) &&
    ['work', 'mark', 'ready'].includes(s.phase)
  );
}
const sheetTitle = (s) => s.title || plans[s.mode]?.title || '模拟考';
const examLabel = (e) => {
  try {
    const d = JSON.parse(e.detail);
    if (d?.paperId) return d.title || '固定卷';
    if (d?.mode === 'mixed') return '手写综合卷';
    if (d?.mode === 'standard') return '标准卷';
  } catch {}
  return '模拟考';
};
const dayLabel = (t) => {
  const d = new Date(t);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};
export function ExamHome({ course, state, onStart }) {
  const [saved, set] = useState(undefined),
    [busy, lock] = useState(false),
    [report, review] = useState(null);
  useEffect(() => {
    fetchItem(testKey(course))
      .then((s) => set(canRead(s, course) ? s : null))
      .catch(() => {
        set(null);
        warnStorage();
      });
  }, [course]);
  async function start(mode) {
    lock(true);
    try {
      if (!saved) await storeItem(testKey(course), newPaper(course.bank, mode));
      onStart();
    } catch {
      warnStorage('试卷无法保存。请检查本机存储后再开考。');
      lock(false);
    }
  }
  async function startFixed(paper) {
    lock(true);
    try {
      if (!saved) await storeItem(testKey(course), newFixedPaper(paper));
      onStart();
    } catch {
      warnStorage('试卷无法保存。请检查本机存储后再开考。');
      lock(false);
    }
  }
  const fixedHistory = (paperId) =>
    state.exams.filter((e) => {
      try {
        return JSON.parse(e.detail)?.paperId === paperId;
      } catch {
        return false;
      }
    });
  return (
    <div className="narrow exam-entry">
      <ExamHeader label={course.label} />
      {saved ? (
        <section className="panel statement">
          <h2>{sheetTitle(saved)} · 进行中</h2>
          <p>已保存答题进度。到时将锁定答卷，手写题需对照评分。</p>
          <button className="primary" onClick={() => start(saved.mode)} disabled={busy}>
            {saved.phase === 'mark' ? '继续自评' : '继续考试'}
            <ChevronRight />
          </button>
        </section>
      ) : (
        <div className="exam-plans">
          {Object.entries(plans).map(([id, mode]) => (
            <ExamPlan
              key={id}
              title={mode.title + ' · ' + mode.parts.reduce((sum, [, n]) => sum + n, 0) + ' 题'}
              minutes={mode.minutes}
              parts={mode.parts.map(([kind, n, pts]) => [KIND_LABEL[kind], n, pts])}
            >
              <p>
                {id === 'mixed'
                  ? '大题可手写或打字。交卷后逐步自评，分数计入总分。'
                  : '交卷后自动评分，答错的题会收进错题本。'}
              </p>
              <button
                className="primary"
                disabled={busy || saved === undefined}
                onClick={() => start(id)}
              >
                {id === 'mixed' ? <PenLine /> : <Timer />}
                {id === 'mixed' ? '开始手写综合卷' : '开始模拟考'}
              </button>
            </ExamPlan>
          ))}
        </div>
      )}
      <section className="fixed-papers">
        <h2>固定模拟卷 · 5 套</h2>
        <p>
          每套题目固定不变：选择 10×3 + 填空 5×4 + 计算大题 5×10，共 20 题 100 分，
          {FIXED_PLAN.minutes} 分钟。按期末卷结构配平考点，隔几天重做同一套看分数涨没涨；成绩按套记录，不进错题本和刷题进度。大题可手写或打字，交卷后逐步自评。
        </p>
        {course.papers.map((paper) => {
          const history = fixedHistory(paper.id);
          const best = history.length ? Math.max(...history.map((h) => h.score)) : null;
          const last = history[0];
          return (
            <article className="panel fixed-paper" key={paper.id}>
              <div className="fixed-paper-head">
                <h3>{paper.title}</h3>
                <span>
                  {history.length
                    ? `已考 ${history.length} 次 · 最高 ${best} 分 · 最近 ${last.score} 分（${dayLabel(last.createdAt)}）`
                    : '还没考过'}
                </span>
              </div>
              <p>{paper.focus}</p>
              {history.length > 0 && (
                <div className="fixed-history">
                  {[...history].reverse().map((h, i) => (
                    <button key={h.id} className="soft" onClick={() => review(h)}>
                      第{i + 1}次 {h.score} 分 · {dayLabel(h.createdAt)}
                    </button>
                  ))}
                </div>
              )}
              {saved ? (
                <button className="secondary" onClick={() => start(saved.mode)} disabled={busy}>
                  先完成进行中的考试
                </button>
              ) : (
                <button
                  className="primary"
                  disabled={busy || saved === undefined}
                  onClick={() => startFixed(paper)}
                >
                  <Timer />
                  {history.length ? '重做这套' : '开始这套'} · {FIXED_PLAN.minutes} 分钟
                </button>
              )}
            </article>
          );
        })}
      </section>
      {!!state.exams.length && (
        <section className="panel statement">
          <h2>历史成绩 · 最高 {Math.max(...state.exams.map((x) => x.score))} 分</h2>
          {state.exams.map((e) => (
            <button key={e.id} className="v-statrow" onClick={() => review(e)}>
              <Trophy size={20} />
              <span>
                {examLabel(e)} · {e.score} 分 · 答对 {e.correctCount}/{e.questionCount}
                <small>
                  {new Date(e.createdAt).toLocaleString('zh-CN')} · {Math.round(e.secondsUsed / 60)} 分钟
                </small>
              </span>
              <ChevronRight />
            </button>
          ))}
        </section>
      )}
      {report && (
        <Modal title="试卷回顾" close={() => review(null)} wide>
          <Report course={course} exam={report} />
        </Modal>
      )}
    </div>
  );
}
function Report({ course, exam }) {
  let data;
  try {
    data = JSON.parse(exam.detail);
  } catch {
    data = [];
  }
  const items = Array.isArray(data) ? data : data?.items || [];
  return (
    <div>
      <h2>
        {examLabel(exam)} · 得分 {exam.score} / 100
      </h2>
      <p>
        答对 {exam.correctCount} / {exam.questionCount} 题 · 点击题目查看解析
      </p>
      {items.map((it, i) => {
        const q = course.examById.get(it.id);
        if (!q) return null;
        const answer = answerForReview(course, it, Array.isArray(data));
        return (
          <details key={it.id} className="v-result">
            <summary>
              <b className={it.correct ? 'ok' : 'bad'}>
                {i + 1}. {q.title}
              </b>{' '}
              {it.points ? it.earned + '/' + it.points : it.correct ? '正确' : '错误'}
            </summary>
            <Tex text={q.stem} />
            <div>
              你的答案　{answer.label || '未答'}
              {answer.body && <Tex text={answer.body} />}
            </div>
            {q.kind !== 'big' && (
              <div>
                参考答案　
                <Tex
                  text={
                    q.options?.[q.answer] ||
                    (q.kind === 'fill' ? '$' + q.answer + '$' : String(q.answer))
                  }
                />
              </div>
            )}
            {q.kind === 'big' && <AnswerLog subject={course.subject} q={q} />}
            <Tex text={q.explain} />
            {q.steps?.map((s, j) => (
              <p key={j}>
                <Tex text={s.text} />
              </p>
            ))}
          </details>
        );
      })}
    </div>
  );
}
export function ExamRun({ course, onExit }) {
  const query = useQueryClient(),
    [sheet, set] = useState(),
    current = useRef(null);
  const [now, tick] = useState(Date.now),
    [ask, confirm] = useState(false),
    [showGrid, toggleGrid] = useState(true),
    [failed, error] = useState(''),
    [result, show] = useState(null);
  const posting = useRef(false),
    input = useRef(null);
  const key = testKey(course);
  function update(next) {
    current.current = next;
    set(next);
    storeItem(key, next).catch(() => warnStorage('答卷自动保存失败，请勿关闭页面。'));
  }
  useEffect(() => {
    let active = true;
    fetchItem(key)
      .then((x) => {
        if (!active) return;
        if (!canRead(x, course)) {
          set(null);
          return;
        }
        current.current = x;
        set(x);
      })
      .catch(() => set(null));
    return () => {
      active = false;
    };
  }, [key]);
  function collect() {
    const s = current.current;
    if (!s || s.phase !== 'work') return;
    update(freeze(s));
    confirm(false);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (sheet?.phase !== 'work') return;
    const pulse = () => {
      const time = Date.now();
      tick(time);
      if (time >= current.current.until) collect();
    };
    pulse();
    const interval = setInterval(pulse, 500);
    document.addEventListener('visibilitychange', pulse);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', pulse);
    };
  }, [sheet?.phase]);
  async function send() {
    if (posting.current) return;
    posting.current = true;
    error('');
    const s = current.current,
      body = gradeSheet(course, s);
    try {
      await (course.subject === 'gaoshu' ? api.submitGaoshuPaper(body) : api.submitGaoshu2Paper(body));
    } catch {
      posting.current = false;
      error('成绩提交失败。答卷已锁定，重试不会重新计时。');
      return;
    }
    try {
      // 本机作答历史（含大题草稿）逐题保存供回顾；固定卷服务端只记
      // 整卷成绩，这里按判分明细存，不影响进度/错题本。
      const items = JSON.parse(body.exam.detail).items;
      await Promise.all(
        items.map((a) => {
          const q = course.examById.get(a.id);
          const detail =
            q.kind === 'big'
              ? {
                  draft: s.answers[q.id],
                  lost: q.steps.flatMap((_, i) => (s.checks[q.id]?.[i] ? [] : [i + 1])),
                }
              : {};
          return mutate(historyKey(course.subject, q.id), (rows) => [
            {
              time: Date.now(),
              answer: a.given,
              ok: a.correct,
              help: false,
              ticket: s.ticket,
              ...detail,
            },
            ...(rows || []).filter((r) => r.ticket !== s.ticket),
          ]);
        }),
      );
      await storeItem(key, null);
    } catch {
      warnStorage('成绩已提交，本机作答历史未完整保存。');
    }
    await query.invalidateQueries({ queryKey: [course.queryKey] });
    show(body.exam);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (sheet?.phase === 'ready') void send();
  }, [sheet?.phase]);
  if (result)
    return (
      <div className="narrow">
        <section className="panel statement">
          <button className="back" onClick={onExit}>
            <ArrowLeft />
            返回
          </button>
          <Report course={course} exam={result} />
        </section>
      </div>
    );
  if (sheet === null)
    return (
      <div className="panel statement">
        <p>没有未完成的答卷。</p>
        <button className="secondary" onClick={onExit}>
          返回
        </button>
      </div>
    );
  if (!sheet || sheet.phase === 'ready')
    return (
      <div className="panel statement">
        {failed ? (
          <>
            <p className="bad">{failed}</p>
            <button className="primary" onClick={send}>
              重新提交
            </button>
            <button className="secondary" onClick={onExit}>
              稍后提交
            </button>
          </>
        ) : sheet ? (
          '正在记录成绩…'
        ) : (
          '正在恢复试卷…'
        )}
      </div>
    );
  const { questions, answers, index, phase, checks } = sheet;
  const answered = questions.filter(({ id }) =>
    course.examById.get(id).kind === 'big' ? hasInk(answers[id]) : !!answers[id],
  ).length;
  const q = course.examById.get(questions[index].id),
    value = answers[q.id] ?? '';
  const left = Math.max(0, Math.ceil((sheet.until - now) / 1000));
  function answer(x) {
    const s = current.current;
    if (s.phase !== 'work' || Date.now() >= s.until) {
      collect();
      return;
    }
    update({ ...s, answers: { ...s.answers, [q.id]: x } });
  }
  function jump(i) {
    update({ ...current.current, index: i });
    window.scrollTo(0, 0);
  }
  if (phase === 'mark')
    return (
      <div className="narrow pb-24">
        <div className="pageTitle">
          <div>
            <h1>大题自评</h1>
            <p>交卷后不能修改作答。勾选实际完成的步骤，未作答计 0 分。</p>
          </div>
        </div>
        {questions
          .map(({ id }) => course.examById.get(id))
          .filter((x) => x.kind === 'big')
          .map((x, i) => {
            const ink = hasInk(answers[x.id]),
              flags = checks[x.id] || [];
            return (
              <section className="panel statement v-testcard" key={x.id}>
                <h2>
                  {i + 1} · {x.title}
                </h2>
                <Tex text={x.stem} />
                {ink ? <Paper page={answers[x.id]} stem={x.stem} locked /> : <p>未作答</p>}
                <div className="big-steps">
                  {x.steps.map((step, j) => (
                    <label key={j} className={'big-step ' + (flags[j] ? 'got' : '')}>
                      <input
                        type="checkbox"
                        disabled={!ink}
                        checked={!!flags[j]}
                        onChange={(e) => {
                          const next = [...flags];
                          next[j] = e.target.checked;
                          update({ ...sheet, checks: { ...checks, [x.id]: next } });
                        }}
                      />
                      <span className="big-step-body">
                        <b>
                          第 {j + 1} 步 · {step.points} 分
                        </b>
                        <div>
                          <Tex text={step.text} />
                        </div>
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            );
          })}
        <button className="primary" onClick={() => update({ ...sheet, phase: 'ready' })}>
          确认自评并计分
        </button>
      </div>
    );
  return (
    <div className="narrow pb-24 p-math-exam">
      <div className="toolbar">
        <button data-leave-exam="true" className="back" onClick={onExit}>
          <Pause />
          暂离
        </button>
        <b>{sheet.title || course.label + '模拟考'}</b>
        <button className="soft" onClick={() => confirm(true)}>
          交卷 {answered}/{questions.length}
        </button>
      </div>
      <div className="p-test-clock">
        <b role="timer" className={left < 180 ? 'bad' : ''}>
          <Timer size={19} />
          {pad(Math.floor(left / 60))}:{pad(left % 60)}
        </b>
        <button
          type="button"
          aria-expanded={showGrid}
          aria-controls="exam-grid"
          onClick={() => toggleGrid(!showGrid)}
        >
          <LayoutGrid size={18} />
          答题卡 <ChevronDown size={16} />
        </button>
      </div>
      <div className="p-track">
        <i style={{ width: (100 * answered) / questions.length + '%' }} />
      </div>
      <div id="exam-grid" className="v-sheetnav" hidden={!showGrid}>
        {questions.map(({ id }, i) => (
          <button
            key={id}
            aria-label={'跳到第 ' + (i + 1) + ' 题' + (sheet.marked?.includes(id) ? ' 已标记' : '')}
            data-flagged={sheet.marked?.includes(id) || undefined}
            aria-pressed={index === i}
            className={
              (course.examById.get(id).kind === 'big' ? hasInk(answers[id]) : !!answers[id]) ? 'v-done' : ''
            }
            onClick={() => jump(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <section key={q.id} className="panel statement">
        <div className="qmeta">
          <span>
            {index + 1} / {questions.length} · {KIND_LABEL[q.kind]} · {questions[index].points} 分
          </span>
          <FlagQuestion id={q.id} sheet={sheet} change={update} />
        </div>
        <h1>{q.title}</h1>
        <div className="v-stem">
          <Tex text={q.stem} />
        </div>
        {q.kind === 'big' ? (
          <Paper page={value || blankPage()} stem={q.stem} update={answer} />
        ) : q.kind === 'fill' ? (
          <>
            <input
              aria-label="填答案"
              value={value}
              ref={input}
              maxLength={500}
              onChange={(e) => answer(e.target.value)}
              placeholder="填写答案"
              className="answer"
            />
            <MathKeys input={input} value={value} change={answer} />
          </>
        ) : (
          <div className="options">
            {q.options.map((o, i) => (
              <button
                key={i}
                aria-pressed={value === String(i)}
                className={'opt ' + (value === String(i) ? 'selected' : '')}
                onClick={() => answer(String(i))}
              >
                <strong>{'ABCD'[i]}</strong>
                <span>
                  <Tex text={o} />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
      <div className="v-next">
        <button className="secondary" disabled={!index} onClick={() => jump(index - 1)}>
          上一题
        </button>
        {index < questions.length - 1 ? (
          <button className="primary" onClick={() => jump(index + 1)}>
            下一题
            <ChevronRight />
          </button>
        ) : (
          <button className="primary" onClick={() => confirm(true)}>
            交卷
          </button>
        )}
      </div>
      {ask && (
        <Modal title="确认交卷" close={() => confirm(false)}>
          <FlagSummary sheet={sheet} ids={questions.map((q) => q.id)} />
          <p>
            已答 {answered}/{questions.length} 题，交卷后不能修改。
            {sheet.mode === 'mixed' || sheet.mode === 'fixed'
              ? '下一步对照解答给大题评分。'
              : ''}
          </p>
          <div className="v-flex">
            <button className="secondary" onClick={() => confirm(false)}>
              继续答题
            </button>
            <button className="primary" onClick={collect}>
              确认交卷
            </button>
          </div>
          <details>
            <summary>放弃本次模拟考</summary>
            <p>将清除这一份试卷的草稿，不记成绩。</p>
            <button
              className="plain bad"
              onClick={async () => {
                try {
                  await storeItem(key, null);
                  onExit();
                } catch {
                  warnStorage('暂时无法删除试卷，请重试。');
                }
              }}
            >
              确认放弃
            </button>
          </details>
        </Modal>
      )}
    </div>
  );
}

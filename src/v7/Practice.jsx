import { FlagQuestion, FlagSummary } from '../starlight/Problems';
import { CourseHeading } from '../starlight/CourseHeading';
import { Reader } from '../starlight/Penguin';
import { logAnswer, touch } from '../v8/learning';
import { QuestionNav } from '../atlas/QuestionNav';
import { ExamHeader, ExamPlan } from '../atlas/ExamPage';
import { HintSteps, Reflection } from '../v8/Toolkit';
import { PATTERNS } from './bank';
import { Vars, Contrast, Drills, ErrorHelp } from '../v8/PythonTools';
import { useState, useRef, useEffect, useMemo, useLayoutEffect } from 'react';
import {
  StepForward,
  ChevronsLeft,
  Check,
  CheckCircle2,
  CircleX,
  ArrowRight,
  RefreshCw, BookOpen,
  NotebookPen,
  ChevronRight,
  ChevronLeft,
  Play,
  Square,
  Send,
  ChevronDown,
  Code2,
  Terminal,
  Eye,
  EyeOff,
  X,
  Clock,
  Timer,
  ArrowUpRight,
  ArrowLeft
} from 'lucide-react';
import { bank, byId, examById, typeOf, submission, version, grade, shuffle, named } from './bank';
import { PYTHON_PAPERS } from '../papers/pythonPapers';
import { useApp, Top, Modal, StarButton, Tabs, pad } from './shared';
import { seed, record, newExam, newFixedExam, finish, examScore, EXAM_CATS } from './store';
import { examples } from './lab';
import { Editor, Snippet } from './editor';

import { session, compare, initialPythonState } from './engine';
const abc = (i) => String.fromCharCode(65 + i);
const answerOf = (q) => q.fillAnswer || q.options[q.answer];
const advice = {
  SyntaxError: '检查冒号、成对括号和引号，代码标点要用英文输入法。',
  IndentationError: '看一下上一行是否以冒号结尾。请统一用四个空格缩进。',
  TabError: '同一层的缩进要一致，试试全部换成空格。',
  ValueError: '检查输入格式和转换类型。迭代器交给 sum 后可能已经用完。',
  TypeError: '检查变量的类型、运算符和函数参数。input() 读到的是字符串。',
  ZeroDivisionError: '除数不能为 0。处理边界值后再做除法或取余。',
  IndexError: '检查下标和列表长度。最后一个有效下标是 len(a) - 1。',
  EOFError: '程序想继续读取，但输入已经结束。检查 input() 次数和循环出口。',
  KeyError: '访问前先确认字典里是否有这个键，或使用 get 设置默认值。',
  NameError: '先定义再使用。检查变量名的大小写和拼写。',
  AttributeError: '检查对象的类型和方法名拼写，比如 endswith、isdigit。',
  RecursionError: '检查递归终止条件，以及参数有没有逐步逼近出口。',
  ModuleNotFoundError: '离线环境只包含随包附带的标准库。也请检查模块名。',
};
function Solution({ q, submitted }) {
  const { db } = useApp();
  const mine = submitted ?? (db.drafts[q.id + (db.seeds[q.id] ? ':v' : '')] || q.starter || '');
  const [tab, set] = useState('原理版');
  return (
    <div className="solution">
      <Tabs items={['原理版', '考试版', '对比代码']} value={tab} change={set} />
      {tab === '对比代码' ? (
        <Contrast mine={mine} reference={q.principleSolution || q.solution} />
      ) : (
        <Snippet code={tab === '原理版' ? q.principleSolution : q.solution} numbered />
      )}
      <h3>怎么想</h3>
      <ol>
        {q.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <h3>容易踩的坑</h3>
      <ul>
        {q.pitfalls.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </div>
  );
}
function Notes({ q, close }) {
  const { db, patch } = useApp();
  return (
    <Modal title="题目笔记" close={close}>
      <p>{q.title}</p>
      <textarea
        rows={8}
        maxLength={3000}
        aria-label="题目笔记内容"
        placeholder="记下思路或容易出错的地方…"
        value={db.notes[q.id] || ''}
        onChange={(e) => patch({ notes: { ...db.notes, [q.id]: e.target.value } })}
      />
      <small>自动保存在本机，可从首页的「我的笔记」找回。</small>
    </Modal>
  );
}
export function Practice({ id, exam = false, lab = false }) {
  const { db, patch, back, open, scope, pattern, go, toast, update } = useApp();
  const [training, showTraining] = useState(() => location.hash === '#training');
  const [notes, setNotes] = useState(false),
    [solution, setSolution] = useState(false);
  const rnd = exam || lab ? 0 : db.seeds[id] || 0;
  const q = useMemo(() => (lab ? null : version(examById[id], rnd)), [id, rnd, lab]);
  // 固定卷题目不在题库里，独立重做时没有「下一题」列表
  const list = scope?.includes(id)
    ? scope
    : byId[id]
      ? bank.filter((p) => p.level === q?.level).map((p) => p.id)
      : [id],
    i = list.indexOf(id);
  const key = q?.id + ':seen';
  const assisted = !!db.drafts[key] && !exam;
  const next = () => (i + 1 < list.length ? open(list[i + 1], list, true) : back());
  function again() {
    let v = seed();
    if (q.variant)
      for (let k = 0; k < 40 && q.variant(v).sampleInput === q.sampleInput; k++) v = (v % 99998) + 1;
    const drafts = { ...db.drafts };
    delete drafts[key];
    delete drafts[id + ':v'];
    patch({ seeds: { ...db.seeds, [id]: v }, drafts });
    window.scrollTo(0, 0);
  }
  // 看过解法才做对的题（待独立完成）：重新进入时自动换一组数据、清空
  // 编辑器开始独立挑战。否则 seen 标记和旧代码一直留着，从错题本进来
  // 再提交多少次都还算「参考解法」，永远移不出错题本。
  const restarted = useRef(false);
  useEffect(() => {
    if (exam || lab || restarted.current) return;
    if (byId[id]) touch('python', id);
    if (db.history[id] && assisted && (!db.history[id].ok || db.history[id].help)) {
      restarted.current = true;
      again();
      toast('已开始独立练习，答对就能移出错题本');
    }
    // 只在进入本题时判断一次；本轮内提交不触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const save = (ok, text, choice = null) => {
    if (exam) {
      if (!db.exam || Date.now() >= db.exam.until) return;
      update((d) =>
        !d.exam || Date.now() >= d.exam.until
          ? d
          : { ...d, exam: { ...d.exam, answers: { ...d.exam.answers, [id]: { ok, text, choice } } } },
      );
      toast('第 ' + (db.exam.at + 1) + ' 题已提交，可在交卷前修改');
    } else if (byId[id]) {
      void logAnswer('python', q.id, text, ok, assisted);
      update((d) => record(d, q, ok, assisted));
    }
    // 固定卷题目独立重做只看判题反馈，不写进度/错题本
  };
  if (lab)
    return (
      <div className="lab narrow">
        <div className="pageTitle">
          <div>
            <CourseHeading title="代码实验室" />
          </div>
        </div>
        <Drills open={training} toggle={showTraining} />
        {training ? (
          <button className="secondary" onClick={() => showTraining(false)}>
            切换到自由编程
          </button>
        ) : (
          <Workspace lab />
        )}
      </div>
    );
  const program = q.kind === 'program';
  const againLabel = q.variant ? '换一组练习' : '再练一次';
  const helpers = !exam && (
    <div className="helpers">
      <div className="row">
        <button className="soft" onClick={() => pattern(q.patternId)}>
          <BookOpen />
          知识点
        </button>
        {program && (
          <>
            <button
              className="soft"
              onClick={() => {
                setSolution(!solution);
                patch({ drafts: { ...db.drafts, [key]: '1' } });
              }}
            >
              <Code2 />
              {solution ? '收起解法' : '参考解法'}
            </button>
          </>
        )}
      </div>
      {!solution && (
        <HintSteps
          q={q}
          article={PATTERNS.find((p) => p.id === q.patternId)}
          onReveal={() => {
            setSolution(true);
            patch({ drafts: { ...db.drafts, [key]: '1' } });
          }}
        />
      )}
      {assisted && (
        <small className="asst">
          本轮看过解法。点击
          <button className="soft" onClick={again}>
            {againLabel}
          </button>
          可独立挑战。
        </small>
      )}
      {solution && <Solution q={q} />}
    </div>
  );
  const foot = exam ? (
    <ExamNav />
  ) : (
    <div className="foot flex">
      <button className="secondary" onClick={again}>
        <RefreshCw />
        {againLabel}
      </button>
      <button className="primary" onClick={next}>
        {i + 1 < list.length ? '下一题' : '完成本组'}
        <ArrowRight />
      </button>
    </div>
  );
  const header = (
    <>
      <div className="qmeta">
        <span>第 {pad(q.level)} 关</span>
        <em>{exam && typeOf(q) === '选择' ? '单选题' : typeOf(q) + '题'}</em>
        {exam && db.exam?.cats?.[db.exam.at] && <em>{db.exam.cats[db.exam.at]}</em>}
        {exam && <FlagQuestion id={q.id} sheet={db.exam} change={(exam) => patch({ exam })} />}
        {q.optional && <em>选做</em>}
        {q.strictJudge && <em>严格判题</em>}
        {rnd > 0 && q.variant && <em>换题练习</em>}
      </div>
      <h1>{q.title}</h1>
      <p className="prompt">{q.prompt}</p>
    </>
  );
  return (
    <div className={program ? 'coding' : exam ? 'narrow quiz' : 'narrow quiz study-board'}>
      {!exam && (
        <QuestionNav
          course="Python"
          side={!program}
          back={back}
          keys={program ? null : q.fillAnswer ? 'fill' : 'choice'}
          at={i}
          jump={(at) => open(list[at], list, true)}
          rows={list.map((key) => {
            const h = db.history[key];
            return {
              id: key,
              title: examById[key].title,
              status: !h ? 'new' : !h.ok ? 'wrong' : h.help ? 'pending' : 'done',
            };
          })}
        >
          <button
            className={'icon ' + (db.notes[id] ? 'marked' : '')}
            aria-label="题目笔记"
            title="题目笔记"
            onClick={() => setNotes(true)}
          >
            <NotebookPen />
          </button>
          {byId[id] && <StarButton id={id} />}
        </QuestionNav>
      )}
      {program ? (
        <div className="workgrid">
          <section className="panel statement">
            {header}
            {q.inputFormat && <p className="inputnote">{q.inputFormat}</p>}
            {named[id] && (
              <p className="inputnote">
                提交时会检查函数 <code>{named[id][0]}</code> 是否存在，并额外验证返回值。
              </p>
            )}
            <div className="sample">
              {[
                ['样例输入', q.sampleInput],
                ['样例输出', q.sampleOutput],
              ].map(([s, c]) => (
                <div key={s}>
                  <small>{s}</small>
                  <pre>{c || '（空）'}</pre>
                </div>
              ))}
            </div>
            {helpers}
            {!exam && (
              <div className="p-assist">
                <span>检查样例，再提交代码</span>
                <Reader subject="python" id={q.id} />
              </div>
            )}
          </section>
          <div className="desk">
            <Workspace {...{ q, save, exam, assisted, rnd, again, againLabel }} />
            {foot}
          </div>
        </div>
      ) : (
        <>
          <section className="panel statement">
            {header}
            <Choice
              {...{ q, save, exam, rnd, next, again, last: i + 1 >= list.length, assisted }}
              reveal={() => {
                setSolution(true);
                patch({ drafts: { ...db.drafts, [key]: '1' } });
              }}
              solution={solution}
            />
          </section>
          {exam && foot}
        </>
      )}
      {notes && <Notes q={q} close={() => setNotes(false)} />}
    </div>
  );
}
function Choice({ q, save, exam, rnd, next, again, last, assisted, reveal, solution }) {
  const { db, update, pattern, still, open, picks } = useApp(),
    prev = exam ? db.exam.answers[q.id] : null,
    fill = !!q.fillAnswer;
  // 只在本次题单内保留尚未提交的选择与填空，考试使用原来的交卷记录。
  const draftKey = q.id + ':' + rnd;
  const [selected, select] = useState(() => {
    if (!exam && picks.has(draftKey)) return picks.get(draftKey);
    return fill ? prev?.text || '' : (prev?.choice ?? null);
  });
  const [done, set] = useState(false);
  const response = useRef();
  useEffect(() => {
    if (!done) return;
    const r = requestAnimationFrame(() =>
      response.current?.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'nearest' }),
    );
    return () => cancelAnimationFrame(r);
  }, [done, still]);
  function pick(v) {
    select(v);
    if (!exam) picks.set(draftKey, v);
    if (exam && prev && v !== selected)
      update((d) => {
        if (!d.exam) return d;
        const answers = { ...d.exam.answers };
        delete answers[q.id];
        return { ...d, exam: { ...d.exam, answers } };
      });
  }
  const order = useMemo(() => {
    const a = q.options.map((_, i) => i);
    return rnd ? shuffle(a, rnd) : a;
  }, [q, rnd]);
  const ok = grade(q, selected),
    empty = fill ? !selected.trim() : selected === null;
  const changed = !prev || (fill ? prev.text !== selected : prev.choice !== selected);
  const submit = () => {
    if (empty || done || !changed) return;
    save(ok, fill ? selected : q.options[selected], fill ? null : selected);
    if (!exam) {
      picks.delete(draftKey);
      set(true);
    }
  };
  useEffect(() => {
    const press = (e) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.repeat ||
        e.isComposing ||
        document.querySelector('dialog[open]') ||
        e.target.closest('textarea,input,select,[contenteditable]')
      )
        return;
      if (!fill && !done) {
        const idx = /^[abcd]$/i.test(e.key) ? 'ABCD'.indexOf(e.key.toUpperCase()) : -1;
        const pos = idx >= 0 ? idx : /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
        if (pos >= 0 && pos < order.length) {
          e.preventDefault();
          if (e.target !== document.body && !e.target.closest('.opt')) e.target.blur();
          pick(order[pos]);
          return;
        }
      }
      if (
        e.key === 'Enter' &&
        (!e.target.closest('button,summary') || e.target.closest('.opt.selected'))
      ) {
        e.preventDefault();
        if (done) next();
        else submit();
      }
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  });
  return (
    <>
      {q.code && <Snippet code={q.code} numbered={true} />}
      {fill ? (
        <input
          className="answer"
          aria-label="填写答案"
          placeholder={q.id.startsWith('m9-') ? '输入方法名，注意大小写' : '填写空缺的内容'}
          value={selected}
          disabled={done}
          onChange={(e) => pick(e.target.value)}
          spellCheck={false}
          autoCapitalize="none"
          maxLength={180}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit();
          }}
        />
      ) : (
        <div className="options" role="group" aria-label="选择答案">
          {order.map((index, i) => (
            <button
              className={
                'opt ' +
                (done
                  ? q.answer === index
                    ? 'right'
                    : index === selected
                      ? 'wrong'
                      : ''
                  : selected === index
                    ? 'selected'
                    : '')
              }
              key={index}
              aria-pressed={selected === index}
              disabled={done}
              onClick={() => pick(index)}
            >
              <strong>{abc(i)}</strong>
              <span>{q.options[index]}</span>
              {!done && index === selected && <Check className="p-picked" />}
              {done && index === q.answer ? (
                <CheckCircle2 />
              ) : done && selected === index ? (
                <CircleX />
              ) : null}
            </button>
          ))}
        </div>
      )}
      {!exam && (
        <div className="p-assist">
          {!done && !solution ? (
            <HintSteps q={q} article={PATTERNS.find((p) => p.id === q.patternId)} onReveal={reveal} />
          ) : (
            <span>
              {done
                ? ok
                  ? assisted
                    ? '参考后答对 · 待独立完成'
                    : '已独立答对'
                  : '查看下方解析，再试一次'
                : '已查看完整解法'}
            </span>
          )}
          <Reader subject="python" id={q.id} />
        </div>
      )}
      {!exam && solution && !done && (
        <div className="hint">
          参考答案　{q.fillAnswer || q.options[q.answer]}
          <p>{q.explanation}</p>看过完整解法后，答对记为待独立完成。
        </div>
      )}
      {done && (
        <div ref={response} role="status" className={'feedback ' + (ok ? 'pass' : 'fail')}>
          <strong>
            {ok ? (
              <>
                <CheckCircle2 />
                回答正确
              </>
            ) : (
              <>
                <CircleX />
                再想一想 · 正确答案为 {fill ? q.fillAnswer : abc(order.indexOf(q.answer))}
              </>
            )}
          </strong>
          {!ok && (
            <p className="correction">
              你的答案　{fill ? selected : q.options[selected]}
              <br />
              正确答案　{fill ? q.fillAnswer : q.options[q.answer]}
            </p>
          )}
          <p>{q.explanation}</p>
        </div>
      )}
      {done && !exam && (
        <Reflection
          subject="python"
          q={q}
          correct={ok}
          help={assisted}
          bank={bank}
          onPractice={(l) => open(l[0].id, l)}
        />
      )}
      <div className={'choiceBar' + (exam ? ' examChoice' : '')}>
        {!exam && (
          <button className="secondary hintbtn" onClick={() => pattern(q.patternId)}>
            <BookOpen />
            知识点
          </button>
        )}
        {done ? (
          <>
            <button className="secondary" onClick={again}>
              <RefreshCw />
              再练一次
            </button>
            <button className="primary" onClick={next}>
              {last ? '完成本组' : '下一题'}
              <ArrowRight />
            </button>
          </>
        ) : (
          <>
            <button className="primary submit" disabled={empty || !changed} onClick={submit}>
              {exam && prev && !changed ? '已提交' : '提交答案'}
            </button>
            {!exam && !last && (
              <button className="subtle skip" onClick={next}>
                跳过
                <ChevronRight />
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
function Workspace({ lab = false, q, exam = false, save, assisted, rnd, again, againLabel }) {
  const { db, patch, update, open } = useApp();
  const id = lab ? 'lab' : q.id + (exam ? ':exam' : rnd ? ':v' : '');
  const initial = lab ? examples[0][2] : q.starter || '';
  const value = db.drafts[id] ?? initial;
  const [example, choose] = useState(null);
  const [input, setInput] = useState(lab ? (db.drafts['lab:input'] ?? '') : q.sampleInput);
  const [expandInput, toggleInput] = useState(null);
  const [custom, setCustom] = useState(lab),
    [blind, setBlind] = useState(exam);
  const [state, setState] = useState(initialPythonState),
    [busy, setBusy] = useState(false),
    [result, show] = useState(null);
  const [full, focus] = useState(false),
    [traceMode, tracing] = useState(false),
    [sheet, setSheet] = useState(false);
  const showInput = !lab || full || (expandInput ?? (!!input || /\binput\s*\(/.test(value)));
  const block = useRef(),
    originalScroll = useRef(0);
  function toggleFull() {
    if (!full) originalScroll.current = window.scrollY;
    focus(!full);
  }
  useLayoutEffect(() => {
    if (!full) return;
    const body = document.body,
      v = window.visualViewport;
    body.classList.add('fullfocus');
    const fit = () => {
      if (!block.current) return;
      const s = block.current.style;
      s.setProperty('--viewh', (v?.height || innerHeight) + 'px');
      s.setProperty('--viewy', (v?.offsetTop || 0) + 'px');
      s.setProperty(
        '--keyspace',
        Math.max(0, innerHeight - (v?.height || innerHeight) - (v?.offsetTop || 0)) + 'px',
      );
      editor.current?.requestMeasure();
    };
    const escape = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) focus(false);
    };
    fit();
    v?.addEventListener('resize', fit);
    v?.addEventListener('scroll', fit);
    window.addEventListener('keydown', escape);
    block.current.scrollTop = 0;
    return () => {
      body.classList.remove('fullfocus');
      v?.removeEventListener('resize', fit);
      v?.removeEventListener('scroll', fit);
      window.removeEventListener('keydown', escape);
      window.scrollTo(0, originalScroll.current);
      editor.current?.requestMeasure();
    };
  }, [full]);
  const sessionRef = useRef(),
    editor = useRef(),
    target = useRef(),
    rev = useRef(0),
    active = useRef(true);
  // 独立的新 Worker 只预热，绝不复用已执行过用户程序的环境。
  const standby = useRef(null);
  function prepare() {
    const slot = standby.current || { status: initialPythonState() };
    standby.current = null;
    sessionRef.current =
      slot.vm ||
      session((s) => {
        if (active.current) setState(s);
      });
    if (slot.vm) setState(slot.status);
    const current = sessionRef.current;
    if ((navigator.deviceMemory || 4) >= 6 && navigator.hardwareConcurrency >= 4) {
      current.ready
        .then(() => {
          if (!active.current || sessionRef.current !== current || standby.current) return;
          const spare = { status: initialPythonState() };
          spare.vm = session((s) => {
            spare.status = s;
            if (active.current && sessionRef.current === spare.vm) setState(s);
          });
          standby.current = spare;
          spare.vm.ready.catch(() => {
            if (standby.current === spare) standby.current = null;
          });
        })
        .catch(() => {});
    }
  }
  useEffect(() => {
    active.current = true;
    prepare();
    return () => {
      active.current = false;
      rev.current++;
      sessionRef.current?.stop();
      standby.current?.vm.stop();
      standby.current = null;
    };
  }, []);
  function edit(code) {
    rev.current++;
    show(null);
    update((d) => {
      const next = { ...d, drafts: { ...d.drafts, [id]: code } };
      if (exam && d.exam?.answers[q.id]) {
        const answers = { ...d.exam.answers };
        delete answers[q.id];
        next.exam = { ...d.exam, answers };
      }
      return next;
    });
  }
  async function run(submit = false, trace = false) {
    if (busy) return;
    const tick = ++rev.current;
    tracing(trace);
    const tests = submit
      ? submission(q)
      : custom
        ? [{ input, trace }]
        : [{ input: q.sampleInput, output: q.sampleOutput, emptyLine: true, trace }];
    show(null);
    if (!value.trim()) {
      show({ error: '先写几行代码再运行。' });
      return;
    }
    setBusy(true);
    const s = sessionRef.current;
    try {
      const rs = await s.run(value, tests);
      if (tick !== rev.current || !active.current) return;
      const results = rs.map((r, i) => (custom && !submit ? r : compare(tests[i], r, !!q.strictJudge)));
      const ok = results.every((r) => r.ok);
      if (submit) save(ok, value);
      show({ results, ok, submit, custom: !submit && custom, trace, source: value, lab });
    } catch (e) {
      if (active.current && tick === rev.current) show({ error: e.message });
    } finally {
      if (active.current && sessionRef.current === s) {
        s.stop();
        setBusy(false);
        prepare();
      }
    }
  }
  useEffect(() => {
    if (result)
      requestAnimationFrame(() =>
        target.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }),
      );
  }, [result]);
  const previous = exam && db.exam?.answers[q.id];
  function jump(n) {
    const view = editor.current;
    if (!view || !n || n > view.state.doc.lines) return;
    const l = view.state.doc.line(n);
    view.dispatch({ selection: { anchor: l.from, head: l.to }, scrollIntoView: true });
    view.focus();
    view.dom.scrollIntoView({ block: 'center' });
  }
  function loadExample() {
    const [, data, source] = examples[example];
    const v = editor.current;
    v.dispatch({
      changes: { from: 0, to: v.state.doc.length, insert: source },
      selection: { anchor: 0 },
    });
    setInput(data);
    toggleInput(null);
    update((d) => ({ ...d, drafts: { ...d.drafts, 'lab:input': data } }));
    choose(null);
    show(null);
  }
  return (
    <div ref={block} className={'workspace' + (full ? ' focusMode' : '') + (lab ? ' freeLab' : '')}>
      {!full && !lab && !exam && (
        <div className="above flex">
          <b>
            <Code2 size={17} /> 编程区
          </b>
          <button
            className={'subtle ' + (blind ? 'marked' : '')}
            onClick={() => {
              show(null);
              setBlind(!blind);
            }}
            disabled={busy}
          >
            {blind ? <EyeOff /> : <Eye />}
            {blind ? '盲判 · 切到学习' : '学习 · 切到盲判'}
          </button>
        </div>
      )}
      {lab && !full && (
        <div className="p-lab-head">
          <div>
            <h2>{value === initial ? '循环求和' : '自由编程'}</h2>
            <p>
              {value === initial ? '把终点 4 改成 5，再运行一次。' : '运行 Python，逐行查看变量和输出。'}
            </p>
            <div className="p-lab-tabs">
              <button className="p-link" disabled={busy} onClick={() => setSheet(true)}>
                全部示例 <ChevronDown size={14} />
              </button>
              <button
                className="p-link"
                aria-expanded={showInput}
                disabled={busy}
                onClick={() => toggleInput(!showInput)}
              >
                标准输入{input ? ' · 已填' : ''} <ChevronDown size={14} />
              </button>
            </div>
          </div>
          <Reader subject="python" />
        </div>
      )}
      {sheet && (
        <Modal close={() => setSheet(false)} title="选择示例">
          <div className="examplebook">
            {examples.map(([label], i) => (
              <button
                key={label}
                onClick={() => {
                  setSheet(false);
                  choose(i);
                }}
              >
                <Code2 />
                {label}
                <ChevronRight />
              </button>
            ))}
          </div>
        </Modal>
      )}
      {full && q && (
        <details className="peek">
          <summary>查看本题 · {q.title}</summary>
          <p>{q.prompt}</p>
          <pre>
            输入　{q.sampleInput}
            {'\n'}输出　{q.sampleOutput}
          </pre>
        </details>
      )}
      {example !== null && (
        <Modal title={examples[example][0]} close={() => choose(null)}>
          <Snippet code={examples[example][2]} />
          <small>示例输入</small>
          <pre>{examples[example][1]}</pre>
          <p>载入后将替换当前代码和输入。需要保留代码时可先下载 main.py。</p>
          <button className="primary" onClick={loadExample}>
            载入示例 <ArrowRight />
          </button>
        </Modal>
      )}
      <Editor
        {...{ value, initial, editor, busy, full, toggleFull }}
        state={lab && result && !busy && state.includes('准备中') ? 'Python · 准备下次运行' : state}
        onChange={edit}
        onRun={() => run()}
      />
      {!lab && (
        <button
          className="toggleIn"
          onClick={() => {
            setCustom(!custom);
            show(null);
          }}
          disabled={busy}
        >
          <Terminal />
          {custom ? '收起自测输入' : '自定义输入'}
          <ChevronDown />
        </button>
      )}
      {custom && showInput && (
        <div className="stdin">
          <label>
            标准输入 <small>每行对应一次 input()</small>
            <textarea
              disabled={busy}
              rows={full ? 2 : 3}
              value={input}
              spellCheck={false}
              maxLength={30000}
              placeholder="可留空"
              onChange={(e) => {
                setInput(e.target.value);
                show(null);
                if (lab) patch({ drafts: { ...db.drafts, 'lab:input': e.target.value } });
              }}
            />
          </label>
        </div>
      )}
      <div className="runbar">
        {full && (
          <button className="secondary closeFocus" onClick={toggleFull} aria-label="收起专注模式">
            <X />
          </button>
        )}
        {busy ? (
          <button className="secondary bad" onClick={() => sessionRef.current?.stop()}>
            <Square fill="currentColor" />
            停止运行
          </button>
        ) : (
          <>
            {!exam && (
              <button className="secondary tracestart" title="逐行回放" onClick={() => run(false, true)}>
                <StepForward /> {lab ? '逐行回放' : '逐行'}
              </button>
            )}
            <button className={lab ? 'primary' : 'secondary'} onClick={() => run()}>
              <Play />
              {lab ? '运行代码' : custom ? '运行自测' : '运行样例'}
            </button>
            {!lab && (
              <button className="primary" onClick={() => run(true)}>
                <Send />
                {previous ? '重新提交' : '提交判题'}
                <span className="testcount">· {q.tests.length} 组</span>
              </button>
            )}
          </>
        )}
      </div>
      <div className="resultBox" ref={target} aria-live="polite">
        {busy && (
          <p className="busy">
            {state.includes('加载')
              ? '正在下载 Python 环境，首次加载较慢，请稍等…'
              : state.includes('准备中')
                ? '正在准备 Python 环境…'
                : traceMode
                  ? '正在记录变量…'
                  : '正在运行…'}
          </p>
        )}
        {result ? (
          <>
            {result.trace && result.results?.[0]?.frames?.length > 0 && (
              <Replay data={result.results[0]} source={result.source} jump={jump} />
            )}
            {!exam && q && result.submit && (
              <Reflection
                subject="python"
                q={q}
                correct={result.ok}
                help={assisted}
                bank={bank}
                onPractice={(l) => open(l[0].id, l)}
              />
            )}
            <Results
              jump={jump}
              result={result}
              blind={blind}
              assisted={assisted}
              again={again}
              againLabel={againLabel}
            />
          </>
        ) : previous ? (
          <p className="hint">本题已提交。修改代码后需要重新提交。</p>
        ) : null}
      </div>
    </div>
  );
}
function Replay({ data, source, jump }) {
  const { frames, truncated } = data;
  const [at, setAt] = useState(0),
    [playing, setPlay] = useState(false);
  const last = frames.length - 1,
    frame = frames[at],
    previous = frames[at - 1];
  const code = source.split('\n');
  useEffect(() => {
    if (!playing) return;
    if (at === last) {
      setPlay(false);
      return;
    }
    const t = setTimeout(() => setAt(at + 1), 850);
    return () => clearTimeout(t);
  }, [at, playing, last]);
  function seek(to) {
    setPlay(false);
    setAt(to);
  }
  return (
    <section className="panel replay">
      <div className="flex">
        <b>
          <StepForward /> 执行轨迹
        </b>
        <small>
          {at + 1} / {frames.length} 步
        </small>
      </div>
      <div className="playctrl">
        <button aria-label="回到起点" disabled={at === 0} onClick={() => seek(0)}>
          <ChevronsLeft />
        </button>
        <button aria-label="上一步" disabled={at === 0} onClick={() => seek(at - 1)}>
          <ChevronLeft />
        </button>
        <input
          aria-label="回放进度"
          type="range"
          value={at}
          min="0"
          max={last}
          onChange={(e) => seek(+e.target.value)}
        />
        <button aria-label="下一步" disabled={at === last} onClick={() => seek(at + 1)}>
          <ChevronRight />
        </button>
        <button
          className="soft"
          onClick={() => {
            if (at === last) setAt(0);
            setPlay(!playing);
          }}
        >
          {playing ? '暂停' : '播放'}
        </button>
      </div>
      <button className="traceLine" onClick={() => jump(frame.line)}>
        <span>
          {frame.scope === '<module>' ? '主程序' : frame.scope} ·{' '}
          {frame.event === 'line' ? '即将执行' : frame.event === 'return' ? '结束或返回' : '发生异常'} ·
          第 {frame.line} 行 <ArrowUpRight size={14} />
        </span>
        <pre>{code[frame.line - 1]}</pre>
      </button>
      <Vars frame={frame} previous={previous} />
      {frame.output && <pre className="traceOut">{frame.output}</pre>}
      <small>显示该步开始前的变量，变化项已高亮。{truncated ? '仅回放前 180 步。' : ''}</small>
    </section>
  );
}
function Results({ result: r, blind, assisted, jump, again, againLabel }) {
  const [at, set] = useState(null);
  if (r.error)
    return (
      <div className="feedback fail" role="alert">
        {r.error}
      </div>
    );
  const count = r.results.filter((x) => x.ok).length,
    index =
      at ??
      Math.max(
        0,
        r.results.findIndex((x) => !x.ok),
      ),
    fail = r.results[index];
  const hidden = r.submit && blind;
  const title = r.custom
    ? fail.kind
      ? '运行出错'
      : '运行输出'
    : r.submit
      ? r.ok
        ? '全部通过'
        : '还有未通过的测试'
      : r.ok
        ? '样例通过'
        : '样例未通过';
  const good = r.custom ? !fail.kind : r.ok;
  const seen = (c) =>
    c === undefined
      ? '结尾'
      : c === ' '
        ? '空格'
        : c === '\n'
          ? '换行'
          : c === '\t'
            ? '制表符'
            : '「' + c + '」';
  return (
    <div className={'feedback ' + (good ? 'pass' : 'fail')}>
      <strong>
        {good ? <CheckCircle2 /> : <CircleX />}
        {title}
        {r.submit ? ' · ' + count + ' / ' + r.results.length : ''}
      </strong>
      {!hidden && !r.trace && !r.lab && (
        <small className="v-runtime">
          本机执行合计 {r.results.reduce((total, x) => total + (x.elapsedMs || 0), 0).toFixed(2)} ms ·
          含编译与测试，不计 Python 启动
        </small>
      )}
      {r.submit && (
        <div className="testbar">
          {r.results.map((x, i) => (
            <button
              key={i}
              disabled={hidden}
              aria-pressed={!hidden && i === index}
              className={x.ok ? 'ok' : 'bad'}
              onClick={() => set(i)}
            >
              {i + 1}
              {x.ok ? <Check /> : <X />}
            </button>
          ))}
        </div>
      )}
      {!hidden && r.submit && (
        <details className="v-test-results">
          <summary>查看全部测试 · {r.results.length} 组</summary>
          {r.results.map((item, i) => (
            <button className="v-statrow" key={i} onClick={() => set(i)} aria-pressed={index === i}>
              <span>
                第 {i + 1} 组<small>{item.input ? '输入 ' + item.input.slice(0, 100) : '无输入'}</small>
              </span>
              <b className={item.ok ? 'ok' : 'bad'}>{item.ok ? '通过' : item.kind || '输出不同'}</b>
              <small>{item.elapsedMs} ms</small>
            </button>
          ))}
        </details>
      )}
      {hidden ? (
        <small>盲判仅显示各组是否通过。</small>
      ) : fail.kind ? (
        <>
          <p>
            <b>
              {fail.line ? '第 ' + fail.line + ' 行 · ' : ''}
              {fail.kind === 'RequiredFunction'
                ? '题目要求'
                : fail.kind === 'OutputLimit'
                  ? '输出超限'
                  : fail.kind}
            </b>
          </p>
          <p>
            第 {index + 1} 组 {fail.input != null ? ' · 输入 ' + (fail.input || '（空）') : ''}
          </p>
          <ErrorHelp error={fail} />
          <pre>{fail.message}</pre>
          {advice[fail.kind] && <p>{advice[fail.kind]}</p>}
          {fail.line > 0 && (
            <button className="plain bad" onClick={() => jump(fail.line)}>
              定位到第 {fail.line} 行 <ArrowUpRight size={15} />
            </button>
          )}
        </>
      ) : r.custom ? (
        <>
          <pre>{fail.output || '（无输出）'}</pre>
          {r.lab && !r.trace && (
            <small className="v-runtime">
              本机执行 {(fail.elapsedMs || 0).toFixed(2)} ms · 不计 Python 启动
            </small>
          )}
          {fail.stderr && <pre>{fail.stderr}</pre>}
        </>
      ) : (
        (!r.ok || at !== null) && (
          <>
            <p>第 {index + 1} 组输入</p>
            <pre>{fail.input || '（空）'}</pre>
            <div className="sample">
              <div>
                预期输出<pre>{fail.expected || '（空）'}</pre>
              </div>
              <div>
                实际输出<pre>{fail.actual || '（空）'}</pre>
              </div>
            </div>
            {!fail.ok && (
              <p>
                从第 {fail.at + 1} 个字符开始不同。预期为{seen(fail.expected[fail.at])}，实际为
                {seen(fail.actual[fail.at])}。
              </p>
            )}
          </>
        )
      )}
      {r.submit && r.ok && assisted && (
        <>
          <p>重新独立做对一次，就能标记为已掌握。</p>
          <button className="secondary" onClick={again}>
            <RefreshCw />
            {againLabel}
          </button>
        </>
      )}
    </div>
  );
}
const paperTitle = (paperId) => PYTHON_PAPERS.find((p) => p.id === paperId)?.title;
const dayLabel = (t) => {
  const d = new Date(t);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};
export function ExamStart() {
  const { go, db, patch } = useApp(),
    [duration, set] = useState(60);
  function start() {
    const drafts = Object.fromEntries(Object.entries(db.drafts).filter(([k]) => !k.endsWith(':exam')));
    patch({ exam: newExam(duration), drafts });
    go('test');
  }
  function startFixed(paperId) {
    const drafts = Object.fromEntries(Object.entries(db.drafts).filter(([k]) => !k.endsWith(':exam')));
    patch({ exam: newFixedExam(paperId, duration), drafts });
    go('test');
  }
  function viewFixed(entry) {
    patch({
      report: {
        results: entry.results,
        date: entry.date,
        duration: entry.duration,
        paperId: entry.paperId,
      },
    });
    go('result');
  }
  return (
    <div className="narrow exam-entry">
      <Top />
      <ExamHeader label="Python" />
      <div className="exam-plans python-plan">
        <ExamPlan
          title="期末结构卷 · 30 题"
          minutes={db.exam?.duration || duration}
          parts={[
            ['单选题', 25, 2],
            ...EXAM_CATS.map((cat) => ['编程 · ' + cat, 1, 10]),
          ]}
        >
          <p>和期末一样：25 道单选，编程五类各一道（第 26–30 题，题面标明类别）。编程题需通过全部测试，考试期间关闭提示和讲解。</p>
        </ExamPlan>
        <section className="panel exam-settings">
          <h2>考试时长</h2>
          {db.exam ? (
            <button className="primary" onClick={() => go('test')}>
              返回考试 <ArrowRight />
            </button>
          ) : (
            <>
              <Tabs
                name="考试时长"
                items={['30 分钟', '45 分钟', '60 分钟', '90 分钟']}
                value={duration + ' 分钟'}
                change={(s) => set(parseInt(s))}
              />
              <p>每道题都要单独提交，交卷前可以修改。时间到后自动交卷，未提交的题会收进错题本。</p>
              <button className="primary" onClick={start}>
                <Timer />
                开始考试
              </button>
            </>
          )}
        </section>
      </div>
      {db.report && (
        <button className="panel last-report" onClick={() => go('result')}>
          上次成绩 {examScore(db.report.results)} 分
          {db.report.paperId ? ` · ${paperTitle(db.report.paperId)}` : ' · 随机卷'} · 查看报告{' '}
          <ChevronRight />
        </button>
      )}
      <section className="fixed-papers">
        <h2>固定模拟卷 · 5 套</h2>
        <p>
          每套题目固定不变，25 单选 + 5 编程（五类各一），难度和考点按期末卷配平。隔几天重做同一套，看分数涨没涨；成绩按套记录，不进错题本和刷题进度。
        </p>
        {PYTHON_PAPERS.map((paper) => {
          const history = (db.fixedHistory || []).filter((h) => h.paperId === paper.id);
          const best = history.length ? Math.max(...history.map((h) => h.score)) : null;
          const last = history[history.length - 1];
          return (
            <article className="panel fixed-paper" key={paper.id}>
              <div className="fixed-paper-head">
                <h3>{paper.title}</h3>
                <span>
                  {history.length
                    ? `已考 ${history.length} 次 · 最高 ${best} 分 · 最近 ${last.score} 分（${dayLabel(last.date)}）`
                    : '还没考过'}
                </span>
              </div>
              <p>{paper.focus}</p>
              {history.length > 0 && (
                <div className="fixed-history">
                  {history.map((h, i) => (
                    <button key={i} className="soft" onClick={() => viewFixed(h)}>
                      第{i + 1}次 {h.score} 分 · {dayLabel(h.date)}
                    </button>
                  ))}
                </div>
              )}
              {db.exam ? (
                <button className="secondary" onClick={() => go('test')}>
                  先完成进行中的考试
                </button>
              ) : (
                <button className="primary" onClick={() => startFixed(paper.id)}>
                  <Timer />
                  {history.length ? '重做这套' : '开始这套'} · {duration} 分钟
                </button>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
function ExamNav() {
  const { db, patch } = useApp(),
    e = db.exam;
  const [confirm, set] = useState(false);
  return (
    <div className="flex foot">
      <button
        className="secondary"
        disabled={!e.at}
        onClick={() => patch({ exam: { ...e, at: e.at - 1 } })}
      >
        <ChevronLeft />
        上一题
      </button>
      {e.at < e.ids.length - 1 ? (
        <button className="primary" onClick={() => patch({ exam: { ...e, at: e.at + 1 } })}>
          下一题
          <ArrowRight />
        </button>
      ) : (
        <button className="primary" onClick={() => set(true)}>
          交卷
        </button>
      )}
      {confirm && <EndConfirm close={() => set(false)} />}
    </div>
  );
}
function EndConfirm({ close }) {
  const { db, update, go } = useApp();
  return (
    <Modal close={close} title="确认交卷">
      <FlagSummary sheet={db.exam} ids={db.exam.ids} />
      <p>
        已提交 {Object.keys(db.exam.answers).length} / {db.exam.ids.length} 题。未提交的题按 0
        分计算。
      </p>
      <div className="flex">
        <button className="secondary" onClick={close}>
          继续答题
        </button>
        <button
          className="primary"
          onClick={() => {
            update(finish);
            go('result', true);
          }}
        >
          确认交卷
        </button>
      </div>
    </Modal>
  );
}
export function Exam() {
  const { db, patch, go } = useApp(),
    e = db.exam;
  const [confirm, set] = useState(false),
    [now, tick] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  // Some browsers return a promise here. React effects can only return cleanup functions.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [e.at]);
  const left = Math.max(0, Math.ceil((e.until - now) / 1000));
  return (
    <>
      <div className="examhead panel">
        <div className="flex">
          <button data-leave-exam="true" className="plain" onClick={() => go('home')}>
            <ArrowLeft />
            暂离
          </button>
          <b className={left < 60 ? 'bad' : ''}>
            <Clock size={18} />
            {pad(Math.floor(left / 60))}:{pad(left % 60)}
          </b>
          <button className="soft" onClick={() => set(true)}>
            交卷
          </button>
        </div>
        <div className="nums">
          {e.ids.map((x, i) => (
            <button
              key={x}
              className={(e.at === i ? 'active ' : '') + (e.answers[x] ? 'answered' : '')}
              data-flagged={e.marked?.includes(x) || undefined}
              aria-label={
                '第 ' +
                (i + 1) +
                ' 题' +
                (e.cats?.[i] ? ' 编程·' + e.cats[i] : '') +
                (e.answers[x] ? ' 已提交' : '') +
                (e.marked?.includes(x) ? ' 已标记' : '')
              }
              onClick={() => patch({ exam: { ...e, at: i } })}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <Practice key={e.at} exam id={e.ids[e.at]} />
      {confirm && <EndConfirm close={() => set(false)} />}
    </>
  );
}
export function Report() {
  const { db, open, go } = useApp(),
    r = db.report.results,
    score = examScore(r),
    choiceOk = r.filter((x) => x.ok && examById[x.id].kind !== 'program').length,
    programOk = r.filter((x) => x.ok && examById[x.id].kind === 'program').length;
  return (
    <div className="narrow">
      <Top />
      <div className="panel statement">
        <div className="qmeta">
          <span>
            {db.report.paperId
              ? `${paperTitle(db.report.paperId)} · 考试报告（${dayLabel(db.report.date)}）`
              : '模拟考试报告 · 随机卷'}
          </span>
        </div>
        <h1>
          {score} 分 <small> / 100</small>
        </h1>
        <p>
          {r.length === 30
            ? `单选答对 ${choiceOk} / 25，编程通过 ${programOk} / 5`
            : `共答对 ${choiceOk + programOk} 题`}
          ，未提交 {r.filter((x) => !x.answered).length} 题。点开每道题可看答案和解析。
        </p>
        {r.map((x, i) => {
          const p = examById[x.id];
          return (
            <details className="article report" key={p.id}>
              <summary>
                {x.ok ? <CheckCircle2 className="ok" /> : <CircleX className="bad" />}
                {i + 1}. {p.title}
                {x.cat && <em className="report-cat">编程 · {x.cat}</em>}
                <ChevronDown />
              </summary>
              <p>{p.prompt}</p>
              {p.code && <Snippet code={p.code} numbered={p.codeLineNumbers} />}
              <small>你的答案</small>
              <pre>{x.answered ? x.text : '未提交'}</pre>
              {p.kind === 'program' ? (
                <Solution q={p} submitted={x.text} />
              ) : (
                <>
                  <h3>答案为 {answerOf(p)}</h3>
                  <p>{p.explanation}</p>
                </>
              )}
              <button className="secondary" onClick={() => open(x.id, r)}>
                独立重做 <ArrowRight />
              </button>
            </details>
          );
        })}
        <div className="flex foot">
          {!db.report.paperId && (
            <button className="secondary" onClick={() => go('review')}>
              打开错题本
            </button>
          )}
          <button className="primary" onClick={() => go('exam')}>
            再考一次 <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}

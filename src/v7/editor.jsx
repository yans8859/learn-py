import { useRef, useEffect, useState, useMemo } from 'react';
import { StyleModule } from 'style-mod';
import { EditorState } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
} from '@codemirror/view';
import {
  indentWithTab,
  history,
  historyKeymap,
  defaultKeymap,
  undo,
  redo,
  indentMore,
  indentLess,
} from '@codemirror/commands';
import {
  closeBrackets,
  closeBracketsKeymap,
  autocompletion,
  completionKeymap,
} from '@codemirror/autocomplete';
import { bracketMatching, HighlightStyle, syntaxHighlighting, indentUnit } from '@codemirror/language';
import { python, pythonLanguage } from '@codemirror/lang-python';
import { highlightTree, tags as t } from '@lezer/highlight';
import {
  Minimize2,
  Maximize2,
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  Copy,
  IndentIncrease,
  IndentDecrease,
  Terminal,
  Check,
} from 'lucide-react';
import { useApp } from './shared';
import { download } from './store';
const style = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.modifier], color: 'var(--kw)' },
  {
    tag: [t.function(t.variableName), t.standard(t.variableName), t.definition(t.variableName)],
    color: 'var(--fn)',
  },
  { tag: [t.string, t.special(t.string)], color: 'var(--str)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--num)' },
  { tag: t.comment, color: 'var(--comment)', fontStyle: 'italic' },
  { tag: t.operator, color: 'var(--op)' },
]);
if (style.module) StyleModule.mount(document, style.module);
const extTheme = EditorView.theme(
  {
    '&': { color: 'var(--code)', background: 'transparent', fontSize: 'var(--code-size)' },
    '.cm-content': { caretColor: 'var(--kw)', padding: '12px 0' },
    '.cm-line': { padding: '0 14px 0 6px' },
    '.cm-gutters': { color: 'var(--comment)', background: 'transparent', border: 'none' },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 12px' },
    '.cm-activeLine,.cm-activeLineGutter': { backgroundColor: '#ffffff09' },
    '.cm-cursor': { borderLeftColor: 'var(--kw)', borderLeftWidth: '2px' },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      fontFamily: 'var(--mono)',
      lineHeight: '1.72',
      overflow: 'auto',
      minHeight: '246px',
      maxHeight: '54vh',
    },
    '.cm-selectionBackground,&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'var(--selection)!important',
    },
    '.cm-tooltip': {
      background: '#233853',
      color: '#e3efff',
      border: '1px solid #4d6382',
      borderRadius: '7px',
    },
    '.cm-tooltip-autocomplete > ul': { maxWidth: 'min(320px,70vw)' },
    '.cm-completionDetail': { opacity: 0.75 },
  },
  { dark: true },
);
export function Editor({ initial, value, onChange, onRun, full, toggleFull, state, editor, busy }) {
  const host = useRef(),
    handler = useRef(),
    { db } = useApp(),
    [reset, setReset] = useState(false);
  handler.current = { onChange, onRun, busy };
  useEffect(() => {
    const run = () => {
      if (!handler.current.busy) handler.current.onRun();
      return true;
    };
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          history(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          drawSelection(),
          indentUnit.of('    '),
          EditorState.tabSize.of(4),
          python(),
          bracketMatching(),
          closeBrackets(),
          autocompletion({ activateOnTypingDelay: 280, maxRenderedOptions: 6 }),
          syntaxHighlighting(style),
          extTheme,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': 'Python 代码编辑器',
            spellcheck: 'false',
            autocapitalize: 'off',
            autocorrect: 'off',
          }),
          keymap.of([
            { key: 'Mod-Enter', run },
            ...closeBracketsKeymap,
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) handler.current.onChange(u.state.doc.toString());
          }),
        ],
      }),
    });
    editor.current = view;
    return () => {
      view.destroy();
      editor.current = null;
    };
  }, []);
  const action = (op) => {
    const v = editor.current;
    if (v) {
      op(v);
      v.focus();
    }
  };
  const resetEditor = () => {
    action((v) => v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: initial } }));
    setReset(false);
  };
  return (
    <section className="ide" style={{ '--code-size': db.font + 'px' }}>
      <div className="flex idebar">
        <span>
          <Terminal /> main.py
        </span>
        <div className="row">
          <button
            title={full ? '退出全屏' : '全屏编辑'}
            aria-label={full ? '退出全屏' : '全屏编辑'}
            aria-pressed={full}
            onClick={toggleFull}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
          <button title="撤销" aria-label="撤销" onClick={() => action(undo)}>
            <Undo2 />
          </button>
          <button title="重做" aria-label="重做" onClick={() => action(redo)}>
            <Redo2 />
          </button>
          <button title="重置代码" aria-label="重置代码" onClick={() => setReset(!reset)}>
            <RotateCcw />
          </button>
          <button
            title="保存为 .py 文件"
            aria-label="保存代码"
            onClick={() => download('main.py', value, 'text/plain')}
          >
            <Download />
          </button>
        </div>
      </div>
      {reset && (
        <div className="resetline">
          恢复初始代码？<button onClick={resetEditor}>恢复</button>
          <button onClick={() => setReset(false)}>取消</button>
        </div>
      )}
      <div className="codehost" ref={host} />
      <div className="symbolbar" onMouseDown={(e) => e.preventDefault()}>
        <button title="缩进" aria-label="缩进" onClick={() => action(indentMore)}>
          <IndentIncrease />
        </button>
        <button title="取消缩进" aria-label="取消缩进" onClick={() => action(indentLess)}>
          <IndentDecrease />
        </button>
        {[
          ':',
          '=',
          '()',
          '[]',
          "'" + "'",
          '"' + '"',
          ',',
          '.',
          '_',
          '==',
          '!=',
          '%',
          '//',
          '+',
          '-',
          '*',
          '#',
        ].map((s) => (
          <button
            key={s}
            onClick={() =>
              action((v) => {
                const pos = v.state.selection.main;
                const pair = ['()', '[]', "''", '""'].includes(s);
                const insert = pair ? s[0] + v.state.sliceDoc(pos.from, pos.to) + s[1] : s;
                v.dispatch({
                  changes: { from: pos.from, to: pos.to, insert },
                  selection: { anchor: pos.from + insert.length - Number(pair) },
                  scrollIntoView: true,
                });
              })
            }
          >
            {s}
          </button>
        ))}
      </div>
      <footer>
        <span>
          <i className={state.startsWith('Python') && !state.includes('准备中') ? 'led' : ''} />
          {state}
        </span>
        <span>
          4 空格<span className="desktopKeys"> · Ctrl ↵ 运行</span>
        </span>
      </footer>
    </section>
  );
}
export function Snippet({ code, numbered = false }) {
  const { toast } = useApp();
  const [copied, mark] = useState(false);
  const blocks = useMemo(() => {
    const lines = [[]];
    let i = 0;
    const add = (s, c) =>
      s.split('\n').forEach((text, n) => {
        if (n) lines.push([]);
        if (text)
          lines.at(-1).push(
            <span key={lines.at(-1).length} className={c}>
              {text}
            </span>,
          );
      });
    highlightTree(pythonLanguage.parser.parse(code), style, (from, to, c) => {
      add(code.slice(i, from));
      add(code.slice(from, to), c);
      i = to;
    });
    add(code.slice(i));
    return lines;
  }, [code]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      mark(true);
      setTimeout(() => mark(false), 1550);
    } catch {
      toast('可长按或选中代码复制');
    }
  }
  return (
    <div className="snippet">
      <span className="p-code-title">
        <Terminal size={17} /> Python
      </span>
      <button aria-label="复制代码" title="复制代码" onClick={copy}>
        {copied ? <Check /> : <Copy />}
      </button>
      <pre>
        {blocks.map((l, i) => (
          <div key={i}>
            {numbered && <span className="ln">{i + 1}</span>}
            <span>{l.length ? l : ' '}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}

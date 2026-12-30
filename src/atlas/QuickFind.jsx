import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, BookOpen, ChevronRight, FileQuestion, CornerDownLeft, X } from 'lucide-react';
import { Modal, pad } from '../v7/shared';
import { labels } from '../v8/learning';

const normalize = (v) =>
  String(v ?? '')
    .normalize('NFKC')
    .trim()
    .toLocaleLowerCase();
const levelOf = (q) => q.lv ?? q.level;

function results(data, words, notes) {
  const terms = normalize(words).split(/\s+/);
  return data
    .map((q) => {
      const title = normalize(q.title);
      const full = [
        q.title,
        q.prompt,
        q.stem,
        q.code,
        q.tag,
        q.src,
        q.body,
        q.tags,
        q.oneLiner,
        notes[q.id],
      ]
        .map(normalize)
        .join(' ');
      const score = terms.reduce((n, k) => n + (title.startsWith(k) ? 2 : title.includes(k) ? 1 : 0), 0);
      return { q, score, match: terms.every((k) => full.includes(k)) };
    })
    .filter((x) => x.match)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.q);
}

function Finder(props) {
  const { subject, bank, articles, notes, practice, openArticle, hide, levels, current } = props;
  const [term, setTerm] = useState('');
  const [type, setType] = useState('auto');
  const [cursor, setCursor] = useState(0);
  const input = useRef(null);
  const list = useRef(null);
  const questions = useMemo(() => results(bank, term, notes), [bank, term, notes]);
  const topics = useMemo(() => results(articles, term, {}), [articles, term]);
  const reading = type === 'articles' || (type === 'auto' && !questions.length && topics.length > 0);
  const group = reading ? topics : questions;
  const Icon = reading ? BookOpen : FileQuestion;
  function visit(q) {
    if (!q) return;
    hide();
    if (reading) openArticle(q.id);
    else practice(group, group.indexOf(q));
  }
  function filter(nextType) {
    setType(nextType);
    setCursor(0);
    if (list.current) list.current.scrollTop = 0;
    input.current?.focus();
  }
  function move(e) {
    if (e.nativeEvent.isComposing || !group.length) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      visit(group[cursor]);
    }
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const next = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + group.length) % group.length;
      setCursor(next);
      list.current?.children[next]?.scrollIntoView({ block: 'nearest' });
    }
  }
  useEffect(() => {
    input.current?.focus();
  }, []);
  const subjectName = labels[subject];
  return (
    <Modal title={'搜索 · ' + subjectName} close={hide} wide>
      <div className="quick-find">
        <div className="find-field">
          <Search />
          <input
            ref={input}
            type="text"
            aria-label="搜索题目、笔记或知识点"
            placeholder="搜索题目、笔记或知识点"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              filter('auto');
            }}
            onKeyDown={move}
            role="combobox"
            aria-expanded="true"
            aria-controls="find-results"
            aria-autocomplete="list"
            aria-activedescendant={group.length ? 'match-' + cursor : undefined}
          />
          {term && (
            <button
              type="button"
              className="icon"
              aria-label="清空搜索"
              onClick={() => {
                setTerm('');
                filter('auto');
              }}
            >
              <X />
            </button>
          )}
        </div>
        <div className="find-types" role="group" aria-label="搜索范围">
          <button onClick={() => filter('questions')} aria-pressed={!reading}>
            题目 <span>{questions.length}</span>
          </button>
          <button onClick={() => filter('articles')} aria-pressed={reading}>
            知识点 <span>{topics.length}</span>
          </button>
        </div>
        <div role="listbox" id="find-results" ref={list} aria-label="搜索结果">
          {group.map((q, i) => {
            const n = levelOf(q);
            return (
              <button
                key={q.id}
                type="button"
                tabIndex={-1}
                role="option"
                id={'match-' + i}
                aria-selected={cursor === i}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse') setCursor(i);
                }}
                onClick={() => visit(q)}
              >
                <Icon />
                <span>
                  <b>{q.title}</b>
                  <small>
                    {n ? '第 ' + pad(n) + ' 关 · ' + (levels[n - 1]?.name ?? '') : subjectName}
                    {q === current && ' · 下一道必做题'}
                    {!reading && notes[q.id] && ' · 有笔记'}
                  </small>
                </span>
                {cursor === i ? <CornerDownLeft /> : <ChevronRight />}
              </button>
            );
          })}
        </div>
        {!group.length && (
          <p role="status">没有匹配的{reading ? '知识点' : '题目'}，试试更短的关键词。</p>
        )}
      </div>
    </Modal>
  );
}

export function QuickFind(props) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const listen = (e) => {
      if (e.isComposing || e.repeat || e.altKey || document.querySelector('dialog[open]')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);
  return (
    <>
      <button
        type="button"
        className="atlas-find"
        aria-label="搜索题目或知识点"
        title="搜索题目或知识点"
        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => setOpen(true)}
      >
        <Search />
        <span>搜索题目或知识点</span>
        <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      {open && <Finder {...props} hide={() => setOpen(false)} />}
    </>
  );
}

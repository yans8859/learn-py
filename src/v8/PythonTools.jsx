import { drills } from './drills';
import { useRef, useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, CodeXml, RefreshCw, Play } from 'lucide-react';
import { read, write } from './storage';
import { session, compare } from '../v7/engine';
import { Tabs } from '../v7/shared';
export function ErrorHelp({ error: e }) {
  const msg = e.message || '';
  const name = msg.match(/'([^']+)'/)?.[1] || '';
  const tip = /expected ':'/.test(msg)
    ? '这一行末尾缺少英文冒号 : 。'
    : /unterminated string/.test(msg)
      ? '字符串还没有结束。补上相同的引号。'
      : /unexpected indent/.test(msg)
        ? '这一行比上文多缩进了一层。'
        : /invalid literal for int/.test(msg)
          ? '这段输入不能直接转成整数。检查空格、小数点和空行。'
          : /can only concatenate str/.test(msg)
            ? '不能直接用 + 拼接文字和数字。先用 str() 或 int() 统一类型。'
            : /not enough values to unpack/.test(msg)
              ? '左边要接收的值比右边提供的多。检查 split() 拆出了几项。'
              : /too many values to unpack/.test(msg)
                ? '拆出的值太多，检查接收变量的个数或分隔符。'
                : e.kind === 'NameError' && name
                  ? '找不到 ' + name + '。检查拼写、大小写，以及它是否在这一行之前赋值。'
                  : e.kind === 'IndentationError'
                    ? '冒号后面的代码块需要缩进，建议每层四个空格。'
                    : e.kind === 'IndexError'
                      ? '长度为 n 的列表，最后一个正向下标是 n-1。检查循环的终点。'
                      : e.kind === 'TypeError' && /not callable/.test(msg)
                        ? '把一个普通值当成函数调用了。检查圆括号前的变量。'
                        : e.kind === 'ZeroDivisionError'
                          ? '计算前先处理除数为零的情况。'
                          : null;
  return tip ? (
    <p className="v-explain">
      <b>定位建议　</b>
      {tip}
    </p>
  ) : null;
}
export function Contrast({ mine, reference }) {
  const one = mine.split('\n'),
    two = reference.split('\n');
  return (
    <div className="v-compare">
      <div>
        <b>我的代码</b>
        <b>参考代码</b>
      </div>
      {Array.from({ length: Math.max(one.length, two.length) }, (_, i) => (
        <div key={i} className={one[i] === two[i] ? '' : 'change'}>
          <code>{one[i] || ' '}</code>
          <code>{two[i] || ' '}</code>
        </div>
      ))}
      <small>高亮表示同一行的文本不同，写法不同也可以通过判题。</small>
    </div>
  );
}
export function Vars({ frame, previous }) {
  const prev = previous?.scope === frame.scope ? previous.values : {};
  const keys = [...new Set([...Object.keys(prev), ...Object.keys(frame.values)])];
  return keys.length ? (
    <div className="v-vars">
      <table>
        <thead>
          <tr>
            <th>变量</th>
            <th>上一步</th>
            <th>当前值</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => (
            <tr key={k} className={prev[k] !== frame.values[k] ? 'change' : ''}>
              <td>{k}</td>
              <td>{prev[k] ?? '—'}</td>
              <td>{frame.values[k] ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <small>当前作用域暂时没有变量</small>
  );
}
export function Drills({ open, toggle }) {
  const [mode, pick] = useState('补全代码'),
    [at, index] = useState(0),
    [done, setDone] = useState(() => read('python.drills', []));
  const items = drills.filter((d) => d[0] === mode);
  return (
    <details className="panel v-drill" open={open} onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>
        <CodeXml />
        代码训练{' '}
        <small>
          {done.length} / {drills.length} 已通过
        </small>
      </summary>
      <Tabs
        items={['补全代码', '排列代码', '修改错误']}
        value={mode}
        change={(m) => {
          pick(m);
          index(0);
        }}
      />
      <div className="v-chips">
        {items.map((d, i) => (
          <button key={d[1]} aria-pressed={i === at} onClick={() => index(i)}>
            {done.includes(d[1]) ? '✓ ' : ''}
            {d[1]}
          </button>
        ))}
      </div>
      <Drill
        key={items[at][1]}
        item={items[at]}
        pass={(title) => {
          const list = [...new Set([...done, title])];
          setDone(list);
          write('python.drills', list);
        }}
      />
    </details>
  );
}
function Drill({ item, pass }) {
  const [type, title, prompt, source, answer, tests] = item;
  const scramble = () => [2, 0, 3, 1].map((i) => source.split('\n')[i]);
  const [lines, sort] = useState(scramble),
    [value, set] = useState(type === '修改错误' ? source : ''),
    [busy, lock] = useState(false),
    [message, say] = useState('');
  const runner = useRef(null);
  useEffect(
    () => () => {
      runner.current?.stop();
      runner.current = null;
    },
    [],
  );
  async function run() {
    const code =
      type === '排列代码'
        ? lines.join('\n')
        : type === '补全代码'
          ? source.replace('___', () => value)
          : value;
    const task = session();
    runner.current = task;
    lock(true);
    say('');
    try {
      const cases = tests.map(([input, output]) => ({ input, output, emptyLine: true })),
        results = await task.run(code, cases);
      if (runner.current !== task) return;
      const bad = results.map((r, i) => compare(cases[i], r, true)).find((x) => !x.ok);
      if (bad)
        say(
          bad.kind
            ? bad.kind + ' · ' + bad.message
            : '输入 ' + bad.input + '，预期 ' + bad.expected + '，实际 ' + (bad.actual || '无输出'),
        );
      else {
        say(tests.length + ' 组测试全部通过');
        pass(title);
      }
    } catch (e) {
      say(e.message);
    } finally {
      task.stop();
      lock(false);
    }
  }
  return (
    <div className="v-drillbody">
      <p>{prompt}</p>
      {type === '补全代码' && (
        <>
          <pre>{source}</pre>
          <input
            className="answer"
            placeholder="填写缺失的代码"
            value={value}
            onChange={(e) => {
              say('');
              set(e.target.value);
            }}
            disabled={busy}
          />
        </>
      )}
      {type === '排列代码' &&
        lines.map((line, i) => (
          <div className="v-sort" key={line}>
            <code>{line}</code>
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                className="icon"
                aria-label={(dir === 1 ? '下移' : '上移') + '第' + (i + 1) + '行'}
                disabled={busy || !lines[i + dir]}
                onClick={() => {
                  const a = [...lines];
                  a.splice(i + dir, 0, ...a.splice(i, 1));
                  sort(a);
                  say('');
                }}
              >
                {dir === 1 ? <ArrowDown /> : <ArrowUp />}
              </button>
            ))}
          </div>
        ))}
      {type === '修改错误' && (
        <textarea
          rows={5}
          aria-label="修改代码"
          spellCheck={false}
          value={value}
          disabled={busy}
          onChange={(e) => {
            say('');
            set(e.target.value);
          }}
        />
      )}
      <div className="v-flex">
        <button className="primary" disabled={busy} onClick={run}>
          <Play size={15} />
          {busy ? '正在运行…' : '检查代码'}
        </button>
        <button
          className="subtle"
          disabled={busy}
          onClick={() => {
            say('');
            set(type === '修改错误' ? source : '');
            sort(scramble());
          }}
        >
          <RefreshCw size={16} />
          重置
        </button>
      </div>
      {message && (
        <div className={message.includes('全部通过') ? 'feedback pass' : 'feedback fail'} role="status">
          {message}
        </div>
      )}
      <details>
        <summary>参考写法</summary>
        <pre>{type === '修改错误' ? answer : source.replace('___', answer)}</pre>
      </details>
    </div>
  );
}

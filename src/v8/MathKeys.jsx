import { useState } from 'react';
import { Keyboard } from 'lucide-react';
export function MathKeys({ input, value, change, disabled = false }) {
  const [open, set] = useState(false);
  if (disabled) return null;
  const keys = [
    ['π', 'π'],
    ['√', 'sqrt()'],
    ['分数', '()/()'],
    ['x²', '^2'],
    ['xⁿ', '^()'],
    ['下标', '_()'],
    ['∫', '∫'],
    ['∞', '∞'],
    ['ln', 'ln()'],
    ['e', 'e'],
    ['×', '*'],
    ['÷', '/'],
    ['−', '-'],
    ['( )', '()'],
    ['+ C', '+C'],
    ['⌫', ''],
  ];
  return (
    <div className="v-keyboard">
      <button type="button" className="subtle" aria-expanded={open} onClick={() => set(!open)}>
        <Keyboard size={17} />
        {open ? '收起符号' : '数学键盘'}
      </button>
      {open && (
        <div>
          {keys.map(([s, t]) => (
            <button
              type="button"
              key={s}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                const el = input.current;
                if (!el) return;
                let start = el.selectionStart ?? value.length,
                  end = el.selectionEnd ?? start;
                if (!t && start === end) start = Math.max(0, start - 1);
                const p = start + (t.includes('(') ? t.indexOf('(') + 1 : t.length);
                change(value.slice(0, start) + t + value.slice(end));
                requestAnimationFrame(() => {
                  el.focus({ preventScroll: true });
                  el.setSelectionRange(p, p);
                });
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

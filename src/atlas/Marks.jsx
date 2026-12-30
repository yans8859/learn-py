// Small two-colour illustrations for the four practice tools. Their silhouettes stay
// readable on the compact mobile shelf without a second set of icon backgrounds.
const marks = {
  warm: (
    <g transform="rotate(9 22 22)">
      <path
        d="M23 4 9 24q-1.5 2.5 2 2.5h8l-1 12q0 3.2 2.5.8L36 17q1.7-3-1.2-3h-9l.5-9Q26 1.3 23 4"
        fill="#f18b29"
        stroke="#df7724"
        strokeWidth="1.5"
      />
      <path d="M23 4 9 22q-1.4 1.8.9 2.2h12L19 38l14-21H22l3-12q.5-4-2-1" fill="#ffbd43" />
      <path d="m8 9 3 3M4 17h3m24 14 3 3m1-9 4 1" stroke="#f59b27" />
    </g>
  ),
  code: (
    <g transform="rotate(-7 22 22)">
      <rect x="5" y="7" width="34" height="30" rx="5" fill="#3474da" />
      <path d="M5 16v-4q0-5 5-5h24q5 0 5 5v4" fill="#79b9ff" />
      <path d="m16 22-5 4 5 4m12-8 5 4-5 4m-4-10-4 12" stroke="#fff" strokeWidth="2.6" />
      <circle cx="10" cy="11.5" r="1.35" fill="white" />
      <circle cx="15" cy="11.5" r="1.35" fill="white" />
    </g>
  ),
  pen: (
    <g transform="rotate(-9 22 22)">
      <rect x="5" y="6" width="29" height="33" rx="5" fill="#437ce6" />
      <path d="M12 13h14M12 19h9M12 25h5" stroke="white" />
      <path d="M20 34l1-7L37 11l6 6-16 16Z" fill="#ffc05c" stroke="#fff" strokeWidth="1.8" />
      <path d="M21 28l5 5-6 1Z" fill="#244672" />
    </g>
  ),
  dice: (
    <g transform="rotate(12 22 22)">
      <rect x="6" y="5" width="32" height="34" rx="8" fill="#7864c5" />
      <rect x="6" y="5" width="32" height="30" rx="8" fill="#9780e7" />
      {[
        [14, 13],
        [30, 13],
        [22, 20],
        [14, 27],
        [30, 27],
      ].map(([x, y]) => (
        <circle key={x + ':' + y} cx={x} cy={y} r="2.8" fill="#fff" />
      ))}
    </g>
  ),
  chart: (
    <g>
      <rect x="5" y="22" width="8.5" height="15" rx="2.5" fill="#79d6b6" />
      <rect x="17.5" y="15" width="8.5" height="22" rx="2.5" fill="#40bd9d" />
      <rect x="30" y="5" width="8.5" height="32" rx="2.5" fill="#179b84" />
      <path d="m6 14 9-6 4 1 5-5" stroke="#22ac93" strokeWidth="2.8" />
    </g>
  ),
};
export function ToolMark({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="tool-mark"
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {marks[name]}
    </svg>
  );
}

export function ExamMark() {
  return (
    <svg
      className="exam-mark"
      aria-hidden="true"
      viewBox="0 0 150 124"
      fill="none"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="79" cy="108" rx="57" ry="6" fill="#dcaf69" opacity=".25" />
      <g transform="rotate(10 101 55)">
        <rect x="72" y="20" width="59" height="80" rx="5" fill="#ffd489" stroke="#bb7032" />
        <rect x="78" y="27" width="47" height="65" rx="2" fill="#fffefa" />
        <rect x="89" y="16" width="24" height="13" rx="4" fill="#427ab5" stroke="#2a5178" />
        <path d="M86 39h22m-22 8h28m-22 9h12m-12 9h27m-27 9h20" stroke="#a0bcd2" />
        <path d="m105 80 4 4 8-9" stroke="#f46d40" />
      </g>
      <g transform="rotate(-12 57 77)">
        <path d="M52 39v-9m-6 0h12m23 16 4-4m-1-2 4 4" stroke="#244973" strokeWidth="5" />
        <circle cx="52" cy="72" r="34" fill="#f57b45" stroke="#29486d" />
        <circle cx="52" cy="72" r="27" fill="#fffcf5" stroke="#29486d" />
        <path
          d="M52 72V55m0 17 11 6m-12-27h1m0 42h1m20-21v1m-42 0v-1"
          stroke="#29486d"
          strokeWidth="3.4"
        />
        <circle cx="52" cy="72" r="3.6" fill="#29486d" />
      </g>
      <path d="m19 38 5 3m6-15 3 6m92 78 10-3" stroke="#ed9542" strokeWidth="3.6" />
    </svg>
  );
}

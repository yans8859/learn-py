export function Bird({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 52 52" aria-hidden="true">
      <path fill="#172f53" d="M5 27C5 12 13 3 25 3s21 9 21 24c0 12-6 20-20 20S5 41 5 27Z" />
      <path
        fill="#fff8e8"
        d="M9 28c0-9 5-15 10-15 3 0 5 2 6.5 4.5C27 15 29 13 32 13c6 0 10 6 10 15 0 8-5 12-16 12S9 36 9 28Z"
      />
      <g fill="#142d50">
        <circle cx="18.5" cy="24" r="2.2" />
        <circle cx="32.5" cy="24" r="2.2" />
      </g>
      <path fill="#ff9c17" d="M20 29c1-1.6 3.5-2.7 5.5-2.7s4.6 1.1 5.6 2.7q-2.2 3.7-5.6 3.7T20 29Z" />
      <path fill="#cb3c16" d="M38 38q6-3 12-1l-2.4 3.3L50 43q-8 1-13 0Z" />
      <path fill="#f25822" d="M37 39q3 4.4 8 5.3l-2.4 2.1.4 3.5q-7.7-2.2-10.4-8Z" />
      <path
        fill="#ff6027"
        d="M6 33.5q19 7.6 38.5-.5c3.5-1.3 4.3 4.8 1 6.4q-20 9.8-40 .8c-3.5-1.7-3.4-8.2.5-6.7Z"
      />
    </svg>
  );
}

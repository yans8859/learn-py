export function Bird({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 52 52" aria-hidden="true">
      <rect x="1" y="1" width="50" height="50" rx="17" fill="#2465ed" />
      <path fill="#122952" d="M5 37Q10 2 29 6Q45 6 48 38Q43 50 26 50T5 37" />
      <path fill="#fff" d="M9 35Q6 12 19 13Q24 13 26 19Q33 8 40 16Q46 22 43 36Q25 48 9 35" />
      <g fill="#152541">
        <ellipse cx="18.8" cy="25.3" rx="2.4" ry="3.3" />
        <ellipse cx="34" cy="25.3" rx="2.4" ry="3.3" />
      </g>
      <path d="M21 30Q26 25 32 30Q28 37 21 30" fill="#ffa829" />
      <path d="M9 36Q28 43 43 35L44 40Q28 49 8 41Z" fill="#5adad0" />
    </svg>
  );
}

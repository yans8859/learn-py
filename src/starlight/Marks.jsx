import { useId } from 'react';
import { PaperDefs, Sheet } from './Scenery';

export function PenguinMark() {
  return (
    <svg viewBox="0 0 40 40" className="p-logo" aria-hidden="true">
      <path d="M5 31 Q3 3 18 3 Q31 2 33 20 L34 31Z" fill="#1d294a" stroke="#fffaf8" strokeWidth="1" />
      <path d="M12 30Q20 25 19 17C17 4 32 5 33 19L32 31Z" fill="#fffdf8" />
      <circle cx="26" cy="14" r="2.2" fill="#132138" />
      <path d="M31 15l8 2-7 4" fill="#ed9b34" />
      <path d="M3 26C12 24 22 31 32 27Q36 31 33 37L11 35L4 39L0 36Z" fill="#dd593f" />
      <path d="M4 34L13 27L11 35Z" fill="#b33b37" />
    </svg>
  );
}
export function Fold({ name }) {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const piece = (d, fill) => <Sheet d={d} tone={fill} fiber={id} alpha={0.5} />;
  const bar = (x, h) => (
    <g key={x}>
      {piece(
        'M' + x + ' 50v-' + h + 'l12 2v' + h + 'Z',
        x < 20 ? '#8eaddb' : x < 35 ? '#4c7bc5' : '#2451ad',
      )}
      {piece(
        'M' + (x + 12) + ' 52v-' + h + 'l5 -3v' + h + 'Z',
        x < 20 ? '#546a88' : x < 35 ? '#385495' : '#192e64',
      )}
      <path d={'M' + x + ' ' + (50 - h) + 'l5 -3 12 2 -5 3Z'} fill="#b6ceee" />
    </g>
  );
  return (
    <svg viewBox="0 0 70 64" className="p-fold" aria-hidden="true">
      <defs>
        <PaperDefs id={id} />
        <radialGradient id={id + 's'}>
          <stop stopColor="#132550" stopOpacity=".45" />
          <stop offset="1" stopColor="#112450" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="38" cy="54" rx="30" ry="5" fill={'url(#' + id + 's)'} />
      {name === 'warm' ? (
        <g>
          {piece('M34 8L52 6L39 26L59 25L26 56L30 35L13 36Z', '#d59229')}
          {piece('M13 34L34 7L50 5L36 24L56 23L25 54L32 32Z', '#f1b855')}
          <path fill="#ffe19e" d="M13 34L34 7L50 5Z" />
          <path fill="#fff0ba" d="M33 26L56 23L31 33Z" />
          <path fill="#bb7217" d="M32 32L56 23L36 40L25 54Z" />
          <path d="M33 26L50 5L36 25Z" fill="#935811" />
        </g>
      ) : name === 'code' ? (
        [-1, 1].map((dir) => (
          <g key={dir} transform={'translate(35 0) scale(' + dir + ' 1)'}>
            {piece('M9 15L30 34L12 52L5 46L19 34L4 21Z', '#1b3675')}
            {piece('M9 12L31 32L11 49L5 43L19 32L3 18Z', '#3c62b1')}
            <path d="M19 32L3 18L9 12L31 32Z" fill="#5f86d1" />
            <path d="M19 32L31 32L5 43Z" fill="#26478a" />
          </g>
        ))
      ) : name === 'dice' ? (
        <g>
          {piece('M10 19L35 6L60 19L36 33Z', '#faf6ee')}
          {piece('M10 19L36 33L36 58L11 44Z', '#e7dcd0')}
          {piece('M36 33L60 19L59 44L36 58Z', '#95a5c7')}
          {[
            [35, 19],
            [19, 31],
            [27, 44],
            [44, 36],
            [53, 30],
            [44, 47],
            [53, 41],
          ].map(([x, y]) => (
            <ellipse
              key={x + '-' + y}
              cx={x}
              cy={y}
              rx="2.4"
              ry={y === 19 ? 1.54 : 2.81}
              fill="#162848"
            />
          ))}
        </g>
      ) : name === 'pen' ? (
        <g transform="rotate(37 36 30)">
          {piece('M26 44V11Q35 5 45 11V44L35 59Z', '#efb055')}
          {piece('M26 19V10Q35 3 45 10V19Z', '#3259a3')}
          <path d="M26 44H45L35 59Z" fill="#fbe4c0" />
          <path d="M31 53H39L35 59Z" fill="#182a50" />
          <path d="M30 19H36V44H30Z" fill="#ffedaf" />
        </g>
      ) : (
        <>
          {bar(6, 16)}
          {bar(26, 29)}
          {bar(46, 44)}
        </>
      )}
    </svg>
  );
}

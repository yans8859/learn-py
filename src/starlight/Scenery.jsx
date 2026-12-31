import { useId, useState, useEffect } from 'react';
import { useSky } from './Context';
import { Penguin } from './Penguin';
import { paperFiber } from './actor';
let texture = null;
export function PaperDefs({ id }) {
  if (!texture) texture = paperFiber().toDataURL('image/webp', 0.78);
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width="198" height="198">
      <image width="198" height="198" x="0" y="0" href={texture} />
    </pattern>
  );
}
export function Sheet({ d, tone, fiber, shadow = true, edge = true, alpha = 0.26, ...rest }) {
  return (
    <g className={shadow ? 'p-edge' : ''} {...rest}>
      <path
        d={d}
        fill={tone}
        stroke={edge ? '#fff9ea80' : 'none'}
        strokeWidth=".8"
        strokeLinejoin="round"
      />
      {fiber && (
        <path
          d={d}
          fill={'url(#' + fiber + ')'}
          opacity={alpha}
          style={{ mixBlendMode: 'soft-light' }}
        />
      )}
    </g>
  );
}
export function StarPaper({ x = 0, y = 0, r = 15, animate = false }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + r / 20 + ')'}>
      <g className={'p-star ' + (animate ? 'twinkle' : '')}>
        <path fill="#ffe9b6" d="M0 -22L4 -4L19 0L4 4L0 22L-4 4L-19 0L-4 -4Z" />
        <path fill="#fffcf4" d="M0 0L-4 -4L0 -22ZM0 0L19 0L4 -4ZM0 0L-19 0L-4 4Z" />
        <path fill="#e2ad5a" d="M0 0L19 0L4 4ZM0 0L-4 4L0 22Z" />
      </g>
    </g>
  );
}
function rough(points, seed = 974, amp = 1.34) {
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5) * amp;
  let out = 'M' + points[0].join(' ');
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [a, b] = points[i],
      count = Math.max(1, Math.round(Math.hypot(a - x, b - y) / 1.72));
    for (let j = 1; j <= count; j++)
      out +=
        'L' +
        (x + ((a - x) * j) / count + rnd()).toFixed(1) +
        ' ' +
        (y + ((b - y) * j) / count + rnd()).toFixed(1);
  }
  return out + 'Z';
}
const ridge = rough(
  [
    [21, 125],
    [36, 91],
    [51, 80],
    [54, 73],
    [70, 62],
    [93, 51],
    [135, 31],
    [156, 26],
    [186, 14],
    [210, 11],
    [229, 6],
    [253, 7],
    [272, 6],
    [294, 11],
    [303, 17],
    [316, 19],
    [324, 28],
    [329, 40],
    [331, 57],
    [325, 67],
    [331, 74],
    [336, 87],
    [335, 100],
    [330, 104],
    [334, 111],
    [327, 117],
    [312, 130],
    [267, 150],
    [183, 177],
    [121, 176],
    [76, 171],
    [15, 152],
    [22, 131],
    [21, 125],
  ],
  1364,
  2.74,
);
const range1 = rough([
  [96, 142],
  [130, 116],
  [160, 108],
  [183, 97],
  [207, 105],
  [232, 118],
  [252, 125],
  [286, 114],
  [310, 110],
  [335, 119],
  [318, 133],
  [240, 155],
  [94, 167],
]);
const range2 = rough([
  [5, 160],
  [17, 136],
  [51, 115],
  [70, 108],
  [96, 85],
  [129, 98],
  [191, 124],
  [213, 134],
  [234, 139],
  [281, 136],
  [276, 161],
  [137, 180],
  [71, 174],
]);
const range3 = rough([
  [1, 161],
  [39, 147],
  [86, 119],
  [122, 131],
  [173, 156],
  [225, 165],
  [205, 184],
  [86, 185],
  [38, 173],
]);
const cap1 = rough([
  [135, 113],
  [183, 97],
  [228, 116],
  [204, 112],
  [194, 111],
  [178, 105],
  [175, 109],
  [168, 110],
  [161, 116],
  [151, 114],
]);
const cap2 = rough([
  [12, 140],
  [56, 112],
  [69, 109],
  [96, 85],
  [140, 102],
  [158, 111],
  [134, 107],
  [118, 102],
  [110, 105],
  [94, 98],
  [88, 105],
  [77, 111],
  [61, 115],
  [33, 135],
]);
const cap3 = rough([
  [2, 161],
  [38, 144],
  [86, 118],
  [121, 130],
  [167, 153],
  [135, 145],
  [117, 143],
  [88, 134],
  [73, 141],
  [58, 143],
  [44, 149],
]);
const footprint = [
  [122, 235, 7],
  [139, 229, 6.2],
  [153, 220, 5.9],
  [166, 215, 5.4],
  [180, 207, 5.1],
  [193, 203, 4.8],
  [203, 194, 4.3],
  [214, 191, 4],
  [225, 183, 3.7],
  [232, 180, 3.6],
];
const specks = Array.from({ length: 56 }, (_, i) => [
  26 + (Math.abs(Math.sin(351.41 * i + 2) * 399.11) % 308),
  10 + (Math.abs(Math.cos(71.43 * (i + 3)) * 761.8) % 102),
  i % 11 === 3 ? 1.9 : i % 3 === 0 ? 1.2 : 0.82,
]);
export function Lamp({ x, y }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <g className="p-lamp">
        <ellipse cx="0" cy="2" rx="35" ry="9" fill="#ffc762" opacity=".36" />
        <path d="M-5 -25Q-7 -37 0 -37T5 -25" stroke="#442922" fill="none" strokeWidth="2.7" />
        <path d="M-9 0L-8 -24L0 -29L8 -23L10 0Z" fill="#412822" stroke="#211a27" strokeWidth="1.8" />
        <path d="M-6 -20H6V-4H-6Z" fill="#ffdc74" />
        <path d="M-3 -18H4V-5H-3Z" fill="#fff5bf" />
        <path d="M0 -23V-1M-8 -14H9M-11 -2H11M-10 -22H10" stroke="#503425" strokeWidth="1.7" />
      </g>
    </g>
  );
}
export function Pine({ x = 0, y = 0, s = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'} className="p-edge">
      <path d="M-3 6v-19h6V6Z" fill="#545070" />
      <path d="M0 -57L-17 -23L-10 -26L-21 -4L-2 -9L20 -3L10 -26L16 -23Z" fill="#274580" />
      <path d="M0 -57L-17 -23L-10 -26L-21 -4L-1 -10Z" fill="#5479bf" />
      <path d="M0 -58L-10 -36L-3 -39L2 -42L10 -37Z" fill="#f7f5ee" />
    </g>
  );
}
export function Cabin({ x = 0, y = 0, s = 1 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'} className="p-edge">
      <path d="M-31 0V-24L-11 -41L28 -32V-1Z" fill="#e0c8b8" />
      <path d="M-4 1V-21L12 -40L28 -21V-1Z" fill="#fff3e8" />
      <path d="M-37 -22L-20 -43L12 -44L34 -21H27L12 -36L-1 -21Z" fill="#ad5444" />
      <path d="M-36 -26L-19 -46L14 -46L33 -24L13 -41L-1 -25Z" fill="#fffefa" />
      <path d="M-13 -38V-54H-6V-39Z" fill="#ac5a48" />
      <path d="M-15 -54H-5" stroke="white" strokeWidth="3" />
      <path d="M7 -20H18V-9H7Z" fill="#ffc86b" stroke="#98542d" strokeWidth="1.5" />
      <path d="M12 -19V-9M8 -15H18" stroke="#fff5c8" />
    </g>
  );
}
export function Mountain({
  scene,
  weather = 'clear',
  windowView = false,
  panorama = false,
  night,
  depth = 0,
  cabin = false,
  className = '',
  lamp = true,
}) {
  const id = useId().replace(/[^a-z0-9]/gi, ''),
    url = (n) => 'url(#' + id + n + ')';
  const dark = night ?? scene === 'night',
    dawn = scene === 'dawn',
    warm = scene === 'sunset' || dawn;
  const sky = warm
    ? dawn
      ? ['#e48d70', '#ffe4af']
      : ['#da7974', '#ffc5a3']
    : dark
      ? ['#101e47', '#244895']
      : ['#12255a', '#294c91'];
  const snow = dark ? '#b7c9ee' : '#fffdfa';
  const front = dark ? '#9eb6eb' : '#fbf9f7';
  const paper = (d, tone, extra = {}) => <Sheet d={d} tone={tone} fiber={id + 'f'} {...extra} />;
  return (
    <svg
      className={'p-alps ' + className}
      viewBox={panorama ? '0 4 340 176' : '0 0 340 242'}
      aria-hidden="true"
      preserveAspectRatio={panorama ? 'none' : windowView ? 'xMidYMid slice' : 'xMidYMid meet'}
    >
      <defs>
        <PaperDefs id={id + 'f'} />
        <linearGradient id={id + 'sky'} x2=".2" y2="1">
          <stop stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <radialGradient id={id + 'hill'} cx=".76" cy=".07" r=".63">
          <stop stopColor={dark ? '#405c9e' : '#b7c1dd'} />
          <stop offset=".47" stopColor={dark ? '#627cb9' : '#f5f2f0'} />
          <stop offset="1" stopColor={front} />
        </radialGradient>
        <linearGradient id={id + 'glow'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#74b7ff" stopOpacity="0" />
          <stop offset=".59" stopColor="#6ea6f0" stopOpacity=".26" />
          <stop offset="1" stopColor="#65f9dd" stopOpacity=".91" />
        </linearGradient>
        <clipPath id={id + 'cut'}>
          <path d={windowView ? 'M-200 -140H560V386H-200Z' : ridge} />
        </clipPath>
      </defs>
      <g className="p-skyback" style={{ transform: 'translateY(' + -depth * 15 + 'px)' }}>
        <g clipPath={url('cut')}>
          {paper('M-200 -140H560V386H-200Z', url('sky'), { edge: false, shadow: false, alpha: 0.5 })}
          {warm ? (
            <g className="p-edge">
              <circle cx="182" cy="74" r="39" fill="#ffbf53" />
              <circle
                cx="182"
                cy="74"
                r="39"
                fill={url('f')}
                opacity=".28"
                style={{ mixBlendMode: 'soft-light' }}
              />
            </g>
          ) : null}
          {weather === 'aurora' && (
            <g className="p-aurora">
              <path
                d="M-22 72Q115 5 167 35T390 -46L399 12C252 139 218 60 156 79Q64 106 -15 106Z"
                fill={url('glow')}
              />
              <path d="M79 49Q191 133 355 5Q273 105 209 87T79 49Z" opacity=".33" fill={url('glow')} />
            </g>
          )}
          {weather === 'cloud' && (
            <g className="p-cloud">
              <path d="M53 81L112 54L127 59L192 67L159 75Z" fill="#fff2db" opacity=".42" />
              <path d="M202 57L267 33L309 49Z" fill="#fff4eb" opacity=".57" />
            </g>
          )}
          {!warm && (
            <g className="p-flakes">
              {specks.map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={i % 4 === 0 ? '.45' : '.95'} />
              ))}
            </g>
          )}
          {dark && <path d="M176 40L230 18L179 42Z" fill="white" className="p-comet" />}
          <StarPaper
            x={windowView ? 197 : 239}
            y={windowView ? 55 : 42}
            r={windowView ? 19 : 18}
            animate
          />
        </g>
      </g>
      <g style={{ transform: 'translateY(' + -depth * 5 + 'px)' }}>
        {windowView && paper('M-30 140 L140 107L246 122L399 98V270H-30Z', '#527fc0')}
        {paper(range1, dark ? '#263d70' : '#6485c4')}
        {paper(cap1, snow)}
        {paper('M244 125L285 114L310 109L336 119L300 115L291 121L272 119Z', snow)}
        {paper(range2, dark ? '#536ca8' : '#9bb5e6')}
        {paper(cap2, snow)}
        {paper(range3, dark ? '#1b375f' : '#335593')}
        {paper(cap3, snow)}
        {windowView && paper('M-10 188Q100 163 196 169T380 150V300H-10Z', dark ? '#5974ac' : '#97c9ed')}
      </g>
      <g style={{ transform: 'translateY(' + depth * 5 + 'px)' }}>
        {paper(
          windowView
            ? 'M-80 259Q94 174 239 160T426 161V420H-80Z'
            : 'M4 239Q56 208 111 192Q192 164 234 162Q313 147 335 168L336 176L332 187L318 199Q300 211 256 216Q199 225 179 223L142 230L114 230L81 234L50 233Z',
          url('hill'),
          { shadow: false, alpha: 0.52 },
        )}
        <path
          d="M5 238 Q111 181 234 162 Q303 150 327 163"
          fill="none"
          stroke={dark ? '#b4ceec' : '#fffdf6'}
          strokeWidth="2"
          className="p-edge"
        />
        {footprint.map(([x, y, r], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y - 4}
            rx={r}
            ry={r * 0.35}
            transform={'rotate(-21 ' + x + ' ' + (y - 4) + ')'}
            fill={dark ? '#254075' : '#4b68aa'}
            stroke={dark ? '#40578f' : '#233f80'}
            strokeWidth=".7"
          />
        ))}
        {cabin && (
          <>
            <Pine x={44} y={188} s={0.86} />
            <Pine x={71} y={183} />
            <Cabin x={123} y={177} s={0.8} />
          </>
        )}
        {dark && lamp && <Lamp x={windowView ? 151 : 193} y={windowView ? 183 : 172} />}
      </g>
      {weather === 'snow' && (
        <g className="p-snow">
          {specks
            .filter((_, i) => i % 2 === 0)
            .map(([x, y], i) => (
              <circle key={i} cx={x} cy={y + 53} r={i % 3 === 0 ? 2 : 1.42} fill="white" />
            ))}
        </g>
      )}
    </svg>
  );
}
export function Landscape({
  action,
  token = 0,
  preview,
  slot,
  style,
  interactive = true,
  className = '',
  children,
}) {
  const env = useSky(),
    { cfg, scene, weather } = env;
  const [wave, waveAt] = useState(0);
  const [special, show] = useState(null);
  useEffect(() => {
    if (!interactive) return;
    let timer;
    const reveal = ({ detail }) => {
      if (detail.action === 'hello') return;
      show(detail);
      clearTimeout(timer);
      timer = setTimeout(() => show(null), 3970);
    };
    window.addEventListener('polar-scene', reveal);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('polar-scene', reveal);
    };
  }, [interactive]);
  const greet = () => {
    show(null);
    waveAt((n) => n + 1);
    window.dispatchEvent(new CustomEvent('polar-greet'));
  };
  return (
    <div className={'p-land ' + className} style={style}>
      <Mountain
        scene={preview || scene}
        weather={preview ? (preview === 'night' ? 'aurora' : 'clear') : weather}
        night={preview ? preview === 'night' : scene === 'night'}
      />
      {cfg.companion && (
        <div className="p-summit">
          <Penguin
            still={!!preview}
            action={special?.action || action || (wave ? 'hello' : 'idle')}
            token={special?.id || (action ? token : wave)}
            back={!special && (!action || action === 'hello')}
            small
          />
          {interactive && (
            <button type="button" className="p-greet" aria-label="和企鹅打招呼" onClick={greet} />
          )}
        </div>
      )}
      {children}
    </div>
  );
}

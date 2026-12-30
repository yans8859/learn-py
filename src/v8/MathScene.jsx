// Two mathematical illustrations for the course cards. The curve is sampled
// at equal intervals, with the tangent at the highlighted point. The surface
// is an isometric projection of a radial wave on a square grid.
const steps = (n, cb) => Array.from({ length: n + 1 }, (_, i) => cb(i / n, i));
const line = (pts) =>
  pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)).join(' ');
function Curve() {
  const wave = (x) => 109 - 61 * Math.sin(((x - 70) * Math.PI) / 145);
  const x = 166,
    y = wave(x);
  const gradient = ((-61 * Math.PI) / 145) * Math.cos(((x - 70) * Math.PI) / 145);
  const curve = line(steps(90, (t) => [14 + t * 232, wave(14 + t * 232)]));
  const area = line(steps(45, (t) => [70 + t * (x - 70), wave(70 + t * (x - 70))])) + ' L166 109H70Z';
  return (
    <>
      <g stroke="#a2d4fe" fill="none" strokeOpacity=".26" strokeWidth=".75">
        {steps(7, (t, i) => (
          <path key={i} d={'M' + (40 + 26 * i) + ' 30v139'} />
        ))}
        {steps(4, (t, i) => (
          <path key={i} d={'M20 ' + (31 + i * 26) + 'h215'} />
        ))}
      </g>
      <path
        d="M12 109H248l-8 -4m8 4 -8 4M70 177V13l-4 8m4-8 4 8"
        stroke="#d0f0ff"
        strokeOpacity=".8"
        strokeWidth="1.7"
        fill="none"
      />
      <path fill="url(#area)" d={area} />
      <path
        stroke="#a8efff"
        opacity=".85"
        strokeDasharray="4 5"
        strokeWidth="2"
        d={'M166 ' + y + ' V109'}
      />
      <path
        d={line([
          [x - 70, y - 70 * gradient],
          [x + 66, y + 66 * gradient],
        ])}
        stroke="#ffc784"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path d={curve} fill="none" stroke="#36c6ff" opacity=".22" strokeWidth="11" />
      <path d={curve} fill="none" stroke="url(#plot)" strokeLinecap="round" strokeWidth="4" />
      <circle cx={x} cy={y} r="14" fill="#ffcf78" opacity=".24" />
      <circle cx={x} cy={y} r="5.5" fill="#ffe4ab" stroke="#fff" strokeWidth="2.5" />
      <g fontFamily="Georgia, serif" fill="#dff8ff" fontStyle="italic" fontSize="19">
        <text x="235" y="130">
          x
        </text>
        <text x="50" y="21">
          y
        </text>
      </g>
    </>
  );
}
function Surface() {
  const project = (u, v) => [
    130 + 61 * u - 52 * v,
    110 + 24 * u + 27 * v - 88 * Math.exp(-3.35 * (u * u + v * v)),
  ];
  return (
    <>
      <path
        d="M16 90 130 120 244 93M130 120V7"
        fill="none"
        stroke="#90f4ee"
        opacity=".52"
        strokeWidth="1.7"
      />
      {steps(19, (t, i) => {
        const v = t * 2 - 1;
        const top = steps(52, (x) => project(x * 2 - 1, v));
        const bottom = steps(52, (x) => project(1 - x * 2, v + 0.1));
        return <path key={i} d={line([...top, ...bottom]) + 'Z'} fill="url(#area)" opacity=".75" />;
      })}
      {steps(14, (t, i) => {
        const u = t * 2 - 1;
        const a = line(steps(65, (x) => project(x * 2 - 1, u)));
        const b = line(steps(65, (x) => project(u, x * 2 - 1)));
        return (
          <path
            key={i}
            d={a + b}
            stroke={i === 7 ? '#ffedb2' : 'url(#plot)'}
            fill="none"
            strokeWidth={i === 7 ? 2 : 1.35}
            opacity={0.46 + 0.52 * t}
          />
        );
      })}
      <circle cx="130" cy="22" r="10" fill="#ffda7f" opacity=".3" />
      <circle cx="130" cy="22" r="4.3" stroke="#fff" strokeWidth="2" fill="#ffcf72" />
    </>
  );
}
export function MathScene({ surface }) {
  return (
    <svg aria-hidden="true" className="v-scene" viewBox="0 0 260 190" fill="none">
      <defs>
        <linearGradient id="plot" x1="0" y1=".4" x2="1" y2=".6">
          <stop stopColor="#87a5ff" />
          <stop offset=".44" stopColor="#7bf6ff" />
          <stop offset="1" stopColor="#66ffcb" />
        </linearGradient>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#62ffe4" stopOpacity=".64" />
          <stop offset="1" stopColor="#4278ff" stopOpacity=".22" />
        </linearGradient>
        <radialGradient id="auroraGlow">
          <stop stopColor="#0e88ef" stopOpacity=".30" />
          <stop offset="1" stopColor="#1d5aff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="130" cy="95" rx="138" ry="96" fill="url(#auroraGlow)" />
      {surface ? <Surface /> : <Curve />}
      {[
        [24, 56, 4],
        [220, 20, 6],
        [189, 154, 3],
        [37, 148, 3],
      ].map(([x, y, r]) => (
        <path
          key={x}
          fill="white"
          transform={'translate(' + x + ' ' + y + ') scale(' + r * 0.14 + ')'}
          d="M0-9Q1 0 9 0Q0 1 0 9Q-1 0-9 0Q0-1 0-9"
        />
      ))}
    </svg>
  );
}

// Adapted from the layered Canvas model in the V9 interaction study, with permission.
// Only the small actor canvas is animated. The snowfield is a separate layer.
let fiber;
export function paperFiber() {
  if (fiber) return fiber;
  const { sin, cos } = Math,
    mix = (a, b, t) => a + (b - a) * t;
  let seed = 9415;
  function rnd() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const s = document.createElement('canvas'),
    n = 512;
  s.width = s.height = n;
  let q = s.getContext('2d');
  const z = new Float32Array(n * n);
  for (const scale of [2, 4, 7, 14, 28, 55]) {
    let m = Math.ceil(n / scale),
      a = Float32Array.from({ length: m * m }, () => rnd() - 0.5);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let u = ((x - 0.42 * y) / n) * m,
          v = ((y + 0.28 * x) / n) * m * 1.55,
          ix = Math.floor(u),
          iy = Math.floor(v),
          fx = u - ix,
          fy = v - iy;
        let i = (ix + 2 * m) % m,
          j = (iy + 2 * m) % m,
          r = (i + 1) % m,
          l = (j + 1) % m;
        z[y * n + x] +=
          scale ** 0.6 *
          mix(mix(a[j * m + i], a[j * m + r], fx), mix(a[l * m + i], a[l * m + r], fx), fy);
      }
  }
  const im = q.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    let v = 128 + 32 * (z[i] - z[Math.max(0, i - n - 1)]) + 29 * (rnd() - 0.5);
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 255;
  }
  q.putImageData(im, 0, 0);
  q.lineCap = 'round';
  for (let i = 0; i < 7800; i++) {
    let x = rnd() * n,
      y = rnd() * n,
      a = -0.9 + (rnd() - 0.5) * 1.9,
      d = 1 + rnd() * rnd() * 14;
    q.beginPath();
    q.moveTo(x, y);
    q.quadraticCurveTo(x + (d * cos(a)) / 2 + 1, y + (d * sin(a)) / 2, x + d * cos(a), y + d * sin(a));
    q.lineWidth = 0.34 + rnd();
    q.strokeStyle = rnd() < 0.6 ? '#fff4' : '#0003';
    q.stroke();
  }

  return (fiber = s);
}
export function createPainter(art) {
  const ctx = art.getContext('2d', { alpha: true });
  const TAU = Math.PI * 2,
    rad = Math.PI / 180,
    { sin, cos } = Math,
    period = 14;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t;
  function ease(a, b, v) {
    let t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  }
  function windowed(t, a, b, c, d) {
    return ease(a, b, t) * (1 - ease(c, d, t));
  }
  const puff = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
  function key(t, n) {
    let i = 1;
    while (i < n.length && t > n[i][0]) i++;
    if (i == n.length) return n[i - 1][1];
    let [a, x] = n[i - 1],
      [b, y] = n[i];
    return mix(x, y, ease(a, b, t));
  }
  const push = () => ctx.save(),
    pop = () => ctx.restore();
  function bone(x, y, a = 0, s = 1, h = s) {
    push();
    ctx.translate(x, y);
    ctx.rotate(rad * a);
    ctx.scale(s, h);
  }
  function fade(v) {
    ctx.globalAlpha *= clamp(v);
  }
  function lin(x, y, u, v, ...cl) {
    const l = ctx.createLinearGradient(x, y, u, v);
    cl.forEach((c, i) => l.addColorStop(i / (cl.length - 1), c));
    return l;
  }
  function oval(x, y, w, h, ang = 0) {
    const p = new Path2D();
    p.ellipse(x, y, Math.max(0.001, w), Math.max(0.001, h), ang, 0, TAU);
    return p;
  }
  const cache = new Map();
  function path(d) {
    if (typeof d != 'string') return d;
    if (!cache.has(d)) cache.set(d, new Path2D(d));
    return cache.get(d);
  }
  function fill(d, c) {
    ctx.fillStyle = c;
    ctx.fill(path(d));
  }
  function edge(d, c, t = 1) {
    ctx.lineWidth = t;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = c;
    ctx.stroke(path(d));
  }

  const grain = ctx.createPattern(paperFiber(), 'repeat');
  if (grain.setTransform) grain.setTransform(new DOMMatrix().scale(0.5));
  let px = 1,
    hat = 0,
    prop = 0;
  function shadow(a = 0, b = 0, x = 0, y = 0) {
    ctx.shadowColor = 'rgba(12,18,52,' + a + ')';
    ctx.shadowBlur = b * px;
    ctx.shadowOffsetX = x * px;
    ctx.shadowOffsetY = y * px;
  }
  function cut(d, c, t = 1, depth = 0.24, g = 0.23) {
    const p = path(d);
    push();
    if (depth > 0) shadow(depth, 3.4 * t, 0.75 * t, 2.45 * t);
    fill(p, c);
    shadow();
    if (g > 0) {
      push();
      ctx.globalCompositeOperation = 'overlay';
      fade(g * 1.28);
      fill(p, grain);
      pop();
      push();
      fade(g * 0.47);
      fill(p, grain);
      pop();
    }
    if (t > 0) {
      ctx.clip(p);
      push();
      ctx.translate(-0.53 * t, -0.82 * t);
      edge(p, '#26182541', 1.08 * t);
      pop();
      push();
      ctx.translate(0.5 * t, 0.85 * t);
      edge(p, '#fffff096', 1.21 * t);
      pop();
    }
    pop();
  }
  function soft(x, y, w, h, rgb, alpha, tilt = 0) {
    bone(x, y, tilt, w, h);
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
    g.addColorStop(0.48, 'rgba(' + rgb + ',' + alpha * 0.5 + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    fill(oval(0, 0, 1, 1), g);
    pop();
  }

  function glint(x, y, r, a = 1, color = '#fff2c1', angle = 0) {
    if (a < 0.01 || r <= 0) return;
    bone(x, y, angle, r);
    fade(a);
    fill(
      'M0 -1 C.13 -.19 .16 -.14 .84 0 C.16 .12 .15 .14 0 1 C-.1 .16 -.16 .13 -.84 0 C-.14 -.14 -.12 -.15 0 -1Z',
      color,
    );
    pop();
  }
  function golden(x, y, r, angle = 0, op = 1) {
    if (r < 0.01) return;
    bone(x, y, angle, r / 40);
    fade(op);
    let d = new Path2D(),
      v = [];
    for (let i = 0; i < 10; i++) {
      let a = (i * Math.PI) / 5 - Math.PI / 2,
        l = i % 2 ? 20 : 42;
      v.push([cos(a) * l, sin(a) * l]);
      if (i === 0) d.moveTo(...v[i]);
      else d.lineTo(...v[i]);
    }
    d.closePath();
    cut(d, '#ebae4a', 1.45, 0.26, 0.28);
    let cl = [
      '#ffe59a',
      '#fff0b0',
      '#f4b63d',
      '#ed9a23',
      '#ffc14d',
      '#ffe59a',
      '#dfa236',
      '#df9233',
      '#ffdb78',
      '#ffcd55',
    ];
    for (let i = 0; i < 10; i++) {
      const l = new Path2D();
      l.moveTo(0, 0);
      l.lineTo(...v[i]);
      l.lineTo(...v[(i + 1) % 10]);
      l.closePath();
      push();
      fade(0.87);
      fill(l, cl[i]);
      pop();
    }
    edge(d, '#ffe4a2', 1);
    pop();
  }
  const wool = [
    ['#9b2b24', '#c13928', '#ed5b3d', '#fb805a'],
    ['#21427e', '#3262ad', '#6397da', '#97c5f5'],
    ['#514486', '#7461b1', '#9a87da', '#ccb1f4'],
  ];
  let tone = 0;
  function ribbon(t, offset, flap, travel) {
    const [dark, mid, main, hi] = wool[tone];
    const wind = sin((2 * TAU * t) / period - 0.68) + 0.4 * sin((5 * TAU * t) / period - 0.44) + flap;
    for (let bottom of [0, 1]) {
      const y = -140 + offset,
        len = bottom ? 103 : 114;
      function cloth(s) {
        let move =
          sin((4 * TAU * t) / period - 3 * s - 0.5 * bottom) * 7 +
          sin((2 * TAU * t) / period - 5 * s) * 5;
        let u =
          (bottom ? 29 : -7) * s +
          12 * sin(s * (bottom ? 2.32 : 4.43)) +
          s * (move - wind * 12 + travel * 19);
        return [
          79 + len * s - 2 * s * s * wind,
          y + u,
          8.5 + 12.8 * s - 3 * s * s + 1.8 * sin(3 * s + wind),
        ];
      }
      let d = new Path2D(),
        shade = new Path2D(),
        c = new Path2D();
      d.moveTo(80, y - 8);
      c.moveTo(81, y - 7);
      for (let i = 0; i <= 16; i++) {
        let [X, Y, H] = cloth(i / 16);
        d.lineTo(X, Y - H);
        c.lineTo(X, Y - H + 1.5);
      }
      let [X, Y, H] = cloth(1);
      d.quadraticCurveTo(X + 7, Y - H + 1, X + 5, Y - H + 9);
      d.lineTo(X + 1, Y + H - 5);
      d.quadraticCurveTo(X, Y + H + 1, X - 5, Y + H);
      for (let i = 15; i >= 0; i--) {
        let [u, v, h] = cloth(i / 16);
        d.lineTo(u, v + h);
      }
      d.closePath();
      cut(
        d,
        lin(87, y, 200, y + 15, dark, mid, bottom ? main : hi, bottom ? mid : main),
        1.9,
        0.3,
        0.32,
      );
      push();
      ctx.clip(d);
      edge(c, '#ffffff5c', 1.55);
      let [x0, y0] = cloth(0.63);
      shade.moveTo(84, y - 3);
      shade.quadraticCurveTo(x0, y0 + 8, X + 6, Y + 1);
      shade.quadraticCurveTo(x0, Y + 10, 86, y + 7);
      fill(shade, '#7f373426');
      pop();
    }
  }
  function scarf(y, tilt) {
    const [lo, md, c, hi] = wool[tone];
    bone(5, -146 + y, tilt);
    const d =
      'M-92 -20 Q-89 -25 -82 -23 C-35 -8 26 -5 85 -13 C97 -14 97 -5 96 8 Q96 18 85 20 C21 29 -58 21 -89 10 Q-100 6 -96 -10 Z';
    cut(d, lin(-90, -17, 94, 12, hi, c, c, md, lo), 2.1, 0.33, 0.34);
    push();
    ctx.clip(path(d));
    fill(d, lin(0, -17, 0, 22, '#ffcb983f', '#fa9a6400', '#43102d2a'));
    edge('M-94 -19 Q-24 3 95 -11', '#fffde72d', 2);
    edge('M-96 8 C-64 19 58 30 94 14', '#50172030', 2);
    pop();
    pop();
  }

  function flipper(x, y, angle, hand, shade = 0) {
    bone(x, y, angle, hand, 1);
    let d = 'M-7 -10 C-31 -6 -27 41 -13 69 Q-5 89 8 93 C22 96 31 87 30 68 Q31 9 13 -6 Q5 -13 -7 -10Z';
    cut(
      d,
      lin(
        -12,
        -3,
        19,
        92,
        ...(shade ? ['#161d38', '#1b2340', '#293454'] : ['#171e38', '#25304d', '#354160']),
      ),
      1.45,
      0.24,
      0.28,
    );
    pop();
  }
  const belly =
    'M-60 -155 C-87 -124 -110 -72 -92 -36 C-81 -14 -61 -6 -21 -4 Q18 -2 25 -14 C49 -49 32 -129 4 -152 Z';
  function body(v) {
    let d =
      'M-85 -173 C-74 -209 65 -208 82 -167 C99 -138 110 -100 104 -62 C100 -22 80 -2 26 -1 L-26 -1 C-79 -2 -108 -20 -108 -64 C-108 -97 -98 -122 -85 -173 Z';
    cut(d, lin(-104, -165, 74, -14, '#202643', '#202844', '#283251', '#171d35'), 2.4, 0.29, 0.255);
    push();
    ctx.clip(path(d));
    bone(
      -5 + v.look * 5 - 83 * v.turn,
      -70,
      0,
      (1 + v.breath * 0.019) * (1 - 0.6 * v.turn),
      1 + v.breath * 0.027,
    );
    fade(1 - ease(0.42, 1, v.turn));
    ctx.translate(5, 70);
    cut(belly, lin(-61, -120, -23, 1, '#fff9ec', '#fff6ef', '#f5ebe0', '#e3d9d2'), 1.0, 0.22, 0.21);
    pop();
    pop();
  }
  function eye(x, y, v, side) {
    bone(x, y, side * 3, side === -1 ? 0.86 : 1, 1);
    const op = 1 - v.blink,
      shut = v.blink;
    if (op > 0.03) {
      let d = oval(0, 0, 6.3, 8.3 * op);
      push();
      fade(ease(0.015, 0.28, op));
      cut(d, '#191e33', 0.76, 0.21, 0.06);
      fill(oval(-1.85, -2.9 * op, 1.6, 1.65 * op), '#ffffffe6');
      fill(oval(2.05, 3 * op, 0.9, 0.86 * op), '#696878');
      pop();
    }
    if (shut > 0.12) {
      push();
      fade(ease(0.12, 0.75, shut));
      let curve = new Path2D();
      curve.moveTo(-6.4, 0);
      curve.quadraticCurveTo(0, mix(5.1, -8.6, v.delight), 6.4, 0);
      edge(curve, '#1e2035', 3.25);
      pop();
    }
    pop();
  }
  function head(v) {
    const look = v.look,
      tilt = v.tilt;
    bone(6 + v.nod * 4, -184 + v.hdy, tilt, 1, 1);
    const hd =
      'M-91 -2 C-91 -51 -54 -93 -6 -95 C50 -100 93 -55 94 -6 Q96 48 65 59 C23 73 -58 64 -80 43 Q-92 26 -91 -2Z';
    edge(hd, '#fffdf9', 7);
    cut(hd, lin(-59, -84, 90, 27, '#303855', '#20283e', '#1d253f', '#141d36'), 1.85, 0.19, 0.244);
    push();
    ctx.clip(path(hd));
    bone(
      -19 + 17 * look - 119 * v.turn,
      1 + v.nod * 3.3,
      0,
      (1 + 0.034 * look) * (1 - 0.48 * v.turn),
      1,
    );
    fade(1 - ease(0.64, 0.92, v.turn));
    let face =
      'M-74 19 Q-77 -36 -43 -55 Q-11 -72 -2 -34 Q0 -26 4 -34 C22 -72 56 -53 65 -25 C73 3 67 24 58 49 L-3 58 L-70 45 Z';
    cut(face, lin(-40, -53, 49, 37, '#fffaf2', '#fff9ef', '#fbf2e6', '#f3e9dc'), 0.82, 0.12, 0.2);
    let ex = -6 + 4 * look;
    eye(-39 + ex, -14 + v.nod * 3, v, -1);
    eye(26 + ex, -14 + v.nod * 3, v, 1);
    const blush = 0.14 + 0.24 * v.delight;
    soft(-56, 1, 15, 7, '234,134,102', blush, 2);
    soft(39, 1, 17, 7, '234,134,102', blush, -8);
    bone(-9 + look * 4, 2 + v.nod * 3, 3 - 5 * look);
    const gape = v.gape;
    cut('M-22 -1 L16 -4 L-1 14 Q-6 15 -9 12 Z', lin(0, 0, 0, 13, '#b46424', '#df942c'), 0.8, 0.34, 0.21);
    if (gape > 0.1) {
      push();
      fade(gape);
      fill('M-17 -4 L16 -4 L-7 9Z', '#713e25');
      pop();
    }
    bone(0, -gape * 5, 0);
    cut(
      'M-23 -1 L-4 -12 Q-1 -13 2 -11 L17 -2 L-5 3 Z',
      lin(-21, 0, 9, 3, '#ffd878', '#f7b439', '#e79125'),
      1.05,
      0.21,
      0.25,
    );
    edge('M-20 -1 L-2 -11 L-6 2', '#fff3b399', 1.2);
    pop();
    pop();
    pop();
    pop();
    const side = ease(0.16, 0.48, v.turn) * (1 - ease(0.56, 0.79, v.turn));
    if (side > 0.001) {
      push();
      fade(side);
      cut('M-85 -12L-114 -4L-86 6Z', '#eeb251', 1, 0.24, 0.25);
      pop();
    }
    if (hat === 1) {
      bone(1, -72, -4);
      cut(oval(2, -60, 17, 17), '#fffbec', 1.35, 0.19, 0.26);
      cut(
        'M-83 22Q-76 -48 0 -54Q76 -49 82 21Z',
        lin(-82, -26, 82, 12, '#709bdf', '#3a5ba7', '#182f69'),
        1.3,
        0.24,
        0.25,
      );
      cut('M-90 2Q-9 14 86 0L91 27Q32 44 -92 28Z', '#faf6ea', 1.8, 0.3, 0.3);
      pop();
    } else if (hat === 2) {
      bone(-5, -72, 6);
      cut(
        'M-64 1L-72 -42L-27 -24L0 -63L27 -24L72 -42L66 1Q0 21 -64 1Z',
        lin(-63, -60, 52, 0, '#c18537', '#ffe995', '#e99f28'),
        1.2,
        0.3,
        0.28,
      );
      cut('M-66 -7Q-10 4 65 -8L63 3Q0 18 -64 3Z', '#f6c054');
      glint(0, -21, 12);
      pop();
    }
    pop();
  }
  function openBook(v) {
    const a = v.book;
    if (a < 0.005) return;
    bone(-18, -31 - a * 25 + v.bookbob, 2 * sin(v.t * 4) * a, 0.78 + 0.22 * a, 0.6 + 0.4 * a);
    fade(ease(0, 0.35, a));
    const blue = lin(-32, -11, 70, 17, '#143c75', '#345eab', '#21487f');
    function leaf(mirror) {
      bone(0, 0, 0, mirror, 1);
      cut('M0 -19 Q22 -40 73 -37 L69 33 Q34 31 0 47 Z', blue, 1.25, 0.35, 0.27);
      cut('M0 -21 Q28 -45 70 -43 L70 -35 Q19 -29 0 -15 Z', '#e7dbbf', 0.8, 0.2, 0.2);
      fill('M1 -19 C16 -32 39 -41 63 -38 Q35 -21 1 -15 Z', '#fff6e7');
      pop();
    }
    leaf(-1);
    leaf(1);
    if (v.page > 0.001 && v.page < 0.999) {
      const p = v.page * Math.PI,
        x = 65 * cos(p),
        y = 55 * sin(p);
      const sheet = new Path2D();
      sheet.moveTo(0, -19);
      sheet.quadraticCurveTo(x / 2 - 5, -37 - y, x, -40 - y);
      sheet.lineTo(x - 7 * sin(p), -32 - y * 0.25);
      sheet.quadraticCurveTo(x / 2, -21 - y * 0.1, 0, -14);
      sheet.closePath();
      cut(sheet, '#fff4dc', 0.7, 0.2, 0.16);
    }
    cut(
      'M0 -17 Q24 -34 74 -35 L71 39 Q19 39 0 51 Z',
      lin(0, -3, 66, -3, '#1a3c73', '#406bb0', '#5480c6'),
      1.36,
      0.16,
      0.22,
    );
    cut(
      'M0 -17 Q-29 -34 -74 -35 L-71 39 Q-22 39 0 51 Z',
      lin(-74, -7, 0, 7, '#517bc0', '#3467ae', '#1f4886'),
      1.1,
      0.1,
      0.25,
    );
    edge('M0 -14 L0 48', '#162b57b3', 1.8);
    edge('M-67 -29 Q-30 -28 -6 -14 M8 -14 Q31 -28 66 -28', '#ffffff80', 1.0);
    glint(35, 3, 13, 1, '#ffe4a8');
    glint(50, -8, 4, 0.94, '#fffbee');
    for (const sh of [-1, 1]) {
      bone(73 * sh, 10, -8 * sh, sh, 1);
      cut(
        'M16 -22 Q3 -34 -10 -17 Q-21 5 -12 14 C-1 23 17 7 16 -22 Z',
        lin(0, -20, 7, 11, '#1d2741', '#364664'),
        1.5,
        0.25,
        0.25,
      );
      pop();
    }
    pop();
  }
  function droplet(t, phase, i) {
    let k = ((i * 0.618) % 1) * TAU - 0.1;
    const q = clamp((t - phase - 0.03 * (i % 3)) / 0.98);
    if (q <= 0 || q >= 1) return;
    let r = (1 - (1 - q) ** 2) * (80 + 35 * (i % 4));
    const x = 683 + cos(k) * r,
      y = 360 + sin(k) * r + 116 * q * q - 135 * q;
    const f = sin(q * Math.PI) ** 0.75;
    if (i % 3) glint(x, y, (i % 2 ? 18 : 26) * f, f, i % 2 ? '#ffe99e' : '#fffceb', q * 75);
    else {
      push();
      fade(f);
      fill(oval(x, y, 7 * f, 7 * f), i % 2 ? '#fffdec' : '#ffe7a4');
      pop();
    }
  }
  const groundX = 966,
    groundY = 797,
    scale = 1.88;
  function pose(t, s, w, b, k) {
    const v = { t };
    let wave = windowed(w, 0, 0.57, 2.12, 2.68);
    let book = windowed(b, 0, 0.65, 4.08, 4.76);
    let ready = windowed(k, 0, 0.68, 3.12, 3.84);
    let fling = windowed(k, 0.85, 1.2, 2.55, 3.12);
    let cheer = windowed(k, 0.84, 1.11, 2.61, 3.18);
    let j = clamp((k - 1.17) / 0.78),
      arc = 4 * j * (1 - j);
    let velocity = (1 - 2 * j) * windowed(j, 0, 0.11, 0.76, 1);
    let h = arc * 80,
      breath = sin(((2 * TAU * t) / period) * 2 + 0.2);
    let crouch =
      0.112 * puff(k, 1.08, 0.094) +
      0.118 * puff(k, 2.01, 0.092) -
      0.041 * puff(k, 1.277, 0.12) -
      0.034 * puff(k, 2.15, 0.115);
    const sway = sin((3 * TAU * t) / period);
    const lift = sin((w - 0.56) * Math.PI * 2.54);
    const nod = book * (0.86 + 0.12 * sin(b * 4));
    const bob = sin((5 * TAU * t) / period + 0.6);
    const blink = Math.max(
      ...[0.23, 2.62, 3.79, 5.92, 8.34, 9.37, 12.39, 13.03].map((c) =>
        windowed(s, c - 0.09, c - 0.018, c + 0.048, c + 0.145),
      ),
    );
    const smile = Math.max(windowed(w, 1.43, 1.55, 1.88, 2.0), windowed(k, 1.21, 1.33, 2.06, 2.24));
    v.blink = Math.max(blink, smile, windowed(b, 2.43, 2.52, 2.54, 2.64));
    v.delight = Math.max(cheer, smile, wave * 0.52);
    v.book = book;
    v.nod = nod;
    v.breath = breath;
    v.jump = h;
    v.w = wave;
    v.right = -22 - 2.5 * bob + 27 * book - 11 * wave - 93 * cheer - 17 * arc;
    v.left = 27 + sway * 2 + wave * (98 + 19 * lift) - 14 * book + 101 * fling + 15 * ready;
    v.look = 0.28 + 0.09 * bob + 0.64 * wave - 0.37 * ready - 0.08 * book;
    v.gape = Math.max(0, 0.85 * cheer, 0.65 * windowed(w, 0.55, 0.68, 1.25, 1.5));
    v.dx = -12 * arc;
    v.lean = 1.45 * sway + wave * (3.4 - 0.8 * lift) - 3.6 * ready + 1.6 * nod;
    v.stretch = 1 + 0.012 * breath - crouch;
    v.widen = 1 - 0.005 * breath + 0.7 * crouch;
    v.tilt =
      -1.8 + 2.1 * sway + wave * (6.4 + 2.45 * lift) - 6 * ready - 2.7 * nod + 1.4 * sin(b * 5.2) * book;
    v.hdy = -breath * 2.5 + 10 * nod - 5 * wave - 5 * ready + 4 * velocity;
    v.collar = -1.25 * breath + 4 * nod - 1.55 * wave - 1.6 * ready;
    v.bookbob = bob * 1.6;
    v.page = ease(1.86, 2.51, b);
    v.flap = wave * 0.52 + fling * 0.68;
    v.vel = velocity;
    return v;
  }
  function starTrick(k, v) {
    let appearing = windowed(k, 0.06, 0.55, 2.32, 2.682);
    if (appearing <= 0.002) return;
    let x = key(k, [
      [0, 487],
      [0.64, 600],
      [1.12, 679],
      [1.44, 688],
      [1.96, 687],
      [2.4, 683],
    ]);
    let y = key(k, [
      [0, 82],
      [0.58, 222],
      [1.1, 418],
      [1.37, 252],
      [1.54, 198],
      [1.95, 362],
      [2.15, 325],
      [2.34, 355],
      [2.64, 173],
    ]);
    const scale = key(k, [
      [0, 0.03],
      [0.66, 0.65],
      [1.15, 0.78],
      [1.42, 1.12],
      [1.9, 1],
      [2.22, 1.12],
      [2.43, 0.95],
      [2.65, 0.05],
    ]);
    for (let n = 1; n <= 5; n++) {
      let u = k - n * 0.065;
      let w = windowed(u, 0.08, 0.31, 0.88, 1.17);
      if (w > 0)
        glint(
          key(u, [
            [0, 487],
            [0.64, 600],
            [1.12, 679],
          ]) +
            6 * n,
          key(u, [
            [0, 82],
            [0.58, 222],
            [1.1, 418],
          ]) -
            4 * n,
          (12 - 1.3 * n) * w,
          0.96 * w,
          '#fff3ab',
          n * 12,
        );
    }
    soft(x, y, 185 * scale, 185 * scale, '255,216,109', 0.43 * appearing);
    golden(x, y, 65 * scale, -16 + 16 * sin(k * 4.8), appearing);
    glint(x - 41 * scale, y - 19 * scale, 12 * scale, 0.92 * appearing);
  }
  function actor(v) {
    const f = v.jump / 80;
    soft(groundX + 48, groundY + 6, 289 + 30 * f, 56 + 24 * f, '37,51,107', 0.28 - 0.14 * f, 2);
    soft(groundX, groundY + 1, 201, 23 + 18 * f, '20,27,53', 0.45 - 0.33 * f, 0);
    bone(groundX + scale * v.dx, groundY - scale * v.jump, 0, scale);
    px = (scale * art.width) / 1536;
    // Lower flipper, feet, scarf and head hinge around independent attachment points.
    for (const side of [-1, 1]) {
      bone(47 * side - 4, -5, -side * (3 + f * 26), side, 1);
      cut(
        'M-21 4 C-36 3 -42 -11 -13 -15 Q37 -21 35 -4 Q33 11 -21 4Z',
        lin(0, -8, 0, 8, '#333c51', '#171e33'),
        0.85,
        0.14,
        0.26,
      );
      pop();
    }
    bone(0, -4, v.lean, v.widen, v.stretch);
    ribbon(v.t, v.collar, v.flap, v.vel);
    flipper(-66, -135, v.left, -1, 1);
    body(v);
    push();
    ctx.clip(path('M-136 -390 H136 V-136 L70 -141 L-24 -143 L-110 -150 Z'));
    head(v);
    pop();
    flipper(47 + v.turn * 24, -136, v.right + v.turn * 6, 1);
    if (v.turn > 0.22) {
      push();
      fade(ease(0.22, 0.86, v.turn));
      flipper(-76, -136, 20, -1, 1);
      pop();
    }
    scarf(v.collar, 2.6 + 0.23 * v.tilt);
    if (prop === 1 || v.drink > 0) {
      push();
      fade((prop === 1 ? 1 : v.drink) * (1 - v.book) * (1 - v.turn));
      bone(-89, -60, 8);
      edge(oval(-26, 0, 14, 13), '#c17328', 6);
      cut('M-25 -22H25L20 14Q19 23 0 23Q-20 23 -21 14Z', '#e6aa46', 1, 0.27, 0.3);
      fill(oval(0, -22, 25, 5), '#72402b');
      glint(0, 0, 10);
      for (let i = 0; i < 2; i++) {
        bone(-9 + i * 15, -26, -5 + 6 * sin(v.t * 2 + i));
        edge('M0 -1C-12 -10 8 -14 0 -27', '#fffdddcb', 3);
        pop();
      }
      pop();
      pop();
    } else if (prop === 2) {
      push();
      fade(1 - v.book);
      golden(65, -110, 21, -7);
      pop();
    }
    openBook(v);
    pop();
    pop();
    px = art.width / 1536;
  }

  function frame(time, mode, start, transition, options = {}) {
    const { scarf = 0, cap = 0, item = 0, back = false, staticFrame = false, crop = false } = options;
    tone = scarf;
    hat = cap;
    prop = item;
    let elapsed = time - start;
    if (staticFrame)
      elapsed =
        { wave: 1.56, auto: 1.56, star: 2.14, book: 1.56, hello: 1.99, nod: 0.6, good: 0.52 }[mode] ?? 0;
    const local = elapsed % period,
      hello = mode === 'hello';
    const w =
      mode === 'auto' ? local - 0.34 : mode === 'wave' ? elapsed + 0.02 : hello ? elapsed - 0.45 : -9;
    const b =
      mode === 'auto'
        ? local - 3.42
        : mode === 'book'
          ? elapsed
          : mode === 'read'
            ? 1.8 + sin(time * 1.27) * 0.94
            : -9;
    const k = mode === 'auto' ? local - 8.66 : mode === 'star' ? elapsed : -9;
    const s = time % period,
      v = pose(time, s, w, b, k);
    v.turn = back ? 1 : 0;
    v.drink = mode === 'drink' ? 1 : 0;
    if (hello) v.turn = 1 - windowed(elapsed, 0, 0.55, 3.05, 3.68);
    if (mode === 'side') v.turn = 0.41;
    if (back || hello) {
      v.tilt -= 6 * v.turn * windowed(s, 4.1, 5.4, 7.12, 8.3);
      v.lean *= 0.63;
    }
    if (mode === 'sleep') {
      v.blink = 1;
      v.tilt += 13;
      v.hdy += 11;
      v.nod = 1;
      v.stretch *= 0.87;
      v.widen *= 1.07;
    }
    if (mode === 'idle' || mode === 'side') {
      v.tilt += 8 * windowed(s, 5, 5.85, 7.48, 8.1);
      if (time > 60) {
        v.gape = windowed(s, 9.3, 9.83, 10.42, 11);
        v.blink = Math.max(v.blink, v.gape);
      }
    }
    if (mode === 'nod') {
      let n = windowed(elapsed, 0, 0.46, 0.61, 1.1);
      v.hdy += 13 * n;
      v.blink = Math.max(v.blink, n);
      v.tilt -= 5 * n;
      v.nod += n;
    }
    if (mode === 'good') {
      let n = windowed(elapsed, 0, 0.21, 0.72, 1.16);
      v.delight = n;
      v.blink = Math.max(v.blink, n);
      v.tilt += 6 * n;
      v.left += 32 * n;
    }
    if (transition && !staticFrame && elapsed < 0.29) {
      const wt = ease(0, 0.29, elapsed);
      for (const name of Object.keys(v))
        if (name !== 't') v[name] = mix(transition[name] ?? v[name], v[name], wt);
    }
    const fac = art.width / (crop ? 950 : 1536);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, art.width, art.height);
    ctx.setTransform(fac, 0, 0, fac, crop ? -491 * fac : 0, crop ? -108 * fac : 0);
    px = fac;
    actor(v);
    if (w > 0 && w < 2.7) {
      for (let i = 0; i < 3; i++) {
        let q = windowed(w, 0.32 + i * 0.13, 0.54 + i * 0.13, 1.18 + 0.23 * i, 1.62 + 0.26 * i);
        glint(551 + 45 * i, 358 - 45 * i - 12 * q, 19 * q, q, '#ffdf8c', 3 + i * 9);
      }
    }
    starTrick(k, v);
    if (k > 2.23 && k < 3.42) for (let i = 0; i < 12; i++) droplet(k, 2.23, i);
    return v;
  }
  return frame;
}

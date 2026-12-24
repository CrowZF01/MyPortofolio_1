/**
 * The teleport in the style of Vergil: a sketch that was kept for later. The site uses the single cut instead,
 * see src/scenes/teleport.ts.
 *
 * Eleven cuts cross the window and it cracks. When the katana is back in its sheath the window falls apart, and
 * behind the pieces he already stands on the other page.
 *
 * Before it can go into the site: here the falling pieces are cut from img/from.webp and img/from2.webp, two
 * photographs of a page. A browser cannot photograph the page a visitor is looking at, so there the pieces need
 * a picture of their own, for example coloured glass over the page while it changes behind a flash.
 */
const W = 1280;
const H = 720;

/** Seconds: he waits, then cuts, and at BREAK the window falls apart. */
const CUT = 0.18;
const BREAK = 0.72;
const LENGTH = 1.6;
const REST = 0.9;

/** His feet on the first and on the second page, and one model unit in pixels. */
const START = { x: 192, y: 684, size: 104.4 };
const END = { x: 547, y: 415.4, size: 111.6 };

/** Frames in img/kat.webp: x, y, width, height, his feet in the frame (x, y), pixels per model unit. */
const FRAMES = {
  ready: [
    [1753, 3458, 344, 230, 191.4, 215.3, 114.4],
    [0, 3693, 344, 230, 191.4, 215.3, 114.4],
    [346, 3693, 344, 230, 191.4, 215.3, 114.4],
    [692, 3693, 344, 230, 191.4, 215.3, 114.4],
    [1038, 3693, 344, 230, 191.4, 215.3, 114.4],
    [1384, 3693, 344, 230, 191.4, 215.3, 114.4],
  ],
  cut: [
    [629, 0, 286, 344, 219.4, 339.3, 114.4],
    [1922, 1104, 294, 314, 229.4, 309.3, 114.4],
    [1597, 2656, 312, 284, 248.4, 279.3, 114.4],
    [1285, 2656, 310, 288, 246.4, 283.3, 114.4],
    [896, 2052, 304, 298, 240.4, 293.3, 114.4],
    [339, 0, 288, 428, 217.4, 423.3, 114.4],
    [0, 0, 337, 444, 211.4, 439.3, 114.4],
    [492, 446, 471, 325, 207.4, 320.3, 114.4],
    [694, 3458, 529, 231, 203.4, 223.3, 114.4],
    [1225, 3458, 526, 231, 201.4, 223.3, 114.4],
    [777, 2656, 506, 292, 200.4, 223.3, 114.4],
    [1884, 0, 488, 330, 200.4, 223.3, 114.4],
    [1400, 0, 482, 340, 201.4, 223.3, 114.4],
    [917, 0, 481, 342, 203.4, 223.3, 114.4],
    [0, 446, 490, 330, 206.4, 224.3, 114.4],
    [481, 1738, 499, 311, 208.4, 228.3, 114.4],
    [0, 2951, 515, 270, 211.4, 228.3, 114.4],
    [517, 2951, 526, 233, 214.4, 228.3, 114.4],
    [1045, 2951, 530, 233, 215.4, 228.3, 114.4],
    [1577, 2951, 529, 233, 217.4, 228.3, 114.4],
  ],
  home: [
    [0, 3223, 440, 233, 208.4, 224.3, 114.4],
    [442, 3223, 414, 233, 208.4, 224.3, 114.4],
    [858, 3223, 388, 233, 208.4, 224.3, 114.4],
    [1248, 3223, 363, 233, 208.4, 224.3, 114.4],
    [1613, 3223, 345, 233, 208.4, 224.3, 114.4],
    [1960, 3223, 345, 233, 208.4, 224.3, 114.4],
    [0, 3458, 345, 233, 208.4, 224.3, 114.4],
    [347, 3458, 345, 233, 208.4, 224.3, 114.4],
  ],
  idle: [
    [0, 1104, 478, 317, 178.1, 289.7, 145.5],
    [1440, 778, 478, 319, 178.1, 290.7, 145.5],
    [480, 778, 478, 322, 178.1, 291.7, 145.5],
    [965, 446, 478, 324, 178.1, 292.7, 145.5],
    [1445, 446, 478, 324, 178.1, 292.7, 145.5],
    [0, 778, 478, 324, 178.1, 292.7, 145.5],
    [960, 778, 478, 322, 178.1, 291.7, 145.5],
    [1920, 778, 478, 319, 178.1, 290.7, 145.5],
    [480, 1104, 478, 317, 178.1, 289.7, 145.5],
    [960, 1104, 479, 315, 178.1, 289.7, 145.5],
    [0, 1423, 479, 313, 178.1, 289.7, 145.5],
    [1374, 1423, 479, 312, 178.1, 289.7, 145.5],
    [1855, 1423, 479, 312, 178.1, 289.7, 145.5],
    [0, 1738, 479, 312, 178.1, 289.7, 145.5],
    [481, 1423, 479, 313, 178.1, 289.7, 145.5],
    [1441, 1104, 479, 315, 178.1, 289.7, 145.5],
  ],
};

/* ---------- small helpers ---------- */
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (from, to, v) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
/** The same number between 0 and 1 for the same seed. */
const chance = (seed) => {
  const v = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

const canvas = document.querySelector('#stage');
const c = canvas.getContext('2d');
const pictures = {};
const load = (name) =>
  new Promise((done) => {
    const picture = new Image();
    picture.onload = picture.onerror = done;
    picture.src = `img/${name}.webp`;
    pictures[name] = picture;
  });

/* ---------- the shiba ---------- */
function drawShiba(move, frame, { x, y, size }, { loop = false, opacity = 1 } = {}) {
  const frames = FRAMES[move];
  const n = Math.floor(loop ? frame % frames.length : clamp(frame, 0, frames.length - 1));
  const [sx, sy, w, h, footX, footY, unit] = frames[n];
  const scale = size / unit;
  c.save();
  c.globalAlpha = opacity;
  c.drawImage(pictures.kat, sx, sy, w, h, x - footX * scale, y - footY * scale, w * scale, h * scale);
  c.restore();
}

/* ---------- the cuts ---------- */
/** One stroke from `a` to `b`: white inside, coloured outside, thin at both ends. `drawn` is how much is there. */
function drawCut(a, b, drawn, width, colour, opacity = 1) {
  if (drawn <= 0 || opacity <= 0) return;
  const x = mix(a[0], b[0], drawn);
  const y = mix(a[1], b[1], drawn);
  const length = Math.hypot(x - a[0], y - a[1]) || 1;
  const nx = -(y - a[1]) / length;
  const ny = (x - a[0]) / length;
  const mx = (a[0] + x) / 2;
  const my = (a[1] + y) / 2;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [wide, shade, strength] of [[7, colour, 0.16], [3, colour, 0.42], [1, '#FFFFFF', 1]]) {
    c.globalAlpha = opacity * strength;
    c.fillStyle = shade;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.quadraticCurveTo(mx + nx * width * wide, my + ny * width * wide, x, y);
    c.quadraticCurveTo(mx - nx * width * wide, my - ny * width * wide, a[0], a[1]);
    c.fill();
  }
  c.restore();
}

/** Eleven lines right across the window, each with its two ends. */
const CUTS = Array.from({ length: 11 }, (_, i) => {
  const angle = (i * 2.399 + 0.35) % Math.PI;
  const x = W * (0.24 + 0.52 * chance(i + 3));
  const y = H * (0.2 + 0.6 * chance(i + 17));
  const far = 1500 * (i % 2 ? 1 : -1);
  const dx = Math.cos(angle) * far;
  const dy = Math.sin(angle) * far;
  return [[x - dx, y - dy], [x + dx, y + dy]];
});

function drawCuts(t) {
  CUTS.forEach(([a, b], i) => {
    const since = t - i * 0.036;
    if (since <= 0) return;
    const opacity = since < 0.12 ? 1 : mix(1, 0.55, clamp((since - 0.12) / 0.2));
    drawCut(a, b, clamp(since / 0.055), i % 3 ? 3 : 5, i % 3 === 1 ? '#A97BFF' : '#5FC8FF', opacity);
  });
}

/* ---------- the pieces ---------- */
/** Every shape that the line from `p` to `q` crosses becomes two. */
function split(shapes, [p, q]) {
  const side = ([x, y]) => (x - p[0]) * -(q[1] - p[1]) + (y - p[1]) * (q[0] - p[0]);
  return shapes.flatMap((shape) => {
    const one = [];
    const other = [];
    shape.forEach((corner, i) => {
      const next = shape[(i + 1) % shape.length];
      const here = side(corner);
      const there = side(next);
      (here >= 0 ? one : other).push(corner);
      if (here * there < 0) {
        const t = here / (here - there);
        const crossing = [mix(corner[0], next[0], t), mix(corner[1], next[1], t)];
        one.push(crossing);
        other.push(crossing);
      }
    });
    return [one, other].filter((part) => part.length > 2);
  });
}

const PIECES = CUTS.reduce(split, [[[0, 0], [W, 0], [W, H], [0, H]]]).map((corners, i) => {
  const x = corners.reduce((sum, v) => sum + v[0], 0) / corners.length;
  const y = corners.reduce((sum, v) => sum + v[1], 0) / corners.length;
  return { corners, x, y, turn: chance(i + 40) - 0.5, speed: chance(i + 90), wait: (Math.hypot(x - W * 0.45, y - H * 0.5) / 900) * 0.16 };
});

/** `cracked` (0 to 1) shifts the pieces a little; from `t` = 0 on they fall. */
function drawPieces(picture, t, cracked) {
  for (const { corners, x, y, turn, speed, wait } of PIECES) {
    const k = Math.max(0, t - wait);
    const dx = (x - W * 0.45) * k * 1.5 + (chance(x) - 0.5) * cracked * 22;
    const dy = (y - H * 0.5) * k * 0.9 + k * k * 1700 * (0.7 + speed * 0.7) + (chance(y) - 0.5) * cracked * 18;
    if (y + dy > H * 1.7) continue;
    const scale = 1 + k * 0.5 * (speed - 0.3);
    c.save();
    c.globalAlpha = 1 - smooth(0.34, 0.62, k);
    c.translate(x + dx, y + dy);
    c.rotate(turn * k * 4.4 + turn * cracked * 0.02);
    c.scale(scale, scale * (1 - 0.55 * smooth(0, 0.5, k) * Math.abs(turn) * 2));
    c.beginPath();
    corners.forEach(([px, py]) => c.lineTo(px - x, py - y));
    c.closePath();
    c.save();
    c.clip();
    c.drawImage(picture, -x, -y, W, H);
    c.fillStyle = `rgba(143, 228, 255, ${0.05 + 0.25 * smooth(0, 0.2, k) * speed})`;
    c.fill();
    c.restore();
    c.strokeStyle = '#DFF8FF';
    c.lineWidth = k > 0 ? 2.2 : 1.2;
    c.globalAlpha *= 0.25 + 0.75 * cracked;
    c.stroke();
    c.restore();
  }
}

/* ---------- the two stages ---------- */
function cover(colour, opacity) {
  if (opacity <= 0) return;
  c.save();
  c.globalAlpha = opacity;
  c.fillStyle = colour;
  c.fillRect(0, 0, W, H);
  c.restore();
}

/** The old page: hand on the katana, eleven cuts, back into the sheath. */
function leave(t) {
  const cracked = smooth(CUT + 0.12, BREAK, t);
  c.drawImage(pictures.from, 0, 0, W, H);
  cover('#0B0838', 0.5 * cracked);
  if (t > CUT + 0.3) drawPieces(pictures.from, 0, cracked * 0.55);
  drawCuts(t - CUT - 0.08);

  const sheathe = CUT + 0.34;
  if (t < CUT) drawShiba('ready', t * 12, START);
  else if (t < sheathe) drawShiba('cut', 2 + (t - CUT) * 46, START);
  else drawShiba('home', ((t - sheathe) / (BREAK - sheathe)) * 4, START);
}

/** The new page: the pieces fall, and he dashes to his place behind them. */
function arrive(t) {
  c.drawImage(pictures.to, 0, 0, W, H);
  const way = smooth(0.02, 0.2, t);
  const dashing = way > 0 && way < 1;
  const spot = {
    x: mix(START.x, END.x, way),
    y: mix(START.y, END.y, way) - Math.sin(Math.PI * way) * 60,
    size: mix(START.size, END.size, way),
  };
  if (dashing) drawCut([START.x, START.y], [spot.x, spot.y - 60], 1, 16, '#5FC8FF', 0.6 * (1 - way));
  if (t < 0.5) drawShiba('home', 4 + t * 6, spot, { opacity: dashing ? 0.75 : 1 });
  else drawShiba('idle', (t - 0.5) * 10, END, { loop: true });
  drawPieces(pictures.from2, t, 1);
  cover('#FFFFFF', 0.85 * (1 - smooth(0, 0.1, t)));
}

/** The whole animation, `t` seconds after the click. */
function drawVergil(t) {
  c.clearRect(0, 0, W, H);
  if (t < BREAK) leave(t);
  else arrive(t - BREAK);
}

/* ---------- the player ---------- */
const play = document.querySelector('#play');
const slow = document.querySelector('#slow');
const slider = document.querySelector('#time');
const shown = document.querySelector('#shown');
let time = 0;
let last = 0;
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;

function show() {
  drawVergil(time);
  slider.value = clamp(time / LENGTH) * 1000;
  shown.value = `${Math.min(time, LENGTH).toFixed(2).replace('.', ',')} dtk`;
}
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (running) {
    time += slow.getAttribute('aria-pressed') === 'true' ? dt / 4 : dt;
    if (time > LENGTH + REST) time = 0;
    show();
  }
  requestAnimationFrame(tick);
}
play.onclick = () => {
  time = 0;
  running = true;
};
slow.onclick = () => slow.setAttribute('aria-pressed', slow.getAttribute('aria-pressed') !== 'true');
slider.oninput = () => {
  running = false;
  time = (slider.value / 1000) * LENGTH;
  show();
};
Promise.all(['from', 'from2', 'to', 'kat'].map(load)).then(() => {
  show();
  requestAnimationFrame(tick);
});

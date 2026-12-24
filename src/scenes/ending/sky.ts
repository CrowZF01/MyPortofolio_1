import { coldGlow, warmGlow } from '../../engine/images';
import { clamp, still } from '../../engine/maths';
import { type EndingView, inEveryMood, share } from './view';

/** The world outside the cave: stars and a moon, sun and clouds, and the world tree far away. */

/** Top, middle and bottom of the sky in each mood. */
const SKIES = [
  ['#0D0A38', '#28217E', '#7A5AD0'],
  ['#4F9BF0', '#9CCBFF', '#F6E6FF'],
  ['#4B3FAE', '#DE7DBE', '#FFC48C'],
];
/** The sun by day and at dusk: mood, place and size against the opening, colour. */
const SUNS = [
  { mood: 1, x: -0.38, y: -0.45, size: 0.15, colour: '#FFF7DA' },
  { mood: 2, x: 0.1, y: 0.34, size: 0.24, colour: '#FFE0A8' },
];

/** One cloud, built from soft balls. The same `seed` always gives the same cloud. */
function cloud(light: string, shade: string, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 200;
  const c = canvas.getContext('2d')!;
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const across = random();
    const bulge = Math.sin(Math.PI * across);
    const x = 60 + across * 300;
    const r = 26 + 44 * bulge * (0.6 + random() * 0.6);
    const y = 150 - random() * 70 * bulge - r * 0.25;
    const fill = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    fill.addColorStop(0, light);
    fill.addColorStop(0.6, light);
    fill.addColorStop(1, `${light}00`);
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.globalCompositeOperation = 'source-atop';
  const under = c.createLinearGradient(0, 40, 0, 180);
  under.addColorStop(0, `${shade}00`);
  under.addColorStop(1, shade);
  c.fillStyle = under;
  c.fillRect(0, 0, 420, 200);
  // Top and underside melt away, so no cloud ends in a straight line.
  c.globalCompositeOperation = 'destination-in';
  for (const [solid, clear] of [[130, 196], [46, 0]]) {
    const fade = c.createLinearGradient(0, solid, 0, clear);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, '#0000');
    c.fillStyle = fade;
    c.fillRect(0, 0, 420, 200);
  }
  return canvas;
}

let shapes: HTMLCanvasElement[][] | undefined;
const cloudShapes = () =>
  (shapes ??= [
    ['#6A60C8', '#2A2474'],
    ['#FFFFFF', '#B9C6FF'],
    ['#FFD9C2', '#C968B4'],
  ].map(([light, shade]) => [5, 77, 913].map((seed) => cloud(light, shade, seed))));

const clouds = Array.from({ length: 8 }, (_, i) => ({
  x: Math.random(),
  y: 0.25 + 0.75 * ((i * 0.37) % 1),
  size: 0.55 + 0.6 * Math.random(),
  shape: i % 3,
  speed: 0.006 + 0.008 * Math.random(),
}));

const stars = Array.from({ length: 110 }, () => ({
  x: Math.random() * 2 - 1,
  y: Math.random() * 2 - 1,
  size: 0.5 + Math.random() * 1.6,
  phase: Math.random() * 6,
}));

let falling = { wait: 3, x: 0, y: 0, way: 1 };

export function drawOutside(v: EndingView, tree: HTMLCanvasElement[] | null) {
  const { c, dt, t, opening: { x, y, r }, tilt: [tx, ty] } = v;
  c.save();
  c.beginPath();
  c.arc(x, y, r * 1.28, 0, 7);
  c.clip();
  inEveryMood(c, (mood) => {
    const fill = c.createLinearGradient(0, y - r, 0, y + r);
    SKIES[mood].forEach((colour, i) => fill.addColorStop(i / 2, colour));
    c.fillStyle = fill;
    c.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  });

  if (share[0] > 0.01) drawNight(v);
  for (const sun of SUNS) if (share[sun.mood] > 0.01) drawSun(v, sun);

  for (const cloud of clouds) {
    if (!still) cloud.x = (cloud.x + cloud.speed * dt) % 1;
    const w = r * cloud.size * 1.25;
    const cx = x - r * 1.9 + cloud.x * r * 3.8 - w / 2 + tx * cloud.size;
    const cy = y - r * 0.75 + cloud.y * r * 1.45 + ty * cloud.size;
    inEveryMood(c, (mood) => c.drawImage(cloudShapes()[mood][cloud.shape], cx, cy, w, w * 0.476));
  }
  if (tree) {
    const w = r * 1.02;
    inEveryMood(c, (mood) =>
      c.drawImage(tree[mood], x - w * 0.62 + tx * 0.7, y - r * 0.16 + Math.sin(t * 0.5) * 3, w, w),
    );
  }
  c.restore();
}

function drawNight({ c, dt, t, opening: { x, y, r }, tilt: [tx, ty] }: EndingView) {
  const night = share[0];
  for (const s of stars) {
    c.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.phase))) * clamp(1.15 - (s.y + 1) / 2);
    c.fillStyle = s.phase > 4 ? '#FFD9F0' : '#fff';
    c.beginPath();
    c.arc(x + s.x * r * 1.15 + tx * 0.4, y + s.y * r * 1.1 + ty * 0.4, s.size, 0, 7);
    c.fill();
  }

  // The moon sets when the night goes.
  const mx = x + r * 0.42 + tx;
  const my = y - r * 0.42 + ty + (1 - night) * r;
  const m = r * 0.15;
  c.globalAlpha = night;
  c.drawImage(coldGlow, mx - m * 4, my - m * 4, m * 8, m * 8);
  c.fillStyle = '#FFF6E6';
  c.beginPath();
  c.arc(mx, my, m, -1.9, 1.9);
  c.bezierCurveTo(mx + m * 0.5, my + m * 0.6, mx + m * 0.5, my - m * 0.6, mx + m * Math.cos(1.9), my - m * Math.sin(1.9));
  c.fill();

  // A shooting star every few seconds.
  falling.wait -= dt;
  if (falling.wait < 0)
    falling = { wait: 4 + Math.random() * 5, x: -0.7 + Math.random() * 0.7, y: -0.8 + Math.random() * 0.4, way: 0 };
  if (falling.way >= 1) return;
  falling.way += dt * 1.5;
  const fx = x + (falling.x + falling.way * 0.8) * r;
  const fy = y + (falling.y + falling.way * 0.35) * r;
  const trail = c.createLinearGradient(fx, fy, fx - r * 0.3, fy - r * 0.13);
  trail.addColorStop(0, '#fff');
  trail.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalAlpha = night * Math.sin(Math.PI * clamp(falling.way));
  c.strokeStyle = trail;
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(fx, fy);
  c.lineTo(fx - r * 0.3, fy - r * 0.13);
  c.stroke();
}

function drawSun({ c, opening: { x, y, r }, tilt: [tx, ty] }: EndingView, sun: (typeof SUNS)[number]) {
  const here = share[sun.mood];
  const sx = x + sun.x * r + tx;
  const sy = y + (sun.y + (1 - here) * 0.9) * r + ty;
  const size = sun.size * r;
  c.globalAlpha = here;
  c.globalCompositeOperation = 'lighter';
  c.drawImage(warmGlow, sx - size * 5, sy - size * 5, size * 10, size * 10);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = sun.colour;
  c.beginPath();
  c.arc(sx, sy, size, 0, 7);
  c.fill();
}

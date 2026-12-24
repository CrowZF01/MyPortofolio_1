import { addSparks } from '../../engine/effects';
import { clamp, mix, smooth, still } from '../../engine/maths';
import { onResize, small, stage as c, view } from '../../engine/view';
import type { CaveView } from './cave';

/** FELIX: specks of light gather into the letters, and drain into the hole when the page is cut. */
const NAME = 'FELIX';
/** The name is drawn once on a canvas this tall, as a part of the window. */
const TALL = 0.8;

interface Speck {
  homeX: number; homeY: number;
  x: number; y: number;
  vx: number; vy: number;
  pull: number; delay: number; size: number; colour: string;
}

let picture: HTMLCanvasElement | null = null;
let specks: Speck[] = [];
let born = 0;
let flash = 0;

/** Starts the gathering. Called when Cinzel has loaded, so the letters are never drawn in another font. */
export function startTitle() {
  if (born) return;
  build();
  born = still ? 1 : performance.now();
}

/** The specks gather again, from all over the window. */
export function replayTitle() {
  born = performance.now();
  for (const s of specks) {
    s.x = view.w / 2 + (Math.random() - 0.5) * view.w;
    s.y = view.h * Math.random();
    s.vx = s.vy = 0;
  }
}

/** The white streak along the cut. */
export const flashCut = () => {
  flash = 1;
};

onResize(build);

function build() {
  const { w, h } = view;
  const cx = w / 2;
  const cy = h * (small() ? 0.215 : 0.262);
  let size = Math.min(w * (small() ? 0.3 : 0.17), h * 0.28);
  const font = () => `900 ${size}px Cinzel, Georgia, serif`;
  const k = Math.min(view.density, 1.5);
  const canvas = document.createElement('canvas');
  canvas.width = w * k;
  canvas.height = h * TALL * k;
  const t = canvas.getContext('2d')!;
  t.scale(k, k);
  t.font = font();
  const width = t.measureText(NAME).width;
  if (width > w * 0.88) size *= (w * 0.88) / width;
  t.font = font();
  t.textAlign = 'center';
  t.textBaseline = 'middle';

  // A dark pool behind the letters, so they stand out from the rock.
  t.save();
  t.globalAlpha = 0.72;
  t.translate(cx, cy);
  t.scale(1, 0.42);
  const pool = t.createRadialGradient(0, 0, 0, 0, 0, size * 2.1);
  pool.addColorStop(0, '#2A2592');
  pool.addColorStop(1, 'rgba(42,37,146,0)');
  t.fillStyle = pool;
  t.fillRect(-w, -h, w * 2, h * 2);
  t.restore();

  t.shadowColor = '#241A96';
  t.shadowBlur = size * 0.3 * k;
  t.fillStyle = '#9DBBFF';
  t.fillText(NAME, cx, cy);
  t.fillText(NAME, cx, cy);
  t.shadowColor = '#6E7BFF';
  t.shadowBlur = size * 0.14 * k;
  t.fillText(NAME, cx, cy);
  t.shadowBlur = 0;
  const face = t.createLinearGradient(0, cy - size * 0.4, 0, cy + size * 0.4);
  face.addColorStop(0, '#FFFFFF');
  face.addColorStop(0.55, '#E9EDFF');
  face.addColorStop(1, '#A9B4FF');
  t.fillStyle = face;
  t.fillText(NAME, cx, cy);
  flourish(t, cx, cy + size * 0.51, size);
  picture = canvas;
  specks = scatter(font(), cx, cy);
}

function flourish(t: CanvasRenderingContext2D, x: number, y: number, size: number) {
  t.strokeStyle = '#DDE3FF';
  t.lineWidth = 2.4;
  t.lineCap = 'round';
  for (const side of [-1, 1]) {
    const at = (k: number) => x + side * size * k;
    t.beginPath();
    t.moveTo(x + side * 16, y);
    t.bezierCurveTo(at(0.5), y - 14, at(0.8), y + 20, at(1.15), y);
    t.bezierCurveTo(at(1.28), y - 10, at(1.3), y - 26, at(1.2), y - 26);
    t.bezierCurveTo(at(1.13), y - 26, at(1.13), y - 13, at(1.2), y - 13);
    t.stroke();
  }
  t.fillStyle = '#8FE4FF';
  t.beginPath();
  t.moveTo(x, y - 9);
  t.lineTo(x + 9, y);
  t.lineTo(x, y + 9);
  t.lineTo(x - 9, y);
  t.fill();
}

/** One speck for every few pixels of the letters, each starting somewhere around the window. */
function scatter(font: string, cx: number, cy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = view.w;
  canvas.height = Math.round(view.h * TALL);
  const t = canvas.getContext('2d')!;
  t.font = font;
  t.textAlign = 'center';
  t.textBaseline = 'middle';
  t.fillText(NAME, cx, cy);
  const { data } = t.getImageData(0, 0, canvas.width, canvas.height);
  const step = small() ? 4 : 6;
  const all: Speck[] = [];
  for (let y = 0; y < canvas.height; y += step)
    for (let x = 0; x < canvas.width; x += step) {
      if (data[(y * canvas.width + x) * 4 + 3] <= 130) continue;
      const angle = Math.random() * 6.3;
      const far = view.w * (0.3 + Math.random() * 0.5);
      all.push({
        homeX: x,
        homeY: y,
        x: x + Math.cos(angle) * far,
        y: y + Math.sin(angle) * far * 0.7,
        vx: 0,
        vy: 0,
        pull: 0.012 + Math.random() * 0.03,
        delay: Math.random(),
        size: 1.6 + Math.random() * 2,
        colour: Math.random() < 0.3 ? '#8FE4FF' : Math.random() < 0.4 ? '#C9A8FF' : '#fff',
      });
    }
  return all;
}

export function drawTitle(dt: number, time: number, p: number, cave: CaveView) {
  if (!picture || !born || p > 0.34) return;
  const solid = still ? 1 : smooth(1.15, 1.9, (time - born) / 1000);
  const drain = smooth(0.075, 0.27, p);
  const opacity = solid * (1 - smooth(0, 0.2, drain));
  if (solid < 1) drawGathering(1 - solid);
  if (opacity > 0.01) {
    c.globalAlpha = opacity * (0.95 + 0.05 * Math.sin(time / 700));
    c.drawImage(picture, 0, 0, view.w, view.h * TALL);
    c.globalAlpha = 1;
  }
  if (drain > 0 && !still) drawDraining(drain, cave.hole[0], cave.hole[1]);
  if (flash > 0) drawFlash(dt, cave);
}

function drawGathering(opacity: number) {
  c.globalAlpha = opacity;
  for (const s of specks) {
    s.vx = (s.vx + (s.homeX - s.x) * s.pull) * 0.86;
    s.vy = (s.vy + (s.homeY - s.y) * s.pull) * 0.86;
    s.x += s.vx;
    s.y += s.vy;
    c.fillStyle = s.colour;
    c.fillRect(s.x, s.y, s.size, s.size);
  }
  c.globalAlpha = 1;
}

/** Tied to the scroll, so scrolling back up pours the letters out of the hole again. */
function drawDraining(drain: number, holeX: number, holeY: number) {
  for (const s of specks) {
    const k = clamp(drain * 1.7 - s.delay * 0.7);
    if (k >= 1) continue;
    const swing = Math.sin(k * Math.PI) * (60 + s.delay * 130);
    const angle = s.delay * 40 + k * 5;
    const size = s.size * (1.5 - k * 0.7);
    c.globalAlpha = smooth(0, 0.2, drain) * (1 - smooth(0.85, 1, k));
    c.fillStyle = s.colour;
    c.fillRect(
      mix(s.homeX, holeX + (s.homeX - view.w / 2) * 0.12 * (1 - k), k * k) + Math.cos(angle) * swing,
      mix(s.homeY, holeY, k * k) + Math.sin(angle) * swing * 0.5,
      size,
      size,
    );
  }
  c.globalAlpha = 1;
}

function drawFlash(dt: number, { holeEdge }: CaveView) {
  const [ax, ay] = holeEdge[16];
  const [bx, by] = holeEdge[0];
  const length = Math.hypot(bx - ax, by - ay);
  const wide = 15 * flash;
  const nx = ((ay - by) / length) * wide;
  const ny = ((bx - ax) / length) * wide;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const ex = (bx - ax) * 0.22;
  const ey = (by - ay) * 0.22;
  c.save();
  c.globalAlpha = flash;
  c.fillStyle = '#fff';
  c.shadowColor = '#8FE4FF';
  c.shadowBlur = 40;
  c.beginPath();
  c.moveTo(ax - ex, ay - ey);
  c.quadraticCurveTo(mx + nx, my + ny, bx + ex, by + ey);
  c.quadraticCurveTo(mx - nx, my - ny, ax - ex, ay - ey);
  c.fill();
  c.restore();
  if (flash === 1)
    for (let i = 0; i < 8; i++)
      addSparks(mix(ax, bx, i / 7), mix(ay, by, i / 7), 8, 330, i % 2 ? '#FFF1D0' : '#8FE4FF');
  flash = Math.max(0, flash - dt * 2.6);
}

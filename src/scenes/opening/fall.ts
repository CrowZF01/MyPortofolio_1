import { load, ready } from '../../engine/images';
import { still } from '../../engine/maths';
import { pointer } from '../../engine/pointer';
import { scroll } from '../../engine/scroll';
import { small, stage, view, world } from '../../engine/view';
import type { CaveView } from './cave';

/** The world behind the page: a deep forest the shiba falls through, with wind and loose pages. */
const far = load('hfar');
const trees = load('tree');
const ledge = load('ledge');

/** The two back layers repeat downwards, so their top and bottom are faded once and kept. */
const softened = new Map<HTMLImageElement, HTMLCanvasElement>();
function soften(image: HTMLImageElement) {
  const done = softened.get(image);
  if (done || !ready(image)) return done;
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const c = canvas.getContext('2d')!;
  c.drawImage(image, 0, 0);
  c.globalCompositeOperation = 'destination-in';
  const fade = c.createLinearGradient(0, 0, 0, canvas.height);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(0.22, '#000');
  fade.addColorStop(0.78, '#000');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = fade;
  c.fillRect(0, 0, canvas.width, canvas.height);
  softened.set(image, canvas);
  return canvas;
}

function put(image: HTMLCanvasElement | HTMLImageElement | undefined, x: number, y: number, w: number, mirrored: boolean) {
  if (!image) return;
  const [iw, ih] = image instanceof HTMLImageElement ? [image.naturalWidth, image.naturalHeight] : [image.width, image.height];
  if (!iw) return;
  const h = (w * ih) / iw;
  if (y > view.h || y + h < 0 || x > view.w || x + w < 0) return;
  if (!mirrored) {
    world.drawImage(image, x, y, w, h);
    return;
  }
  world.save();
  world.translate(x + w, y);
  world.scale(-1, 1);
  world.drawImage(image, 0, 0, w, h);
  world.restore();
}

/** `depth` is how far he has fallen, in pixels. While the cave is there, the forest is seen through the hole. */
export function drawForest(opacity: number, depth: number, cave: CaveView | null) {
  if (opacity <= 0) return;
  const { w, h } = view;
  const farWidth = Math.max(1.12 * w, 1.99 * h);
  const treeWidth = Math.max(1.08 * w, 1.92 * h);
  const ledgeWidth = Math.max(0.52 * w, 0.64 * h);
  const c = world;
  c.globalAlpha = opacity;
  c.save();
  if (cave) {
    c.translate(cave.forest.x, cave.forest.y);
    c.scale(cave.forest.scale, cave.forest.scale);
    c.translate(-w / 2, -h / 2);
  }
  for (const i of [0, 1])
    put(soften(far), (w - farWidth) / 2 - pointer.tiltX * 8, i * farWidth * 0.47 - depth * 0.2 - pointer.tiltY * 5, farWidth, i === 1);
  for (const i of [0, 1])
    put(
      soften(trees),
      (w - treeWidth) / 2 - pointer.tiltX * 20,
      h * 0.25 + i * treeWidth * 0.52 - depth * 0.46 - pointer.tiltY * 10,
      treeWidth,
      i === 1,
    );
  for (const i of [0, 1, 2])
    put(
      ledge,
      ([-0.18, 0.74, -0.26][i] + (small() ? [-0.3, 0.1, -0.3][i] : 0)) * w - pointer.tiltX * 34,
      h * [1.5, 2.35, 3.2][i] - depth * 1.02 - pointer.tiltY * 14,
      ledgeWidth,
      i === 1,
    );
  c.restore();
  c.globalAlpha = 1;
}

const random = () => Math.random();
const streaks = Array.from({ length: 34 }, () => ({ x: random(), y: random(), depth: 0.4 + random() }));
const pages = Array.from({ length: 13 }, (_, i) => ({
  x: random(),
  y: random(),
  depth: 0.5 + random() * 0.9,
  turn: random() * 6,
  flip: random() * 6,
  lean: i % 3,
}));

/** Air and pages rush up past him, and down when the visitor scrolls back. */
export function drawWind(dt: number, strength: number) {
  if (strength < 0.02 || still) return;
  const { w, h } = view;
  const c = stage;
  const speed = 420 + Math.min(1500, Math.abs(scroll.speed) * 42);
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = '#fff';
  for (const s of streaks) {
    s.y -= (speed * scroll.flow * s.depth * dt) / h;
    if (s.y > 1.4) {
      s.y = -0.28;
      s.x = random();
    } else if (s.y < -0.3) {
      s.y = 1.1 + random() * 0.2;
      s.x = random();
    }
    c.globalAlpha = strength * 0.34 * s.depth;
    c.lineWidth = 1.2 + s.depth;
    c.beginPath();
    c.moveTo(s.x * w, s.y * h);
    c.lineTo(s.x * w, s.y * h + (40 + speed * 0.1) * s.depth);
    c.stroke();
  }
  for (const p of pages) {
    p.turn += dt * (1.1 + p.depth);
    p.flip += dt * 2.1;
    p.x += Math.sin(p.flip * 0.6) * 0.03 * dt;
    p.y -= ((70 + speed * 0.16) * scroll.flow * p.depth * dt) / h;
    if (p.y > 1.18) {
      p.y = -0.14;
      p.x = random();
    } else if (p.y < -0.15) {
      p.y = 1.15;
      p.x = random();
    }
    c.globalAlpha = strength;
    c.save();
    c.translate(p.x * w, p.y * h);
    c.rotate(Math.sin(p.turn) * 0.9 + p.lean);
    c.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(p.flip)));
    drawPage(c, 34 * p.depth, 44 * p.depth, Math.cos(p.flip) > 0);
    c.restore();
  }
  c.restore();
}

function drawPage(c: CanvasRenderingContext2D, w: number, h: number, frontSide: boolean) {
  c.fillStyle = frontSide ? '#FFF1D6' : '#E4C79A';
  c.beginPath();
  c.moveTo(-w, -h);
  c.lineTo(w * 0.7, -h * 1.05);
  c.lineTo(w, h * 0.3);
  c.lineTo(w * 0.55, h);
  c.lineTo(-w * 0.2, h * 0.82);
  c.lineTo(-w * 0.9, h);
  c.closePath();
  c.fill();
  c.strokeStyle = '#A8764E';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 3; i++) {
    c.moveTo(-w * 0.65, -h * 0.55 + i * h * 0.42);
    c.lineTo(w * 0.5, -h * 0.58 + i * h * 0.42);
  }
  c.stroke();
}

import { SKILLS } from '../../content/skills';
import { coldGlow, colourGlow } from '../../engine/images';
import { ease, mix, smooth, still } from '../../engine/maths';
import { pointer } from '../../engine/pointer';
import { drawThing, type Thing, veiled } from '../../engine/things';
import { view, world as c } from '../../engine/view';
import { BRANCHES } from './branches';
import type { treeBox } from './tree';

/** Beside the tree: a moon, a great ring around it, and on the ring an isle for every skill. */
const COUNT = SKILLS.length;
const TURN = Math.PI * 2;
/** From one isle to the next. */
const STEP = TURN / COUNT;
const FRONT = Math.PI / 2;

/** Where light runs off each isle, in model units from its middle. */
const EDGE: Record<(typeof SKILLS)[number]['world'], number> = { web: 0.95, data: -0.95, mobile: -0.55, back: 0.75, ui: -0.9 };
const isles = SKILLS.map((s, i) => ({
  i,
  thing: `i-${s.world}` as Thing,
  colour: s.colour,
  edge: EDGE[s.world],
  /** The end of its branch on the picture of the tree. */
  branch: BRANCHES[i][BRANCHES[i].length - 1],
  /** The same picture in the blue of the distance, for when its skill is not lit. */
  asleep: undefined as HTMLCanvasElement | undefined,
}));

/* ---------- how far it is turned ---------- */
let angle: number | null = null;
let radius = 300;
let held = false;

/** The visitor holds the ring and has moved `dx` pixels since `from`. */
export function dragRing(from: number, dx: number) {
  held = true;
  angle = from - dx / radius;
}
export const ringAngle = () => angle ?? FRONT;

/** Lets go. Gives the skill that comes to the front: the nearest, or the next one after a short but clear move. */
export function releaseRing(from: number, dx: number, speed: number) {
  held = false;
  const nearest = (a: number) => Math.round((a - FRONT) / STEP);
  let n = nearest(ringAngle() - (speed * 170) / radius);
  if (n === nearest(from) && Math.abs(dx) > 46) n += Math.sign(-dx);
  return ((n % COUNT) + COUNT) % COUNT;
}

function turn(dt: number, front: number) {
  const goal = FRONT + front * STEP;
  if (angle === null || still) angle = goal;
  const left = ((((goal - angle) % TURN) + TURN * 1.5) % TURN) - Math.PI;
  if (!held) angle += left * ease(dt, 4.4);
  return angle;
}

/* ---------- what is under the pointer ---------- */
/** Where each isle was drawn, the nearest first. */
let places: { i: number; x: number; y: number; unit: number }[] = [];
export const forgetIsles = () => {
  places = [];
};
export function isleAt(x: number, y: number) {
  return places.find((p) => ((x - p.x) / (p.unit * 2.1)) ** 2 + ((y - p.y + p.unit * 0.15) / (p.unit * 2.3)) ** 2 < 1)?.i;
}

/* ---------- the picture ---------- */
let moon: HTMLCanvasElement | undefined;
function paintMoon() {
  const canvas = document.createElement('canvas');
  const n = (canvas.width = canvas.height = 640);
  const m = canvas.getContext('2d')!;
  const disc = (x: number, y: number, r: number, fill: string | CanvasGradient) => {
    m.fillStyle = fill;
    m.beginPath();
    m.arc(x * n, y * n, r * n, 0, 7);
    m.fill();
  };
  const light = m.createRadialGradient(n * 0.4, n * 0.34, n * 0.05, n * 0.5, n * 0.5, n * 0.4);
  light.addColorStop(0, '#F6F1FF');
  light.addColorStop(0.55, '#CDBEFF');
  light.addColorStop(1, '#8E7BE8');
  disc(0.5, 0.5, 0.4, light);
  m.globalCompositeOperation = 'source-atop';
  const craters = [[0.36, 0.3, 0.07], [0.62, 0.26, 0.045], [0.7, 0.44, 0.08], [0.3, 0.52, 0.05], [0.5, 0.42, 0.03], [0.24, 0.4, 0.028], [0.56, 0.62, 0.09]];
  for (const [x, y, r] of craters) {
    disc(x, y, r, 'rgba(122,102,214,.34)');
    disc(x + r * 0.2, y + r * 0.22, r * 0.86, 'rgba(214,202,255,.5)');
  }
  // It sinks into the haze.
  const haze = m.createLinearGradient(0, n * 0.45, 0, n * 0.9);
  haze.addColorStop(0, 'rgba(110,79,208,0)');
  haze.addColorStop(1, 'rgba(110,79,208,.95)');
  m.fillStyle = haze;
  m.fillRect(0, 0, n, n);
  return canvas;
}

export interface RingView {
  dt: number;
  /** In seconds. */
  t: number;
  opacity: number;
  /** The room there is for it in the window. */
  area: { x: number; y: number; w: number; h: number };
  /** The tree in the window. */
  tree: ReturnType<typeof treeBox>;
  clouds: HTMLCanvasElement[];
  /** The skill in front, and how strongly each one is lit, 0 to 1. */
  front: number;
  lit: number[];
}

export function drawRing({ dt, t, opacity, area, tree, clouds, front, lit }: RingView) {
  places = [];
  const { w, h } = area;
  if (h < 60) return;
  const turned = turn(dt, front);
  const unit = Math.min(h / 5, w / 9);
  const x = area.x + w / 2 - pointer.tiltX * 10;
  const rx = Math.min(w * 0.5 - unit * 1.25, Math.max(h * 1.35, w * 0.3));
  const ry = Math.min(h * 0.21, rx * 0.27);
  const y = area.y + Math.max(h * 0.62, unit * 2.95) - ry - pointer.tiltY * 5;
  radius = rx;

  moon ??= paintMoon();
  const size = Math.min(h * 0.46, w * 0.36) / 0.4;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = opacity * 0.3;
  c.drawImage(colourGlow('#CFC4FF'), x - size * 0.85 + pointer.tiltX * 6, y - ry - size * 0.85, size * 1.7, size * 1.7);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = opacity * 0.8;
  c.drawImage(moon, x - size / 2 + pointer.tiltX * 6, y - ry * 0.35 - size / 2, size, size);

  // The isles stand on the ring, so it is drawn a little lower.
  const low = y + unit * 0.12;
  clouds.forEach((cloud, i) => {
    const wide = w * (0.42 + 0.1 * i);
    const cx = x + (i - 1) * rx * 0.95 + Math.sin(t * 0.09 + i * 2) * 26 - wide / 2;
    c.globalAlpha = opacity * 0.4;
    c.drawImage(cloud, cx, low + ry * 0.2 - wide * 0.24 + i * 7, wide, wide * 0.476);
  });
  const half = (from: number) => drawHalf(x, low, rx, ry, from, from + Math.PI, turned, opacity, lit);
  half(Math.PI);

  const inOrder = isles
    .map((isle) => {
      const a = turned - isle.i * STEP;
      const near = (Math.sin(a) + 1) / 2;
      return {
        isle,
        near,
        x: x + Math.cos(a) * rx,
        y: y + Math.sin(a) * ry + Math.sin(t * 0.8 + isle.i * 1.7) * 5,
        unit: unit * mix(0.36, 1, near ** 2.4),
      };
    })
    .sort((a, b) => a.near - b.near);
  let frontHalf = false;
  for (const { isle, near, ...spot } of inOrder) {
    if (!frontHalf && near > 0.5) {
      half(0);
      frontHalf = true;
    }
    const light = lit[isle.i];
    if (light > 0.02) {
      const [bx, by] = isle.branch;
      drawThread(isle.colour, isle.i, tree.x + bx * tree.size, tree.y + by * tree.size, spot, light, near, t, opacity);
      drawPillar(isle.colour, spot, smooth(0.9, 1, near) * light, t, opacity);
    }
    isle.asleep ??= veiled(isle.thing, 'rgba(92,76,196,.62)');
    if (isle.asleep) {
      c.globalAlpha = opacity;
      if (light < 0.99) drawThing(c, isle.thing, spot.x, spot.y, spot.unit, isle.asleep);
      c.globalAlpha = opacity * light;
      if (light > 0.01) drawThing(c, isle.thing, spot.x, spot.y, spot.unit);
    }
    if (light > 0.02 && !still) drawSparkle(isle.edge, isle.i, spot, light, t, opacity);
    places.unshift({ i: isle.i, ...spot });
  }

  // A last veil of cloud at the foot of the scene.
  for (const side of [-1, 1]) {
    const wide = w * 0.5;
    const i = side < 0 ? 0 : 1;
    c.globalAlpha = opacity * 0.34;
    c.drawImage(clouds[i + 1], x + side * rx * 0.72 + Math.sin(t * 0.11 + i * 3) * 30 - wide / 2, area.y + h - wide * 0.3, wide, wide * 0.476);
  }
  c.lineCap = 'round';
}

/** The back or the front half of the ring: three lines, marks that turn along, and an arc of colour under every lit isle. */
function drawHalf(
  x: number,
  y: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  turned: number,
  opacity: number,
  lit: number[],
) {
  const arc = (k: number, width: number, strength: number, a: number, b: number) => {
    c.globalAlpha = opacity * strength;
    c.lineWidth = width;
    c.beginPath();
    c.ellipse(x, y, rx * k, ry * k, 0, a, b);
    c.stroke();
  };
  const within = (a: number) => ((a % TURN) + TURN) % TURN;
  c.strokeStyle = '#DCD8FF';
  arc(1, 3, 0.95, from, to);
  arc(1.1, 1.4, 0.6, from, to);
  arc(0.84, 1.4, 0.5, from, to);

  c.globalAlpha = opacity * 0.6;
  c.lineWidth = 1.6;
  c.beginPath();
  for (let i = 0; i < 80; i++) {
    const a = within((i / 80) * TURN + turned);
    if (a < from || a > to) continue;
    const out = i % 4 ? 1.055 : 1.14;
    c.moveTo(x + Math.cos(a) * rx * 1.02, y + Math.sin(a) * ry * 1.02);
    c.lineTo(x + Math.cos(a) * rx * out, y + Math.sin(a) * ry * out);
  }
  c.stroke();

  isles.forEach(({ i, colour }) => {
    if (lit[i] < 0.02) return;
    const middle = within(turned - i * STEP);
    const wide = 0.34 * lit[i];
    c.strokeStyle = colour;
    for (const round of [-TURN, 0, TURN]) {
      const a = Math.max(from, middle + round - wide);
      const b = Math.min(to, middle + round + wide);
      if (b <= a) continue;
      arc(1, 13, lit[i] * 0.28, a, b);
      arc(1, 4, lit[i], a, b);
    }
  });
}

type Place = { x: number; y: number; unit: number };

/** A thread of light from the branch to its isle, and the glow around the isle. */
function drawThread(colour: string, i: number, ax: number, ay: number, isle: Place, light: number, near: number, t: number, opacity: number) {
  const { x, y, unit } = isle;
  const end = y + unit * 0.2;
  const mx = (ax + x) / 2;
  const my = Math.min(ay, end) - view.h * 0.09;
  const point = (v: number): [number, number] => {
    const o = 1 - v;
    return [o * o * ax + 2 * o * v * mx + v * v * x, o * o * ay + 2 * o * v * my + v * v * end];
  };
  c.strokeStyle = colour;
  c.globalAlpha = opacity * light * mix(0.3, 0.8, near);
  c.lineWidth = 2;
  c.setLineDash([3, 9]);
  c.lineDashOffset = -t * 26;
  c.beginPath();
  for (let k = 0; k <= 24; k++) c.lineTo(...point((k / 24) * light));
  c.stroke();
  c.setLineDash([]);

  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2 && !still; k++) {
    const v = ((t * 0.35 + k / 2 + i * 0.2) % 1) * light;
    const [px, py] = point(v);
    c.globalAlpha = opacity * light * Math.sin(Math.PI * v);
    c.drawImage(coldGlow, px - 13, py - 13, 26, 26);
  }
  c.globalAlpha = opacity * light * mix(0.35, 0.7, near);
  c.drawImage(colourGlow(colour), x - unit * 3.6, y - unit * 3.3, unit * 7.2, unit * 6.6);
  c.globalCompositeOperation = 'source-over';
}

/** A pillar of light behind the isle in front. */
function drawPillar(colour: string, { x, y, unit }: Place, strength: number, t: number, opacity: number) {
  if (strength <= 0.02) return;
  const top = y - unit * 4.2;
  const fill = c.createLinearGradient(0, top, 0, y);
  fill.addColorStop(0, `${colour}00`);
  fill.addColorStop(0.72, `${colour}55`);
  fill.addColorStop(1, `${colour}00`);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = opacity * strength * (0.7 + 0.12 * Math.sin(t * 1.7));
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x - unit * 1.5, y);
  c.lineTo(x - unit * 2.3, top);
  c.lineTo(x + unit * 2.3, top);
  c.lineTo(x + unit * 1.5, y);
  c.fill();
  c.globalCompositeOperation = 'source-over';
}

/** Light keeps falling over the edge of a lit isle, and rises from the top. */
function drawSparkle(edge: number, i: number, { x, y, unit }: Place, light: number, t: number, opacity: number) {
  const dot = (px: number, py: number, r: number, strength: number) => {
    c.globalAlpha = opacity * light * strength;
    c.drawImage(coldGlow, px - r, py - r, r * 2, r * 2);
  };
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) {
    const v = (t * 0.42 + k * 0.143 + i * 0.3) % 1;
    const sway = 0.12 * Math.sin(k * 2.4 + t);
    dot(x + (edge + sway) * unit, y + (0.15 + 2.6 * v) * unit, unit * (0.14 - 0.08 * v), (1 - v) * Math.min(1, v * 8) * 0.9);
  }
  for (let k = 0; k < 6; k++) {
    const v = (t * 0.16 + k * 0.167 + i * 0.21) % 1;
    dot(x + Math.sin(k * 2.1 + v * 3) * unit * 1.8, y - v * unit * 3, unit * 0.09, Math.sin(Math.PI * v) * 0.8);
  }
  c.globalCompositeOperation = 'source-over';
}

import { SKILLS } from '../../content/skills';
import { coldGlow, load, ready } from '../../engine/images';
import { clamp, ease, mix, type Point, still } from '../../engine/maths';
import { small, view } from '../../engine/view';
import type { Spot } from '../../shiba/shiba';
import { BRANCHES } from './branches';

/** The world tree: light that runs up the branches, and the five worlds at their ends. */
const tree = document.querySelector<HTMLElement>('#yg')!;
const canvas = tree.querySelector<HTMLCanvasElement>('#tc')!;
const c = canvas.getContext('2d')!;

/** The light starts a little up the trunk. */
const START = 0.06;
const RISE = 0.48;
const SINK = 0.42;

const branches = BRANCHES.map((line, i) => ({
  line,
  colour: SKILLS[i].colour,
  /** How far the light has come, how bright it is, and how much its world has grown. All 0 to 1. */
  light: 0,
  glow: 0,
  grown: 0,
  /** Seconds since it was switched. */
  since: 9,
}));

let worlds: HTMLImageElement[] = [];
export function loadWorlds() {
  if (!worlds.length) worlds = SKILLS.map((s) => load(`wd-${s.world}`));
}

export const switched = (i: number) => {
  branches[i].since = 0;
};

/** Where the picture of the tree is inside its part of the page, and its size. */
function box() {
  const size = tree.offsetWidth;
  const { offsetLeft: x, offsetTop: y } = tree;
  return small() ? { x: x - size / 2, y, size } : { x, y: y - size / 2, size };
}

/** The shiba stands on the rock beside the trunk. `top` is where this part of the page is in the window. */
export function treeSpot(top: number): Spot {
  const b = box();
  return { x: b.x + b.size * 0.64, y: top + b.y + b.size * 0.779, size: Math.max(38, b.size * 0.078) };
}

/** `lit` are the numbers of the lit branches. The last one is described beside the tree, so it stands out. */
export function drawTree(dt: number, time: number, lit: number[]) {
  const { size } = box();
  const density = Math.min(view.density, 1.5);
  const pixels = Math.round(size * density);
  if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
  c.setTransform(density, 0, 0, density, 0, 0);
  c.clearRect(0, 0, size, size);
  c.lineCap = c.lineJoin = 'round';
  const main = lit[lit.length - 1];

  branches.forEach((b, i) => {
    const on = lit.includes(i);
    const towards = (now: number, goal: number, speed: number) => mix(now, goal, still ? 1 : ease(dt, speed));
    b.since += dt;
    b.light = towards(b.light, on ? 1 : 0, on ? 6.5 : 5);
    b.glow = towards(b.glow, on ? (i === main ? 1 : 0.85) : 0.2, 6);
    b.grown = towards(b.grown, on ? (i === main ? 1 : 0.6) : 0, 6);
    if (b.light > 0.02) drawLight(b, on, time, size, density);
    drawWorld(b, i, time, size);
  });
}

type Branch = (typeof branches)[number];

/** The point at `v` (0 to 1) along the branch. */
function along({ line }: Branch, v: number, size: number): Point {
  const at = clamp(v) * (line.length - 1);
  const i = Math.min(line.length - 2, Math.floor(at));
  const f = at - i;
  return [mix(line[i][0], line[i + 1][0], f) * size, mix(line[i][1], line[i + 1][1], f) * size];
}

function drawLight(b: Branch, on: boolean, time: number, size: number, density: number) {
  const point = (v: number) => along(b, START + v * (1 - START), size);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.shadowColor = b.colour;
  c.shadowBlur = 18 * density;
  c.strokeStyle = b.colour;
  for (const [width, opacity] of [[size * 0.01, 0.35], [size * 0.0035, 0.95]]) {
    c.globalAlpha = opacity * b.glow;
    c.lineWidth = width;
    c.beginPath();
    for (let i = 0; i <= 30; i++) c.lineTo(...point((i / 30) * b.light));
    c.stroke();
  }
  if (!still && on)
    for (let i = 0; i < 4; i++) {
      const v = ((time / 1500 + i / 4) % 1) * b.light;
      const [x, y] = point(v);
      c.globalAlpha = b.glow * Math.sin(Math.PI * v);
      c.drawImage(coldGlow, x - size * 0.022, y - size * 0.022, size * 0.044, size * 0.044);
    }
  // A bright drop runs up when the branch is lit, and back down when it is put out.
  if (!still && b.since < (on ? RISE : SINK)) {
    const [x, y] = point(clamp(on ? b.since / RISE : 1 - b.since / SINK));
    const r = size * 0.062;
    c.globalAlpha = 1;
    for (let i = 0; i < 2; i++) c.drawImage(coldGlow, x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}

function drawWorld(b: Branch, i: number, time: number, size: number) {
  const [x, end] = along(b, 1, size);
  const y = end + Math.sin(time / 900 + i * 1.3) * size * 0.005;
  const r = size * (0.052 + 0.016 * b.grown);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.25 + 0.55 * b.grown;
  c.drawImage(coldGlow, x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  c.restore();

  c.strokeStyle = b.colour;
  c.lineWidth = 1.6;
  c.globalAlpha = 0.35 + 0.6 * b.grown;
  const turn = (time / 2600) * (i % 2 ? 1 : -1);
  for (let k = 0; k < 6; k++) {
    const from = turn + k * 1.047;
    c.beginPath();
    c.arc(x, y, r * 1.42, from, from + 0.7);
    c.stroke();
  }
  c.globalAlpha = 1;
  const picture = worlds[i];
  if (picture && ready(picture)) c.drawImage(picture, x - r * 1.83, y - r * 1.83, r * 3.66, r * 3.66);
}

import { ROAD } from '../content/road';
import { coldGlow, load, put, ready } from '../engine/images';
import { clamp, smooth, still } from '../engine/maths';
import { pointer } from '../engine/pointer';
import { scroll, topOf, track } from '../engine/scroll';
import { onResize, small, view, world as c } from '../engine/view';
import type { Spot } from '../shiba/shiba';
import { headingTo } from '../shiba/travel';
import { albumTop } from './album';

/** The road so far: a list of steps, under water between two walls of coral. */
const section = document.querySelector<HTMLElement>('#road')!;
track(section);

section.querySelector('#path')!.innerHTML = [...ROAD]
  .reverse()
  .map((s) => `<li><time>${s.when}</time><div><h3>${s.title}</h3><p>${s.text}</p></div></li>`)
  .join('');

/** How much of the skills is still to be seen behind it, 0 to 1. */
export const skillsLeft = () => 1 - smooth(view.h * 0.8, view.h * 0.2, topOf(section));

/** This part fills more of the window than the one before it. */
export const inRoad = () => topOf(section) <= view.h * 0.6;

/** How much the water has taken over, 0 to 1. */
export const roadArrived = () => smooth(view.h * 0.85, view.h * 0.12, topOf(section));

/** On a phone there is no room for him beside the words. */
export const roadWantsShiba = () => !small() && topOf(section) < view.h * (headingTo() >= 2 ? 0.36 : 0.3);

/** Bottom left, until the album pushes him up. */
export function roadSpot(): Spot {
  const y = view.h * 0.95 + Math.max(0, topOf(section) - view.h * 0.3);
  return { x: view.w * 0.15, y: Math.min(y, albumTop() - 40), size: Math.min(120, view.h * 0.145) };
}

let wall: HTMLImageElement | undefined;

/** The walls slide in from both sides and pass by a little slower than the page. */
export function drawRoadWorld(strength: number) {
  if (topOf(section) < view.h * 3) wall ??= load('pool');
  if (strength <= 0.002 || !wall || !ready(wall)) return;
  const { w, h } = view;
  const width = Math.min(0.36 * h, 0.3 * w) * (small() ? 0.57 : 1);
  const height = (width * wall.naturalHeight) / wall.naturalWidth;
  const hidden = (1 - strength) * width * 1.1 + width * 0.13 + 8;
  const tilt = pointer.tiltX * 7;
  const passed = topOf(section) * 0.16;
  for (const right of [false, true]) {
    const shift = right ? passed * 1.12 + 300 : passed;
    const x = right ? w - width + hidden - tilt : -hidden - tilt;
    for (let y = (((shift % height) + height) % height) - height; y < h; y += height) put(wall, x, y, width, right);
  }
}

/** Edge and top of each kind. The edge still needs its opacity. */
const COLOURS = [
  ['rgba(255,150,190,', '#FFB9D3'],
  ['rgba(130,255,232,', '#9FFFF0'],
  ['rgba(190,150,255,', '#CDB4FF'],
];

interface Jelly { x: number; y: number; depth: number; phase: number; vx: number; vy: number; kind: number }
let jellyfish: Jelly[] = [];
onResize((widthChanged) => {
  if (!widthChanged) return;
  jellyfish = Array.from({ length: small() ? 4 : 9 }, (_, i) => ({
    x: view.w * (0.2 + 0.6 * Math.random()),
    y: view.h * Math.random(),
    depth: 0.5 + Math.random() * 0.9,
    phase: Math.random() * 6,
    vx: 0,
    vy: 0,
    kind: i % 3,
  }));
});

export function drawJellyfish(dt: number, strength: number) {
  if (strength < 0.01 || still) return;
  for (const j of jellyfish) {
    swim(j, dt);
    drawJelly(j, strength);
  }
  c.globalAlpha = 1;
}

/** They push themselves up, keep away from the walls and flee the pointer. */
function swim(j: Jelly, dt: number) {
  j.phase += dt * (1.5 + j.depth);
  j.vy += -(0.5 + Math.max(0, Math.sin(j.phase))) * 0.05;
  if (pointer.inside) {
    const dx = j.x - pointer.x;
    const dy = j.y - pointer.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 170) {
      j.vx += (dx / d) * 0.16;
      j.vy += (dy / d) * 0.16;
    }
  }
  j.vx += Math.sin(j.phase * 0.3 + j.depth * 9) * 0.012;
  j.vx *= 0.965;
  j.vy *= 0.955;
  j.x += j.vx;
  j.y += j.vy - scroll.speed * j.depth * 0.55;
  const outside = 90;
  if (j.y < -outside) j.y = view.h + outside;
  if (j.y > view.h + outside) j.y = -outside;
  if (j.x < view.w * 0.08) j.vx += 0.08;
  if (j.x > view.w * 0.92) j.vx -= 0.08;
}

function drawJelly(j: Jelly, strength: number) {
  const pulse = Math.sin(j.phase);
  const r = 17 * j.depth * (small() ? 0.7 : 1.25);
  const w = r * (1.12 - 0.16 * pulse);
  const h = r * (0.86 + 0.16 * pulse);
  const [edge, top] = COLOURS[j.kind];
  c.save();
  c.translate(j.x, j.y);
  c.rotate(clamp(j.vx * 0.12, -0.5, 0.5));
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = strength * 0.55;
  c.drawImage(coldGlow, -r * 3, -r * 3, r * 6, r * 6);

  c.globalAlpha = strength;
  c.strokeStyle = `${edge}.55)`;
  c.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) {
    const x = i * w * 0.32;
    c.beginPath();
    c.moveTo(x, 0);
    for (let k = 1; k < 7; k++) c.lineTo(x + Math.sin(j.phase * 1.3 - k * 0.8 + i) * k * 1.7, k * r * 0.42);
    c.stroke();
  }

  const bell = c.createLinearGradient(0, -h, 0, h * 0.3);
  bell.addColorStop(0, top);
  bell.addColorStop(1, `${edge}.12)`);
  c.fillStyle = bell;
  c.beginPath();
  c.moveTo(-w, 0);
  c.bezierCurveTo(-w, -h * 1.35, w, -h * 1.35, w, 0);
  c.quadraticCurveTo(w * 0.5, h * 0.22, 0, 0);
  c.quadraticCurveTo(-w * 0.5, h * 0.22, -w, 0);
  c.fill();
  c.restore();
}

import { cloud } from './images';
import { clamp, mix, smooth, still } from './maths';
import { front, stage } from './view';

/** The blue of the first sword. */
export const SWORD_BLUE = '#7FA8FF';

/** Something drawn for `life` seconds. `draw` gets how much of that has passed, from 0 to 1. */
interface Flash { age: number; life: number; draw: (c: CanvasRenderingContext2D, done: number) => void }
interface Arc { x: number; y: number; radius: number; angle: number; thick?: number; colour?: string }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; fade: number; colour: string }
interface Puff { x: number; y: number; vx: number; vy: number; size: number; life: number; fade: number }

const flashes: Flash[] = [];
const sparks: Spark[] = [];
let puffs: Puff[] = [];

export const addFlash = (life: number, draw: Flash['draw']) => flashes.push({ age: 0, life, draw });

/** The white crescent a blade leaves in the air. */
export const addArc = (life: number, arc: Arc) => addFlash(life, (c, done) => crescent(c, arc, done));

export function addSparks(x: number, y: number, count: number, speed: number, colour?: string) {
  if (still) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * 6.3;
    const v = speed * (0.25 + Math.random());
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: 1,
      fade: 1.4 + Math.random() * 1.6,
      colour: colour ?? (Math.random() < 0.5 ? '#fff' : '#8FE4FF'),
    });
  }
}

/** Sparks that shoot up like a fountain. */
export function addFountain(x: number, y: number, wide: number, colour: string) {
  if (still) return;
  for (let i = 0; i < 26; i++) {
    const angle = -1.57 + (Math.random() - 0.5) * 1.1;
    const v = 330 + Math.random() * 420;
    sparks.push({
      x: x + wide * Math.random(),
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: 1,
      fade: 0.9 + Math.random() * 0.7,
      colour: i % 3 ? colour : '#fff',
    });
  }
}

/** Every click leaves a cut in the air, from alternating sides. */
let side = 1;
export function cutAir(x: number, y: number) {
  if (still) return;
  side = -side;
  addArc(0.3, { x, y, radius: 58, angle: side > 0 ? -0.7 : 1.9 });
  addSparks(x, y, 12, 260);
}

/** A cloud of dust, thrown out from one point. */
export function addDust(x: number, y: number, count: number, speed: number) {
  if (still) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * 6.3;
    puffs.push({
      x,
      y,
      vx: Math.cos(angle) * speed * Math.random(),
      vy: Math.sin(angle) * speed * 0.5 * Math.random() - 12,
      size: 6 + Math.random() * 12,
      life: 0.9,
      fade: 1.1 + Math.random(),
    });
  }
}

export const addPuff = (puff: Puff) => puffs.push(puff);

export function drawDust(dt: number) {
  puffs = puffs.filter((p) => (p.life -= dt * p.fade) > 0);
  for (const p of puffs) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const r = p.size + (1 - p.life) * 46;
    stage.globalAlpha = p.life * p.life * 0.8;
    stage.drawImage(cloud, p.x - r, p.y - r, r * 2, r * 2);
  }
  stage.globalAlpha = 1;
}

export function crescent(
  c: CanvasRenderingContext2D,
  { x, y, radius, angle, thick = 24, colour = SWORD_BLUE }: Arc,
  k: number,
) {
  const span = 2.5;
  const r = radius * (0.85 + k * 0.25);
  const from = angle - span / 2 + (k < 0.5 ? 0 : (k - 0.5) * span * 0.7);
  const to = angle - span / 2 + span * clamp(k * 2.4);
  const steps = 22;
  c.globalAlpha = 1 - smooth(0.45, 1, k);
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = mix(from, to, i / steps);
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  for (let i = steps; i >= 0; i--) {
    const a = mix(from, to, i / steps);
    const inner = r - thick * Math.sin((Math.PI * i) / steps) * (1 - k * 0.5);
    c.lineTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
  }
  c.closePath();
  c.shadowColor = colour;
  c.shadowBlur = 30;
  c.fillStyle = '#fff';
  c.fill();
  c.shadowBlur = 0;
  c.globalAlpha = 1;
}

/** Whether there is anything to draw on the front layer. */
export const hitting = () => flashes.length + sparks.length > 0;

/** Flashes and sparks go on the front layer, above the text and the menu. */
export function drawHits(dt: number) {
  const c = front;
  for (let i = flashes.length - 1; i >= 0; i--) {
    const flash = flashes[i];
    flash.age += dt;
    if (flash.age >= flash.life) flashes.splice(i, 1);
    else flash.draw(c, flash.age / flash.life);
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.life -= dt * p.fade;
    if (p.life <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.95;
    p.vy = p.vy * 0.95 + 3;
    c.globalAlpha = p.life;
    c.strokeStyle = p.colour;
    c.lineWidth = 2.2 * p.life + 0.4;
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
    c.stroke();
  }
  c.globalAlpha = 1;
}

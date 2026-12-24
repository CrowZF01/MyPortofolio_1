import { load, ready } from '../../engine/images';
import { type Point, still } from '../../engine/maths';
import { presence } from '../../shiba/shiba';
import { PAWS } from './paws';
import type { EndingView } from './view';

/** The shiba on his log, with the sword planted beside him. He waves, casts spells, and likes to be petted. */
type Act = 'sit' | 'cast' | 'gust' | 'joy' | 'wave';

/** Number of frames, and how many go by in a second. */
const ACTS: Record<Act, { frames: number; speed: number }> = {
  sit: { frames: 16, speed: 7.5 },
  cast: { frames: 16, speed: 14 },
  gust: { frames: 16, speed: 14 },
  joy: { frames: 12, speed: 13 },
  wave: { frames: 12, speed: 9 },
};
const picture = (act: Act) => load(`s-camp-${act}`);

export function loadCamper() {
  load('log');
  (Object.keys(ACTS) as Act[]).forEach(picture);
}

let act: Act = 'sit';
let time = 0;
let frame = 0;
let before: { act: Act; frame: number } | null = null;
let blend = 1;

export function perform(next: Act) {
  before = { act, frame };
  act = next;
  time = 0;
  blend = 0;
}

let hearts: { x: number; y: number; speed: number; phase: number; life: number; heart: boolean }[] = [];
export function giveHearts() {
  for (let i = 0; i < 7; i++)
    hearts.push({
      x: (Math.random() - 0.5) * 1.1,
      y: -1.6 - Math.random() * 0.5,
      speed: 0.5 + Math.random() * 0.7,
      life: 1 + Math.random() * 0.4,
      phase: Math.random() * 6,
      heart: i % 2 === 1,
    });
}

/** The frame around him on the canvas. */
function box({ dog: { x, y, unit } }: EndingView) {
  const w = 5.8 * unit;
  return { x: x - 3.05 * unit, y: y - 3.925 * unit, w, h: w * 0.75 };
}

/** Where his paws are now. */
export function paws(v: EndingView, spell: 'cast' | 'gust'): Point[] {
  const b = box(v);
  const at = act === 'cast' || act === 'gust' ? frame : 9;
  return PAWS[spell][at].map(([x, y]) => [b.x + x * b.w, b.y + y * b.h]);
}

export function drawCamper(v: EndingView) {
  const { c, dt, dog: { x, y, unit } } = v;
  const b = box(v);
  c.fillStyle = 'rgba(20,14,70,.42)';
  c.beginPath();
  c.ellipse(x, y, unit * 1.05, unit * 0.13, 0, 0, 7);
  c.fill();
  const log = load('log');
  if (ready(log)) c.drawImage(log, b.x, b.y, b.w, b.h);

  time += dt;
  blend = Math.min(1, blend + dt / 0.1);
  let passed = still ? 0 : time * ACTS[act].speed;
  if (act !== 'sit' && passed >= ACTS[act].frames) {
    perform('sit');
    passed = 0;
  }
  frame = Math.floor(passed) % ACTS[act].frames;

  const show = (which: Act, n: number, opacity: number) => {
    const image = picture(which);
    if (!ready(image)) return;
    const w = image.naturalWidth / 4;
    const h = w * 0.75;
    c.globalAlpha = opacity;
    c.drawImage(image, (n % 4) * w, Math.floor(n / 4) * h, w, h, b.x, b.y, b.w, b.h);
  };
  if (presence.size > 0.01) {
    c.save();
    if (presence.size !== 1) {
      const middle = y - unit * 1.2;
      c.translate(x, middle);
      c.rotate((1 - presence.size) * 5);
      c.scale(presence.size, presence.size);
      c.translate(-x, -middle);
    }
    if (blend < 1 && before) show(before.act, before.frame, 1 - blend);
    show(act, frame, blend < 1 ? Math.min(1, blend * 1.6) : 1);
    c.restore();
  }
  c.globalAlpha = 1;
}

/** Hearts and paw prints float up after a pat. */
export function drawHearts({ c, dt, t, dog }: EndingView) {
  hearts = hearts.filter((h) => (h.life -= dt * 0.8) > 0);
  for (const h of hearts) {
    h.y -= h.speed * dt;
    const x = dog.x + (h.x + Math.sin(t * 3 + h.phase) * 0.06) * dog.unit;
    const y = dog.y + h.y * dog.unit;
    const r = dog.unit * 0.085;
    c.globalAlpha = Math.min(1, h.life * 1.6);
    c.fillStyle = h.heart ? '#FF9FC4' : '#FF8A5C';
    c.beginPath();
    if (h.heart) {
      c.moveTo(x, y + r);
      c.bezierCurveTo(x - r * 2, y - r * 0.4, x - r, y - r * 1.6, x, y - r * 0.5);
      c.bezierCurveTo(x + r, y - r * 1.6, x + r * 2, y - r * 0.4, x, y + r);
    } else {
      c.ellipse(x, y + r * 0.3, r * 0.8, r * 0.65, 0, 0, 7);
      for (const [a, b] of [[-1, -0.4], [-0.38, -1], [0.38, -1], [1, -0.4]]) {
        c.moveTo(x + a * r + r * 0.3, y + b * r);
        c.arc(x + a * r, y + b * r, r * 0.3, 0, 7);
      }
    }
    c.fill();
  }
  c.globalAlpha = 1;
}

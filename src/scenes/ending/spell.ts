import { warmGlow } from '../../engine/images';
import { clamp, ease, mix, type Point, smooth } from '../../engine/maths';
import { throwEmber } from './campfire';
import { paws, perform } from './camper';
import { drawCircle, type Element } from './circle';
import type { EndingView } from './view';

/**
 * His two spells. Before his paws a magic circle is written. For fire a second one appears on the ground around the
 * wood, and flames whirl up out of it. For wind a whirl comes out of the circle itself and blows the fire out.
 */

/** Seconds: the circle is written, the magic starts, it takes hold of the wood, his paws go down, all is over. */
const WRITTEN = 0.5;
const START = 0.62;
const HIT = { fire: 1.12, wind: 1.2 };
const PAWS_DOWN = 1.35;
const OVER = 2.3;

interface Flame { angle: number; way: number; wide: number; high: number; size: number; shade: number }
interface Splash { x: number; y: number; vx: number; vy: number; life: number; shade: number }
interface Gust { way: number; angle: number; near: number; wide: number; curl: boolean }

interface Spell {
  element: Element;
  /** 1 is the usual size. */
  power: number;
  time: number;
  hit: boolean;
  /** Parts of a flame or a gust still to be let go. */
  due: number;
  onHit: () => void;
  flames: Flame[];
  splashes: Splash[];
  gusts: Gust[];
}
let spell: Spell | null = null;
let blowing = 0;

export const casting = () => !!spell;
/** How hard the fire is being blown to the side, 0 to 1. */
export const windOnFire = () => blowing;

export function cast(element: Element, power: number, onHit: () => void) {
  perform(element === 'wind' ? 'gust' : 'cast');
  spell = { element, power, time: 0, hit: false, due: 0, onHit, flames: [], splashes: [], gusts: [] };
}

/* ---------- where the circles are ---------- */
/** Before his paws, seen from the side. */
function before(v: EndingView, s: Spell) {
  const { unit } = v.dog;
  const [x, y] = paws(v, s.element);
  const r = unit * (s.element === 'wind' ? 0.92 : 0.66);
  return { x: x - unit * 0.36, y: y - unit * 0.06, rx: r * 0.4, ry: r, lean: 0.1 };
}
/** On the ground around the wood. */
function below({ fire }: EndingView, s: Spell) {
  const r = fire.size * (1.45 + 0.35 * s.power);
  return { x: fire.x, y: fire.y + fire.size * 0.12, rx: r, ry: r * 0.3 };
}

/** What lies on the ground, behind the fire and the shiba. Drawn first, so it also counts the time. */
export function drawSpellBelow(v: EndingView) {
  const s = spell;
  blowing = mix(blowing, s?.element === 'wind' && s.time > START + 0.15 && !s.hit ? 1 : 0, ease(v.dt, 9));
  if (!s) return;
  s.time += v.dt;
  if (s.time >= HIT[s.element] && !s.hit) {
    s.hit = true;
    s.onHit();
    strike(v, s);
  }
  if (s.time > OVER) spell = null;
  if (s.element === 'wind') return;

  const { c, fire } = v;
  const circle = below(v, s);
  const written = smooth(0.24, START + 0.06, s.time);
  const opacity = 1 - smooth(1.5, 2.15, s.time);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.7 * written * opacity;
  c.drawImage(warmGlow, fire.x - circle.rx * 1.7, circle.y - circle.rx * 0.8, circle.rx * 3.4, circle.rx * 1.6);
  c.restore();
  drawCircle(c, 'fire', { ...circle, written, opacity, time: s.time * 1.6 });
}

/** What is in front of the fire and the shiba. */
export function drawSpell(v: EndingView) {
  const s = spell;
  if (!s) return;
  const { c, dt } = v;
  c.save();
  if (s.time > START && !s.hit) letGo(s, dt);
  const circle = before(v, s);
  // It swells for a moment when the magic is let go.
  const pulse = 1 + 0.16 * Math.sin(Math.PI * clamp((s.time - START + 0.08) / 0.3));
  const away = smooth(PAWS_DOWN - 0.15, PAWS_DOWN + 0.2, s.time);
  const front = {
    ...circle,
    rx: circle.rx * pulse * (1 + 0.3 * away),
    ry: circle.ry * pulse * (1 + 0.3 * away),
    written: smooth(0.04, WRITTEN, s.time),
    opacity: 1 - away,
    time: s.time * (s.element === 'wind' ? 3 : 1.6),
  };
  drawGusts(v, s, circle, -1);
  drawCircle(c, s.element, front);
  drawGusts(v, s, circle, 1);
  drawFlames(v, s);
  c.restore();
}

function letGo(s: Spell, dt: number) {
  const random = Math.random;
  s.due += dt * (s.element === 'wind' ? 46 : 190 * s.power);
  while (s.due > 1) {
    s.due--;
    if (s.element === 'wind') s.gusts.push({ way: 0, angle: random() * Math.PI * 2, near: 0.3 + 0.6 * Math.sqrt(random()), wide: 0.6 + random() * 0.8, curl: random() < 0.15 });
    else
      s.flames.push({
        way: 0,
        angle: random() * Math.PI * 2,
        wide: 0.78 + random() * 0.24,
        high: 0.75 + random() * 0.6,
        size: 0.6 + random() * 0.7,
        shade: random(),
      });
  }
}

function strike({ fire, dog: { unit } }: EndingView, s: Spell) {
  for (let i = 0; i < 24; i++) {
    throwEmber();
    if (s.element === 'wind') continue;
    const angle = -Math.PI * Math.random();
    const speed = unit * (0.9 + Math.random() * 2.2) * s.power;
    s.splashes.push({
      x: fire.x,
      y: fire.y - fire.size * 0.35,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      shade: Math.random(),
    });
  }
}

const shadeOf = (v: number) => (v < 0.35 ? '#FF6A2E' : v < 0.75 ? '#FFA23C' : '#FFE9A0');

/** Flames that rise from the rim of the circle, whirl round the wood and close above it, and the splash at the end. */
function drawFlames(v: EndingView, s: Spell) {
  if (s.element === 'wind') return;
  const { c, dt, fire, dog: { unit } } = v;
  const tongue = (x: number, y: number, size: number, angle: number, shade: number) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const long = size * 2.3;
    const wide = size * 0.75;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.6;
    c.drawImage(warmGlow, x - size * 2, y - size * 2, size * 4, size * 4);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.92;
    c.fillStyle = shadeOf(shade);
    c.beginPath();
    c.moveTo(x + cos * long, y + sin * long);
    c.quadraticCurveTo(x - sin * wide, y + cos * wide, x - cos * size, y - sin * size);
    c.quadraticCurveTo(x + sin * wide, y - cos * wide, x + cos * long, y + sin * long);
    c.fill();
  };
  const circle = below(v, s);
  const height = fire.size * 2.1 * s.power;
  const place = (f: Flame, way: number): Point => {
    const angle = f.angle + way * 4.2;
    const r = circle.rx * f.wide * (1 - 0.86 * way ** 1.4);
    return [circle.x + Math.cos(angle) * r, circle.y + Math.sin(angle) * r * 0.3 - way ** 1.25 * height * f.high];
  };
  s.flames = s.flames.filter((f) => (f.way += dt / 0.62) < 1);
  // Those at the back first.
  s.flames.sort((a, b) => Math.sin(a.angle + a.way * 4.2) - Math.sin(b.angle + b.way * 4.2));
  for (const f of s.flames) {
    const [x, y] = place(f, f.way);
    const [nx, ny] = place(f, f.way + 0.04);
    tongue(x, y, unit * 0.12 * f.size * (0.35 + Math.sin(Math.PI * Math.min(1, f.way * 1.05))), Math.atan2(ny - y, nx - x), f.shade);
  }
  s.splashes = s.splashes.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += unit * 2.6 * dt;
    return (p.life -= dt * 1.7) > 0;
  });
  for (const p of s.splashes) tongue(p.x, p.y, unit * 0.1 * p.life, Math.atan2(-p.vy, -p.vx), p.shade);
}

/** Strokes of wind that wind around each other on their way from the circle to the wood and beyond. */
function drawGusts({ c, dt, fire, dog: { unit } }: EndingView, s: Spell, circle: ReturnType<typeof before>, side: 1 | -1) {
  if (s.element === 'fire') return;
  if (side < 0) s.gusts = s.gusts.filter((g) => (g.way += dt / 0.62) < 1.35);
  c.globalCompositeOperation = 'source-over';
  c.lineCap = 'round';
  for (const g of s.gusts) {
    // One half of the whirl passes behind the circle, the other in front of it.
    if (Math.sign(Math.cos(g.angle) || 1) !== side) continue;
    const point = (v: number): Point => {
      const angle = g.angle + v * 3.4;
      const r = circle.ry * g.near * (1 - 0.45 * Math.min(1, v));
      return [
        mix(circle.x, fire.x - unit * 2.2, v) + Math.cos(angle) * r * 0.4,
        mix(circle.y, fire.y - fire.size * 0.7, Math.min(1, v * 1.25)) + Math.sin(angle) * r,
      ];
    };
    const head = Math.min(1, g.way);
    const tail = Math.max(0, g.way - 0.42);
    if (tail >= head) continue;
    const opacity = Math.sin(Math.PI * Math.min(1, g.way / 1.35));
    for (const [width, strength, colour] of [
      [unit * 0.075 * g.wide, 0.4, '#7FF0DC'],
      [unit * 0.02 * g.wide + 0.8, 0.95, '#F6FFFD'],
    ] as const) {
      c.globalAlpha = opacity * strength;
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.beginPath();
      for (let i = 0; i <= 18; i++) c.lineTo(...point(mix(tail, head, i / 18)));
      if (g.curl) {
        const [x, y] = point(head);
        const r = unit * 0.17 * g.wide;
        for (let i = 0; i <= 16; i++) {
          const angle = Math.PI / 2 + (i / 16) * 4.8;
          const shrink = r * (1 - i / 22);
          c.lineTo(x - Math.sin((i / 16) * 1.2) * r * 0.5 + Math.cos(angle) * shrink, y - r + Math.sin(angle) * shrink);
        }
      }
      c.stroke();
    }
  }
}

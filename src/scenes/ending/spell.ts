import { warmGlow } from '../../engine/images';
import { ease, mix, type Point, smooth } from '../../engine/maths';
import { throwEmber } from './campfire';
import { paws, perform } from './camper';
import type { EndingView } from './view';

/** He lights the fire with flames from his paw, and blows it out with wind from both. */

/** Seconds: the spell gathers, then flies, then hits the wood, then is over. */
const RELEASE = 0.5;
const HIT = { fire: 0.98, wind: 1.12 };
const OVER = 2.2;

interface Flame { x: number; y: number; fromX: number; fromY: number; way: number; arc: number; size: number; shade: number }
interface Splash { x: number; y: number; vx: number; vy: number; life: number; shade: number }
interface Gust { x: number; y: number; way: number; arc: number; wide: number; curl: boolean }

interface Spell {
  kind: 'fire' | 'wind';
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

export function cast(kind: Spell['kind'], onHit: () => void) {
  perform(kind === 'wind' ? 'gust' : 'cast');
  spell = { kind, time: 0, hit: false, due: 0, onHit, flames: [], splashes: [], gusts: [] };
}

const shadeOf = (v: number) => (v < 0.35 ? '#FF6A2E' : v < 0.75 ? '#FFA23C' : '#FFE9A0');

export function drawSpell(v: EndingView) {
  const { c, dt, fire, dog: { unit } } = v;
  const blow = spell && spell.kind === 'wind' && spell.time > 0.62 && !spell.hit;
  blowing = mix(blowing, blow ? 1 : 0, ease(dt, 9));
  if (!spell) return;
  const s = spell;
  s.time += dt;
  const hands = paws(v, s.kind === 'wind' ? 'gust' : 'cast');
  const target: Point = [fire.x, fire.y - fire.size * 0.35];
  c.save();
  if (s.time < RELEASE) {
    const grown = smooth(0.08, RELEASE, s.time);
    if (s.kind === 'wind') gatherWind(v, hands, grown, s.time);
    else gatherFire(v, hands[1], grown);
  } else if (s.time < HIT[s.kind]) letGo(s, hands, dt, unit);
  if (s.time >= HIT[s.kind] && !s.hit) {
    s.hit = true;
    s.onHit();
    strike(s, target, unit);
  }
  drawFlames(v, s, target);
  drawGusts(v, s, target);
  c.restore();
  if (s.time > OVER) spell = null;
}

/** Small whirls around both paws. */
function gatherWind({ c, dog: { unit } }: EndingView, hands: Point[], grown: number, time: number) {
  c.strokeStyle = '#EAF6FF';
  c.lineCap = 'round';
  for (const [x, y] of hands)
    for (let i = 0; i < 3; i++) {
      const from = -time * 16 + i * 2.1;
      c.globalAlpha = grown * (0.9 - i * 0.2);
      c.lineWidth = 3.4 - i * 0.8;
      c.beginPath();
      c.ellipse(x, y, unit * (0.16 + i * 0.09) * grown, unit * (0.1 + i * 0.06) * grown, -0.3, from, from + 2.6);
      c.stroke();
    }
}

/** A flame that grows on his paw. */
function gatherFire({ c, t, dog: { unit } }: EndingView, [x, y]: Point, grown: number) {
  const size = unit * 0.5 * grown;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = grown * 0.9;
  c.drawImage(warmGlow, x - size * 1.5, y - size * 1.7, size * 3, size * 3);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = grown;
  for (const [heat, colour] of [[1, '#FF6A2E'], [0.68, '#FFA23C'], [0.4, '#FFE9A0']] as const) {
    const h = size * 1.15 * heat * (1 + 0.14 * Math.sin(t * 19 + heat * 5));
    const w = size * 0.42 * heat;
    const lean = size * 0.16 * Math.sin(t * 13 + heat * 2);
    const tip = y - h - size * 0.08;
    const foot = y + size * 0.06;
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(x + lean, tip);
    c.bezierCurveTo(x + w * 0.6 + lean * 0.4, y - h * 0.6, x + w * 1.5, y - h * 0.25, x + w * 0.7, foot);
    c.quadraticCurveTo(x, y + w * 0.5, x - w * 0.7, foot);
    c.bezierCurveTo(x - w * 1.5, y - h * 0.25, x - w * 0.6 + lean * 0.4, y - h * 0.6, x + lean, tip);
    c.fill();
  }
}

function letGo(s: Spell, hands: Point[], dt: number, unit: number) {
  const random = Math.random;
  s.due += dt * (s.kind === 'wind' ? 26 : 170);
  while (s.due > 1) {
    s.due--;
    const [x, y] = hands[random() < 0.5 ? 0 : 1];
    if (s.kind === 'wind')
      s.gusts.push({
        x,
        y: y + (random() - 0.5) * unit * 0.5,
        way: 0,
        arc: (random() - 0.5) * unit * 0.7,
        wide: 0.5 + random() * 0.7,
        curl: random() < 0.35,
      });
    else
      s.flames.push({
        x,
        y,
        fromX: x,
        fromY: y,
        way: 0,
        arc: (random() - 0.5) * unit * 0.42,
        size: 0.5 + random() * 0.7,
        shade: random(),
      });
  }
}

function strike(s: Spell, [x, y]: Point, unit: number) {
  for (let i = 0; i < 24; i++) {
    throwEmber();
    if (s.kind === 'wind') continue;
    const angle = -Math.PI * Math.random();
    const speed = unit * (0.9 + Math.random() * 2.2);
    s.splashes.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      shade: Math.random(),
    });
  }
}

/** A stream of flames from his paw to the wood, and the splash when it gets there. */
function drawFlames({ c, dt, dog: { unit } }: EndingView, s: Spell, [toX, toY]: Point) {
  const drop = (x: number, y: number, size: number, angle: number, shade: number) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const long = size * 2.3;
    const wide = size * 0.75;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.75;
    c.drawImage(warmGlow, x - size * 2, y - size * 2, size * 4, size * 4);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.92;
    c.fillStyle = shadeOf(shade);
    c.beginPath();
    c.moveTo(x + cos * size, y + sin * size);
    c.quadraticCurveTo(x - sin * wide, y + cos * wide, x - cos * long, y - sin * long);
    c.quadraticCurveTo(x + sin * wide, y - cos * wide, x + cos * size, y + sin * size);
    c.fill();
  };
  s.flames = s.flames.filter((f) => (f.way += dt / 0.3) < 1);
  for (const f of s.flames) {
    const arch = Math.sin(Math.PI * f.way);
    f.x = mix(f.fromX, toX, f.way);
    f.y = mix(f.fromY, toY, f.way) - arch * unit * 0.3 + f.arc * arch;
    const grown = 0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, f.way * 0.9 + 0.1));
    const angle = Math.atan2(toY - f.fromY, toX - f.fromX) - 0.6 * Math.cos(Math.PI * f.way);
    drop(f.x, f.y, unit * 0.145 * f.size * grown, angle, f.shade);
  }
  s.splashes = s.splashes.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += unit * 2.6 * dt;
    return (p.life -= dt * 1.7) > 0;
  });
  for (const p of s.splashes) drop(p.x, p.y, unit * 0.145 * 0.7 * p.life, Math.atan2(p.vy, p.vx), p.shade);
}

/** Long strokes of wind that sweep over the wood and beyond. Some end in a curl. */
function drawGusts({ c, dt, dog: { unit } }: EndingView, s: Spell, [toX, toY]: Point) {
  s.gusts = s.gusts.filter((g) => (g.way += dt / 0.62) < 1.35);
  c.lineCap = 'round';
  c.strokeStyle = '#F2F8FF';
  for (const g of s.gusts) {
    const point = (v: number): Point => [
      mix(g.x, toX - unit * 2.2, v),
      mix(g.y, toY + g.arc * 0.7 - unit * 0.25, Math.min(1, v * 1.25)) -
        Math.sin(Math.PI * Math.min(1, v)) * unit * 0.22 +
        Math.sin(v * 9 + g.wide * 9) * unit * 0.06,
    ];
    const head = Math.min(1, g.way);
    const tail = Math.max(0, g.way - 0.34);
    if (tail >= head) continue;
    const opacity = Math.sin(Math.PI * Math.min(1, g.way / 1.35));
    for (const [width, strength] of [[unit * 0.055 * g.wide, 0.28], [unit * 0.02 * g.wide + 0.8, 0.95]]) {
      c.globalAlpha = opacity * strength;
      c.lineWidth = width;
      c.beginPath();
      for (let i = 0; i <= 14; i++) c.lineTo(...point(mix(tail, head, i / 14)));
      if (g.curl) {
        const [x, y] = point(head);
        const r = unit * 0.17 * g.wide;
        for (let i = 0; i <= 16; i++) {
          const angle = Math.PI / 2 + (i / 16) * 4.8;
          const shrink = r * (1 - i / 22);
          c.lineTo(
            x - Math.sin((i / 16) * 1.2) * r * 0.5 + Math.cos(angle) * shrink,
            y - r + Math.sin(angle) * shrink,
          );
        }
      }
      c.stroke();
    }
  }
}

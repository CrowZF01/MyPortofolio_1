import { drawFlames } from '../../engine/flames';
import { cloud, warmGlow } from '../../engine/images';
import { clamp, still } from '../../engine/maths';
import { type EndingView, share } from './view';

/** The bonfire of the last scene. It can be large, small or out. */
let smoking = 0;
let smoke: { x: number; y: number; speed: number; size: number; life: number }[] = [];
let embers: { x: number; y: number; speed: number; phase: number; life: number }[] = [];

/** 1 when it burns high, 0.46 when it is small, 0 when it is out. */
export const heat = () => share[0] + 0.46 * share[2];

export const startSmoke = () => {
  smoking = 1;
};

/** A burst of embers, when a spell reaches the wood. */
export function throwEmber() {
  embers.push({ x: (Math.random() - 0.5) * 0.5, y: -0.5, speed: 1 + Math.random() * 1.6, phase: Math.random() * 6, life: 1 });
}

export function drawCampfire({ c, dt, t, density, fire: { x, y, size } }: EndingView, wind: number) {
  if (smoking > 0) {
    smoking -= dt * 0.42;
    if (Math.random() < 0.5)
      smoke.push({
        x: x + (Math.random() - 0.5) * size * 0.4,
        y: y - size * 0.4,
        speed: 40 + Math.random() * 40,
        size: size * 0.2,
        life: 1,
      });
  }
  smoke = smoke.filter((s) => (s.life -= dt * 0.4) > 0);
  for (const s of smoke) {
    s.y -= s.speed * dt;
    s.x += Math.sin(t * 1.5 + s.speed) * 14 * dt;
    const r = s.size + (1 - s.life) * size * 0.9;
    c.globalAlpha = s.life * 0.55;
    c.drawImage(cloud, s.x - r, s.y - r, r * 2, r * 2);
  }

  const burning = heat();
  if (burning > 0.03) {
    c.globalAlpha = clamp(burning * 3);
    drawFlames(c, {
      x,
      y: y - size * 0.05,
      size: size * (0.35 + 0.75 * burning),
      time: t,
      blur: size * 0.2 * density,
      wind,
    });
    if (!still && Math.random() < 0.4 * burning)
      embers.push({ x: (Math.random() - 0.5) * 0.7, y: -0.8, speed: 0.8 + Math.random(), phase: Math.random() * 6, life: 1 });
  }

  c.globalCompositeOperation = 'lighter';
  embers = embers.filter((e) => (e.life -= dt * 0.4) > 0);
  for (const e of embers) {
    e.y -= e.speed * dt;
    e.x += Math.sin(t * 2.2 + e.phase) * 0.45 * dt;
    const r = (size * 0.1 * e.life + 1.5) * 1.5;
    c.globalAlpha = e.life;
    c.drawImage(warmGlow, x + e.x * size - r, y + e.y * size - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
}

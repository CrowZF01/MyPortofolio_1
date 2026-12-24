import { drawFlames } from '../../engine/flames';
import { warmGlow } from '../../engine/images';
import { still } from '../../engine/maths';
import { stage as c, view } from '../../engine/view';
import type { CaveView } from './cave';

let embers: { x: number; y: number; speed: number; phase: number; life: number }[] = [];

export function drawBonfire(dt: number, time: number, { fire: [x, y], unit, opacity }: CaveView) {
  if (x < -unit * 3 || x > view.w + unit * 3) return;
  const t = time / 1000;
  c.save();

  // Light that breathes on the rock around it.
  const light = unit * (4.6 + 0.3 * Math.sin(t * 9) + 0.25 * Math.sin(t * 13.7));
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.34 * opacity;
  c.drawImage(warmGlow, x - light, y - unit * 0.8 - light, light * 2, light * 2);

  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 0.94 * opacity;
  drawFlames(c, { x, y: y + unit * 0.12, size: unit, time: t, blur: unit * 0.22 * view.density });

  if (!still && Math.random() < 0.45)
    embers.push({ x: (Math.random() - 0.5) * 0.7, y: -0.8, speed: 0.8 + Math.random() * 1.1, phase: Math.random() * 6, life: 1 });
  c.globalCompositeOperation = 'lighter';
  embers = embers.filter((e) => (e.life -= dt * 0.42) > 0);
  for (const e of embers) {
    e.y -= e.speed * dt;
    e.x += Math.sin(t * 2.2 + e.phase) * 0.45 * dt;
    const r = (unit * 0.085 * e.life + 1.5) * 1.6;
    c.globalAlpha = e.life * opacity;
    c.drawImage(warmGlow, x + e.x * unit - r, y + e.y * unit - r, r * 2, r * 2);
  }
  c.restore();
}

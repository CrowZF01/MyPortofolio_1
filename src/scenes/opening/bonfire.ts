import { warmGlow } from '../../engine/images';
import { still } from '../../engine/maths';
import { stage as c, view } from '../../engine/view';
import type { CaveView } from './cave';

/** Three heats of flame, from the outside in: size and colour. */
const HEATS = [
  [1, '#FF5B2E'],
  [0.74, '#FF9838'],
  [0.46, '#FFE28C'],
] as const;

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
  for (const [heat, colour] of HEATS)
    for (const side of [-1, 1, 0]) {
      const flicker = 1 + 0.16 * Math.sin(t * 8.3 + side * 2.1 + heat * 3) + 0.07 * Math.sin(t * 17 + side);
      const height = unit * 1.95 * heat * flicker * (side ? 0.64 : 1);
      const w = unit * 0.4 * heat * (side ? 0.8 : 1);
      const baseX = x + side * unit * 0.36 * heat;
      const baseY = y + unit * 0.12;
      const tip = baseX + unit * 0.2 * Math.sin(t * 5.1 + side * 1.7 + heat) * heat - side * unit * 0.06;
      const outer = heat === 1;
      const fill = c.createLinearGradient(0, baseY, 0, baseY - height);
      fill.addColorStop(0, outer ? '#FFB24A' : colour);
      fill.addColorStop(0.45, colour);
      fill.addColorStop(1, colour + (outer ? '55' : 'BB'));
      c.fillStyle = fill;
      c.shadowColor = colour;
      c.shadowBlur = unit * 0.22 * view.density;
      c.beginPath();
      c.moveTo(tip, baseY - height);
      c.bezierCurveTo(tip + w * 0.35, baseY - height * 0.62, baseX + w * 1.35, baseY - height * 0.42, baseX + w * 0.8, baseY);
      c.quadraticCurveTo(baseX, baseY + w * 0.5, baseX - w * 0.8, baseY);
      c.bezierCurveTo(baseX - w * 1.35, baseY - height * 0.42, tip - w * 0.55, baseY - height * 0.55, tip, baseY - height);
      c.fill();
    }
  c.shadowBlur = 0;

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

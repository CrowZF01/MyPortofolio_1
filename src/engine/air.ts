import { cloud, coldGlow, warmGlow } from './images';
import { still } from './maths';
import { pointer } from './pointer';
import { onResize, small, stage as c, view } from './view';

/** What floats in the air of the opening: motes of light, and fog along the floor. */

interface Mote { x: number; y: number; depth: number; phase: number; vx: number; vy: number }

let motes: Mote[] = [];
const fog = Array.from({ length: 7 }, (_, i) => ({
  x: (i / 7) * 1.4 - 0.2,
  size: 0.5 + (i % 3) * 0.22,
  speed: 0.008 + (i % 4) * 0.004,
}));

onResize((widthChanged) => {
  // On a phone the address bar slides away while scrolling and changes only the height. Nothing should jump then.
  if (!widthChanged) return;
  const amount = small() ? 0.5 : 1;
  const random = Math.random;
  motes = Array.from({ length: Math.floor(70 * amount) }, () => ({
    x: random() * view.w,
    y: random() * view.h,
    depth: 0.25 + random() * 0.9,
    phase: random() * 6.3,
    vx: 0,
    vy: 0,
  }));
});

/** Motes drift up and step aside for the pointer. */
export function drawMotes(dt: number, strength: number) {
  if (strength < 0.01) return;
  for (const m of motes) {
    m.phase += dt * 0.8;
    m.x += Math.cos(m.phase) * 9 * dt * m.depth + m.vx;
    m.y += (-26 + Math.sin(m.phase * 1.3) * 7) * dt * m.depth + m.vy;
    m.vx *= 0.93;
    m.vy *= 0.93;
    if (pointer.inside) {
      const dx = m.x - pointer.x;
      const dy = m.y - pointer.y;
      const d = Math.hypot(dx, dy);
      if (d < 130) {
        const force = (1 - d / 130) * 0.9;
        m.vx += (dx / (d + 1)) * force;
        m.vy += (dy / (d + 1)) * force;
      }
    }
    if (m.x < -10) m.x += view.w + 20;
    if (m.x > view.w + 10) m.x -= view.w + 20;
    if (m.y < -10) m.y += view.h + 20;
    if (m.y > view.h + 10) m.y -= view.h + 20;
    const twinkle = Math.max(0.15, 0.45 + 0.55 * Math.sin(m.phase * 2.3));
    const r = m.depth * 7;
    c.globalAlpha = strength * (0.2 + m.depth * 0.6) * twinkle;
    c.drawImage(m.depth > 0.55 ? warmGlow : coldGlow, m.x - r, m.y - r, r * 2, r * 2);
  }
  c.globalAlpha = 1;
}

export function drawFog(dt: number, strength: number) {
  if (strength < 0.01) return;
  for (const f of fog) {
    if (!still) f.x += f.speed * dt;
    if (f.x > 1.6) f.x -= 2.2;
    const r = view.w * f.size * 0.5;
    c.globalAlpha = strength * 0.34;
    c.drawImage(cloud, f.x * view.w - r, view.h * 1.02 - r * 0.42, r * 2, r * 0.9);
  }
  c.globalAlpha = 1;
}

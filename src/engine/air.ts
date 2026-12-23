import { cloud, coldGlow, warmGlow } from './images';
import { clamp, still } from './maths';
import { pointer } from './pointer';
import { scroll } from './scroll';
import { onResize, small, stage as c, view } from './view';

/** What floats and grows in the air of every place: motes of light, fog along the floor, ferns. */

interface Mote { x: number; y: number; depth: number; phase: number; vx: number; vy: number }
interface Fern { x: number; height: number; lean: number; bend: number; push: number; bright: boolean; phase: number }

let motes: Mote[] = [];
let ferns: Fern[] = [];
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
  const count = 64 * amount;
  ferns = Array.from({ length: count }, (_, i) => ({
    x: ((i + random()) / count) * view.w,
    height: 46 + random() * 110 * (random() < 0.3 ? 1.35 : 0.8),
    lean: (random() - 0.5) * 0.5,
    bend: 0,
    push: 0,
    bright: random() >= 0.6,
    phase: random() * 6,
  })).sort((a, b) => b.height - a.height);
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

/** Tall ferns stand behind the shiba and short ones in front of him. */
const FERNS = {
  tall: { drop: 10, dark: '#2A2584', light: '#4A41B4', size: 1 },
  short: { drop: 14, dark: '#1E1A66', light: '#2E2788', size: 0.9 },
};

/** They sway, and bend away from the pointer. `grown` goes from 0 (below the window) to 1. */
export function drawFerns(time: number, which: keyof typeof FERNS, grown: number) {
  if (grown <= 0.01) return;
  const { drop, dark, light } = FERNS[which];
  const size = small() ? 0.7 : FERNS[which].size;
  const base = view.h + drop + (1 - grown) * 190;
  const reach = 150;
  for (const f of ferns) {
    if (f.height > 78 !== (which === 'tall')) continue;
    const away = Math.abs(pointer.x - f.x);
    if (pointer.inside && away < reach && pointer.y > view.h * 0.72)
      f.push += clamp(pointer.dx, -40, 40) * 0.0042 * (1 - away / reach);
    f.push += -(f.bend - Math.sin(time / 1100 + f.x * 0.008 + f.phase) * 0.07) * 0.05 - scroll.speed * 0.0011;
    f.push *= 0.9;
    f.bend = clamp(f.bend + f.push, -1.1, 1.1);

    const length = f.height * size;
    const angle = f.bend + f.lean;
    const tipX = f.x + Math.sin(angle) * length;
    const tipY = base - Math.cos(angle) * length;
    const midX = f.x + Math.sin(angle * 0.35) * length * 0.55;
    const midY = base - length * 0.55;
    c.strokeStyle = c.fillStyle = f.bright ? light : dark;
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(f.x, base);
    c.quadraticCurveTo(midX, midY, tipX, tipY);
    c.stroke();
    for (let i = 2; i < 8; i++) {
      const t = i / 8;
      const q = 1 - t;
      const x = q * q * f.x + 2 * q * t * midX + t * t * tipX;
      const y = q * q * base + 2 * q * t * midY + t * t * tipY;
      const leaf = length * 0.23 * Math.sin(Math.PI * (t * 0.8 + 0.12));
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + side * leaf * 0.5,
          y - leaf * 0.7,
          x + side * leaf * Math.cos(angle * 0.7),
          y - leaf * 0.42 + side * leaf * Math.sin(angle * 0.7),
        );
        c.quadraticCurveTo(x + side * leaf * 0.45, y - leaf * 0.05, x, y);
        c.fill();
      }
    }
    if (f.bright && f.height > 80) {
      c.globalAlpha = 0.85;
      c.drawImage(warmGlow, tipX - 9, tipY - 9, 18, 18);
      c.globalAlpha = 1;
    }
  }
}

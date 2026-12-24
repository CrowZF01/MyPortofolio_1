import { SKILLS } from '../../content/skills';
import { cloudShapes } from '../../engine/clouds';
import { still } from '../../engine/maths';
import { pointer } from '../../engine/pointer';
import { scroll } from '../../engine/scroll';
import { view, world as c } from '../../engine/view';

/** What surrounds the world tree: a great dial behind it, a sea of cloud under its roots, and petals across the sky. */

let shapes: HTMLCanvasElement[] | undefined;
export const violetClouds = () => (shapes ??= cloudShapes('#C9A6FF', '#6E4FD0'));

/** Where on the dial each skill has its arc of colour, in radians. */
const ARCS = [3.0, 3.75, 4.71, 5.6, 6.4];

/** Rings, marks that turn slowly, a star, and an arc for every lit skill. `t` is in seconds. */
export function drawDial(x: number, y: number, r: number, t: number, opacity: number, lit: number[]) {
  c.globalAlpha = opacity * 0.5;
  c.strokeStyle = '#C9CCFF';
  c.lineWidth = 1.4;
  for (const k of [1, 0.93, 0.68]) {
    c.beginPath();
    c.arc(x, y, r * k, 0, 7);
    c.stroke();
  }
  c.save();
  c.translate(x, y);
  c.rotate(t * 0.02);
  c.beginPath();
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    const out = i % 5 ? 0.965 : 1.045;
    c.moveTo(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93);
    c.lineTo(Math.cos(a) * r * out, Math.sin(a) * r * out);
  }
  c.stroke();
  c.rotate(-t * 0.05);
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = i * 2.513 - 1.57;
    const b = a + 2.513;
    c.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
    c.lineTo(Math.cos(b) * r * 0.68, Math.sin(b) * r * 0.68);
  }
  c.globalAlpha = opacity * 0.28;
  c.stroke();
  c.restore();

  c.lineCap = 'round';
  SKILLS.forEach(({ colour }, i) => {
    if (lit[i] < 0.02) return;
    const wide = 0.33 * lit[i];
    c.strokeStyle = colour;
    c.beginPath();
    c.arc(x, y, r, ARCS[i] - wide, ARCS[i] + wide);
    c.globalAlpha = opacity * lit[i] * 0.3;
    c.lineWidth = 16;
    c.stroke();
    c.globalAlpha = opacity * lit[i];
    c.lineWidth = 4;
    c.stroke();
  });
}

const drifting = Array.from({ length: 9 }, (_, i) => ({
  x: i / 9 + Math.random() * 0.08,
  y: 0.84 + 0.17 * ((i * 0.41) % 1),
  size: 0.7 + 0.6 * Math.random(),
  shape: i % 3,
  speed: 0.004 + 0.005 * Math.random(),
}));

/** `top` is where this part of the page is in the window. */
export function drawCloudSea(dt: number, top: number, opacity: number) {
  for (const cloud of drifting) {
    if (!still) cloud.x = (cloud.x + cloud.speed * dt) % 1.12;
    const w = Math.max(view.w, 900) * 0.34 * cloud.size;
    const x = (cloud.x - 0.06) * view.w * 1.1 - w / 2 - pointer.tiltX * 14 * cloud.size;
    c.globalAlpha = opacity * 0.34;
    c.drawImage(violetClouds()[cloud.shape], x, top * 0.8 + view.h * (cloud.y + 0.05) - w * 0.2, w, w * 0.476);
  }
}

const PETALS = ['#FFA6CF', '#8FB4FF', '#FFC2DE'];
const petals = Array.from({ length: 34 }, () => ({
  x: Math.random(),
  y: Math.random(),
  depth: 0.5 + Math.random(),
  phase: Math.random() * 6,
  colour: PETALS[Math.floor(Math.random() * 3)],
}));

export function drawFallingPetals(dt: number, opacity: number) {
  if (still) return;
  for (const p of petals) {
    p.phase += dt * (1 + p.depth);
    p.x += dt * (0.018 + 0.02 * p.depth);
    p.y += dt * (0.03 + 0.025 * p.depth) + (scroll.speed / view.h) * -0.4 * p.depth;
    if (p.y > 1.05) {
      p.y = -0.05;
      p.x = Math.random() * 0.7;
    }
    if (p.y < -0.06) p.y = 1.04;
    if (p.x > 1.05) p.x = -0.05;
    const w = 7 * p.depth;
    const thin = 0.25 + 0.35 * Math.abs(Math.sin(p.phase * 1.3)); // it turns over while it falls
    c.globalAlpha = opacity * 0.8;
    c.fillStyle = p.colour;
    c.beginPath();
    c.ellipse(p.x * view.w, p.y * view.h + Math.sin(p.phase) * 9, w, w * thin, p.phase * 0.6, 0, 7);
    c.fill();
  }
}

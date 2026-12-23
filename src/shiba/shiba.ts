import { addArc, addPuff, addSparks } from '../engine/effects';
import { coldGlow } from '../engine/images';
import { ease, mix, still } from '../engine/maths';
import { scroll } from '../engine/scroll';
import { stage as c } from '../engine/view';
import { drawFrame, type Move } from './sheets';

/** Where the shiba is this frame. `x` and `y` are his feet, `size` is one model unit in pixels. */
export interface Pose {
  x: number;
  y: number;
  size: number;
  move: Move;
  /** Lean, in radians. */
  tilt?: number;
  /** Which frame to show, for the movements that follow the scroll instead of the clock. */
  frame?: number;
  /** Standing on something, so he throws a shadow. */
  grounded?: boolean;
}

const SLASH = 0.52;
const SLASH_HITS = 0.18;

let pose: Pose = { x: 0, y: 0, size: 100, move: 'idle' };
let opacity = 0;
let facing = 1;
let clock = 0;
let slashing = -1;
let sinceLanding = 9;

// The last movement fades out under the new one, so poses never snap.
let shown: { move: Move; frame: number } = { move: 'idle', frame: 0 };
let fading = shown;
let blend = 1;

export const slash = () => {
  if (!still) slashing = 0;
};

/** True from the moment the blade has gone through, and also when there is no slash going on. */
export const bladeThrough = () => slashing < 0 || slashing > SLASH_HITS;

/** Squashes him for a moment, like something soft that has just touched the ground. */
export const land = () => {
  sinceLanding = 0;
};

/** A click anywhere makes him slash on the spot, if he is standing. */
export function slashOnClick() {
  if (still || opacity < 0.5 || !(pose.move === 'idle' || pose.move === 'run')) return;
  if (slashing < 0 || slashing > 0.22) slashing = 0;
}

/** The wind-up is quick and the follow-through slower. */
const slashFrame = (t: number) =>
  Math.min(9, t < 0.17 ? (t / 0.17) * 2.6 : 2.6 + ((t - 0.17) / (SLASH - 0.17)) * 6.6);

function nextFrame(dt: number): { move: Move; frame: number } {
  const { x, y, size } = pose;
  if (slashing >= 0) {
    const before = slashing;
    slashing += dt;
    const frame = slashFrame(slashing);
    if (before < SLASH_HITS && slashing >= SLASH_HITS) {
      addArc(x + size * 0.7, y - size * 1.05, size * 2, -0.15, 0.34, size * 0.62);
      addSparks(x + size * 2.1, y - size, 16, 380, '#7FA8FF');
    }
    if (slashing > SLASH) slashing = -1;
    return { move: 'slash', frame };
  }
  if (pose.frame !== undefined) return { move: pose.move, frame: pose.frame };
  clock += dt * (pose.move === 'run' ? 7 : 9);
  return { move: pose.move, frame: clock };
}

export function drawShiba(dt: number, next: Pose) {
  pose = next;
  const { x, y, size } = pose;
  if (pose.move === 'run' && Math.abs(scroll.speed) > 0.8) facing = scroll.speed > 0 ? 1 : -1;
  if (pose.move === 'idle' || pose.move === 'fall') facing = 1;

  opacity = mix(opacity, 1, ease(dt, 14));
  const now = nextFrame(dt);
  if (still) now.frame = 0;
  if (now.move !== shown.move) {
    fading = shown;
    blend = 0;
  }
  shown = now;
  blend = Math.min(1, blend + dt / 0.09);

  if (pose.grounded) {
    c.globalAlpha = 0.4 * opacity;
    c.fillStyle = '#1B1560';
    c.beginPath();
    c.ellipse(x, y, size * 0.7, size * 0.12, 0, 0, 6.3);
    if (now.move !== 'jump') c.fill();
  }

  c.save();
  c.translate(x, y);
  c.rotate(pose.tilt ?? 0);
  sinceLanding += dt;
  const tall =
    sinceLanding < 0.7 && !still ? 1 - 0.2 * Math.exp(-sinceLanding * 6.5) * Math.cos(sinceLanding * 19) : 1;
  c.scale(facing * (2 - tall), tall);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.3 * opacity;
  c.drawImage(coldGlow, -size * 1.9, -size * 2.9, size * 3.8, size * 3.8);
  c.globalCompositeOperation = 'source-over';
  if (blend < 1) drawFrame(c, fading.move, fading.frame, opacity * (1 - blend), size);
  drawFrame(c, now.move, now.frame, opacity * Math.min(1, blend * 1.6), size);
  c.restore();
  c.globalAlpha = 1;

  if (now.move === 'run' && !still && scroll.moving && Math.random() < 0.4)
    addPuff({ x: x - size * 0.4 * facing, y: y - 4, vx: -50 * facing, vy: -16, size: 5, life: 0.7, fade: 1.4 });
}

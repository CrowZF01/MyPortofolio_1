import { addArc, addDust, addPuff, addSparks, SWORD_BLUE } from '../engine/effects';
import { coldGlow } from '../engine/images';
import { ease, mix, still } from '../engine/maths';
import { scroll } from '../engine/scroll';
import { stage as c } from '../engine/view';
import { drawFrame, type Move } from './sheets';
import { ATTACKS, type Weapon } from './weapons';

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
  /** Held instead of his own sword. */
  weapon?: Weapon;
}

const SLASH = 0.52;
const SLASH_HITS = 0.18;

let pose: Pose = { x: 0, y: 0, size: 100, move: 'idle' };
let opacity = 0;
let facing = 1;
let clock = 0;
/** Seconds since the attack began, or -1. */
let attacking = -1;
let weapon: Weapon | null = null;
let sinceLanding = 9;

// The last movement fades out under the new one, so poses never snap.
let shown: { move: Move; frame: number } = { move: 'idle', frame: 0 };
let fading = shown;
let blend = 1;

export const attack = () => {
  if (!still) attacking = 0;
};

export const isAttacking = () => attacking >= 0;
export const hasJustAttacked = () => attacking === 0;

/** True from the moment the blade has gone through, and also when there is no slash going on. */
export const bladeThrough = () => attacking < 0 || attacking > SLASH_HITS;

/** Squashes him for a moment, like something soft that has just touched the ground. */
export const land = () => {
  sinceLanding = 0;
};

/** A click anywhere makes him attack on the spot, if he is standing. */
export function attackOnClick() {
  if (still || opacity < 0.5 || !(pose.move === 'idle' || pose.move === 'run')) return;
  if (attacking < 0 || attacking > 0.22) attacking = 0;
}

/** The wind-up is quick and the follow-through slower. */
const slashFrame = (t: number) =>
  Math.min(9, t < 0.17 ? (t / 0.17) * 2.6 : 2.6 + ((t - 0.17) / (SLASH - 0.17)) * 6.6);

function nextFrame(dt: number): { move: Move; frame: number } {
  const { x, y, size } = pose;
  if (attacking >= 0) {
    const before = attacking;
    const now = (attacking += dt);
    const passed = (moment: number) => before < moment && now >= moment;
    if (!weapon) {
      if (passed(SLASH_HITS)) {
        addArc(0.34, { x: x + size * 0.7, y: y - size * 1.05, radius: size * 2, angle: -0.15, thick: size * 0.62 });
        addSparks(x + size * 2.1, y - size, 16, 380, SWORD_BLUE);
      }
      if (now > SLASH) attacking = -1;
      return { move: 'slash', frame: slashFrame(now) };
    }
    const { colour, length, hits } = ATTACKS[weapon];
    for (const [frame, effect] of hits) if (passed((frame / 12) * length)) effect({ x, y, size, colour });
    if (now > length) attacking = -1;
    return { move: 'attack', frame: Math.min(11.9, (now / length) * 12) };
  }
  if (pose.frame !== undefined) return { move: pose.move, frame: pose.frame };
  clock += dt * (pose.move === 'run' ? 7 : weapon && pose.move === 'idle' ? 5 : 9);
  return { move: pose.move, frame: clock };
}

/** One weapon turns into the next in a puff of dust and sparks. */
function hold(next: Weapon | null) {
  if (next === weapon) return;
  if (opacity > 0.5) {
    const middle = pose.y - pose.size;
    const colour = ATTACKS[(next ?? weapon)!].colour;
    addDust(pose.x, middle, 12, 130);
    addSparks(pose.x, middle, 12, 230, colour);
  }
  weapon = next;
  blend = 1;
}

export function drawShiba(dt: number, next: Pose) {
  hold(next.weapon ?? null);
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
  if (blend < 1) drawFrame(c, weapon, fading.move, fading.frame, opacity * (1 - blend), size);
  drawFrame(c, weapon, now.move, now.frame, opacity * Math.min(1, blend * 1.6), size);
  c.restore();
  c.globalAlpha = 1;

  if (now.move === 'run' && !still && scroll.moving && Math.random() < 0.4)
    addPuff({ x: x - size * 0.4 * facing, y: y - 4, vx: -50 * facing, vy: -16, size: 5, life: 0.7, fade: 1.4 });
}

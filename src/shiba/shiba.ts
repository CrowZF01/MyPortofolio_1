import { addDust, addPuff, addSparks } from '../engine/effects';
import { coldGlow } from '../engine/images';
import { ease, mix, still } from '../engine/maths';
import { scroll } from '../engine/scroll';
import { stage as c } from '../engine/view';
import { drawFrame, type Move, type Picture, readyAttacks } from './sheets';
import { FIRST_SLASH, type Weapon, WEAPONS } from './weapons';

/** A place to stand. `x` and `y` are his feet, `size` is one model unit in pixels. */
export interface Spot {
  x: number;
  y: number;
  size: number;
}

/** Where the shiba is this frame, and what he is doing there. */
export interface Pose extends Spot {
  move: Move;
  /** Lean, in radians. */
  tilt?: number;
  /** Which frame to show, for the movements that follow the scroll instead of the clock. */
  frame?: number;
  /** Standing on something, so he throws a shadow. */
  grounded?: boolean;
  /** 1 looks right, -1 left. Left out, he looks where he is going. */
  facing?: number;
  /** Taller than 1 or shorter, for a moment of a leap. */
  stretch?: number;
  /** Held instead of his own sword. */
  weapon?: Weapon;
}

/** 1 when he is here, 0 while a portal has him. The teleport changes it. */
export const presence = { size: 1 };

let pose: Pose = { x: 0, y: 0, size: 100, move: 'idle' };
export const shibaPose = () => pose;
let opacity = 0;
let facing = 1;
let clock = 0;
/** Seconds since the attack began, or -1. */
let attacking = -1;
/** Which of the three attacks it is, or -1 before the first. */
let style = -1;
let weapon: Weapon = 'sword';
let sinceLanding = 9;

// The last movement fades out under the new one, so poses never snap.
let shown: Picture = { move: 'idle', style: 0, frame: 0 };
let fading = shown;
let blend = 1;

/** Starts one of the three attacks. Without a number any that is not the same as the last. */
export function attack(which?: number) {
  if (which === undefined) {
    const others = readyAttacks(weapon).filter((i) => i !== style);
    which = others.length ? others[Math.floor(Math.random() * others.length)] : 0;
  }
  style = which;
  if (!still) attacking = 0;
}

export const stopAttack = () => {
  attacking = -1;
};

export const isAttacking = () => attacking >= 0;
export const hasJustAttacked = () => attacking === 0;

/** True from the moment the blade has gone through, and also when there is no slash going on. */
export const bladeThrough = () => attacking < 0 || attacking > FIRST_SLASH.hits;

/** Squashes him for a moment, like something soft that has just touched the ground. */
export const land = () => {
  sinceLanding = 0;
};

/** A click anywhere makes him attack on the spot, if he is standing. */
export function attackOnClick() {
  if (still || opacity < 0.5 || !(pose.move === 'idle' || pose.move === 'run')) return;
  if (attacking < 0 || attacking > 0.22) attack();
}

/** In the first slash the wind-up is quick and the follow-through slower. */
const slashFrame = (t: number) =>
  Math.min(9, t < 0.17 ? (t / 0.17) * 2.6 : 2.6 + ((t - 0.17) / (FIRST_SLASH.length - 0.17)) * 6.6);

function nextPicture(dt: number): Picture {
  const { move, frame, x, y, size } = pose;
  if (attacking >= 0) {
    const before = attacking;
    const now = (attacking += dt);
    const { colour, attacks } = WEAPONS[weapon];
    const { length, hits } = attacks[style];
    for (const [twelfth, effect] of hits) {
      const moment = (twelfth / 12) * length;
      if (before < moment && now >= moment) effect({ x, y, size, colour });
    }
    if (now > length) attacking = -1;
    const first = weapon === 'sword' && style === 0;
    return { move: 'attack', style, frame: first ? slashFrame(now) : Math.min(11.9, (now / length) * 12) };
  }
  if (frame !== undefined) return { move, style: 0, frame };
  clock += dt * (move === 'run' ? 7 : weapon !== 'sword' && move === 'idle' ? 5 : 9);
  return { move, style: 0, frame: clock };
}

/** One weapon turns into the next in a puff of dust and sparks. */
function hold(next: Weapon) {
  if (next === weapon) return;
  if (opacity > 0.5 && presence.size === 1) {
    const middle = pose.y - pose.size;
    const { colour } = WEAPONS[next === 'sword' ? weapon : next];
    addDust(pose.x, middle, 12, 130);
    addSparks(pose.x, middle, 12, 230, colour);
  }
  weapon = next;
  blend = 1;
}

export function drawShiba(dt: number, next: Pose) {
  hold(next.weapon ?? 'sword');
  pose = next;
  const { x, y, size } = pose;
  if (pose.move === 'run' && Math.abs(scroll.speed) > 0.8) facing = scroll.speed > 0 ? 1 : -1;
  if (pose.move === 'idle' || pose.move === 'fall') facing = 1;
  if (pose.facing) facing = pose.facing;

  opacity = mix(opacity, 1, ease(dt, 14));
  const now = nextPicture(dt);
  if (still) now.frame = 0;
  if (now.move !== shown.move || now.style !== shown.style) {
    fading = shown;
    blend = 0;
  }
  shown = now;
  blend = Math.min(1, blend + dt / 0.09);

  if (pose.grounded && presence.size > 0.9) {
    c.globalAlpha = 0.4 * opacity;
    c.fillStyle = '#1B1560';
    c.beginPath();
    c.ellipse(x, y, size * 0.7, size * 0.12, 0, 0, 6.3);
    if (now.move !== 'jump') c.fill();
  }

  c.save();
  const away = 1 - presence.size;
  c.translate(x, y - size * 0.95 * away);
  c.rotate((pose.tilt ?? 0) + away * 5);
  sinceLanding += dt;
  const bounce =
    sinceLanding < 0.7 && !still ? 1 - 0.2 * Math.exp(-sinceLanding * 6.5) * Math.cos(sinceLanding * 19) : 1;
  const tall = (pose.stretch ?? 1) * bounce;
  c.scale(facing * presence.size * (2 - tall), presence.size * tall);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.3 * opacity;
  c.drawImage(coldGlow, -size * 1.9, -size * 2.9, size * 3.8, size * 3.8);
  c.globalCompositeOperation = 'source-over';
  if (blend < 1) drawFrame(c, weapon, fading, opacity * (1 - blend), size);
  drawFrame(c, weapon, now, opacity * Math.min(1, blend * 1.6), size);
  c.restore();
  c.globalAlpha = 1;

  if (now.move === 'run' && !still && scroll.moving && Math.random() < 0.4)
    addPuff({ x: x - size * 0.4 * facing, y: y - 4, vx: -50 * facing, vy: -16, size: 5, life: 0.7, fade: 1.4 });
}

import { addDust, addPuff, addSparks } from '../engine/effects';
import { coldGlow } from '../engine/images';
import { ease, mix, still } from '../engine/maths';
import { scroll } from '../engine/scroll';
import { stage as c } from '../engine/view';
import { drawFrame, type Move, readyAttacks, sheetOf, type SheetName } from './sheets';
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

/** One frame of one movement. */
interface Picture { name: SheetName; frame: number }

/** False while he travels through a cut in the air: then the teleport draws him, and his place on the page is empty. */
export const presence = { here: true };

let pose: Pose = { x: 0, y: 0, size: 100, move: 'idle' };
export const shibaPose = () => pose;
let opacity = 0;
let facing = 1;
let clock = 0;
/** Which frame he shows when he stands still. */
export const idleFrame = () => clock;
/** Seconds since the attack began, or -1. */
let attacking = -1;
/** Which of the three attacks it is, or -1 before the first. */
let style = -1;
let weapon: Weapon = 'sword';
let sinceLanding = 9;

/** The last frame that could be drawn. It stays when the next picture is still on its way, so he never disappears. */
let shown: Picture = { name: 'idle', frame: 0 };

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
  if (still || opacity < 0.5 || !pose.grounded || !(pose.move === 'idle' || pose.move === 'run')) return;
  if (attacking < 0 || attacking > 0.22) attack();
}

/** In the first slash the wind-up is quick and the follow-through slower. */
const slashFrame = (t: number) =>
  Math.min(19, t < 0.17 ? (t / 0.17) * 5.49 : 5.49 + ((t - 0.17) / (FIRST_SLASH.length - 0.17)) * 13.92);

/** How many frames go by in a second, for the movements that follow the clock. */
const speedOf = (move: Move) => {
  if (move === 'sprint') return 27;
  if (move === 'run') return 18;
  if (move !== 'idle') return 13.5;
  return weapon === 'sword' ? 9 : 10;
};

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
    return {
      name: sheetOf(weapon, 'attack', style),
      frame: first ? slashFrame(now) : Math.min(19.9, (now / length) * 20),
    };
  }
  const name = sheetOf(weapon, move, 0);
  if (frame !== undefined) return { name, frame };
  clock += dt * speedOf(move);
  return { name, frame: clock };
}

/** Takes something else in his hands, without any show. */
export const take = (next: Weapon) => {
  weapon = next;
};

/** One weapon turns into the next in a puff of dust and sparks. */
function hold(next: Weapon) {
  if (next === weapon) return;
  if (opacity > 0.5 && presence.here) {
    const middle = pose.y - pose.size;
    const { colour } = WEAPONS[next === 'sword' ? weapon : next];
    addDust(pose.x, middle, 12, 130);
    addSparks(pose.x, middle, 12, 230, colour);
  }
  weapon = next;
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

  sinceLanding += dt;
  if (!presence.here) return;

  if (pose.grounded) {
    c.globalAlpha = 0.4 * opacity;
    c.fillStyle = '#1B1560';
    c.beginPath();
    c.ellipse(x, y, size * 0.7, size * 0.12, 0, 0, 6.3);
    if (now.name !== 'jump') c.fill();
  }

  c.save();
  c.translate(x, y);
  c.rotate(pose.tilt ?? 0);
  const bounce =
    sinceLanding < 0.7 && !still ? 1 - 0.2 * Math.exp(-sinceLanding * 6.5) * Math.cos(sinceLanding * 19) : 1;
  const tall = (pose.stretch ?? 1) * bounce;
  c.scale(facing * (2 - tall), tall);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 0.3 * opacity;
  c.drawImage(coldGlow, -size * 1.9, -size * 2.9, size * 3.8, size * 3.8);
  c.globalCompositeOperation = 'source-over';
  // One shiba, always whole: poses follow each other like the pages of a flip book, nothing melts.
  c.globalAlpha = opacity;
  if (drawFrame(c, now.name, now.frame, size)) shown = now;
  else drawFrame(c, shown.name, shown.frame, size);
  c.restore();
  c.globalAlpha = 1;

  if (now.name === 'run' && !still && scroll.moving && Math.random() < 0.4)
    addPuff({ x: x - size * 0.4 * facing, y: y - 4, vx: -50 * facing, vy: -16, size: 5, life: 0.7, fade: 1.4 });
}

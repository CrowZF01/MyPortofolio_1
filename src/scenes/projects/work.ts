import { PROJECTS } from '../../content/projects';
import { addDust, addPuff, addSparks } from '../../engine/effects';
import { clamp, mix, smooth, still } from '../../engine/maths';
import { drawThing } from '../../engine/things';
import { small, stage as c } from '../../engine/view';
import { arm, armed } from '../../shiba/sheets';
import { attack, hasJustAttacked, isAttacking, land, type Pose, type Spot, stopAttack, take } from '../../shiba/shiba';
import { rays, WEAPONS } from '../../shiba/weapons';
import { floor } from '../hall';
import { workshop } from './workshop';

/**
 * The shiba at work. The scroll only says which weapon is wanted. Everything else plays by itself: he puts back
 * what he holds, runs, leaps, takes the weapon from the wall, lands, and tries it out while the project appears.
 */
type Phase = 'stand' | 'run' | 'leap' | 'land';
let phase: Phase = 'stand';
/** 0 to 1 within a leap or a landing. */
let time = 0;
let speed = 0;
/** The project whose weapon he has in his hands, or -1. */
let held = -1;
/** Seconds since he took it, and since his last attack. */
let sinceTaken = 0;
let sinceAttack = 0;

/** A weapon on its way back to its hook. */
let flying: { i: number; time: number; x: number; y: number } | null = null;

const colourOf = (i: number) => WEAPONS[PROJECTS[i].weapon].colour;
export const isAway = (i: number) => held === i || flying?.i === i;
export const isBusy = () => phase !== 'stand';

/** For the opening: nothing has been touched yet. */
export function tidyUp() {
  phase = 'stand';
  held = -1;
  flying = null;
}

export function putBack({ x, y, size }: Spot) {
  if (held < 0) return;
  flying = { i: held, time: 0, x: x + size * 0.6, y: y - size * 0.9 };
  held = -1;
}

interface Job {
  wanted: number;
  /** Where he stands when he does nothing. */
  spot: Spot;
  /** Where he is now. */
  last: Spot;
  /** Which project has its card out now, or -1. */
  shown: number;
  /** Shows the card of a project, or of none with -1. */
  show: (i: number) => void;
}

/** One step of his work. Asked for another weapon he drops everything and goes. */
export function work(dt: number, { wanted, spot, last, shown, show }: Job): Pose {
  const { hooks, unit } = workshop();
  const [goal, hook] = hooks[wanted];
  // High enough to reach it: he leaps higher for the upper row.
  const height = small() ? unit * 0.35 : Math.max(unit * 0.95, spot.y - unit * 2.1 - hook);
  floor.x ||= spot.x;
  const pose = (move: Pose['move'], lift = 0, more: Partial<Pose> = {}): Pose => ({
    x: floor.x,
    y: spot.y - lift,
    size: unit,
    move,
    facing: 1,
    grounded: lift < 2,
    weapon: held < 0 ? 'sword' : PROJECTS[held].weapon,
    ...more,
  });

  if (still) {
    floor.x = goal;
    const { weapon } = PROJECTS[wanted];
    held = armed(weapon) ? wanted : -1; // until its pictures are here he has his own sword
    if (held < 0) arm(weapon);
    show(wanted);
    return pose('idle');
  }

  if (phase === 'stand') {
    if (held === wanted) {
      sinceTaken += dt;
      if (sinceTaken > 0.15) show(wanted);
      if (hasJustAttacked()) sinceAttack = 0;
      sinceAttack += dt;
      if (sinceAttack > 6.5 && !isAttacking()) {
        sinceAttack = 0;
        attack();
      }
      return pose('idle');
    }
    const { weapon } = PROJECTS[wanted];
    if (!armed(weapon)) {
      arm(weapon); // he waits until its pictures are here
      return pose('idle');
    }
    putBack(last);
    stopAttack();
    take('sword');
    if (shown !== wanted) show(-1);
    phase = 'run';
    speed = Math.max(950, Math.abs(goal - floor.x) / 0.36);
  }

  if (phase === 'run') {
    const away = goal - floor.x;
    const step = Math.max(speed, Math.abs(away) / 0.36) * dt;
    if (Math.abs(away) > step) {
      const way = Math.sign(away);
      floor.x += way * step;
      if (Math.random() < 0.35) addPuff({ x: floor.x, y: spot.y - 4, vx: -60 * way, vy: -16, size: 5, life: 0.6, fade: 1.5 });
      return pose('sprint', 0, { facing: way });
    }
    floor.x = goal;
    phase = 'leap';
    time = 0;
  }

  if (phase === 'leap') {
    time += dt / (small() ? 0.22 : 0.3);
    if (time < 1) {
      const lift = height * Math.sin((clamp((time - 0.22) / 0.78) * Math.PI) / 2);
      return pose('reach', lift, { frame: Math.min(11.9, time * 12), stretch: time < 0.22 ? 0.9 : 1.05 });
    }
    held = wanted;
    phase = 'land';
    time = 0;
    sinceTaken = sinceAttack = 0;
    const colour = colourOf(held);
    const top = spot.y - height - unit * 1.9;
    addSparks(floor.x + unit * 0.3, top, 16, 300, colour);
    rays(0.3, floor.x + unit * 0.2, top, unit * 0.8, colour);
    take(PROJECTS[held].weapon);
    attack();
  }

  time += dt / 0.2;
  if (time < 1) return pose('idle', height * (1 - time * time));
  phase = 'stand';
  land();
  addDust(floor.x, spot.y, 8, 110);
  return pose('idle');
}

/** The weapon turns through the air back to its hook. `shift` is how far the workshop is below its place, or above it. */
export function drawFlying(dt: number, shift: number) {
  if (!flying) return;
  const f = flying;
  const p = workshop();
  const x = p.hooks[f.i][0];
  const y = p.hooks[f.i][1] + shift;
  f.time += dt / 0.4;
  if (f.time >= 1) {
    flying = null;
    addSparks(x, y, 6, 150, colourOf(f.i));
    return;
  }
  const { weapon } = PROJECTS[f.i];
  if (weapon === 'sword') return;
  const e = smooth(0, 1, f.time);
  c.save();
  c.globalAlpha = 1;
  c.translate(mix(f.x, x, e), mix(f.y, y, e) - Math.sin(Math.PI * f.time) * p.unit * 0.9);
  c.rotate((1 - e) * (1.9 + 6.283) * (x < f.x ? -1 : 1));
  drawThing(c, `w-${weapon}`, 0, 0, mix(p.unit * 0.9, p.size, e));
  c.restore();
}

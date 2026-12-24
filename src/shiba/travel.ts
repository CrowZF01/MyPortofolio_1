import { addDust } from '../engine/effects';
import { clamp, mix, smooth, still } from '../engine/maths';
import { scroll } from '../engine/scroll';
import { view } from '../engine/view';
import { land, type Pose, type Spot, stopAttack } from './shiba';

/**
 * After the opening the shiba has one spot in every part of the page. Going from one to the next is a whole
 * leap that plays by itself: crouch, leap, land, bounce. It never stops halfway, however the visitor scrolls.
 */
interface Leap {
  to: number;
  from: Spot;
  /** 0 to 1 over `length` seconds. */
  time: number;
  length: number;
  /** So far that he falls or flies instead of jumping. */
  far: boolean;
}
const TAKE_OFF = 0.16;
const TOUCH_DOWN = 0.8;

let place = 0;
let leap: Leap | null = null;
let lastScroll: number | null = null;

/** The spot he stands on, or is on his way to. */
export const headingTo = () => (leap ? leap.to : place);
export const leaping = () => !!leap;

/** Puts him on the first spot. The opening calls it, because there he moves with the scroll. */
export function resetTravel() {
  place = 0;
  leap = null;
  lastScroll = scroll.y;
}

/** Never start a leap far outside the window, it would take too long to come into view. */
const keepNear = ({ x, y, size }: Spot): Spot => ({ x, y: clamp(y, -size * 0.4, view.h + size * 2), size });

/**
 * `spots` are all his places in page order, `wanted` the one that belongs to what is on screen now.
 * With `atOnce` he is simply there, without a leap.
 */
export function travel(dt: number, spots: (() => Spot)[], wanted: number, last: Pose, atOnce: boolean): Pose {
  const jumped = lastScroll !== null && Math.abs(scroll.y - lastScroll) > view.h * 0.9;
  lastScroll = scroll.y;
  if (still || jumped || atOnce) {
    leap = null;
    place = wanted;
  } else if (wanted !== headingTo()) startLeap(spots, wanted, last);
  if (!leap) return standing(spots[place]());
  return inLeap(dt, leap, spots[leap.to]());
}

const standing = (spot: Spot): Pose => ({ ...spot, move: 'idle', grounded: true, facing: 1 });

function startLeap(spots: (() => Spot)[], to: number, last: Pose) {
  // In the middle of another leap he turns around in the air.
  const turning = !!leap;
  const a = turning ? last : spots[place]();
  const b = spots[to]();
  leap = {
    to,
    from: keepNear(a),
    time: turning ? TAKE_OFF : 0,
    length: 0.82 + 0.22 * Math.min(1.4, Math.hypot(b.x - a.x, b.y - a.y) / view.h),
    far: Math.abs(a.y - b.y) > view.h * 0.42,
  };
  stopAttack();
}

function inLeap(dt: number, l: Leap, b: Spot): Pose {
  const before = l.time;
  l.time += dt / l.length;
  const t = Math.min(1, l.time);
  if (before < TOUCH_DOWN && t >= TOUCH_DOWN) {
    land();
    addDust(b.x, b.y, 10, 110);
  }
  if (l.time >= 1) {
    place = l.to;
    leap = null;
    land();
    return standing(b);
  }

  const a = l.from;
  const air = clamp((t - TAKE_OFF) / (TOUCH_DOWN - TAKE_OFF));
  const down = b.y > a.y;
  const height = Math.max(view.h * (down ? 0.06 : 0.1), b.size * 1.5);
  const travelled = down ? air * air * 0.55 + air * 0.45 : 1 - (1 - air) * (1 - air) * 0.55 - (1 - air) * 0.45;
  let y = mix(a.y, b.y, travelled) - Math.sin(Math.PI * air) * height;
  if (t > TOUCH_DOWN) y = b.y - Math.sin((Math.PI * (t - TOUCH_DOWN)) / (1 - TOUCH_DOWN)) * b.size * 0.2;

  const flying = l.far && air > 0.3 && air < 0.8;
  const onGround = t < TAKE_OFF || t >= TOUCH_DOWN;
  const jump = t < TAKE_OFF ? (t / TAKE_OFF) * 0.13 : t < TOUCH_DOWN ? 0.16 + air * 0.68 : 0.97;
  return {
    x: mix(a.x, b.x, air),
    y,
    size: mix(a.size, b.size, smooth(0, 1, air)),
    ...(flying ? { move: down ? 'fall' : 'fly' } : { move: 'jump', frame: jump * 15.8 }),
    grounded: onGround,
    facing: b.x < a.x - 4 ? -1 : 1,
    stretch: stretch(t, air),
  };
}

/** He ducks before the leap and is a little longer in the air. */
function stretch(t: number, air: number) {
  if (t < TAKE_OFF) return 1 - 0.2 * Math.sin((Math.PI * t) / TAKE_OFF);
  if (t < TOUCH_DOWN) return 1 + 0.1 * Math.sin(Math.PI * Math.min(1, air * 1.6));
  return 1;
}

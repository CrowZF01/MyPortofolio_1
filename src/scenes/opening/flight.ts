import { clamp, mix, smooth } from '../../engine/maths';
import { scroll } from '../../engine/scroll';
import { small, view } from '../../engine/view';
import type { Pose } from '../../shiba/shiba';
import { hallSpot, LANDED, roomBelow } from '../hall';
import type { CaveView } from './cave';

/** His feet are this far below the middle of his body, in model units. The path is that of the middle. */
const BODY = 0.9;
const LEAP = 0.135;
const THROUGH = 0.285;

/** 0 while he falls, 1 when he stands. The floor comes up to meet him. */
export const landing = () => clamp((0.6 - roomBelow()) / (0.6 - LANDED));

/**
 * One unbroken flight: he crouches, leaps, tips over at the top, dives through the page, falls, levels out and lands.
 * Scrolling back up he flies the same way in reverse.
 */
export function flight(p: number, time: number, cave: CaveView | null, shakeY: number): { pose: Pose; insideHole: boolean } {
  const phone = small();
  const size = phone ? 76 : Math.min(128, view.h * 0.155);
  if (cave && p < THROUGH) return { pose: leap(p, cave, size), insideHole: false };

  const { w, h } = view;
  const spot = hallSpot();
  const down = landing();
  const fallen = smooth(0, 1, (p - THROUGH) / 0.165);
  const bob = Math.sin(time / 520) * 7;
  const sway = Math.sin(time / 900) * 12 * (1 - down) * fallen;
  const [holeX, holeY] = cave ? cave.hole : [w / 2, h / 2];
  const fallSize = phone ? 66 : Math.min(120, h * 0.15);
  const startSize = cave ? size * 0.4 * Math.min(cave.zoom, 3) : fallSize;
  const now = mix(mix(startSize, fallSize, fallen), spot.size, down);
  const middle = mix(
    mix(holeY, h * (phone ? 0.72 : 0.56), fallen) + bob * fallen * (1 - down),
    spot.y + roomBelow() * h - BODY * spot.size,
    down * down,
  );
  return {
    pose: {
      x: mix(mix(holeX, w * (phone ? 0.5 : 0.68), fallen), spot.x, smooth(0, 1, down)) + sway,
      y: middle + BODY * now + shakeY,
      size: now,
      tilt: sway * 0.005,
      grounded: down >= 1,
      ...fallMove(p, down),
    },
    insideHole: !!cave,
  };
}

function leap(p: number, cave: CaveView, size: number): Pose {
  const zoom = Math.min(cave.zoom, 3);
  const [ax, feetY] = cave.feet;
  const ay = feetY - BODY * size * zoom;
  const [bx, by] = cave.hole;
  const jump = clamp((p - LEAP) / 0.15);
  const t = clamp((jump - 0.1) / 0.9);
  // A curve from where he stands, up over a high point, and down into the hole.
  const topX = mix(ax, bx, 0.62);
  const topY = Math.min(ay, by) - size * (small() ? 1.9 : 1.2) * 1.45;
  const s = 1 - t;
  const now = size * mix(1, 0.4, smooth(0.42, 1, t)) * zoom;
  const pose = {
    x: s * s * ax + 2 * s * t * topX + t * t * bx,
    y: s * s * ay + 2 * s * t * topY + t * t * by + BODY * now,
    size: now,
  };
  if (p <= LEAP) return { ...pose, move: 'idle', grounded: true };
  if (scroll.rising && t > 0.16) return { ...pose, move: 'fly' };
  if (t < 0.42) return { ...pose, move: 'jump', frame: (jump < 0.1 ? jump * 1.2 : 0.13 + (t / 0.42) * 0.5) * 15.8 };
  return { ...pose, move: 'dive', frame: clamp((t - 0.42) / 0.5) * 14 };
}

function fallMove(p: number, down: number): Pick<Pose, 'move' | 'frame'> {
  if (scroll.rising && down < 1) return { move: 'fly' };
  if (down >= 1) return { move: 'jump', frame: 15.3 };
  if (p < 0.4) return { move: 'dive', frame: 14 + clamp((p - 0.35) / 0.05) * 8.8 };
  if (down > 0.3) return { move: 'dive', frame: Math.min(30, 24 + clamp((down - 0.3) / 0.6) * 6.8) };
  return { move: 'fall' };
}

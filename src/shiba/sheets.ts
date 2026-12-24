import { load, ready } from '../engine/images';
import type { Weapon } from './weapons';

/**
 * Every movement is one picture holding a grid of frames.
 * `x`, `z` and `width` say what the camera saw, in units of the 3D model (the shiba is about 2 tall).
 */
interface Sheet { image: HTMLImageElement; columns: number; frames: number; x: number; z: number; width: number }

const sheet = (name: string, columns: number, frames: number, x: number, z: number, width: number): Sheet => ({
  image: load(name),
  columns,
  frames,
  x,
  z,
  width,
});

/** The movements that look the same whatever he holds. */
const MOVES = {
  run: sheet('s-run', 4, 12, -0.25, 1.05, 4.4),
  jump: sheet('s-jump', 4, 8, -0.1, 1.05, 4.4),
  dive: sheet('s-dive', 4, 16, 0.35, 0.75, 6.6),
  fall: sheet('s-sky', 4, 12, 0.35, 0.75, 6.6),
  fly: sheet('s-fly', 4, 12, 0.35, 1.15, 7.2),
};
export type Move = keyof typeof MOVES | 'idle' | 'attack';

const idle = sheet('s-idle', 4, 16, 0.35, 1.05, 4.4);
const slash = sheet('s-slash', 5, 10, 0.55, 1.12, 5.2);

const armed = new Map<Weapon, { idle: Sheet; attacks: Sheet[] }>();

/** Fetches the pictures of him with a weapon, the first time it is asked for. */
export function arm(weapon: Weapon) {
  const known = armed.get(weapon);
  if (known) return known;
  const own = weapon === 'sword';
  const sheets = {
    idle: own ? idle : sheet(`s-${weapon}-idle`, 4, 8, 0.35, 1.05, 4.4),
    attacks: [
      own ? slash : sheet(`s-${weapon}-atk`, 4, 12, 0.75, 1.25, 7),
      sheet(`s-${own ? 'ears' : weapon}-b`, 4, 12, 0.75, 1.3, 8),
      sheet(`s-${own ? 'ears' : weapon}-c`, 4, 12, 0.75, 1.3, 8),
    ],
  };
  armed.set(weapon, sheets);
  return sheets;
}

/** Which of the three attacks can be shown already. The first always counts. */
export const readyAttacks = (weapon: Weapon) => [0, 1, 2].filter((i) => !i || ready(arm(weapon).attacks[i].image));

/** Until the pictures with a weapon are here, he stands with his own sword. */
function pick(weapon: Weapon, move: Move, style: number) {
  if (move !== 'idle' && move !== 'attack') return MOVES[move];
  if (weapon === 'sword' && move === 'idle') return idle;
  if (weapon === 'sword' && !style) return slash;
  const s = move === 'idle' ? arm(weapon).idle : arm(weapon).attacks[style];
  return ready(s.image) ? s : idle;
}

/** One frame of one movement. `style` says which of the three attacks. */
export interface Picture { move: Move; style: number; frame: number }

/** Draws one frame with the shiba's feet at (0, 0). `size` is one model unit in pixels. */
export function drawFrame(
  c: CanvasRenderingContext2D,
  weapon: Weapon,
  { move, style, frame }: Picture,
  opacity: number,
  size: number,
) {
  const s = pick(weapon, move, style);
  if (!ready(s.image)) return;
  const n = ((Math.floor(frame) % s.frames) + s.frames) % s.frames;
  const w = s.image.naturalWidth / s.columns;
  const h = s.image.naturalHeight / Math.ceil(s.frames / s.columns);
  c.globalAlpha = opacity;
  c.drawImage(
    s.image,
    (n % s.columns) * w,
    Math.floor(n / s.columns) * h,
    w,
    h,
    -(s.width / 2 - s.x) * size,
    -(s.z + s.width * 0.375) * size,
    s.width * size,
    s.width * size * 0.75,
  );
}

import { address, plainAddress } from '../engine/address';
import atlas from './atlas.json';
import type { Weapon } from './weapons';

/**
 * Every movement is one picture, a-<name>.webp, with its frames packed together and the empty space cut off.
 * atlas.json knows where each frame is. It is written by art-source/pack21.py.
 */
export type SheetName = keyof typeof atlas;

interface Measures {
  /** Width and height of one whole frame in pixels. */
  size: number[];
  /** Middle and width of what the camera saw, in units of the 3D model. The shiba is about 2 tall. */
  camera: number[];
  /** Per frame: place on the picture, width and height, and where that piece belongs in the whole frame. */
  frames: number[][];
}
const ATLAS: Record<SheetName, Measures> = atlas;

const widths = new Map<SheetName, number>();
/** How wide the whole picture is, measured in the pixels of the atlas. */
function fullWidth(name: SheetName) {
  let width = widths.get(name);
  if (!width) widths.set(name, (width = Math.max(...ATLAS[name].frames.map(([x, , w]) => x + w)) + 2));
  return width;
}

/** Unpacked pictures. Kept as bitmaps, so the browser never has to unpack one in the middle of a movement. */
const pictures = new Map<SheetName, ImageBitmap>();
const asked = new Set<SheetName>();

export const has = (name: SheetName) => pictures.has(name);

/** Fetches a movement, unless that has been done. A failed download is tried a few more times. */
export async function fetchSheet(name: SheetName) {
  if (asked.has(name)) return;
  asked.add(name);
  for (let tries = 0; tries < 6 && asked.has(name); tries++) {
    if (tries > 1) await new Promise((done) => setTimeout(done, 900 * tries));
    try {
      const image = new Image();
      image.src = tries ? plainAddress(`a-${name}`) : address(`a-${name}`);
      await image.decode();
      const picture = await createImageBitmap(image);
      if (asked.has(name) && !pictures.has(name)) pictures.set(name, picture);
      else picture.close();
      break;
    } catch {
      // the next try takes the .webp
    }
  }
  fetchNext();
}

/** Gives the memory back. The browser still has the file, so it returns quickly. */
function letGo(name: SheetName) {
  if (!asked.delete(name)) return;
  pictures.get(name)?.close();
  pictures.delete(name);
}

/** What is not needed yet is fetched quietly, two at a time. */
const waiting: SheetName[] = [];
function fetchNext() {
  const name = waiting.shift();
  if (!name) return;
  if (asked.has(name)) fetchNext();
  else fetchSheet(name);
}

/** The movements that look the same whatever he holds. */
const MOVES = {
  run: 'run',
  jump: 'jump',
  dive: 'dive',
  fall: 'sky',
  fly: 'fly',
  /** With empty hands: at full speed, and a leap to take something from the wall. */
  sprint: 'free-run',
  reach: 'free-grab',
} as const satisfies Record<string, SheetName>;
export type Move = keyof typeof MOVES | 'idle' | 'attack';

/** Which picture shows this. `style` says which of the three attacks. The katana's own pictures have their own names. */
export function sheetOf(weapon: Weapon, move: Move, style: number): SheetName {
  if (move !== 'idle' && move !== 'attack') return MOVES[move];
  if (weapon === 'sword') return move === 'idle' ? 'idle' : (['slash', 'ears-b', 'ears-c'] as const)[style];
  return move === 'idle' ? `${weapon}-idle` : (`${weapon}-${(['atk', 'b', 'c'] as const)[style]}` as const);
}

/** He can stand and strike with it. */
export const armed = (weapon: Weapon) => has(sheetOf(weapon, 'idle', 0)) && has(sheetOf(weapon, 'attack', 0));

/** Fetches what he needs to take a weapon and strike with it. */
export function arm(weapon: Weapon) {
  fetchSheet(sheetOf(weapon, 'idle', 0));
  fetchSheet(sheetOf(weapon, 'attack', 0));
}
/** And the other two attacks. */
export const armFully = (weapon: Weapon) => [1, 2].forEach((style) => fetchSheet(sheetOf(weapon, 'attack', style)));
/** Forgets a weapon he is not going to use soon. */
export function disarm(weapon: Weapon) {
  letGo(sheetOf(weapon, 'idle', 0));
  for (const style of [0, 1, 2]) letGo(sheetOf(weapon, 'attack', style));
}

/** Which of the three attacks can be shown already. The first always counts. */
export const readyAttacks = (weapon: Weapon) => [0, 1, 2].filter((i) => !i || has(sheetOf(weapon, 'attack', i)));

// Only what the way down through the opening needs.
for (const name of ['idle', 'jump', 'dive', 'sky', 'slash'] as const) fetchSheet(name);

/** Once the opening is on screen the rest of his own movements can come, in the order they are likely to be used. */
export function fetchTheRest() {
  waiting.push('fly', 'draw', 'free-run', 'free-grab', 'run', 'ears-b', 'ears-c');
  fetchNext();
  fetchNext();
}

/** Draws one frame with his feet at (0, 0). `unit` is one model unit in pixels. False when the picture is not here yet. */
export function drawFrame(c: CanvasRenderingContext2D, name: SheetName, frame: number, unit: number) {
  const picture = pictures.get(name);
  if (!picture) return false;
  const { size, camera: [x, z, width], frames } = ATLAS[name];
  const n = frames.length;
  const [sx, sy, w, h, left, top] = frames[((Math.floor(frame) % n) + n) % n];
  const k = (width * unit) / size[0];
  const p = picture.width / fullWidth(name); // the copy for a phone is smaller
  c.drawImage(picture, sx * p, sy * p, w * p, h * p, left * k - (width / 2 - x) * unit, top * k - (z + width * 0.375) * unit, w * k, h * k);
  return true;
}

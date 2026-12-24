import { load, ready } from './images';
import measures from './things.json';

/**
 * Single things: weapons, what stands in the workshop, and so on. Each is one picture, x-<name>.webp.
 * things.json holds its size in pixels, how many pixels go in one model unit, and the point it stands on.
 * It is written by art-source/pack21.py.
 */
export type Thing = keyof typeof measures;

export const thingReady = (name: Thing) => ready(load(`x-${name}`));

/** Draws it standing at (x, y). `unit` is one model unit in pixels. A shaded copy can take the place of the picture. */
export function drawThing(
  c: CanvasRenderingContext2D,
  name: Thing,
  x: number,
  y: number,
  unit: number,
  copy?: HTMLCanvasElement,
) {
  const image = copy ?? load(`x-${name}`);
  if (image instanceof HTMLImageElement && !ready(image)) return;
  const { size: [w, h], unit: own, foot } = measures[name];
  const k = unit / own;
  c.drawImage(image, x - foot[0] * k, y - foot[1] * k, w * k, h * k);
}

/** A smaller copy under a veil of one colour, or nothing while the picture is still on its way. */
export function veiled(name: Thing, colour: string) {
  const image = load(`x-${name}`);
  if (!ready(image)) return;
  const canvas = document.createElement('canvas');
  const [w, h] = measures[name].size;
  canvas.width = w * 0.6;
  canvas.height = h * 0.6;
  const c = canvas.getContext('2d')!;
  c.drawImage(image, 0, 0, canvas.width, canvas.height);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = colour;
  c.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

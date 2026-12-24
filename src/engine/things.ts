import { load, ready } from './images';
import measures from './things.json';

/**
 * Single things: weapons, what stands in the workshop, and so on. Each is one picture, x-<name>.webp.
 * things.json holds its size in pixels, how many pixels go in one model unit, and the point it stands on.
 * It is written by art-source/pack21.py.
 */
export type Thing = keyof typeof measures;

export const thingReady = (name: Thing) => ready(load(`x-${name}`));

/** Draws it standing at (x, y). `unit` is one model unit in pixels. */
export function drawThing(c: CanvasRenderingContext2D, name: Thing, x: number, y: number, unit: number) {
  const image = load(`x-${name}`);
  if (!ready(image)) return;
  const { size: [w, h], unit: own, foot } = measures[name];
  const k = unit / own;
  c.drawImage(image, x - foot[0] * k, y - foot[1] * k, w * k, h * k);
}

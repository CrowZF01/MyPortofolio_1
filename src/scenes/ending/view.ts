import { mix, type Point } from '../../engine/maths';

/** What every part of the last scene needs to know, worked out once per frame. */
export interface EndingView {
  c: CanvasRenderingContext2D;
  dt: number;
  /** In seconds. */
  t: number;
  /** The picture of the cave on the canvas. */
  picture: { x: number; y: number; w: number; h: number };
  /** The round opening: its middle and radius. */
  opening: { x: number; y: number; r: number };
  /** The middle of the wood, and the size of the fire. */
  fire: { x: number; y: number; size: number };
  /** Where the shiba sits, and one model unit in pixels. */
  dog: { x: number; y: number; unit: number };
  /** How far the sky shifts with the pointer. */
  tilt: Point;
  density: number;
}

/** 0 the fire burns and it is night, 1 it is out and it is day, 2 a small fire at dusk. */
export type Mood = 0 | 1 | 2;
let current: Mood = 0;
export const mood = () => current;
export const nextMood = () => (current = ((current + 1) % 3) as Mood);

/** How much of each mood is in the picture. They melt into each other. */
export const share = [1, 0, 0];
export function easeMood(k: number) {
  for (const i of [0, 1, 2]) share[i] = mix(share[i], i === current ? 1 : 0, k);
}

/** Draws something in all three moods on top of each other, each as strong as its share. */
export function inEveryMood(c: CanvasRenderingContext2D, draw: (mood: Mood) => void) {
  const day = share[1] / (share[0] + share[1] + 1e-6);
  const dusk = share[2] / (share[0] + share[1] + share[2]);
  c.globalAlpha = 1;
  if (day < 0.996 && dusk < 0.996) draw(0); // else it would not be seen
  if (day > 0.004 && dusk < 0.996) {
    c.globalAlpha = day;
    draw(1);
  }
  if (dusk > 0.004) {
    c.globalAlpha = dusk;
    draw(2);
  }
  c.globalAlpha = 1;
}

/** A smaller copy of a picture in another colour, keeping its shape. */
export function tinted(
  image: HTMLImageElement,
  width: number,
  colour: string,
  how: GlobalCompositeOperation = 'multiply',
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  const c = canvas.getContext('2d')!;
  c.drawImage(image, 0, 0, width, canvas.height);
  c.globalCompositeOperation = how;
  c.fillStyle = colour;
  c.fillRect(0, 0, width, canvas.height);
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(image, 0, 0, width, canvas.height);
  return canvas;
}

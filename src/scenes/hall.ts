import { load, ready } from '../engine/images';
import { smooth } from '../engine/maths';
import { pointer } from '../engine/pointer';
import { small, view, world, worldCanvas } from '../engine/view';
import type { Spot } from '../shiba/shiba';

/** The glowing hall behind the projects. It is first seen when the shiba lands in it. */

/** Three layers that repeat sideways, each moving faster than the one behind it. */
const LAYERS = [
  { image: load('far'), speed: 0.1 },
  { image: load('mid'), speed: 0.3 },
  { image: load('near'), speed: 0.62 },
];

/** Where on the floor he was last. 0 before he has been there. */
export const floor = { x: 0 };

/** Where the shiba lands: the middle of the floor, or the place he left it from. */
export const hallSpot = (): Spot => ({
  x: floor.x || view.w * 0.5,
  y: view.h * (small() ? 0.975 : 0.93),
  size: small() ? 54 : Math.min(150, view.h * 0.172),
});

function paint(c: CanvasRenderingContext2D, time: number, camera: number) {
  const { w, h } = view;
  LAYERS.forEach(({ image, speed }, i) => {
    if (!ready(image)) return;
    const front = i === 2;
    const height = front ? h * 0.54 : h;
    const width = (height * image.naturalWidth) / image.naturalHeight;
    const y = (front ? h - height : 0) - pointer.tiltY * (3 + i * 4);
    const shift = ((camera * speed + time * 0.00025) * h) / 100 + pointer.tiltX * (6 + i * 10);
    for (let x = -(((shift % width) + width) % width); x < w; x += width) c.drawImage(image, x, y, width + 0.6, height + 14);
  });
  const shade = c.createLinearGradient(0, h * 0.6, 0, h);
  shade.addColorStop(0, 'rgba(38,30,120,0)');
  shade.addColorStop(1, 'rgba(38,30,120,.55)');
  c.fillStyle = shade;
  c.fillRect(0, h * 0.6, w, h * 0.4);
}

const buffer = document.createElement('canvas');
const bufferCtx = buffer.getContext('2d')!;

/**
 * `rise` goes from 0 (still below the window) to 1 (in place). On the way up its top edge is faded.
 * `camera` moves it sideways, and `veil` (0 to 1) darkens it so words can be read on it.
 * `opacity` lets it melt into the next place.
 */
export function drawHall(time: number, rise: number, camera: number, veil: number, opacity: number) {
  if (rise <= 0 || opacity <= 0) return;
  if (rise >= 1) {
    world.globalAlpha = opacity;
    paint(world, time, camera);
    if (veil > 0) {
      world.globalAlpha = opacity * veil * 0.44;
      world.fillStyle = '#2A2490';
      world.fillRect(0, 0, view.w, view.h);
    }
    world.globalAlpha = 1;
    return;
  }
  const { w, h, worldDensity } = view;
  if (buffer.width !== worldCanvas.width || buffer.height !== worldCanvas.height) {
    buffer.width = worldCanvas.width;
    buffer.height = worldCanvas.height;
  }
  const b = bufferCtx;
  b.setTransform(worldDensity, 0, 0, worldDensity, 0, 0);
  b.globalCompositeOperation = 'source-over';
  b.clearRect(0, 0, w, h);
  paint(b, time, camera);
  b.globalCompositeOperation = 'destination-in';
  const edge = b.createLinearGradient(0, 0, 0, h * 0.34);
  edge.addColorStop(0, `rgba(0,0,0,${smooth(0.95, 1, rise)})`);
  edge.addColorStop(1, '#000');
  b.fillStyle = edge;
  b.fillRect(0, 0, w, h);
  world.drawImage(buffer, 0, (1 - rise) * 1.18 * h, w, h);
}

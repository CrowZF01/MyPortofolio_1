import { load, ready } from '../engine/images';
import { clamp, smooth } from '../engine/maths';
import { pointer } from '../engine/pointer';
import { topOf, track } from '../engine/scroll';
import { small, view, world, worldCanvas } from '../engine/view';
import type { Spot } from '../shiba/shiba';

/** The glowing hall behind the projects. It comes up with the workshop in it, and the falling shiba lands on its floor. */
const section = document.querySelector<HTMLElement>('#arm')!;
track(section);

/** How far below its place the room still is, in window heights: 1 while it is out of sight, 0 when it has arrived. */
export const roomBelow = () => clamp(topOf(section) / view.h);
/** When it is this near, his feet reach the floor. */
export const LANDED = 0.04;

/** Three layers that repeat sideways, each moving faster than the one behind it. */
const LAYERS = [
  { image: load('far'), speed: 0.1 },
  { image: load('mid'), speed: 0.3 },
  { image: load('near'), speed: 0.62 },
];

/** Where on the floor he was last. 0 before he has been there. */
export const floor = { x: 0 };

/** Where the shiba lands once the room is in place: the middle of the floor, or where he left it from. */
export const hallSpot = (): Spot => ({
  x: floor.x || view.w * 0.5,
  y: view.h * (small() ? 0.975 : 0.93),
  size: small() ? Math.min(50, view.h * 0.06) : Math.min(122, view.h * 0.134, view.w * 0.082),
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
 * The hall with everything that `furnish` puts in it. On its way up its top edge is faded.
 * `camera` moves the hall sideways, and `opacity` lets it melt into the next place.
 */
export function drawHall(time: number, camera: number, opacity: number, furnish: (c: CanvasRenderingContext2D, opacity: number) => void) {
  const below = roomBelow();
  if (below >= 1 || opacity <= 0.003) return;
  const { w, h, worldDensity } = view;
  const all = (c: CanvasRenderingContext2D, alpha: number) => {
    c.globalAlpha = alpha;
    paint(c, time, camera);
    // A little darker, so words can be read on it.
    c.globalAlpha = alpha * 0.44;
    c.fillStyle = '#2A2490';
    c.fillRect(0, 0, w, h);
    furnish(c, alpha);
    c.globalAlpha = 1;
  };
  if (!below) return all(world, opacity);

  if (buffer.width !== worldCanvas.width || buffer.height !== worldCanvas.height) {
    buffer.width = worldCanvas.width;
    buffer.height = worldCanvas.height;
  }
  const b = bufferCtx;
  b.setTransform(worldDensity, 0, 0, worldDensity, 0, 0);
  b.globalCompositeOperation = 'source-over';
  b.clearRect(0, 0, w, h);
  all(b, 1);
  b.globalCompositeOperation = 'destination-in';
  const edge = b.createLinearGradient(0, 0, 0, h * 0.34);
  edge.addColorStop(0, `rgba(0,0,0,${smooth(0.08, 0, below)})`);
  edge.addColorStop(1, '#000');
  b.fillStyle = edge;
  b.fillRect(0, 0, w, h);
  world.drawImage(buffer, 0, below * h, w, h);
}

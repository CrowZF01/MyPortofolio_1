import { address, plainAddress } from './address';
import { view, world } from './view';

const loaded = new Map<string, HTMLImageElement>();

/** Fetches a picture out of public/img. The same one is only ever fetched once. */
export const load = (name: string) => {
  const known = loaded.get(name);
  if (known) return known;
  const image = new Image();
  image.src = address(name);
  image.onerror = () => {
    image.onerror = null;
    image.src = plainAddress(name);
  };
  image.decode().catch(() => {});
  loaded.set(name, image);
  return image;
};

export const ready = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0;

/** Draws a picture on the world layer at a width, if any of it is in the window. */
export function put(image: HTMLCanvasElement | HTMLImageElement | undefined, x: number, y: number, w: number, mirrored = false) {
  if (!image) return;
  const [iw, ih] = image instanceof HTMLImageElement ? [image.naturalWidth, image.naturalHeight] : [image.width, image.height];
  if (!iw) return;
  const h = (w * ih) / iw;
  if (y > view.h || y + h < 0 || x > view.w || x + w < 0) return;
  if (!mirrored) {
    world.drawImage(image, x, y, w, h);
    return;
  }
  world.save();
  world.translate(x + w, y);
  world.scale(-1, 1);
  world.drawImage(image, 0, 0, w, h);
  world.restore();
}

const canvasOf = (size: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d')! };
};

/** A round light, drawn once and stamped wherever something glows. */
const glow = (stops: [number, string][]) => {
  const { canvas, ctx } = canvasOf(64);
  const fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([at, colour]) => fill.addColorStop(at, colour));
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 64, 64);
  return canvas;
};

export const coldGlow = glow([
  [0, '#fff'],
  [0.18, 'rgba(214,236,255,.9)'],
  [0.45, 'rgba(130,170,255,.26)'],
  [1, 'rgba(120,150,255,0)'],
]);

export const warmGlow = glow([
  [0, '#FFF6DC'],
  [0.2, 'rgba(255,196,120,.85)'],
  [0.5, 'rgba(255,130,80,.22)'],
  [1, 'rgba(255,120,80,0)'],
]);

const colours = new Map<string, HTMLCanvasElement>();
/** The same light in any colour, given as #RRGGBB. */
export function colourGlow(colour: string) {
  let light = colours.get(colour);
  if (!light) colours.set(colour, (light = glow([[0, colour], [0.45, `${colour}66`], [1, `${colour}00`]])));
  return light;
}

/** A soft cloud, used for dust and for fog. */
export const cloud = (() => {
  const { canvas, ctx } = canvasOf(128);
  for (let i = 0; i < 9; i++) {
    const angle = i * 0.7;
    const out = i ? 26 : 0;
    const x = 64 + Math.cos(angle) * out;
    const y = 64 + Math.sin(angle) * out;
    const fill = ctx.createRadialGradient(x, y, 0, x, y, 36);
    fill.addColorStop(0, 'rgba(220,224,255,.30)');
    fill.addColorStop(1, 'rgba(180,176,255,0)');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 128, 128);
  }
  return canvas;
})();

import { load, ready } from '../../engine/images';
import { clamp, mix, smooth, type Point } from '../../engine/maths';
import { pointer } from '../../engine/pointer';
import { small, stage, view, world } from '../../engine/view';

/** The cave with the book. Places on the picture are fractions of its width and height. */
const WIDTH = 1920;
const HEIGHT = 1080;
const FEET: Point = [0.4317, 0.5712];
const HOLE: Point = [0.6356, 0.5685];
const FIRE: Point = [0.169, 0.4338];
const UNIT = 0.065;
/** The part of the picture that changes while the page tears: left, top, right, bottom. */
const TEAR_BOX = [0.4921875, 0.32037037037037036, 0.821875, 0.8027777777777778];
/** The edge of the hole once it is fully open. */
const HOLE_EDGE: Point[] = [
  [0.7387, 0.5428], [0.7312, 0.5308], [0.7183, 0.5163], [0.702, 0.5024], [0.6832, 0.4902], [0.6629, 0.4806],
  [0.6419, 0.4741], [0.621, 0.471], [0.6008, 0.4715], [0.5819, 0.4757], [0.5649, 0.4838], [0.5504, 0.4962],
  [0.5387, 0.513], [0.5303, 0.5335], [0.5256, 0.5554], [0.5244, 0.5752], [0.5263, 0.5889], [0.5326, 0.6007],
  [0.5447, 0.6169], [0.5613, 0.6352], [0.5815, 0.653], [0.6042, 0.6677], [0.6283, 0.6774], [0.6525, 0.6811],
  [0.6755, 0.6784], [0.6963, 0.6698], [0.7139, 0.6559], [0.7277, 0.638], [0.7373, 0.6175], [0.7428, 0.5959],
  [0.7443, 0.5749], [0.7425, 0.5561],
];

/** The cave as the camera sees it this frame. All points are in window pixels. */
export interface CaveView {
  opacity: number;
  /** 1 far away, 22 when the camera is inside the hole. */
  zoom: number;
  feet: Point;
  hole: Point;
  holeEdge: Point[];
  fire: Point;
  /** One model unit in pixels, to size the bonfire. */
  unit: number;
  picture: { x: number; y: number; scale: number };
  /** How dark the bottom is behind the name and the buttons. */
  dim: number;
  /** The forest seen through the hole: its centre, and its size against the window. */
  forest: { x: number; y: number; scale: number };
}

/** Points the camera. Between 0.17 and 0.45 of the section it dives into the hole. Null once the cave is gone. */
export function lookAtCave(p: number, shakeX: number, shakeY: number): CaveView | null {
  const opacity = 1 - smooth(0.425, 0.45, p);
  if (opacity <= 0) return null;
  const { w, h } = view;
  const phone = small();
  const width = Math.max(w, (h * WIDTH) / HEIGHT) * 1.03;
  const height = (width * HEIGHT) / WIDTH;
  const pan = phone ? mix(FEET[0] + 0.03, HOLE[0], smooth(0.12, 0.24, p)) : mix(0.5, 0.56, smooth(0.12, 0.26, p));
  const left = Math.min(0, Math.max(w - width, w / 2 - pan * width)) - pointer.tiltX * w * 0.012 + shakeX;
  const top = (phone ? -h * 0.07 : (h - height) / 2) - pointer.tiltY * h * 0.012 + shakeY;

  const dive = clamp((p - 0.17) / 0.28);
  const zoom = Math.exp(Math.log(22) * dive * dive * (1.6 - 0.6 * dive));
  const centred = smooth(0, 0.8, dive);
  const holeX = left + HOLE[0] * width;
  const holeY = top + HOLE[1] * height;
  const cx = mix(holeX, w / 2, centred);
  const cy = mix(holeY, h * 0.5, centred);
  const place = ([x, y]: Point): Point => [cx + (left + x * width - holeX) * zoom, cy + (top + y * height - holeY) * zoom];
  const [x, y] = place([0, 0]);

  return {
    opacity,
    zoom,
    feet: place(FEET),
    hole: place(HOLE),
    holeEdge: HOLE_EDGE.map(place),
    fire: place(FIRE),
    unit: UNIT * width * zoom,
    picture: { x, y, scale: (width * zoom) / WIDTH },
    dim: 1 - smooth(0.06, 0.2, p),
    forest: { x: cx, y: cy, scale: mix(0.5, 1, smooth(0, 0.85, dive)) },
  };
}

/** Ten pictures of the tear. The last is the whole cave with the hole open, the others only the page. */
const tears = Array.from({ length: 10 }, (_, i) => load(`c-${i}`));
const LAST = tears.length - 1;
const canvas = document.createElement('canvas');
canvas.width = WIDTH;
canvas.height = HEIGHT;
const ctx = canvas.getContext('2d')!;
let painted = -1;

/** Puts one step of the tear into the picture, 0 (closed) to 9 (open). */
function paintTear(step: number) {
  if (!ready(tears[LAST])) return;
  while (step < LAST && !ready(tears[step])) step++;
  if (step === painted) return;
  painted = step;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.drawImage(tears[LAST], 0, 0, WIDTH, HEIGHT);
  if (step === LAST) return;
  const x = TEAR_BOX[0] * WIDTH;
  const y = TEAR_BOX[1] * HEIGHT;
  const w = (TEAR_BOX[2] - TEAR_BOX[0]) * WIDTH;
  const h = (TEAR_BOX[3] - TEAR_BOX[1]) * HEIGHT;
  ctx.clearRect(x + 3, y + 3, w - 6, h - 6);
  ctx.drawImage(tears[step], x, y, w, h);
}

/** Draws only the part of the picture that is in the window, because zoomed in it is 22 times larger. */
function drawPicture(c: CanvasRenderingContext2D, { x, y, scale }: CaveView['picture']) {
  const left = Math.max(0, -x / scale);
  const top = Math.max(0, -y / scale);
  const w = Math.min(WIDTH - left, view.w / scale + 2);
  const h = Math.min(HEIGHT - top, view.h / scale + 2);
  if (w > 0 && h > 0) c.drawImage(canvas, left, top, w, h, x + left * scale, y + top * scale, w * scale, h * scale);
}

export function drawCave(cave: CaveView, tear: number) {
  const { w, h } = view;
  const phone = small();
  paintTear(Math.round(tear));
  world.globalAlpha = cave.opacity;
  drawPicture(world, cave.picture);
  const bottom = cave.picture.y + HEIGHT * cave.picture.scale;
  if (bottom < h) {
    world.fillStyle = '#3140A6';
    world.fillRect(0, bottom - 1, w, h);
  }
  if (cave.dim > 0) {
    const top = h * (phone ? 0.38 : 0.66);
    const shade = world.createLinearGradient(0, top, 0, h);
    shade.addColorStop(0, 'rgba(30,24,104,0)');
    shade.addColorStop(phone ? 0.4 : 0.62, phone ? 'rgba(30,24,104,.9)' : 'rgba(30,24,104,.82)');
    shade.addColorStop(phone ? 0.62 : 1, '#1D1764');
    world.globalAlpha = cave.opacity * cave.dim;
    world.fillStyle = shade;
    world.fillRect(0, top, w, h - top);
  }
  world.globalAlpha = 1;
}

/** Once the shiba is through, the torn page goes back over him, so the real paper edge hides what it should. */
export function coverWithPage(cave: CaveView) {
  const c = stage;
  const { w, h } = view;
  const [cx, cy] = cave.hole;
  c.save();
  c.beginPath();
  for (const [x, y] of cave.holeEdge) c.lineTo(cx + (x - cx) * 1.7, cy + (y - cy) * 2.2);
  c.closePath();
  c.clip();
  c.globalAlpha = cave.opacity;
  drawPicture(c, cave.picture);
  // The same darkening the vignette gives the page underneath.
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-atop';
  c.translate(w / 2, h * 0.45);
  c.scale(w * 0.9, h * 0.9);
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0.45, 'rgba(30,22,96,0)');
  shade.addColorStop(1, 'rgba(30,22,96,.42)');
  c.fillStyle = shade;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

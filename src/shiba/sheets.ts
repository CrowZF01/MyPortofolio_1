import { load, ready } from '../engine/images';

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

const SHEETS = {
  idle: sheet('s-idle', 4, 16, 0.35, 1.05, 4.4),
  run: sheet('s-run', 4, 12, -0.25, 1.05, 4.4),
  slash: sheet('s-slash', 5, 10, 0.55, 1.12, 5.2),
  jump: sheet('s-jump', 4, 8, -0.1, 1.05, 4.4),
  dive: sheet('s-dive', 4, 16, 0.35, 0.75, 6.6),
  fall: sheet('s-sky', 4, 12, 0.35, 0.75, 6.6),
  fly: sheet('s-fly', 4, 12, 0.35, 1.15, 7.2),
};
export type Move = keyof typeof SHEETS;

/** Draws one frame with the shiba's feet at (0, 0). `size` is one model unit in pixels. */
export function drawFrame(c: CanvasRenderingContext2D, move: Move, frame: number, opacity: number, size: number) {
  const s = SHEETS[move];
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

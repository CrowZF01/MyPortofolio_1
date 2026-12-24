const layer = (id: string) => {
  const canvas = document.querySelector<HTMLCanvasElement>(`#${id}`)!;
  return { canvas, ctx: canvas.getContext('2d')! };
};

/** The four layers, from back to front: sky (WebGL), world, characters, and the one above the menu. */
export const skyCanvas = document.querySelector<HTMLCanvasElement>('#gl')!;
export const { canvas: worldCanvas, ctx: world } = layer('wd');
export const { ctx: stage, canvas: stageCanvas } = layer('fx');
export const { ctx: front, canvas: frontCanvas } = layer('top');

/** Size of the window. `density` is how many canvas pixels go in one CSS pixel. */
export const view = { w: 0, h: 0, density: 1, worldDensity: 1 };

/** Most pixels per CSS pixel, for the stage and for the world. A slow machine goes one step down, at most twice. */
const QUALITY = [
  [1.5, 1.25],
  [1, 1],
  [0.8, 0.75],
];
/** A simple phone starts one step lower, so it does not have to stutter first. */
const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
let step = innerWidth <= 820 && (memory <= 3 || navigator.hardwareConcurrency <= 4) ? 1 : 0;
let slow = 0;

export const small = () => view.w <= 820;

type Listener = (widthChanged: boolean) => void;
const listeners: Listener[] = [];
export const onResize = (f: Listener) => listeners.push(f);

export function resize() {
  const before = view.w;
  view.w = innerWidth;
  view.h = innerHeight;
  const [most, mostWorld] = QUALITY[step];
  view.density = Math.min(devicePixelRatio || 1, most);
  view.worldDensity = Math.min(devicePixelRatio || 1, mostWorld);
  for (const [canvas, ctx] of [[stageCanvas, stage], [frontCanvas, front]] as const) {
    canvas.width = view.w * view.density;
    canvas.height = view.h * view.density;
    ctx.setTransform(view.density, 0, 0, view.density, 0, 0);
  }
  worldCanvas.width = view.w * view.worldDensity;
  worldCanvas.height = view.h * view.worldDensity;
  listeners.forEach((f) => f(view.w !== before));
}

/** Called on every frame with its length. Half a second of slow frames, not counting single hitches, is one step down. */
export function pace(milliseconds: number) {
  if (document.hidden || milliseconds > 200) return;
  slow = Math.max(0, slow + (milliseconds > 21 ? 1 : -1.5));
  if (slow <= 40 || step === QUALITY.length - 1 || performance.now() < 3500) return;
  step++;
  slow = 0;
  resize();
}

let wait = 0;
addEventListener('resize', () => {
  clearTimeout(wait);
  wait = window.setTimeout(resize, 120);
});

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

export const small = () => view.w <= 820;

type Listener = (widthChanged: boolean) => void;
const listeners: Listener[] = [];
export const onResize = (f: Listener) => listeners.push(f);

export function resize() {
  const before = view.w;
  view.w = innerWidth;
  view.h = innerHeight;
  view.density = Math.min(devicePixelRatio || 1, 1.5);
  view.worldDensity = Math.min(devicePixelRatio || 1, 1.25);
  for (const [canvas, ctx] of [[stageCanvas, stage], [frontCanvas, front]] as const) {
    canvas.width = view.w * view.density;
    canvas.height = view.h * view.density;
    ctx.setTransform(view.density, 0, 0, view.density, 0, 0);
  }
  worldCanvas.width = view.w * view.worldDensity;
  worldCanvas.height = view.h * view.worldDensity;
  listeners.forEach((f) => f(view.w !== before));
}

let wait = 0;
addEventListener('resize', () => {
  clearTimeout(wait);
  wait = window.setTimeout(resize, 120);
});

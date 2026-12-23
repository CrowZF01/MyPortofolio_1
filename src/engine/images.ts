export const load = (name: string) => {
  const image = new Image();
  image.src = `${import.meta.env.BASE_URL}img/${name}.webp`;
  image.decode().catch(() => {});
  return image;
};

export const ready = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0;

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

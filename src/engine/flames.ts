/** Three heats of flame, from the outside in: size and colour. */
const HEATS = [
  [1, '#FF5B2E'],
  [0.74, '#FF9838'],
  [0.46, '#FFE28C'],
] as const;

interface Fire {
  /** The middle of the wood. */
  x: number;
  y: number;
  size: number;
  /** In seconds. */
  time: number;
  blur: number;
  /** 0 to 1: how hard the wind blows it to the left. */
  wind?: number;
}

/** A small fire without blur, cheap enough to draw on every frame. The opacity is that of the canvas. */
export function drawSmallFlames(c: CanvasRenderingContext2D, x: number, y: number, size: number, t: number, still: boolean) {
  for (const [heat, colour] of [[1, '#FF7A35'], [0.72, '#FFB04A'], [0.44, '#FFE9A0']] as const)
    for (const side of [-1, 1, 0]) {
      const flicker = still ? 1 : 1 + 0.16 * Math.sin(t * 8.3 + side * 2.1 + heat * 3);
      const height = size * 1.7 * heat * flicker * (side ? 0.64 : 1);
      const w = size * 0.42 * heat * (side ? 0.8 : 1);
      const baseX = x + side * size * 0.4 * heat;
      const tip = baseX + size * 0.18 * Math.sin(t * 5.1 + side * 1.7 + heat) * heat;
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(tip, y - height);
      c.bezierCurveTo(tip + w * 0.35, y - height * 0.62, baseX + w * 1.35, y - height * 0.42, baseX + w * 0.8, y);
      c.lineTo(baseX - w * 0.8, y);
      c.bezierCurveTo(baseX - w * 1.35, y - height * 0.42, tip - w * 0.55, y - height * 0.55, tip, y - height);
      c.fill();
    }
}

/** The light around a fire is soft anyway, so it is blurred on this small canvas: a tenth of the work, the same look. */
const halo = document.createElement('canvas');
const haloCtx = halo.getContext('2d')!;
const HALO = 0.3;

export function drawFlames(c: CanvasRenderingContext2D, fire: Fire) {
  const { x, y, size, blur } = fire;
  const left = x - size * 3;
  const top = y - size * 4;
  const w = size * 6;
  const h = size * 5.2;
  const k = HALO * c.getTransform().a;
  halo.width = Math.ceil(w * k);
  halo.height = Math.ceil(h * k);
  haloCtx.setTransform(k, 0, 0, k, -left * k, -top * k);
  tongues(haloCtx, { ...fire, blur: blur * HALO });
  c.drawImage(halo, left, top, halo.width / k, halo.height / k);
  tongues(c, { ...fire, blur: 0 });
}

function tongues(c: CanvasRenderingContext2D, { x, y, size, time: t, blur, wind = 0 }: Fire) {
  for (const [heat, colour] of HEATS)
    for (const side of [-1, 1, 0]) {
      const flicker = 1 + 0.16 * Math.sin(t * 8.3 + side * 2.1 + heat * 3) + 0.07 * Math.sin(t * 17 + side);
      const height = size * 1.95 * heat * flicker * (side ? 0.64 : 1) * (1 - 0.55 * wind);
      const w = size * 0.4 * heat * (side ? 0.8 : 1);
      const baseX = x + side * size * 0.36 * heat;
      const sway = size * 0.2 * Math.sin(t * 5.1 + side * 1.7 + heat) * heat;
      const tip = baseX + sway - side * size * 0.06 - wind * size * 1.5 * heat;
      const outer = heat === 1;
      const fill = c.createLinearGradient(0, y, 0, y - height);
      fill.addColorStop(0, outer ? '#FFB24A' : colour);
      fill.addColorStop(0.45, colour);
      fill.addColorStop(1, colour + (outer ? '55' : 'BB'));
      c.fillStyle = fill;
      c.shadowColor = colour;
      c.shadowBlur = blur;
      c.beginPath();
      c.moveTo(tip, y - height);
      c.bezierCurveTo(tip + w * 0.35, y - height * 0.62, baseX + w * 1.35, y - height * 0.42, baseX + w * 0.8, y);
      c.quadraticCurveTo(baseX, y + w * 0.5, baseX - w * 0.8, y);
      c.bezierCurveTo(baseX - w * 1.35, y - height * 0.42, tip - w * 0.55, y - height * 0.55, tip, y - height);
      c.fill();
    }
  c.shadowBlur = 0;
}

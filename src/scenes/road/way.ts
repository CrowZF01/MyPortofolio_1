import { ease, mix, still } from '../../engine/maths';
import { onResize, small, view } from '../../engine/view';

/** The road itself: a line drawn past every step, which lights up as far as the visitor has come. */
const holder = document.querySelector<HTMLElement>('.wy')!;
const way = holder.querySelector<SVGSVGElement>('#way')!;
const list = holder.querySelector<HTMLElement>('#path')!;
const lit = [...way.querySelectorAll<SVGPathElement>('.lit')];
const light = way.querySelector('g')!;

/** Measured once: every few pixels along the road, where it is. */
const STRIDE = 6;
let points: { x: number; y: number }[] = [];
let length = 0;
/** How far along the road each step is. */
let stops: number[] = [];
let walked: number | null = null;
let shown = -1;

/** The road touches the rock of every step, and at the end the lamp. */
function rocks() {
  const steps = [...list.children] as HTMLElement[];
  return steps.map((step, i) => {
    const thing = step.firstElementChild as HTMLElement;
    const last = i === steps.length - 1;
    const across = last ? 0.4 : 0.5; // the foot of the lamp is left of its middle
    const deep = last ? 0.95 : 0.86;
    return {
      x: step.offsetLeft + thing.offsetLeft + thing.offsetWidth * across,
      y: step.offsetTop + thing.offsetTop + thing.offsetHeight * deep,
    };
  });
}

function lay() {
  const w = list.clientWidth;
  const h = list.scrollHeight;
  if (!w || !view.w) return;
  const stones = rocks();
  const bends = [{ x: stones[0].x + (small() ? 0 : w * 0.24), y: -30 }, ...stones];
  let line = `M${bends[0].x} ${bends[0].y}`;
  for (let i = 1; i < bends.length; i++) {
    const a = bends[i - 1];
    const b = bends[i];
    const reach = (b.y - a.y) * 0.62;
    const sway = small() ? (i % 2 ? 26 : -20) : 0; // on a phone all rocks stand below each other
    line += `C${a.x + sway} ${a.y + reach} ${b.x + sway} ${b.y - reach} ${b.x} ${b.y}`;
  }
  way.setAttribute('viewBox', `0 0 ${w} ${h}`);
  way.style.height = `${h}px`;
  way.querySelectorAll('path').forEach((p) => p.setAttribute('d', line));

  length = lit[0].getTotalLength();
  lit.forEach((p) => (p.style.strokeDasharray = `${length} ${length}`));
  points = Array.from({ length: Math.floor(length / STRIDE) + 1 }, (_, i) => lit[0].getPointAtLength(i * STRIDE));
  stops = stones.map(({ y }) => {
    const i = points.findIndex((p) => p.y >= y - 1);
    return (i < 0 ? points.length - 1 : i) * STRIDE;
  });
  shown = -1;
}
onResize(lay);
new ResizeObserver(lay).observe(list);
document.fonts.ready.then(lay); // the lamp stands beside words, so it moves when their letters arrive

/** The road only ever goes down, so halving finds how far along it a height is. */
function alongAt(y: number) {
  let above = 0;
  let below = points.length - 1;
  while (below - above > 1) {
    const middle = (above + below) >> 1;
    if (points[middle].y < y) above = middle;
    else below = middle;
  }
  return above * STRIDE;
}

/** Lights the road down to a line a little below the middle of the window. `top` is where its section begins there. */
export function walkOn(dt: number, top: number) {
  if (!length) return;
  const goal = alongAt(view.h * 0.62 - (top + holder.offsetTop));
  walked = walked === null || still ? goal : mix(walked, goal, ease(dt, 10.46));
  const now = Math.round(walked);
  if (now === shown) return;
  shown = now;
  lit.forEach((p) => (p.style.strokeDashoffset = String(length - now)));
  const { x, y } = points[Math.min(points.length - 1, Math.round(now / STRIDE))];
  light.setAttribute('transform', `translate(${x} ${y})`);
  [...list.children].forEach((step, i) => step.classList.toggle('hit', now >= stops[i] - 60));
}

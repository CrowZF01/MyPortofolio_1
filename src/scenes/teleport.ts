import { addSparks } from '../engine/effects';
import { coldGlow, colourGlow } from '../engine/images';
import { mix, type Point, smooth } from '../engine/maths';
import { goTo } from '../engine/scroll';
import { front as c, small, view } from '../engine/view';
import { drawFrame, type SheetName } from '../shiba/sheets';
import { idleFrame, land, presence, type Spot, stopAttack } from '../shiba/shiba';

/**
 * For links to a part that is far away. The shiba draws his katana and cuts the air; the cut opens and he runs in.
 * It grows until it covers the window, the page changes behind it, and where the link leads the air is cut once
 * more and he steps out. He is drawn here, above everything, and his place on the page stays empty meanwhile.
 */
interface Trip {
  stage: 'leave' | 'between' | 'arrive';
  /** Seconds since this stage began, and the moment of the last frame. */
  time: number;
  last: number;
  to: number;
  onArrival?: () => void;
  /** Where he leaves from, and to which side the cut opens. */
  from: Spot;
  side: number;
  /** He can be seen: at the start, and at the end. */
  seen: boolean;
  sparked: Set<string>;
}
let trip: Trip | null = null;
export const teleporting = () => !!trip;

/** `whereIsHe` gives his place in the window: his feet, and one model unit in pixels. */
let whereIsHe: () => Spot | null = () => null;
/** Whether the pictures of the place he is in have arrived. */
let pageReady = () => true;
export const teleportFollows = (spot: typeof whereIsHe, isReady: typeof pageReady) => {
  whereIsHe = spot;
  pageReady = isReady;
};
const inWindow = (s: Spot | null): s is Spot => !!s && s.x > 0 && s.x < view.w && s.y > view.h * 0.08 && s.y < view.h * 1.04;
const place = (): Spot => {
  const spot = whereIsHe();
  return inWindow(spot) ? spot : { x: view.w / 2, y: view.h * 0.62, size: small() ? 60 : Math.min(120, view.h * 0.15) };
};

export function teleport(to: number, onArrival?: () => void) {
  if (trip) return;
  const from = place();
  trip = {
    stage: 'leave',
    time: 0,
    last: performance.now(),
    to,
    onArrival,
    from,
    side: from.x < view.w * 0.62 ? 1 : -1,
    seen: inWindow(whereIsHe()),
    sparked: new Set(),
  };
  stopAttack();
  presence.here = false;
}

function changePage(t: Trip) {
  goTo(t.to, false);
  t.onArrival?.();
}
const next = (t: Trip, stage: Trip['stage']) => {
  t.stage = stage;
  t.time = 0;
};
function finish() {
  trip = null;
  presence.here = true;
}

export function drawTeleport(time: number) {
  if (!trip) return;
  const t = trip;
  // Real time, so a slow machine does not make the journey longer.
  const now = performance.now();
  t.time += Math.min(0.09, (now - t.last) / 1000);
  t.last = now;
  try {
    ({ leave, between, arrive })[t.stage](t, time / 1000);
  } catch {
    // Whatever happens to the picture, the visitor still gets there.
    finish();
    if (t.stage === 'leave') changePage(t);
  }
}

const once = (t: Trip, what: string, act: () => void) => {
  if (t.sparked.has(what)) return;
  t.sparked.add(what);
  act();
};

/* ---------- the three stages ---------- */
function leave(trip: Trip, clock: number) {
  const { time: t, from: { x, y, size }, side, seen } = trip;
  const { w, h } = view;
  const cutX = x + side * size * 2.5;
  const cutY = y - size * 1.3;
  const grown = smooth(0.5, 0.82, t);
  if (t > 0.18) once(trip, 'cut', () => addSparks(cutX, cutY, 24, 460, '#D79BFF'));
  drawCut(cutX, cutY, size * 3, side, smooth(0.17, 0.26, t), 1 - smooth(0.32, 0.46, t));
  drawTear({
    x: mix(cutX, w / 2, grown),
    y: mix(cutY, h / 2, grown),
    r: mix(size * 2.4, Math.hypot(w, h) * 1.9, grown * grown),
    side,
    open: smooth(0.27, 0.4, t) * mix(1, 1.6, grown),
    clock,
    seed: 2,
  });

  const inside = smooth(0.36, 0.58, t);
  if (seen && t < 0.36) drawHim('draw', t < 0.15 ? (t / 0.15) * 5 : Math.min(15, 5 + (t - 0.15) * 48), { x, y, size }, side);
  else if (seen && inside < 1)
    drawHim('run', t * 24, { x: mix(x, cutX, inside), y: y - inside * size * 0.6, size }, side, 1 - 0.35 * inside, 1 - smooth(0.78, 1, inside));

  if (t < 0.84) return;
  changePage(trip);
  next(trip, 'between');
}

/** Behind the cover the new page takes its place. It stays closed a little longer while pictures are on their way. */
function between(trip: Trip, clock: number) {
  drawCover(clock, 1);
  if (trip.time <= 0.1 || (trip.time < 1.5 && !pageReady())) return;
  trip.seen = inWindow(whereIsHe());
  next(trip, 'arrive');
}

function arrive(trip: Trip, clock: number) {
  if (trip.time < 0.2) drawCover(clock, 1 - smooth(0, 0.2, trip.time));
  if (!trip.seen) {
    // His place is not in the window here, so the page is simply there.
    if (trip.time > 0.22) finish();
    return;
  }
  const t = trip.time - 0.1;
  const { x, y, size } = place();
  const cutX = x - size * 1.25;
  const cutY = y - size * 1.05;
  const r = size * 2.2;
  if (t > 0.04) once(trip, 'second cut', () => addSparks(cutX, cutY, 20, 420, '#D79BFF'));
  drawCut(cutX, cutY, r * 1.25, 1, smooth(0, 0.08, t), 1 - smooth(0.12, 0.24, t));
  drawTear({ x: cutX, y: cutY, r, side: 1, open: smooth(0.07, 0.2, t) * (1 - smooth(0.44, 0.62, t)), clock, seed: 4 });

  if (t > 0.15) {
    const out = smooth(0, 0.26, t - 0.15);
    const spot = { x: mix(cutX + size * 0.5, x, out), y: y - Math.sin(Math.PI * out) * size * 0.35, size };
    c.save();
    if (out < 0.85) onlyOutside(cutX, cutY, r * 3);
    if (out < 0.55) drawHim('run', (t - 0.15) * 26, spot, 1);
    else if (out < 1) drawHim('jump', 8 + ((out - 0.55) / 0.45) * 7.5, spot, 1);
    else {
      once(trip, 'landed', () => {
        land();
        addSparks(x, y, 12, 260, '#8FE4FF');
      });
      drawHim('idle', idleFrame(), { x, y, size }, 1);
    }
    c.restore();
  }
  if (t > 0.64) finish();
}

function drawHim(name: SheetName, frame: number, { x, y, size }: Spot, side: number, scale = 1, opacity = 1) {
  c.save();
  c.globalAlpha = opacity;
  c.translate(x, y);
  c.scale(side * scale, scale);
  if (!drawFrame(c, name, frame, size)) drawFrame(c, 'idle', idleFrame(), size);
  c.restore();
}

/* ---------- the cut and what is behind it ---------- */
/** A cut leans to the right. This is the direction from its middle to its upper end. */
const LEAN: Point = [Math.cos(-1.12), Math.sin(-1.12)];

/** The same number between 0 and 1 for the same `seed`. */
const chance = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Of him only what has passed the slit can be seen. */
function onlyOutside(x: number, y: number, far: number) {
  const [lx, ly] = LEAN;
  c.beginPath();
  c.moveTo(x + lx * far, y + ly * far);
  c.lineTo(x - lx * far, y - ly * far);
  c.lineTo(view.w + far, y - ly * far);
  c.lineTo(view.w + far, y + ly * far);
  c.closePath();
  c.clip();
}

/** The stroke of the blade: a white line, thin at both ends. `drawn` is how much of it is there. */
function drawCut(x: number, y: number, r: number, side: number, drawn: number, opacity: number) {
  if (drawn <= 0 || opacity <= 0) return;
  const dx = LEAN[0] * r * side;
  const dy = LEAN[1] * r;
  const [ax, ay] = [x + dx, y + dy];
  const [bx, by] = [mix(ax, x - dx, drawn), mix(ay, y - dy, drawn)];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [-(by - ay) / length, (bx - ax) / length];
  const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [width, colour, strength] of [[30, '#B06CFF', 0.18], [13, '#B06CFF', 0.45], [4.5, '#FFFFFF', 1]] as const) {
    c.globalAlpha = opacity * strength;
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(ax, ay);
    c.quadraticCurveTo(mx + nx * width, my + ny * width, bx, by);
    c.quadraticCurveTo(mx - nx * width, my - ny * width, ax, ay);
    c.fill();
  }
  c.restore();
}

interface Tear {
  x: number;
  y: number;
  /** Half its length. */
  r: number;
  side: number;
  /** 0 is a line, 1 is wide enough for him. */
  open: number;
  clock: number;
  seed: number;
}

/** Its outline: a slit with a ragged rim that never stands still. */
function outline({ x, y, r, side, open, clock, seed }: Tear): Point[] {
  const steps = 34;
  const [lx, ly] = LEAN;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const v = (i / steps) * 2 - 1;
    const belly = Math.max(0, 1 - v * v) ** 0.8;
    const spike = i % 7 === 3 ? 1.5 : i % 7 === 5 ? 0.8 : 1;
    const wide = r * 0.4 * open * belly * spike;
    const shiver = 0.035 * r * Math.min(1, open) * Math.sin(clock * 22 + i * 1.9) * belly;
    const at = (out: number): Point => [x + (v * r * lx - out * ly) * side, y + v * r * ly + out * lx];
    left.push(at(-(wide * (0.9 + 0.2 * chance(seed + i)) + shiver)));
    right.push(at(wide * (0.9 + 0.2 * chance(seed * 3 + i)) - shiver));
  }
  return [...left, ...right.reverse()];
}

function drawTear(tear: Tear) {
  const { x, y, r, open, clock } = tear;
  if (open < 0.004) return;
  const rim = outline(tear);
  const trace = () => {
    c.beginPath();
    rim.forEach(([px, py]) => c.lineTo(px, py));
    c.closePath();
  };
  c.save();
  c.save();
  trace();
  c.clip();
  drawBehind(x, y, Math.min(r, Math.hypot(view.w, view.h)), clock, 1);
  c.restore();

  trace();
  c.globalCompositeOperation = 'lighter';
  c.lineJoin = 'round';
  const thick = Math.min(1.7, 0.7 + r / 700);
  for (const [width, colour, strength] of [[26, '#7A3CFF', 0.2], [12, '#B06CFF', 0.45], [5, '#E9B8FF', 0.8], [2, '#FFFFFF', 1]] as const) {
    c.strokeStyle = colour;
    c.globalAlpha = strength * Math.min(1, open * 6);
    c.lineWidth = width * thick;
    c.stroke();
  }

  // Small lightning along the rim.
  const beat = Math.floor(clock * 30);
  c.strokeStyle = '#E9B8FF';
  c.lineWidth = 2;
  c.globalAlpha = 0.8 * Math.min(1, open * 4);
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    let [px, py] = rim[(i * 9 + beat * 3) % rim.length];
    const far = Math.hypot(px - x, py - y) || 1;
    const [dx, dy] = [(px - x) / far, (py - y) / far];
    c.moveTo(px, py);
    for (let k = 1; k < 4; k++) {
      px += (dx * 0.06 + (chance(i * 9 + k + beat) - 0.5) * 0.1) * r;
      py += (dy * 0.06 + (chance(i * 5 + k + beat) - 0.5) * 0.1) * r;
      c.lineTo(px, py);
    }
  }
  c.stroke();
  c.globalAlpha = 0.3 * Math.min(1, open * 2);
  c.drawImage(colourGlow('#A050FF'), x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
  c.restore();
}

/** The whole window filled with what lies between two pages. */
function drawCover(clock: number, opacity: number) {
  c.save();
  drawBehind(view.w / 2, view.h / 2, Math.hypot(view.w, view.h) * 0.6, clock, opacity);
  c.restore();
}

/** Violet depth with nine turning lines, and light that runs outwards. */
function drawBehind(x: number, y: number, r: number, clock: number, opacity: number) {
  const depth = c.createRadialGradient(x, y, 0, x, y, r);
  depth.addColorStop(0, '#4A1678');
  depth.addColorStop(0.55, '#241058');
  depth.addColorStop(1, '#130E40');
  c.globalAlpha = opacity;
  c.fillStyle = depth;
  c.fillRect(-20, -20, view.w + 40, view.h + 40);

  c.globalAlpha = opacity * 0.5;
  c.lineWidth = Math.max(1.6, r * 0.004);
  for (let i = 0; i < 9; i++) {
    c.strokeStyle = ['#FF7FB8', '#6FF0CC', '#8FE4FF'][i % 3];
    c.beginPath();
    for (let k = 0; k <= 30; k++) {
      const v = k / 30;
      const angle = i * 0.7 + v * 4.2 - clock * 3;
      const out = r * (0.1 + v * 0.95);
      c.lineTo(x + Math.cos(angle) * out, y + Math.sin(angle) * out);
    }
    c.stroke();
  }
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const v = (clock * 0.9 + i * 0.618) % 1;
    const angle = i * 2.4 + v * 1.6;
    const size = 2 + r * 0.012 * v;
    c.globalAlpha = opacity * Math.sin(Math.PI * v);
    c.drawImage(coldGlow, x + Math.cos(angle) * r * v - size, y + Math.sin(angle) * r * v - size, size * 2, size * 2);
  }
  c.globalCompositeOperation = 'source-over';
}

import { addSparks } from '../engine/effects';
import { coldGlow } from '../engine/images';
import { clamp, mix, type Point, smooth } from '../engine/maths';
import { goTo } from '../engine/scroll';
import { front as c, view } from '../engine/view';
import { presence } from '../shiba/shiba';

/**
 * For links to a part that is far away: a portal opens on the shiba and swallows him, fills the window,
 * and opens again where the link leads.
 */
interface Trip {
  stage: 'in' | 'between' | 'out';
  /** Seconds since this stage began. */
  time: number;
  to: number;
  arrive?: () => void;
  /** Where the portal opens. */
  at: Point;
  sparked: boolean;
}
let trip: Trip | null = null;
export const teleporting = () => !!trip;

/** `whereIsHe` gives the shiba's place in the window, here and later at the other end. */
let whereIsHe: () => Point | null = () => null;
export const teleportFollows = (f: typeof whereIsHe) => {
  whereIsHe = f;
};

function portalPlace(): Point {
  const p = whereIsHe();
  if (p && p[0] > 0 && p[0] < view.w && p[1] > 0 && p[1] < view.h) return p;
  return [view.w / 2, view.h / 2];
}

export function teleport(to: number, arrive?: () => void) {
  if (trip) return;
  trip = { stage: 'in', time: 0, to, arrive, at: portalPlace(), sparked: false };
}

const next = (t: Trip, stage: Trip['stage']) => {
  t.stage = stage;
  t.time = 0;
};

export function drawTeleport(dt: number, time: number) {
  if (!trip) return;
  const { w, h } = view;
  const whole = Math.hypot(w, h) * 1.02;
  const round = Math.min(w, h) * 0.19;
  trip.time += Math.min(dt, 0.034);
  const t = trip.time;
  const [x, y] = trip.at;

  if (trip.stage === 'in') {
    const opened = smooth(0, 0.32, t);
    const filled = Math.pow(smooth(0.5, 0.92, t), 1.6);
    presence.size = 1 - smooth(0.34, 0.52, t);
    const r = mix(round * opened * (1 + 0.05 * Math.sin(time / 60)), whole, filled);
    portal(mix(x, w / 2, filled), mix(y, h / 2, filled), r, time);
    if (t > 0.96) {
      goTo(trip.to, false);
      trip.arrive?.();
      next(trip, 'between');
    }
    return;
  }
  if (trip.stage === 'between') {
    portal(w / 2, h / 2, whole, time);
    if (t > 0.16) {
      trip.at = portalPlace();
      next(trip, 'out');
    }
    return;
  }

  // A hole grows in the portal, and he comes out of a smaller one.
  const open = Math.pow(smooth(0, 0.55, t), 1.3);
  const r = whole * open * 1.1;
  c.save();
  c.beginPath();
  c.rect(-10, -10, w + 20, h + 20);
  if (r > 1) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, Math.PI * 2, true);
  }
  c.clip();
  portal(w / 2, h / 2, whole, time);
  c.restore();
  if (r > 1 && open < 1) rim(x, y, r, 6, 30);
  portal(x, y, round * smooth(0.12, 0.3, t) * (1 - smooth(0.55, 0.8, t)), time);

  const out = clamp((t - 0.34) / 0.42);
  // He grows a little too large and settles.
  presence.size = out >= 1 ? 1 : out <= 0 ? 0 : 1 + 2.7 * Math.pow(out - 1, 3) + 1.7 * Math.pow(out - 1, 2);
  if (out > 0 && !trip.sparked) {
    trip.sparked = true;
    addSparks(x, y, 26, 420, '#8FE4FF');
    addSparks(x, y, 14, 300, '#FF9FC4');
  }
  if (t > 0.82) {
    presence.size = 1;
    trip = null;
  }
}

function portal(x: number, y: number, r: number, time: number) {
  if (r < 1) return;
  const t = time / 1000;
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.clip();
  const fill = c.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, '#FFFFFF');
  fill.addColorStop(0.1, '#BFF0FF');
  fill.addColorStop(0.32, '#7B6CF0');
  fill.addColorStop(0.7, '#322CA0');
  fill.addColorStop(1, '#17124A');
  c.fillStyle = fill;
  c.fillRect(x - r, y - r, r * 2, r * 2);

  // Nine arms that turn, and light that runs outwards.
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  c.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++) {
    c.strokeStyle = ['#8FE4FF', '#FF9FC4', '#B08CFF'][i % 3];
    c.lineWidth = r * (0.012 + 0.02 * (i % 3));
    c.beginPath();
    for (let k = 0; k <= 48; k++) {
      const out = k / 48;
      const angle = i * 0.698 + out * 4.4 - t * (5 + (i % 2));
      c.lineTo(x + Math.cos(angle) * r * out, y + Math.sin(angle) * r * out);
    }
    c.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const out = (t * 1.3 + i * 0.618) % 1;
    const angle = i * 2.4 + out * 2 - t;
    const far = r * out * out;
    const size = 3 + r * 0.018 * out;
    c.globalAlpha = out;
    c.drawImage(coldGlow, x + Math.cos(angle) * far - size, y + Math.sin(angle) * far - size, size * 2, size * 2);
  }
  c.restore();
  rim(x, y, r, Math.min(7, 2 + r * 0.03), 26);
}

function rim(x: number, y: number, r: number, width: number, blur: number) {
  c.save();
  c.strokeStyle = '#EAFBFF';
  c.shadowColor = '#8FE4FF';
  c.shadowBlur = blur;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.stroke();
  c.restore();
}

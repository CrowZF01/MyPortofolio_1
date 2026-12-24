import { PROJECTS } from '../../content/projects';
import { drawSmallFlames } from '../../engine/flames';
import { colourGlow, warmGlow } from '../../engine/images';
import { mix, type Point, still } from '../../engine/maths';
import { drawThing, type Thing, thingReady } from '../../engine/things';
import { onResize, small, view } from '../../engine/view';
import { WEAPONS } from '../../shiba/weapons';
import { hallSpot } from '../hall';

/** The room itself: a rack with a weapon for every project, a forge, and all that stands around. */

/** One niche for every project. The one after them is for what is still to come. */
const ROOM = PROJECTS.length;
/** Weapons next to each other. The next ones hang in a row below, so the wall never gets longer. */
const ROW = 4;

interface Plan {
  phone: boolean;
  wide: boolean;
  /** Where the floor is, and one model unit in pixels: of the shiba, and of the rack. */
  floor: number;
  unit: number;
  rack: number;
  /** The width of a niche with the space around it, and for each one its middle and the line it stands on. */
  gap: number;
  niches: Point[];
  /** Where each weapon hangs, and the size of all of them. */
  hooks: Point[];
  size: number;
}
let plan: Plan | null = null;
let art: HTMLCanvasElement | null = null;
let drawn = -1;
onResize(() => {
  plan = null;
});

/** All measures of the workshop. Worked out again when the window changes. */
export function workshop(): Plan {
  if (plan) return plan;
  const { w } = view;
  const phone = small();
  const wide = w > 1240;
  const { y: floor, size: unit } = hallSpot();
  const left = w * (phone ? 0.03 : wide ? 0.125 : 0.02);
  const right = w * (phone ? 0.97 : wide ? 0.655 : 0.63);
  const count = wide ? ROOM + 1 : ROOM;
  // Above the names of the weapons and under the menu there is this much room.
  const bottom = floor - unit * 2.28;
  const inRows = (rows: number) => {
    const inOne = Math.ceil(count / rows);
    return { rows, inOne, rack: Math.min((right - left) / inOne / 2.42, ((bottom - 96) / rows - NAME) / 4.3) };
  };
  let wall = inRows(Math.ceil(count / ROW));
  // A low window has no room for a second row.
  if (wall.rack < 28) wall = inRows(1);
  const { inOne } = wall;
  const rack = phone ? Math.min((right - left) / count / 1.25, unit * 0.62) : wall.rack;
  const gap = phone ? (right - left) / count : Math.min((right - left) / inOne, Math.max(rack * 3.3, 158));
  const niches = Array.from({ length: count }, (_, i): Point => {
    if (phone) return [left + gap * (i + 0.5), floor - 2];
    const row = Math.floor(i / inOne);
    const here = Math.min(inOne, count - row * inOne);
    return [(left + right) / 2 + gap * ((i % inOne) - (here - 1) / 2), bottom - (wall.rows - 1 - row) * (rack * 4.3 + NAME)];
  });
  const grip = rack * (phone ? 0.85 : 1.32);
  drawn = -1;
  return (plan = {
    phone,
    wide,
    floor,
    unit,
    rack,
    gap,
    niches,
    hooks: PROJECTS.map((_, i): Point => [niches[i][0], niches[i][1] - grip]),
    size: rack * (phone ? 1 : 0.92),
  });
}

/** Room for a name of two lines under a niche. */
const NAME = 40;

const FURNITURE: Thing[] = [
  'ws-niche', 'ws-empty', 'ws-forge', 'ws-anvil', 'ws-bench', 'ws-barrel', 'ws-grind', 'ws-banner', 'ws-lamp', 'ws-floor',
];

/** Everything that never moves is drawn once, and again when another picture has arrived. */
function furniture(p: Plan) {
  const here = FURNITURE.filter(thingReady).length;
  if (art && here === drawn) return art;
  drawn = here;
  art ??= document.createElement('canvas');
  const { w, h, worldDensity } = view;
  art.width = w * worldDensity;
  art.height = h * worldDensity;
  const a = art.getContext('2d')!;
  a.setTransform(worldDensity, 0, 0, worldDensity, 0, 0);
  const put = (name: Thing, x: number, y: number, unit: number) => drawThing(a, name, x, y, unit);

  if (!p.phone) {
    // The wall is a little darker behind the rack.
    const shade = a.createLinearGradient(0, 0, w * 0.72, 0);
    shade.addColorStop(0, 'rgba(30,24,104,.62)');
    shade.addColorStop(0.75, 'rgba(30,24,104,.5)');
    shade.addColorStop(1, 'rgba(30,24,104,0)');
    a.fillStyle = shade;
    a.fillRect(0, 0, w * 0.72, p.floor);
  }
  const slab = 8 * p.unit * 0.8;
  for (let x = -((w * 0.13) % slab); x < w; x += slab) put('ws-floor', x + slab / 2, p.floor - p.unit * 0.02, p.unit * 0.8);
  if (p.phone) return art;

  p.niches.forEach(([x, base], i) => put(i < ROOM ? 'ws-niche' : 'ws-empty', x, base, p.rack));
  const top = p.niches[0][1] - p.rack * 4.3;
  if (top > 190) p.niches.forEach(([x, base], i) => base === p.niches[0][1] && i % 2 && put('ws-lamp', x - p.gap / 2, top - p.rack * 0.05, p.rack * 0.62));
  if (p.wide) put('ws-forge', w * 0.045, p.floor + p.unit * 0.02, p.unit * 0.86);
  put('ws-anvil', w * (p.wide ? 0.6 : 0.5), p.floor, p.unit * 0.62);
  put('ws-grind', w * (p.wide ? 0.255 : 0.17), p.floor, p.unit * 0.6);
  put('ws-barrel', w * 0.69, p.floor, p.unit * 0.8);
  put('ws-bench', w * 0.83, p.floor, p.unit * 0.92);
  put('ws-barrel', w * 0.965, p.floor, p.unit * 0.7);
  if (h > 760) put('ws-banner', w * 0.978, p.floor - p.unit * 2.1, p.unit * 1.05);
  return art;
}

/** How brightly each niche is lit. */
const lit = PROJECTS.map(() => 0);

interface Scene {
  /** How much of it the next place has not taken over yet, 0 to 1. */
  opacity: number;
  /** How far the page has pushed it up at the end, 0 or less. */
  shift: number;
  wanted: number;
  /** The weapon the visitor points at, or -1. */
  pointed: number;
  /** Weapons that are not on their hook now. */
  away: (i: number) => boolean;
  /** The wanted weapon trembles while he is on his way. */
  busy: boolean;
}

export function drawWorkshop(c: CanvasRenderingContext2D, time: number, { opacity, shift, wanted, pointed, away, busy }: Scene) {
  const p = workshop();
  c.save();
  c.globalAlpha = opacity;
  c.drawImage(furniture(p), 0, shift, view.w, view.h);
  c.translate(0, shift);

  c.globalCompositeOperation = 'lighter';
  PROJECTS.forEach(({ weapon }, i) => {
    lit[i] = mix(lit[i], i === wanted ? 1 : i === pointed ? 0.8 : 0.22, still ? 1 : 0.14);
    const r = p.rack * 1.5;
    c.globalAlpha = opacity * lit[i] * 0.8;
    c.drawImage(colourGlow(WEAPONS[weapon].colour), p.niches[i][0] - r, p.niches[i][1] - p.rack * (p.phone ? 1.3 : 2.1) - r * 1.35, r * 2, r * 2.7);
  });
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = opacity;
  PROJECTS.forEach(({ weapon }, i) => {
    if (weapon === 'sword' || away(i)) return;
    c.save();
    c.translate(...p.hooks[i]);
    if (busy && i === wanted) c.rotate(Math.sin(time / 40) * 0.03);
    drawThing(c, `w-${weapon}`, 0, 0, p.size);
    c.restore();
  });

  if (p.wide) {
    const x = view.w * 0.045;
    const y = p.floor - p.unit * 0.36;
    const flicker = still ? 1 : 0.8 + 0.2 * Math.sin(time / 110) * Math.sin(time / 170);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = opacity * 0.5 * flicker;
    c.drawImage(warmGlow, x - p.unit * 3.4, y - p.unit * 3.6, p.unit * 6.8, p.unit * 6.4);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = opacity * 0.95;
    drawSmallFlames(c, x, y, p.unit * 0.62, time / 1000, still);
  }
  c.restore();
}

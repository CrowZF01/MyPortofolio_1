import { SKILLS } from '../../content/skills';
import { hint } from '../../engine/butterfly';
import { ease, mix, smooth, still } from '../../engine/maths';
import { pointer } from '../../engine/pointer';
import { bottomOf, progress, topOf, track } from '../../engine/scroll';
import { small, view, world as c } from '../../engine/view';
import { attack, isAttacking } from '../../shiba/shiba';
import { headingTo, leaping } from '../../shiba/travel';
import { detailsOpen } from '../projects/details';
import { drawCloudSea, drawDial, drawFallingPetals, violetClouds } from './around';
import { boxOpen, describe, holdRing, onRing, ringArea, setBox } from './box';
import { BRANCHES } from './branches';
import { dragRing, drawRing, forgetIsles, isleAt, releaseRing, ringAngle } from './ring';
import { drawTree, loadWorlds, switched, treeBox, treeSpot } from './tree';

/**
 * The world tree on the left, and on the right a ring of isles with a box under it. A branch of the tree, an isle,
 * a turn of the ring, the arrows and the arrow keys all do the same: they bring one skill to the front.
 */
const section = document.querySelector<HTMLElement>('#room')!;
track(section);
const COUNT = SKILLS.length;

section.querySelector('#wl')!.innerHTML = SKILLS.map((s, i) => {
  const [x, y] = BRANCHES[i][BRANCHES[i].length - 1];
  return `
  <button type="button" class="wn" style="left:${x * 100}%;top:${y * 100}%;--c:${s.colour}">
    <b>${s.name}</b><small>${s.tools.join(', ')}</small>
  </button>`;
}).join('');
const worlds = [...section.querySelectorAll('.wn')];

/* ---------- which skills are lit ---------- */
/** In the order they were lit. The last one is in front and described in the box. */
let lit: number[] = [];
let front = 0;
/** Scrolling lights the branches one after another, until the first click. From then on only clicks count. */
let clicked = false;
let reached = -1;

function light(next: number[]) {
  SKILLS.forEach((_, i) => {
    if (next.includes(i) !== lit.includes(i)) switched(i);
  });
  lit = next;
  if (lit.length) front = lit[lit.length - 1];
  describe(lit.length ? front : undefined);
  worlds.forEach((w, i) => w.setAttribute('aria-pressed', String(lit.includes(i))));
}

const inFront = (i: number) => lit[lit.length - 1] === i;

function bringToFront(i: number) {
  clicked = true;
  if (!inFront(i)) light([...lit.filter((k) => k !== i), i]);
}
/** The next skill around the ring, or the one before it. */
const step = (way: number) => bringToFront(lit.length ? (front + way + COUNT) % COUNT : front);

function showBox(open: boolean) {
  if (open && !lit.length) bringToFront(front);
  setBox(open);
}

worlds.forEach((w, i) =>
  w.addEventListener('click', () => {
    clicked = true;
    if (inFront(i)) light(lit.filter((k) => k !== i));
    else bringToFront(i);
  }),
);
section.querySelector('#more')!.addEventListener('click', () => showBox(!boxOpen()));
section.querySelector('#pv')!.addEventListener('click', () => step(-1));
section.querySelector('#nv')!.addEventListener('click', () => step(1));

/* ---------- turning the ring ---------- */
/** This is the part on screen. */
let here = false;
const active = () => here && !detailsOpen();
const on = (e: Event, selector: string) => e.target instanceof Element && !!e.target.closest(selector);

/** A finger or the mouse is down on the ring, or on a phone on the box. */
interface Grip { id: number; x: number; y: number; lastX: number; lastTime: number; speed: number; angle: number; phone: boolean }
let grip: Grip | null = null;
/** It has moved sideways far enough to be a turn and not a click. */
let turning = false;

addEventListener(
  'pointerdown',
  (e) => {
    turning = false;
    if (!active() || e.button > 0) return;
    const phone = small();
    const free = !on(e, 'button, a, .sp') && (onRing(e.clientX, e.clientY) || isleAt(e.clientX, e.clientY) !== undefined);
    if (phone ? !on(e, '#wp') : !free) return;
    grip = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      speed: 0,
      angle: ringAngle(),
      phone,
    };
  },
  { passive: true },
);

addEventListener(
  'pointermove',
  (e) => {
    if (!grip || e.pointerId !== grip.id) return;
    const dx = e.clientX - grip.x;
    if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - grip.y)) turning = true;
    if (!turning) return;
    const now = performance.now();
    grip.speed = mix(grip.speed, (e.clientX - grip.lastX) / Math.max(8, now - grip.lastTime), 0.5);
    grip.lastX = e.clientX;
    grip.lastTime = now;
    if (grip.phone) return;
    dragRing(grip.angle, dx);
    holdRing(true);
  },
  { passive: true },
);

function letGo(e: PointerEvent) {
  if (!grip || e.pointerId !== grip.id) return;
  const { lastX, x, lastTime, speed, angle, phone } = grip;
  grip = null;
  const dx = lastX - x;
  if (phone) {
    if (turning && e.type !== 'pointercancel' && Math.abs(dx) > 46) step(dx < 0 ? 1 : -1);
    return;
  }
  holdRing(false);
  const nearest = releaseRing(angle, dx, performance.now() - lastTime > 90 ? 0 : speed);
  if (turning) bringToFront(nearest);
}
addEventListener('pointerup', letGo);
addEventListener('pointercancel', letGo);

// The click that ends a turn is not a click.
addEventListener(
  'click',
  (e) => {
    if (turning && on(e, '#room')) {
      e.stopPropagation();
      e.preventDefault();
    }
    turning = false;
  },
  true,
);

// An isle comes to the front and opens the box. The one in front opens or closes it.
section.addEventListener('click', (e) => {
  if (small() || on(e, 'button, a, .sp')) return;
  const i = isleAt(e.clientX, e.clientY);
  if (i === undefined) return;
  if (inFront(i)) return showBox(!boxOpen());
  bringToFront(i);
  showBox(true);
});

addEventListener('keydown', (e) => {
  if (!active() || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'Escape' && boxOpen()) setBox(false);
});

/** Says beside the butterfly what a click or a drag would do. */
function hintAtRing() {
  if (!pointer.inside || !here) return;
  const holding = turning && !!grip;
  if (pointer.onControl && !holding) return;
  const i = holding ? undefined : isleAt(pointer.x, pointer.y);
  if (i !== undefined) hint.text = !inFront(i) ? SKILLS[i].name : boxOpen() ? 'Close' : 'See what I made';
  else if (holding || onRing(pointer.x, pointer.y)) hint.text = 'Drag to turn';
}

/* ---------- every frame ---------- */
/** `onScreen` is true while this is the part on screen. */
export function updateSkills(dt: number, time: number, onScreen: boolean) {
  here = onScreen;
  if (!here && boxOpen()) setBox(false);
  const top = topOf(section);
  if (top < view.h * 3) loadWorlds();
  if (top >= view.h * 1.2 || bottomOf(section) <= 0) return;
  const now = Math.min(COUNT - 1, Math.floor(progress(section) * COUNT));
  if (now !== reached) {
    const first = reached < 0;
    reached = now;
    if (!clicked) {
      light(SKILLS.map((_, i) => i).slice(0, now + 1));
      if (!first && top <= 0 && !still && !isAttacking() && !leaping()) attack();
    }
  }
  drawTree(dt, time, lit);
}

/** Where this part is held in the window, or where it is on its way in or out. */
const heldTop = () => {
  const top = topOf(section);
  return top > 0 ? top : Math.min(0, bottomOf(section) - view.h);
};

/** How strongly each skill shines, 0 to 1. */
const shine = SKILLS.map(() => 0);

/** Everything behind the tree and the box. `left` is how much of it the next place has not taken over yet. */
export function drawSkillsWorld(dt: number, time: number, left: number) {
  forgetIsles();
  const opacity = smooth(view.h * 0.95, view.h * 0.3, topOf(section)) * left;
  if (opacity < 0.01) return;
  const t = time / 1000;
  const top = heldTop();
  const box = treeBox();
  const tree = { ...box, y: top + box.y };
  SKILLS.forEach((_, i) => (shine[i] = mix(shine[i], lit.includes(i) ? 1 : 0, still ? 1 : ease(dt, 3.4))));
  c.save();
  drawDial(tree.x + tree.size * 0.5, tree.y + tree.size * 0.42, tree.size * 0.53, t, opacity, shine);
  if (!small()) {
    drawRing({ dt, t, opacity, area: ringArea(top), tree, clouds: violetClouds(), front, lit: shine });
    hintAtRing();
  }
  drawCloudSea(dt, top, opacity);
  drawFallingPetals(dt, opacity);
  c.restore();
}

/** This part fills more of the window than the one before it. */
export const inSkills = () => topOf(section) <= view.h * 0.6;

/** How much its sky has taken over from the hall, 0 to 1. */
export const skillsArrived = () => smooth(view.h * 0.9, view.h * 0.25, topOf(section));

/** Whether the shiba should be here. A little slack keeps him from hopping back and forth on the border. */
export const skillsWantShiba = () => topOf(section) < view.h * (headingTo() >= 1 ? 0.48 : 0.42);

/** While the tree is held in the window he stands still, and leaves with it. */
export const skillsSpot = () => treeSpot(heldTop());

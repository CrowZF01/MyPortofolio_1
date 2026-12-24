import { PROJECTS } from '../../content/projects';
import { addSparks } from '../../engine/effects';
import { clamp, ease, mix, still } from '../../engine/maths';
import { bottomOf, topOf, track } from '../../engine/scroll';
import { small, view } from '../../engine/view';
import { arm } from '../../shiba/sheets';
import type { Pose, Spot } from '../../shiba/shiba';
import { streak, WEAPONS } from '../../shiba/weapons';
import { floor, hallSpot } from '../hall';
import { drawFlying, isAway, isBusy, putBack, tidyUp, work } from './work';
import { drawWorkshop, workshop } from './workshop';

/** A workshop with a weapon on the wall for every project. The scroll or a click says which one is wanted. */
const section = document.querySelector<HTMLElement>('#arm')!;
const strip = section.querySelector<HTMLElement>('#track')!;
const rack = section.querySelector<HTMLElement>('#rack')!;
const tabs = section.querySelector<HTMLElement>('#tabs')!;
const COUNT = PROJECTS.length;

const picture = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`;
const colour = (i: number) => WEAPONS[PROJECTS[i].weapon].colour;

strip.innerHTML = PROJECTS.map(
  (p, i) => `
  <article class="pj" style="--c:${colour(i)}">
    <button type="button" class="sh" data-project="${i}" aria-label="Open details of ${p.name}">
      <img src="${picture(p.cover)}" alt="${p.name}" width="1520" height="950" fetchpriority="low" />
    </button>
    <div class="tx">
      <h3>${p.name}</h3>
      <p class="ln">${p.line}</p>
      <p class="rs"><b>${p.result}</b><span>${p.resultText}</span></p>
      <div class="row">
        <button type="button" class="btn p" data-project="${i}">See details</button>
        <a class="btn" href="${p.links[0].url}">${p.links[0].text}</a>
      </div>
    </div>
  </article>`,
).join('');
// The names under the weapons on a wide window, and a row of names on a phone.
rack.innerHTML = `${PROJECTS.map(
  (p, i) => `<button type="button" class="wk" data-tab="${i}" style="--c:${colour(i)}"><b>${p.name}</b></button>`,
).join('')}<span class="wk no2"><b>More to come</b></span>`;
tabs.innerHTML = `${PROJECTS.map((p, i) => `<button type="button" data-tab="${i}">${p.name}</button>`).join('')}<span>More to come</span>`;

const cards = [...strip.children] as HTMLElement[];
const niches = [...rack.children] as HTMLElement[];
const buttons = [...tabs.querySelectorAll('button')];
track(section);

/** The place on the page where a project is wanted. */
export const placeOf = (i: number) => section.offsetTop + ((section.offsetHeight - view.h) * (i + 0.5)) / COUNT;

/** The shiba has landed and the opening is over. */
export const pastOpening = () => topOf(section) <= view.h * 0.98;

/* ---------- which project is wanted ---------- */
let wanted = 0;
let marked = -1;

/** Read from the real scroll position, so he starts at once. A little slack keeps the border between two quiet. */
function choose() {
  const at = clamp((scrollY - section.offsetTop) / Math.max(1, section.offsetHeight - view.h)) * COUNT;
  if (Math.abs(at - (wanted + 0.5)) > 0.56) wanted = clamp(Math.floor(at), 0, COUNT - 1);
  if (wanted === marked) return;
  marked = wanted;
  for (const list of [buttons, niches.slice(0, COUNT)]) list.forEach((b, i) => b.setAttribute('aria-current', String(i === wanted)));
  const b = buttons[wanted];
  tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
}

/* ---------- the page of each project ---------- */
let shown = -1;
const leaving = new Map<HTMLElement, number>();

/** The old card drops away, and the new one is cut into the air. */
function show(i: number) {
  if (shown === i) return;
  if (shown >= 0) {
    const old = cards[shown];
    old.classList.remove('on');
    old.classList.add('off');
    leaving.set(old, window.setTimeout(() => old.classList.remove('off'), 150));
  }
  shown = i;
  if (i < 0) return;
  const card = cards[i];
  clearTimeout(leaving.get(card));
  card.classList.remove('off');
  card.classList.add('on');
  if (still || near <= 0.6) return;
  const b = card.getBoundingClientRect();
  const y = b.top + b.height * 0.47;
  streak(0.36, b.left - b.width * 0.25, y, b.width * 1.6, colour(i));
  addSparks(b.left + 10, y, 18, 420, colour(i));
}

/* ---------- the room ---------- */
/** 0 to 1: how far the workshop has come up. */
let near = 0;
/** How far the page has pushed it up at the end, 0 or less. */
const shift = () => Math.min(0, bottomOf(section) - view.h);

let laidOut: ReturnType<typeof workshop> | null = null;
/** Puts the names under their weapons, and him before the right one, when the window has changed. */
function layOut() {
  const p = workshop();
  if (p === laidOut) return;
  laidOut = p;
  niches.forEach((e, i) => {
    e.hidden = p.phone || i >= p.niches;
    e.style.left = `${p.left + p.gap * i}px`;
    e.style.width = `${p.gap}px`;
    e.style.top = `${p.base - p.rack * 4.25}px`;
    e.style.height = `${p.rack * 4.25 + 34}px`;
  });
  if (floor.x) floor.x = p.at[wanted];
}

/** How far the hall has moved sideways. It follows him a little, and slowly. */
let camera = 120;
export const hallCamera = () => camera;
export const hallVeil = () => (pastOpening() ? near : 0);

/** `opening` is how far the opening has been scrolled while it is on screen, and undefined after it. */
export function updateProjects(dt: number, opening?: number) {
  layOut();
  choose();
  const top = topOf(section);
  if (opening !== undefined) {
    near = 0;
    camera = 120;
    tidyUp();
    if (opening < 0.5) floor.x = 0;
  } else {
    near = clamp(1 - top / (view.h * 0.7));
    const towards = 120 + 30 * clamp(1 - top / view.h) + wanted * 9;
    camera = still ? towards : mix(camera, towards, ease(dt, 2.6));
  }
  // The weapon that is wanted, and its neighbours, a while before they are needed.
  if (top < view.h * 3 && bottomOf(section) > 0)
    PROJECTS.forEach((p, i) => {
      if (Math.abs(i - wanted) < 2) arm(p.weapon);
    });
}

/** `opacity` lets it melt into the next place, together with the hall. */
export function drawProjects(time: number, opacity: number) {
  if (opacity <= 0.003 || near <= 0.002) return;
  const pointed = small() ? -1 : niches.findIndex((n) => n.matches(':hover'));
  drawWorkshop(time, { near, opacity, shift: shift(), wanted, pointed, away: isAway, busy: isBusy() });
}

/** The weapon on its way back to the wall. */
export const drawReturning = (dt: number) => drawFlying(dt, shift());

/* ---------- the shiba ---------- */
export function projectsSpot(): Spot {
  const { x, y, size } = hallSpot();
  return { x, y: y + shift(), size: mix(size, workshop().unit, near) };
}

/** What he does while this is his place. */
export function atWork(dt: number, last: Spot): Pose {
  const { x, y, size } = hallSpot();
  return work(dt, { wanted, near, spot: { x, y: y + shift(), size }, last, shown, show });
}
/** He is somewhere else now. */
export const leaveWork = (last: Spot) => putBack(last);
/** He is gone at once, so the weapon is simply back on its hook. */
export const quitWork = tidyUp;

/** The ferns he landed between sink away as the workshop comes up. */
export const fernsLeft = () => clamp(topOf(section) / (view.h * 0.4) - 1.5);

import { PROJECTS } from '../../content/projects';
import { address } from '../../engine/address';
import { addSparks } from '../../engine/effects';
import { clamp, ease, mix, smooth, still } from '../../engine/maths';
import { bottomOf, topOf } from '../../engine/scroll';
import { small, view } from '../../engine/view';
import { arm, armFully, disarm } from '../../shiba/sheets';
import type { Pose, Spot } from '../../shiba/shiba';
import { streak, WEAPONS } from '../../shiba/weapons';
import { drawHall, floor, hallSpot, LANDED, roomBelow } from '../hall';
import { drawFlying, isAway, isBusy, putBack, tidyUp, work } from './work';
import { drawWorkshop, workshop } from './workshop';

/** A workshop with a weapon on the wall for every project. The scroll or a click says which one is wanted. */
const section = document.querySelector<HTMLElement>('#arm')!;
const strip = section.querySelector<HTMLElement>('#track')!;
const rack = section.querySelector<HTMLElement>('#rack')!;
const tabs = section.querySelector<HTMLElement>('#tabs')!;
const COUNT = PROJECTS.length;

const colour = (i: number) => WEAPONS[PROJECTS[i].weapon].colour;

strip.innerHTML = PROJECTS.map(
  (p, i) => `
  <article class="pj" style="--c:${colour(i)}">
    <button type="button" class="sh" data-project="${i}" aria-label="Open details of ${p.name}">
      <img src="${address(p.cover)}" alt="${p.name}" width="1520" height="950" loading="lazy" />
    </button>
    <div class="tx">
      <h3>${p.name}</h3>
      <p class="ln">${p.line}</p>
      <p class="rs"><b>${p.result}</b><span>${p.resultText}</span></p>
      <div class="row">
        <button type="button" class="btn p" data-project="${i}">See details</button>
        ${p.links[0] ? `<a class="btn" href="${p.links[0].url}">${p.links[0].text}</a>` : ''}
      </div>
      ${p.note ? `<small class="note">${p.note}</small>` : ''}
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

/** The place on the page where a project is wanted. */
export const placeOf = (i: number) => section.offsetTop + ((section.offsetHeight - view.h) * (i + 0.5)) / COUNT;

/** The shiba has landed, and the opening is over. */
export const pastOpening = () => roomBelow() <= LANDED;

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
  if (still) return;
  const b = card.getBoundingClientRect();
  const y = b.top + b.height * 0.47;
  streak(0.36, b.left - b.width * 0.25, y, b.width * 1.6, colour(i));
  addSparks(b.left + 10, y, 18, 420, colour(i));
}

/* ---------- the room ---------- */
/** How far the page has pushed the workshop up at the end, 0 or less. */
const pushed = () => Math.min(0, bottomOf(section) - view.h);
/** How far it is from its place, on its way in or out. */
const shift = () => roomBelow() * view.h + pushed();

let laidOut: ReturnType<typeof workshop> | null = null;
/** Puts the names under their weapons, and him before the right one, when the window has changed. */
function layOut() {
  const p = workshop();
  if (p === laidOut) return;
  laidOut = p;
  niches.forEach((e, i) => {
    e.hidden = p.phone || i >= p.niches.length;
    if (e.hidden) return;
    const [x, base] = p.niches[i];
    e.style.left = `${x - p.gap / 2}px`;
    e.style.width = `${p.gap}px`;
    e.style.top = `${base - p.rack * 4.25}px`;
    e.style.height = `${p.rack * 4.25}px`;
  });
  if (floor.x) floor.x = p.hooks[wanted][0];
}

/** How far the hall has moved sideways. It follows him a little, and slowly. */
let camera = 120;
/** Seconds that the wanted project has been on show. */
let looking = 0;
let named = -1;

/** `opening` is how far the opening has been scrolled while it is on screen, and undefined after it. */
export function updateProjects(dt: number, opening?: number) {
  layOut();
  choose();
  const top = topOf(section);
  if (opening !== undefined) {
    camera = 120;
    tidyUp();
    show(-1);
    if (opening < 0.5) floor.x = 0;
  } else {
    const towards = 150 + wanted * 9;
    camera = still ? towards : mix(camera, towards, ease(dt, 2.6));
  }
  // The names come when the room is almost in place, because the page and the picture do not move up at quite the same moment.
  const names = smooth(0.3, 0.05, roomBelow());
  if (names !== named) rack.style.opacity = tabs.style.opacity = String((named = names));
  // The weapon that is wanted and the next one, a while before they are needed. Those further away are let go again.
  looking = shown === wanted ? looking + dt : 0;
  if (isBusy()) return;
  const here = top < view.h * 3 && bottomOf(section) > -view.h;
  PROJECTS.forEach(({ weapon }, i) => {
    if (here && (i === wanted || i === wanted + 1)) arm(weapon);
    else if ((!here || Math.abs(i - wanted) > 1) && !isAway(i)) disarm(weapon);
  });
  if (here && looking > 3) armFully(PROJECTS[wanted].weapon);
}

/** `opacity` lets it melt into the next place. */
export function drawProjects(time: number, opacity: number) {
  const pointed = small() ? -1 : niches.findIndex((n) => n.matches(':hover'));
  drawHall(time, camera, opacity, (c, alpha) =>
    drawWorkshop(c, time, { opacity: alpha, shift: pushed(), wanted, pointed, away: isAway, busy: isBusy() }),
  );
}

/** The room fills the whole window. */
export const onlyRoom = () => roomBelow() <= 0 && bottomOf(section) > view.h;

/** The weapon on its way back to the wall. */
export const drawReturning = (dt: number) => drawFlying(dt, shift());

/* ---------- the shiba ---------- */
export function projectsSpot(): Spot {
  const { x, y, size } = hallSpot();
  return { x, y: y + shift(), size };
}

/** What he does while this is his place. */
export function atWork(dt: number, last: Spot): Pose {
  const { x, y, size } = hallSpot();
  return work(dt, { wanted, spot: { x, y: y + shift(), size }, last, shown, show });
}
/** He is somewhere else now. */
export const leaveWork = (last: Spot) => putBack(last);
/** He is gone at once, so the weapon is simply back on its hook. */
export const quitWork = tidyUp;

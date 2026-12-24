import { PROJECTS } from '../../content/projects';
import { clamp, smooth, still } from '../../engine/maths';
import { bottomOf, progress, topOf, track } from '../../engine/scroll';
import { view } from '../../engine/view';
import { arm } from '../../shiba/sheets';
import { attack, hasJustAttacked, isAttacking, type Spot } from '../../shiba/shiba';
import { headingTo, leaping } from '../../shiba/travel';
import { hallSpot } from '../hall';

/** The shiba stands still in the middle of the hall while the projects go by behind him. */
const section = document.querySelector<HTMLElement>('#arm')!;
const strip = section.querySelector<HTMLElement>('#track')!;
const tabs = section.querySelector<HTMLElement>('#tabs')!;
const LAST = PROJECTS.length - 1;
/** Scroll is counted in projects: a quarter before the first, and a quarter after the last. */
const LENGTH = LAST + 0.5;
const MARGIN = 0.25;

const picture = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`;

strip.innerHTML = PROJECTS.map(
  (p, i) => `
  <article class="pj gut">
    <div class="tx">
      <h3>${p.name}</h3>
      <p class="ln">${p.line}</p>
      <p class="rs"><b>${p.result}</b><span>${p.resultText}</span></p>
      <dl><dt>My part</dt><dd>${p.part}</dd><dt>Built with</dt><dd>${p.builtWith}</dd></dl>
      <div class="row">
        <button type="button" class="btn p" data-project="${i}">See details</button>
        <a class="btn" href="${p.links[0].url}">${p.links[0].text}</a>
      </div>
    </div>
    <button type="button" class="sh" data-project="${i}" aria-label="Open details of ${p.name}">
      <img src="${picture(p.cover)}" alt="${p.name}" width="1520" height="950" fetchpriority="low" />
    </button>
  </article>`,
).join('');
tabs.innerHTML = `${PROJECTS.map((p, i) => `<button type="button" data-tab="${i}">${p.name}</button>`).join('')}<span>More to come</span>`;

const cards = [...strip.children] as HTMLElement[];
const buttons = [...tabs.querySelectorAll('button')];
track(section);

/** The place on the page where a project stands in the middle. */
export const placeOf = (i: number) => section.offsetTop + ((section.offsetHeight - view.h) * (i + MARGIN)) / LENGTH;

/** The shiba has landed and the opening is over. */
export const pastOpening = () => topOf(section) <= view.h * 0.98;

/** Which project is in the middle. Between two of them it has a fraction. */
let position = 0;
let current = -1;
let sinceAttack = 0;

/** `here` is true while this is the part on screen. */
export function updateProjects(dt: number, here: boolean) {
  const top = topOf(section);
  if (top < view.h * 3) arm(PROJECTS[0].weapon); // fetched while he is still falling
  if (top > view.h * 1.1 || bottomOf(section) < 0) return;
  const at = progress(section) * LENGTH - MARGIN;
  // Each project rests for a while, then slides on.
  const whole = Math.floor(clamp(at, 0, LAST));
  position = clamp(whole + smooth(0.32, 0.68, clamp(at - whole)), 0, LAST);
  strip.style.transform = `translate3d(${-position * 100}%,0,0)`;
  cards.forEach((card, i) => (card.style.visibility = Math.abs(i - position) < 0.99 ? 'visible' : 'hidden'));
  const nearest = Math.round(position);
  if (nearest !== current) select(nearest);

  if (!here) return;
  arm(PROJECTS[current].weapon);
  if (current < LAST) arm(PROJECTS[current + 1].weapon);
  if (top < view.h * 0.4 && headingTo() === 0 && !leaping()) showOff(dt);
}

function select(i: number) {
  current = i;
  buttons.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
  const b = buttons[i];
  tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
}

/** He attacks by himself when a new project comes in, and now and then while nothing happens. */
function showOff(dt: number) {
  if (hasJustAttacked()) sinceAttack = 0;
  sinceAttack += dt;
  const arriving = Math.abs(position - current) > 0.02 && sinceAttack > 1.1 && !isAttacking();
  if (!arriving && sinceAttack <= 7) return;
  sinceAttack = 0;
  attack();
}

/** The hall moves on a little with every project, and is darkened behind the words. */
export const hallCamera = () => 120 + 40 * clamp(1 - topOf(section) / view.h) + position * 34;
export const hallVeil = () => (pastOpening() ? clamp(1 - topOf(section) / (view.h * 0.7)) : 0);

/** The ferns he landed between sink away as the projects come up. */
export const fernsLeft = () => clamp(topOf(section) / (view.h * 0.4) - 1.5);

export const weaponNow = () => PROJECTS[current].weapon;

/** He leaves with the hall once the last project has gone by. */
export function projectsSpot(): Spot {
  const spot = hallSpot();
  return { ...spot, y: spot.y + Math.min(0, bottomOf(section) - view.h) };
}

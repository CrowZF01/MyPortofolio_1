import { ROAD, type Step } from '../../content/road';
import { address } from '../../engine/address';
import { smooth } from '../../engine/maths';
import { topOf, track } from '../../engine/scroll';
import type { Thing } from '../../engine/things';
import { small, view } from '../../engine/view';
import type { Spot } from '../../shiba/shiba';
import { headingTo } from '../../shiba/travel';
import { albumTop } from '../album';
import { drawWalls } from './water';
import { walkOn } from './way';

/** The road so far: it winds down past every step. Beside each step stands something that belongs to it, on a rock. */
const section = document.querySelector<HTMLElement>('#road')!;
track(section);

const picture = (name: Thing) => address(`x-${name}`);
const isWeapon = (name: Thing) => name.startsWith('w-');

const step = ({ when, title, text, beside }: Step, i: number) => `
  <li class="${i % 2 ? 'right' : ''}">
    <span class="ob ${isWeapon(beside) ? 'planted' : ''}">
      <img class="th" src="${picture(beside)}" alt="" loading="lazy" />
      <img class="rk" src="${picture(i % 2 ? 'r-rock2' : 'r-rock')}" alt="" loading="lazy" />
    </span>
    <div class="ct"><time>${when}</time><h3>${title}</h3><p>${text}</p></div>
  </li>`;
section.querySelector('#path')!.innerHTML = `${ROAD.map(step).join('')}
  <li class="go"><img src="${picture('r-lamp')}" alt="" width="231" height="440" loading="lazy" /><p>The road goes on.</p></li>`;

export function updateRoad(dt: number) {
  const top = topOf(section);
  if (top < view.h * 1.1 && albumTop() > -view.h * 0.5) walkOn(dt, top);
}

/** The walls of coral. `strength` is how much the water has taken over. */
export const drawRoadWorld = (strength: number) => drawWalls(topOf(section), strength);

/** How much of the skills is still to be seen behind it, 0 to 1. */
export const skillsLeft = () => 1 - smooth(view.h * 0.8, view.h * 0.2, topOf(section));

/** This part fills more of the window than the one before it. */
export const inRoad = () => topOf(section) <= view.h * 0.6;

/** How much the water has taken over, 0 to 1. */
export const roadArrived = () => smooth(view.h * 0.85, view.h * 0.12, topOf(section));

/** On a phone there is no room for him beside the words. */
export const roadWantsShiba = () => !small() && topOf(section) < view.h * (headingTo() >= 2 ? 0.36 : 0.3);

/** Bottom left, until the album pushes him up. */
export function roadSpot(): Spot {
  const y = view.h * 0.95 + Math.max(0, topOf(section) - view.h * 0.3);
  return { x: view.w * 0.15, y: Math.min(y, albumTop() - 40), size: Math.min(120, view.h * 0.145) };
}

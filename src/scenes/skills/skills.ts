import { PROJECTS } from '../../content/projects';
import { SKILLS } from '../../content/skills';
import { smooth, still } from '../../engine/maths';
import { bottomOf, progress, topOf, track } from '../../engine/scroll';
import { view } from '../../engine/view';
import { attack, isAttacking } from '../../shiba/shiba';
import { headingTo, leaping } from '../../shiba/travel';
import { BRANCHES } from './branches';
import { drawTree, loadWorlds, switched, treeSpot } from './tree';

/** Five worlds on the world tree. Each is a switch: a click lights its branch, another click puts it out. */
const section = document.querySelector<HTMLElement>('#room')!;
track(section);

const picture = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`;
const projectOf = (id: string) => PROJECTS.findIndex((p) => p.id === id);

section.querySelector('#wl')!.innerHTML = SKILLS.map((s, i) => {
  const [x, y] = BRANCHES[i][BRANCHES[i].length - 1];
  return `
  <button type="button" class="wn" style="left:${x * 100}%;top:${y * 100}%;--c:${s.colour}">
    <b>${s.name}</b><small>${s.tools.join(', ')}</small>
  </button>`;
}).join('');

section.querySelector('#wp')!.innerHTML = `${SKILLS.map(
  (s) => `
  <div class="sp" style="--c:${s.colour}" hidden>
    <h3>${s.name}</h3>
    <p>${s.line}</p>
    <div class="tl">${s.tools.map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="sn">${s.proof
      .map(({ project, text }) => {
        const i = projectOf(project);
        const { name, cover } = PROJECTS[i];
        return `<button type="button" data-project="${i}"><img src="${picture(cover)}" alt="" /><span><b>${name}</b><em>${text}</em></span></button>`;
      })
      .join('')}</div>
  </div>`,
).join('')}
  <div class="sp" style="--c:#8FE4FF" hidden>
    <h3>Pick a world</h3>
    <p>Click one to light its branch. Click it again to put it out.</p>
  </div>`;

const worlds = [...section.querySelectorAll('.wn')];
const panels = [...section.querySelectorAll<HTMLElement>('.sp')];
const NONE = SKILLS.length;

/** The lit worlds in the order they were lit. The last one is described beside the tree. */
let lit: number[] = [];
/** Scrolling lights the branches one after another, until the first click. From then on only clicks count. */
let clicked = false;
let reached = -1;

function light(next: number[]) {
  SKILLS.forEach((_, i) => {
    if (next.includes(i) !== lit.includes(i)) switched(i);
  });
  lit = next;
  const shown = lit.length ? lit[lit.length - 1] : NONE;
  panels.forEach((p, i) => (p.hidden = i !== shown));
  worlds.forEach((w, i) => w.setAttribute('aria-pressed', String(lit.includes(i))));
}

worlds.forEach((w, i) =>
  w.addEventListener('click', () => {
    clicked = true;
    light(lit.includes(i) ? lit.filter((k) => k !== i) : [...lit, i]);
  }),
);

export function updateSkills(dt: number, time: number) {
  const top = topOf(section);
  if (top < view.h * 3) loadWorlds();
  if (top >= view.h * 1.2 || bottomOf(section) <= 0) return;
  const now = Math.min(NONE - 1, Math.floor(progress(section) * NONE));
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

/** This part fills more of the window than the one before it. */
export const inSkills = () => topOf(section) <= view.h * 0.6;

/** How much its sky has taken over from the hall, 0 to 1. */
export const skillsArrived = () => smooth(view.h * 0.9, view.h * 0.25, topOf(section));

/** Whether the shiba should be here. A little slack keeps him from hopping back and forth on the border. */
export const skillsWantShiba = () => topOf(section) < view.h * (headingTo() >= 1 ? 0.48 : 0.42);

/** While the tree is held in the window he stands still, and leaves with it. */
export function skillsSpot() {
  const top = topOf(section);
  return treeSpot(top > 0 ? top : Math.min(0, bottomOf(section) - view.h));
}

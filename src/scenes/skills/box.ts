import { PROJECTS } from '../../content/projects';
import { type Skill, SKILLS } from '../../content/skills';
import { clamp } from '../../engine/maths';
import { onResize, small, view } from '../../engine/view';

/** The box under the ring. Closed it shows the projects of one skill, open it tells what was made in each. */
const side = document.querySelector<HTMLElement>('#wb')!;
const ring = side.querySelector<HTMLElement>('#ring')!;
const box = side.querySelector<HTMLElement>('#wp')!;
const more = side.querySelector<HTMLElement>('#more')!;

const picture = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`;

const work = ({ project, text, made, tools }: Skill['proof'][number]) => {
  const i = PROJECTS.findIndex((p) => p.id === project);
  const { name, cover } = PROJECTS[i];
  return `
    <button type="button" data-project="${i}">
      <img src="${picture(cover)}" alt="" />
      <span><b>${name}</b><i>${text}</i><em>${made}</em><small>${tools}</small><u>See details</u></span>
    </button>`;
};

box.innerHTML = `${SKILLS.map(
  (s) => `
  <div class="sp" style="--c:${s.colour}" hidden>
    <h3>${s.name}</h3>
    <p>${s.line}</p>
    <div class="tl">${s.tools.map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="sn n${s.proof.length}">${s.proof.map(work).join('')}</div>
    ${s.also ? `<p class="al">${s.also}</p>` : ''}
  </div>`,
).join('')}
  <div class="sp" style="--c:#8FE4FF" hidden>
    <h3>Pick a world</h3>
    <p>Click one to light its branch. Click it again to put it out.</p>
  </div>`;
const panels = [...box.querySelectorAll<HTMLElement>('.sp')];
const NONE = SKILLS.length;

export const describe = (skill: number | undefined) => panels.forEach((p, i) => (p.hidden = i !== (skill ?? NONE)));

/* ---------- open and closed ---------- */
let open = false;
export const boxOpen = () => open;
/** On a phone the open box covers the tree, and the shiba with it. */
export const boxCovers = () => open && small();
/** Heights in pixels. They are the same for every skill, so the ring stands still when another one is picked. */
let closedHeight = 0;
let openHeight = 0;

export function setBox(next: boolean) {
  open = next;
  side.classList.toggle('open', open);
  more.textContent = open ? 'Close' : 'See what I made';
  more.setAttribute('aria-expanded', String(open));
  box.style.height = small() ? '' : `${open ? openHeight : closedHeight}px`;
  if (!open) panels.forEach((p) => (p.scrollTop = 0));
}

/** The height of the tallest panel, with pictures of a given height. */
function tallest(opened: boolean, pictures: number) {
  side.style.setProperty('--ih', `${pictures}px`);
  side.classList.toggle('open', opened);
  box.style.height = 'auto';
  return Math.max(
    ...panels.map((_, i) => {
      describe(i);
      return box.offsetHeight;
    }),
  );
}

function measure() {
  if (small()) return setBox(open);
  const shown = panels.findIndex((p) => !p.hidden);
  side.classList.add('sizing');
  closedHeight = tallest(false, clamp(view.h * (view.w > 1240 ? 0.145 : 0.11), 60, 170));
  // Open, it leaves room for the heading and a small ring. The pictures give way first.
  const most = side.offsetHeight - ring.offsetTop - clamp(view.h * 0.17, 92, 170);
  let pictures = view.h * 0.25;
  for (let i = 0; i < 4; i++) {
    openHeight = tallest(true, pictures);
    if (openHeight <= most) break;
    pictures = Math.max(64, pictures - (openHeight - most) - 1);
  }
  openHeight = Math.min(openHeight, most);
  describe(shown < 0 ? undefined : shown);
  setBox(open);
  void box.offsetHeight; // so that the new height is there before it may move again
  side.classList.remove('sizing');
}
onResize(measure);
document.fonts.ready.then(() => view.w && measure());

/** The part of the window that is left for the ring. `top` is where this part of the page is. */
export const ringArea = (top: number) => ({
  x: side.offsetLeft,
  y: top + side.offsetTop + ring.offsetTop,
  w: side.offsetWidth,
  h: ring.offsetHeight,
});

/** Whether a point in the window is on the ring, or close above it. */
export function onRing(x: number, y: number) {
  const r = ring.getBoundingClientRect();
  return !small() && x > r.left && x < r.right && y > r.top - 30 && y < r.bottom;
}
export const holdRing = (held: boolean) => ring.classList.toggle('held', held);

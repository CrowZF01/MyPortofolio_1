import { clamp, still } from './engine/maths';
import { scroll } from './engine/scroll';
import { small } from './engine/view';

/** The menu: name plates on red strings, that sway a little when the page moves. */
const nav = document.querySelector<HTMLElement>('.nav')!;
const links = [...nav.querySelectorAll<HTMLAnchorElement>('.l')];
const now = nav.querySelector<HTMLElement>('.now')!;
const label = now.querySelector('span')!;
const main = document.querySelector('main')!;
const footer = document.querySelector('footer')!;

export function markPlace(id: string) {
  links.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${id}`)));
  label.textContent = links.find((a) => a.hash === `#${id}`)?.textContent ?? 'Menu';
}

/* ---------- on a phone: all the plates, under each other ---------- */
let open = false;
export const menuOpen = () => open;
function setMenu(next: boolean) {
  if (open === next) return;
  open = next;
  nav.classList.toggle('open', open);
  now.setAttribute('aria-expanded', String(open));
  main.inert = footer.inert = open;
  document.body.style.overflow = open ? 'hidden' : '';
}
now.addEventListener('click', () => setMenu(!open));
// The page has to be free to move again before links.ts takes it there.
nav.addEventListener('click', (e) => (e.target as Element).closest('a') && setMenu(false), true);
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !open) return;
  setMenu(false);
  now.focus();
});
matchMedia('(min-width: 820.02px)').addEventListener('change', () => setMenu(false));

/* ---------- swaying ---------- */
const plates = [...nav.querySelectorAll<HTMLElement>('.tag')].map((e, i) => {
  const plate = { e, angle: 0, speed: 0, stiff: 52 + i * 7, inMenu: !!e.closest('.links') };
  e.addEventListener('pointerenter', ({ pointerType }) => {
    if (pointerType === 'mouse' && Math.abs(plate.angle) < 1) plate.speed += 22;
  });
  return plate;
});

/** Costs nothing while they hang still, or are hidden in the menu of a phone. */
export function swayNav(dt: number) {
  if (still || open) return;
  const push = clamp(scroll.speed / 45, -1, 1) * 5;
  for (const p of plates) {
    if ((!push && !p.angle && !p.speed) || (p.inMenu && small())) continue;
    p.speed += ((push - p.angle) * p.stiff - p.speed * 4) * dt;
    p.angle += p.speed * dt;
    if (!push && Math.abs(p.angle) < 0.04 && Math.abs(p.speed) < 0.4) p.angle = p.speed = 0;
    p.e.style.transform = p.angle ? `rotate(${p.angle.toFixed(2)}deg)` : '';
  }
}

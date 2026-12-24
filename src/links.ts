import { goTo } from './engine/scroll';
import { view } from './engine/view';
import { placeOf } from './scenes/projects/projects';

/** Links and tabs that lead to a part of this page glide there. */
document.querySelectorAll('.nav, main').forEach((area) => area.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLElement>('a[href^="#"], [data-tab]');
  if (!link) return;
  e.preventDefault();
  if (link.dataset.tab) return goTo(placeOf(Number(link.dataset.tab)), true);
  // A part that is not built yet has no section, so its link stays quiet.
  const target = document.querySelector<HTMLElement>((link as HTMLAnchorElement).hash);
  if (!target) return;
  const places: Record<string, number> = { arm: placeOf(0), part: target.offsetTop + view.h * 0.05 };
  goTo(places[target.id] ?? target.offsetTop, true);
}));

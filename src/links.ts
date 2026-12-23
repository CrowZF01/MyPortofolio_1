import { still } from './engine/maths';

/** Links to a part of the page glide there. A part that is not built yet has no section, so its link stays quiet. */
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  e.preventDefault();
  const target = document.querySelector<HTMLElement>(link.hash);
  if (target) scrollTo({ top: target.offsetTop, behavior: still ? 'instant' : 'smooth' });
});

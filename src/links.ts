import { still } from './engine/maths';
import { goTo } from './engine/scroll';
import { view } from './engine/view';
import { endingPlace, prepareEnding } from './scenes/ending/ending';
import { replayOpening } from './scenes/opening/opening';
import { placeOf } from './scenes/projects/projects';
import { teleport, teleporting } from './scenes/teleport';

/** Where a part of the page is best seen. */
function placeOfPart(part: HTMLElement) {
  if (part.id === 'arm') return placeOf(0);
  if (part.id === 'part') return part.offsetTop + view.h * 0.05;
  if (part.id === 'end') return endingPlace();
  return part.offsetTop;
}

/** Links and tabs that lead to a part of this page glide there, or teleport when it is far. */
document.querySelectorAll('.nav, main, footer').forEach((area) =>
  area.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLElement>('a[href^="#"], [data-tab]');
    if (!link) return;
    e.preventDefault();
    if (teleporting()) return;
    if (link.dataset.tab) return goTo(placeOf(Number(link.dataset.tab)), false);
    const part = document.querySelector<HTMLElement>((link as HTMLAnchorElement).hash)!;
    const place = placeOfPart(part);
    if (still || Math.abs(place - scrollY) <= view.h * 1.6) goTo(place, true);
    else {
      if (part.id === 'end') prepareEnding(); // its pictures are only fetched when somebody comes near
      teleport(place, part.id === 'hero' ? replayOpening : undefined);
    }
  }),
);

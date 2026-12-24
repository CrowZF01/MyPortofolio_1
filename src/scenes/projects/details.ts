import { PROJECTS } from '../../content/projects';
import { address } from '../../engine/address';
import { goTo } from '../../engine/scroll';
import { placeOf } from './projects';

/**
 * The page of one project, laid over everything. The address says what is open, so it can be shared and
 * the browser's back button works: #vlr-agent opens a project, #arm-1 closes it and stands at the first one.
 */
const panel = document.querySelector<HTMLElement>('#det')!;
const nav = document.querySelector<HTMLElement>('.nav')!;
const main = document.querySelector('main')!;
const footer = document.querySelector('footer')!;
const title = document.title;

export const detailsOpen = () => !panel.hidden;

function open(i: number) {
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const facts = [
    ['Problem', p.problem],
    ['Decision', p.decision],
    ['My part', p.part],
    ['Built with', p.builtWith],
  ];
  panel.innerHTML = `
    <a class="btn back" href="#arm-${i + 1}">Back to projects</a>
    <div class="top gut" style="background-image:url(${address(p.backdrop ?? p.cover)})">
      <div>
        <h2 tabindex="-1">${p.name}</h2>
        <p>${p.line}</p>
        <div class="row">${p.links.map((l, k) => `<a class="btn ${k ? '' : 'p'}" href="${l.url}">${l.text}</a>`).join('')}</div>
      </div>
    </div>
    <div class="gut">
      <div class="big"><b>${p.result}</b><span>${p.resultText}</span></div>
      <div class="fx4">${facts.map(([name, text]) => `<div><h3>${name}</h3><p>${text}</p></div>`).join('')}</div>
      <div class="gal">${p.gallery.map((g) => `<img src="${address(g)}" alt="${p.name}" />`).join('')}</div>
      ${p.note ? `<small class="note">${p.note}</small>` : ''}
      <div class="nxt">
        <a class="btn" href="#arm-${i + 1}">Back to projects</a>
        <a class="btn p" href="#${next.id}">Next: ${next.name}</a>
      </div>
    </div>`;
  panel.hidden = false;
  panel.scrollTop = 0;
  nav.hidden = true;
  main.inert = footer.inert = true;
  document.body.style.overflow = 'hidden';
  document.title = `${p.name} | ${title}`;
  panel.querySelector('h2')!.focus({ preventScroll: true });
}

function close() {
  panel.hidden = true;
  panel.innerHTML = '';
  nav.hidden = false;
  main.inert = footer.inert = false;
  document.body.style.overflow = '';
  document.title = title;
}

/** Shows what the address asks for. */
export function route() {
  const name = location.hash.slice(1);
  const project = PROJECTS.findIndex((p) => p.id === name);
  const place = PROJECTS.findIndex((_, i) => name === `arm-${i + 1}`);
  if (project >= 0) {
    goTo(placeOf(project), false);
    open(project);
    return;
  }
  if (detailsOpen()) close();
  if (place >= 0) goTo(placeOf(place), false);
}
addEventListener('hashchange', route);

main.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-project]');
  if (!button) return;
  const { id } = PROJECTS[Number(button.dataset.project)];
  if (location.hash === `#${id}`) route();
  else location.hash = id;
});

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && detailsOpen()) panel.querySelector<HTMLElement>('.back')!.click();
});

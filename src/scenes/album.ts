import { CERTIFICATES, EVENTS, type Photo } from '../content/album';
import { load, put, ready } from '../engine/images';
import { clamp, smooth } from '../engine/maths';
import { pointer } from '../engine/pointer';
import { bottomOf, topOf, track } from '../engine/scroll';
import { small, view, world as c } from '../engine/view';
import type { Spot } from '../shiba/shiba';
import { headingTo } from '../shiba/travel';

/** Participation: a photo album hanging in the forest, with the shiba on top of it. */
const section = document.querySelector<HTMLElement>('#part')!;
const book = section.querySelector<HTMLElement>('.alb')!;
track(section);

const PHOTOS = [...EVENTS, ...CERTIFICATES];

const BLANK = `
  <span class="no">
    <svg viewBox="0 0 80 60" aria-hidden="true">
      <path d="M0 60V44l20-18 17 15 13-10 30 21v8z" fill="#7C74E0" />
      <circle cx="58" cy="16" r="8" fill="#FFB98F" />
    </svg>
    <em>Photo goes here</em>
  </span>`;
const picture = ({ title, photo }: Photo) =>
  photo ? `<img src="${import.meta.env.BASE_URL}img/album/${photo}" alt="${title}" loading="lazy" />` : BLANK;

const print = (p: Photo) => `
  <button type="button" class="po" data-photo="${PHOTOS.indexOf(p)}">
    <span class="fr">${picture(p)}</span><b>${p.title}</b><small>${p.when}</small>
  </button>`;
section.querySelector('#evs')!.innerHTML = EVENTS.map(print).join('');
section.querySelector('#ces')!.innerHTML = CERTIFICATES.map(print).join('');

/** One photo seen large, with its story. */
const dialog = document.querySelector<HTMLDialogElement>('#big')!;
let shown = 0;
export const albumOpen = () => dialog.open;

function open(i: number) {
  shown = (i + PHOTOS.length) % PHOTOS.length;
  const p = PHOTOS[shown];
  dialog.querySelector('#bigc')!.innerHTML = `
    <div class="fr">${picture(p)}</div>
    <div class="bt"><h3>${p.title}</h3><p class="wh">${p.when}</p><p>${p.text}</p></div>`;
  if (!dialog.open) dialog.showModal();
}

section.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-photo]');
  if (b) open(Number(b.dataset.photo));
});
dialog.querySelector('#bp')!.addEventListener('click', () => open(shown - 1));
dialog.querySelector('#bn')!.addEventListener('click', () => open(shown + 1));
dialog.querySelector('#bx')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close(); // a click beside the photo
});
dialog.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') open(shown - 1);
  if (e.key === 'ArrowRight') open(shown + 1);
});

export const albumTop = () => topOf(section);

/** This part fills more of the window than the one before it. */
export const inAlbum = () => topOf(section) <= view.h * 0.45;

/** How much the forest has taken over, 0 to 1. */
export const albumArrived = () => smooth(view.h * 0.9, view.h * 0.15, topOf(section));

export const albumWantsShiba = () => topOf(section) < view.h * (headingTo() >= 3 ? 0.54 : 0.48);

/** On the edge of the book, near its spine. */
export const albumSpot = (): Spot => ({
  x: view.w * (small() ? 0.5 : 0.41),
  y: topOf(section) + book.offsetTop + 5,
  size: small() ? 56 : Math.min(120, view.h * 0.145),
});

let bough: HTMLImageElement | undefined;

/** The forest of the opening again, and a bough that comes down from above. */
export function drawAlbumWorld(time: number, strength: number) {
  const top = topOf(section);
  if (top < view.h * 3) bough ??= load('bough');
  if (strength <= 0) return;
  const { w, h } = view;
  const forest = load('hfar');
  if (ready(forest)) {
    const scale = Math.max((w * 1.06) / forest.naturalWidth, (h * 1.06) / forest.naturalHeight);
    const width = forest.naturalWidth * scale;
    c.globalAlpha = 0.75 * strength;
    put(forest, (w - width) / 2 - pointer.tiltX * 8, (h - forest.naturalHeight * scale) / 2 - pointer.tiltY * 5, width);
  }
  const read = clamp(-top / (bottomOf(section) - top));
  const width = Math.max(1.08 * w, 1.5 * h);
  c.globalAlpha = Math.min(1, strength * 2.2);
  put(
    bough,
    (w - width) / 2 - pointer.tiltX * 22,
    -h * 0.02 - (1 - strength) * h * 0.46 - pointer.tiltY * 10 - read * h * 0.12 + Math.sin(time / 2600) * 5,
    width,
  );
  c.globalAlpha = 1;
}

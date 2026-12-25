import { CERTIFICATES, EVENTS, type Photo } from '../content/album';
import { load, put, ready } from '../engine/images';
import { clamp, smooth, still } from '../engine/maths';
import { pointer } from '../engine/pointer';
import { bottomOf, topOf, track } from '../engine/scroll';
import { small, view, world as c } from '../engine/view';
import type { Spot } from '../shiba/shiba';
import { headingTo } from '../shiba/travel';

/** Participation: a photo album in the forest whose pages can be turned, with the shiba on top of it. */
const section = document.querySelector<HTMLElement>('#part')!;
const book = section.querySelector<HTMLElement>('.alb')!;
track(section);
const dialog = document.querySelector<HTMLDialogElement>('#big')!;

const PHOTOS = [...EVENTS, ...CERTIFICATES];
const CHAPTERS = [
  { name: 'Taken part in', first: 0 },
  { name: 'Certificates', first: EVENTS.length },
];
const chapterOf = (i: number) => (i < EVENTS.length ? 0 : 1);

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

/* ---------- the book: two pages next to each other, on a phone one; a leaf turns between them ---------- */

/** What is on page i. After the last photo there is one empty page when the book would end on a left one. */
const page = (i: number) => {
  const p = PHOTOS[i];
  if (!p) return i < 0 ? '' : `<p class="chap">To be continued</p><p class="unwritten">The next page is still empty.</p>`;
  return `
    <p class="chap">${CHAPTERS[chapterOf(i)].name}</p>
    <button type="button" class="po" data-photo="${i}">
      <span class="fr">${picture(p)}</span><b>${p.title}</b><small>${p.when}</small>
    </button>
    <p class="story">${p.text}</p>
    <span class="folio">${i + 1}</span>`;
};

book.innerHTML = `
  <div class="pg l"></div><div class="pg r"></div>
  <div class="leaf" aria-hidden="true" inert hidden><div class="pg r"></div><div class="pg l"></div></div>`;
const [left, right] = book.querySelectorAll<HTMLElement>(':scope > .pg');
const leaf = book.querySelector<HTMLElement>('.leaf')!;
const [front, back] = leaf.querySelectorAll<HTMLElement>('.pg');
const previous = section.querySelector<HTMLButtonElement>('#pback')!;
const next = section.querySelector<HTMLButtonElement>('#pnext')!;
const marks = section.querySelector<HTMLElement>('#marks')!;
marks.innerHTML = CHAPTERS.map(({ name }, i) => `<button type="button" data-mark="${i}">${name}</button>`).join('');

/** The first page that is open, and how many are open at once. */
let at = 0;
const phone = matchMedia('(max-width: 820px)');
let both = !phone.matches;
const step = () => (both ? 2 : 1);
const last = () => (both ? Math.floor((PHOTOS.length - 1) / 2) * 2 : PHOTOS.length - 1);

/** The leaf that is turning: from which page to which, and how far, 0 to 1. */
let turning: { from: number; to: number; far: number } | undefined;
let run = 0;

function lay(leftPage: number, rightPage: number) {
  left.innerHTML = both ? page(leftPage) : '';
  right.innerHTML = page(rightPage);
}

/** Buttons, bookmarks and the spoken page number, for the page that is open or about to be. */
function tell(at: number) {
  previous.disabled = at === 0;
  next.disabled = at >= last();
  const end = Math.min(at + step(), PHOTOS.length);
  section.querySelector('#pages')!.textContent =
    end - at > 1 ? `Pages ${at + 1} and ${end} of ${PHOTOS.length}` : `Page ${end} of ${PHOTOS.length}`;
  marks.querySelectorAll('button').forEach((b, i) => {
    const here = i === chapterOf(at) || i === chapterOf(end - 1);
    b.setAttribute('aria-current', String(here));
  });
  // The thickness of the pages on both sides.
  const read = last() ? at / last() : 0;
  book.style.setProperty('--before', `${both ? 2 + read * 8 : 0}px`);
  book.style.setProperty('--after', `${2 + (1 - read) * 8}px`);
}

function settle(page_: number) {
  cancelAnimationFrame(run);
  turning = undefined;
  leaf.hidden = true;
  at = page_;
  lay(at, both ? at + 1 : at);
  tell(at);
}

/** Lifts the leaf between two places in the book. Forwards it is the right page, backwards the left one. */
function lift(to: number) {
  const from = at;
  const [low, high] = from < to ? [from, to] : [to, from];
  front.innerHTML = page(both ? low + 1 : low);
  back.innerHTML = both ? page(high) : '';
  lay(low, both ? high + 1 : high);
  leaf.hidden = false;
  turning = { from, to, far: 0 };
  bend(0);
}

function bend(far: number) {
  turning!.far = far;
  const { from, to } = turning!;
  const angle = (from < to ? far : 1 - far) * 180;
  leaf.style.transform = `rotateY(${-angle}deg)`;
  leaf.style.setProperty('--dark', `${Math.sin((angle * Math.PI) / 180) * 0.34}`);
  // On a phone there is no left side to land on, so the leaf fades once it is over.
  leaf.style.opacity = both ? '' : String(1 - clamp((angle - 100) / 60));
}

/** Lets the leaf fall to one side. */
function fall(over: boolean) {
  const { from, to, far } = turning!;
  const goal = over ? 1 : 0;
  const long = 620 * Math.abs(goal - far) + 60;
  tell(over ? to : from);
  const start = performance.now();
  const frame = (now: number) => {
    const t = clamp((now - start) / long);
    bend(far + (goal - far) * (far ? 1 - (1 - t) ** 2 : t * t * (3 - 2 * t)));
    if (t < 1) run = requestAnimationFrame(frame);
    else settle(over ? to : from);
  };
  run = requestAnimationFrame(frame);
}

function turnTo(to: number) {
  if (turning) settle(turning.to); // a second click does not wait for the first
  to = clamp(to, 0, last());
  if (to === at) return;
  if (still) return settle(to);
  lift(to);
  fall(true);
}

previous.addEventListener('click', () => turnTo(at - step()));
next.addEventListener('click', () => turnTo(at + step()));
marks.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-mark]');
  if (b) turnTo(Math.floor(CHAPTERS[Number(b.dataset.mark)].first / step()) * step());
});
addEventListener('keydown', (e) => {
  if (dialog.open || !inAlbum() || bottomOf(section) < view.h * 0.4) return;
  if (e.key === 'ArrowLeft') turnTo(at - step());
  if (e.key === 'ArrowRight') turnTo(at + step());
});
phone.addEventListener('change', () => {
  both = !phone.matches;
  settle(both ? at - (at % 2) : at);
});

/* A page can be pulled over with a finger or the mouse. */
let pull: { id: number; x: number; moved: boolean } | undefined;
book.addEventListener('pointerdown', (e) => {
  if (e.button || turning || still) return;
  pull = { id: e.pointerId, x: e.clientX, moved: false };
});
addEventListener('pointermove', (e) => {
  if (!pull || e.pointerId !== pull.id) return;
  const dx = e.clientX - pull.x;
  if (!pull.moved) {
    if (Math.abs(dx) < 10) return;
    const to = at + (dx < 0 ? step() : -step());
    pull.moved = true;
    if (to < 0 || to > last()) return;
    lift(to);
  }
  if (turning) bend(clamp(((turning.from < turning.to ? -dx : dx) / book.offsetWidth) * (both ? 1.15 : 1.3), 0, 0.98));
});
const letGo = (e: PointerEvent) => {
  if (!pull || e.pointerId !== pull.id) return;
  if (turning) fall(e.type === 'pointerup' && turning.far > 0.18);
  // The click that follows a pull must not open a photo.
  if (pull.moved) setTimeout(() => (pull = undefined));
  else pull = undefined;
};
addEventListener('pointerup', letGo);
addEventListener('pointercancel', letGo);

/** One photo seen large, with its story. */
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

book.addEventListener('click', (e) => {
  if (pull?.moved || turning) return;
  const b = (e.target as Element).closest<HTMLElement>('[data-photo]');
  if (b) open(Number(b.dataset.photo));
  else turnTo(at + ((e.target as Element).closest('.l') ? -step() : step()));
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

settle(0);

export const albumTop = () => topOf(section);

/** This part fills more of the window than the one before it. */
export const inAlbum = () => topOf(section) <= view.h * 0.45;

/** How much the forest has taken over, 0 to 1. */
export const albumArrived = () => smooth(view.h * 0.9, view.h * 0.15, topOf(section));

/** In a wide window he stands on a pile of books beside the album, else on top of it. */
const pile = section.querySelector<HTMLElement>('.pile')!;
const beside = matchMedia('(min-width: 1101px)');
/** Where that is in this part. Measured when the size changes, not in every frame. */
let perch = { x: 0, y: 0 };
new ResizeObserver(() => {
  perch = beside.matches
    ? { x: pile.offsetLeft + pile.offsetWidth * 0.46, y: pile.offsetTop + 6 }
    : { x: view.w * (small() ? 0.5 : 0.41), y: book.offsetTop + 5 };
}).observe(section);

export const albumWantsShiba = () =>
  topOf(section) < view.h * ((beside.matches ? 0.24 : 0.48) + (headingTo() >= 3 ? 0.06 : 0));

export const albumSpot = (): Spot => ({
  x: perch.x,
  y: topOf(section) + perch.y,
  size: beside.matches
    ? Math.min(150, view.h * 0.165, view.w * 0.088)
    : small()
      ? 56
      : Math.min(112, view.h * 0.118),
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

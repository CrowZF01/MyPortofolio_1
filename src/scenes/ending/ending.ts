import { CV, ELSEWHERE, EMAIL } from '../../content/contact';
import { coldGlow, load, ready, warmGlow } from '../../engine/images';
import { clamp, ease, type Point, smooth, still } from '../../engine/maths';
import { pointer } from '../../engine/pointer';
import { bottomOf, topOf, track } from '../../engine/scroll';
import { small, view } from '../../engine/view';
import { presence, type Spot } from '../../shiba/shiba';
import { drawCampfire, heat, startSmoke } from './campfire';
import { drawCamper, drawHearts, giveHearts, loadCamper, perform } from './camper';
import { prepareCircles } from './circle';
import { drawOutside } from './sky';
import { cast, casting, drawSpell, drawSpellBelow, windOnFire } from './spell';
import { easeMood, type EndingView, inEveryMood, mood, nextMood, share, tinted } from './view';

/** The last scene: the shiba rests by a bonfire in the mouth of a cave. The sky outside follows the fire. */
const section = document.querySelector<HTMLElement>('#end')!;
const canvas = section.querySelector<HTMLCanvasElement>('#gr')!;
const c = canvas.getContext('2d')!;
const fireButton = section.querySelector<HTMLElement>('#fire')!;
const petButton = section.querySelector<HTMLElement>('#pet')!;
const speech = section.querySelector<HTMLElement>('#say')!;
track(section);

const cv = CV && `${import.meta.env.BASE_URL}${CV}`;
section.querySelector('#write')!.innerHTML =
  `<a class="btn p" href="mailto:${EMAIL}">${EMAIL}</a>` + (cv && `<a class="btn" href="${cv}">Download CV</a>`);
section.querySelector('#elsewhere')!.innerHTML = ELSEWHERE.map(
  ({ name, url }) => `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`,
).join('');
if (cv) {
  const link = document.querySelector<HTMLAnchorElement>('.nav .cv')!;
  link.href = cv;
  link.hidden = false;
}

/** Places on the picture of the cave, as fractions of its width and height. */
const FIRE: Point = [0.4741, 0.8912];
const DOG: Point = [0.6311, 0.9085];
const OPENING: Point = [0.5, 0.472];
const RADIUS = 0.1687;
const UNIT = 0.0738;

/* ---------- pictures: fetched while the album is still on screen, and prepared one per frame ---------- */
const CAVE_TINTS = ['#7A74C4', '#FFFFFF', '#FFB4C6'];
const TREE_TINTS = ['rgba(48,40,130,.62)', 'rgba(150,176,255,.42)', 'rgba(150,80,170,.45)'];
const caves: HTMLCanvasElement[] = [];
const trees: HTMLCanvasElement[] = [];
let asked = false;

/** One step of the preparation. True when the whole scene can be drawn. */
export function prepareEnding() {
  const cave = load('mouth-a');
  const light = load('mouth-b');
  const tree = load('stree');
  if (!asked) {
    asked = true;
    loadCamper();
  }
  if (ready(cave) && caves.length < 3) caves.push(tinted(cave, 1440, CAVE_TINTS[caves.length]));
  else if (ready(tree) && trees.length < 3) trees.push(tinted(tree, 560, TREE_TINTS[trees.length], 'source-atop'));
  else prepareCircles();
  return ready(cave) && ready(light) && caves.length === 3;
}

/* ---------- what the visitor can do ---------- */
const label = () => {
  fireButton.querySelector('span')!.textContent = ['Cast wind', 'Cast fire', 'Cast more fire'][mood()];
};
function changeFire() {
  if (nextMood() === 1) startSmoke();
  label();
}
label();

fireButton.addEventListener('click', () => {
  if (still) changeFire();
  else if (!casting()) cast(mood() === 0 ? 'wind' : 'fire', mood() === 1 ? 0.75 : 1.1, changeFire);
});

const WORDS = ['Woof!', 'Thanks for coming this far.', 'Go on, write to Felix.'];
let pats = 0;
let hush = 0;
petButton.addEventListener('click', () => {
  if (casting()) return;
  const which = pats++ % WORDS.length;
  speech.textContent = WORDS[which];
  speech.hidden = false;
  clearTimeout(hush);
  hush = window.setTimeout(() => (speech.hidden = true), 2600);
  if (still) return;
  perform(which === 1 ? 'wave' : 'joy');
  giveHearts();
});

/* ---------- where it is on the page ---------- */
export const inEnding = () => topOf(section) <= view.h * 0.55;

/** How much it has taken over from the album, 0 to 1. */
export const endingArrived = () => smooth(view.h * 1.32, view.h * 0.78, topOf(section));

/** The scroll position where the whole scene is in the window. */
export const endingPlace = () =>
  small() ? section.offsetTop : document.documentElement.scrollHeight - view.h;

/** Where the shiba sits in the window, once this is what is on screen. */
let camper: Spot | null = null;
export function camperInWindow(): Spot | null {
  const top = topOf(section);
  return camper && top < view.h * 0.4 ? { ...camper, y: camper.y + top } : null;
}

/* ---------- the picture ---------- */
let greeted = false;
let prepared = false;
export const endingReady = () => prepared;

export function drawEnding(dt: number, time: number) {
  const top = topOf(section);
  if (top > view.h * 4) return;
  prepared = prepareEnding();
  if (top >= view.h * 1.1) return;

  const w = section.clientWidth;
  const h = bottomOf(section) - top;
  const density = Math.min(view.density, 1.25);
  if (canvas.width !== Math.round(w * density) || canvas.height !== Math.round(h * density)) {
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
  }
  c.setTransform(density, 0, 0, density, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, w, h);
  if (!prepared) return;

  easeMood(still ? 1 : ease(dt, 1.7));
  const v = look(dt, time, w, h, density);
  const { picture, opening } = v;
  drawOutside(v, trees.length === 3 ? trees : null);

  // The cave, and the light that falls into it.
  inEveryMood(c, (m) => c.drawImage(caves[m], picture.x, picture.y, picture.w, picture.h));
  c.globalCompositeOperation = 'lighter';
  if (heat() > 0.01) {
    const flicker = still ? 1 : 0.86 + 0.09 * Math.sin(v.t * 9) + 0.06 * Math.sin(v.t * 15.3);
    c.globalAlpha = clamp(heat() * flicker);
    c.drawImage(load('mouth-b'), picture.x, picture.y, picture.w, picture.h);
  }
  if (share[1] + share[2] > 0.02) {
    const { x, y, r } = opening;
    c.globalAlpha = 0.16 * share[1] + 0.34 * share[2];
    c.drawImage(share[1] > share[2] ? coldGlow : warmGlow, x - r * 2.3, y - r * 2.1, r * 4.6, r * 4.6);
  }
  c.globalCompositeOperation = 'source-over';

  drawSpellBelow(v);
  drawCampfire(v, windOnFire());
  if (!greeted && top < view.h * 0.15 && presence.here && !still) {
    greeted = true;
    perform('wave');
  }
  drawCamper(v);
  drawSpell(v);
  drawHearts(v);
  fadeTop(picture, w, h);
  placeButtons(v);
}

function look(dt: number, time: number, w: number, h: number, density: number): EndingView {
  const cave = load('mouth-a');
  const ratio = cave.naturalHeight / cave.naturalWidth;
  // A phone shows the middle of it, from the book to the shiba.
  const pw = small() ? Math.max(w, Math.min(640 / ratio, w / 0.45)) : Math.max(w, h / ratio);
  const picture = { x: (w - pw) / 2 + (small() ? pw * 0.027 : 0) - pointer.tiltX * 8, y: h - pw * ratio, w: pw, h: pw * ratio };
  const at = ([x, y]: Point) => ({ x: picture.x + x * picture.w, y: picture.y + y * picture.h });
  const dog = { ...at(DOG), unit: UNIT * pw * 1.08 };
  camper = { x: dog.x, y: dog.y, size: dog.unit };
  return {
    c,
    dt,
    t: time / 1000,
    picture,
    opening: { ...at(OPENING), r: RADIUS * pw * 1.12 },
    fire: { ...at(FIRE), size: UNIT * pw * 0.78 },
    dog,
    tilt: [-pointer.tiltX * 14, -pointer.tiltY * 8],
    density,
  };
}

/** The top edge melts into the page above. */
function fadeTop(picture: EndingView['picture'], w: number, h: number) {
  const top = Math.max(0, picture.y);
  const fade = c.createLinearGradient(0, top, 0, top + picture.h * 0.36);
  for (let i = 0; i <= 8; i++) fade.addColorStop(i / 8, `rgba(0,0,0,${smooth(0, 1, i / 8).toFixed(3)})`);
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = fade;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
}

/** The fire and the shiba are on the canvas, so real buttons are laid over them. */
function placeButtons({ fire, dog }: EndingView) {
  const place = (e: HTMLElement, x: number, y: number, w?: number, h?: number) => {
    e.style.left = `${x}px`;
    e.style.top = `${y}px`;
    if (w) e.style.width = `${w}px`;
    if (h) e.style.height = `${h}px`;
  };
  place(fireButton, fire.x, fire.y, fire.size * 2.3, fire.size * 2.3);
  place(petButton, dog.x, dog.y - dog.unit * 1.05, dog.unit * 1.7, dog.unit * 2.1);
  place(speech, dog.x, dog.y - dog.unit * 2.35);
}

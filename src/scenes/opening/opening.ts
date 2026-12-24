import { drawFog, drawMotes } from '../../engine/air';
import { addDust, drawDust } from '../../engine/effects';
import { clamp, ease, mix, smooth, still } from '../../engine/maths';
import { progress, track } from '../../engine/scroll';
import type { Sky } from '../../engine/sky';
import { reveal } from '../../engine/text';
import { view } from '../../engine/view';
import { attack, bladeThrough, drawShiba, land } from '../../shiba/shiba';
import { hallSpot, roomBelow } from '../hall';
import { drawBonfire } from './bonfire';
import { type CaveView, coverWithPage, drawCave, lookAtCave } from './cave';
import { drawForest, drawWind } from './fall';
import { flight, landing } from './flight';
import { drawTitle, flashCut, replayTitle } from './title';

/** The first part of the page: a cave, a book, a cut in the page, and the drop behind it. */
const section = document.querySelector<HTMLElement>('#hero')!;
const intro = document.querySelector<HTMLElement>('#h0')!;
const words = document.querySelector<HTMLElement>('#h1')!;
const lines = [...words.querySelectorAll<HTMLElement>('[data-dec]')];
track(section);

const show = (element: HTMLElement, opacity: number) => {
  element.style.opacity = String(opacity);
  element.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
};

let uncut = true;
let tear = 0;
let shake = 0;
let airborne = false;

let p = 0;
let cave: CaveView | null = null;
let shakeY = 0;

/** He cuts the page on the first bit of scroll. Back at the very top the page heals and can be cut again. */
function cutPage(dt: number) {
  const started = p > 0.025;
  if (started && uncut) {
    uncut = false;
    if (p < 0.12) attack(0);
    else tear = 9;
  }
  if (p < 0.015 && tear < 3) uncut = true;
  const open = started && (still || (!uncut && bladeThrough())) ? 3 + 6 * smooth(0.03, 0.13, p) : 0;
  if (open && tear < 0.05 && p < 0.12) {
    shake = 1;
    flashCut();
  }
  tear = still ? open : mix(tear, open, ease(dt, 8));
}

/** The book is whole again and the name comes together once more. */
export function replayOpening() {
  uncut = true;
  tear = 0;
  replayTitle();
}

export function updateOpening(dt: number, time: number) {
  p = progress(section);
  const shakeX = shake * Math.sin(time / 17) * 9;
  shakeY = shake * Math.cos(time / 13) * 7;
  shake = Math.max(0, shake - dt * 3.4);
  cutPage(dt);

  show(intro, 1 - smooth(0.05, 0.11, p));
  const read = smooth(0.46, 0.52, p) * (1 - smooth(0.74, 0.8, p));
  show(words, read);
  if (read > 0.3) lines.forEach(reveal);

  cave = lookAtCave(p, shakeX, shakeY);
}

export const openingSky = (): [Sky, number][] => [['projects', smooth(0.8, 0.98, p)]];

/** Nothing but the cave can be seen: the page in the book is still whole. */
export const onlyCave = () => !!cave && p < 0.02 && tear < 0.05 && shake <= 0;

/** How far this part has been scrolled, 0 to 1. */
export const openingProgress = () => p;

export function drawOpeningWorld() {
  const depth = clamp((p - 0.3) / 0.57) * view.h * 3.4;
  if (p > 0.02) drawForest(smooth(0, 0.1, roomBelow()), depth, cave);
  if (cave) drawCave(cave, tear);
}

/** His feet reach the floor. After a quick scroll that is only noticed once the opening is over. */
export function touchDown() {
  if (!airborne) return;
  airborne = false;
  const { x, y } = hallSpot();
  addDust(x, y + roomBelow() * view.h, 20, 190);
  land();
}

export function drawOpeningStage(dt: number, time: number) {
  if (landing() >= 1) touchDown();
  else airborne = p >= 0.285;
  const { pose, insideHole } = flight(p, time, cave, shakeY);
  const inAir = 1 - smooth(0.9, 0.99, p);

  drawWind(dt, smooth(0.38, 0.47, p) * (1 - smooth(0.88, 0.94, p)));
  if (cave) {
    drawBonfire(dt, time, cave);
    drawTitle(dt, time, p, cave);
  }
  drawFog(dt, inAir * (1 - (cave?.opacity ?? 0)));
  drawDust(dt);
  drawShiba(dt, pose);
  if (cave && insideHole) coverWithPage(cave);
  drawMotes(dt, inAir);
}

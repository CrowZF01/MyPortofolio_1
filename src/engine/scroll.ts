import { clamp, ease, mix, still } from './maths';
import { onResize, view } from './view';

/**
 * Everything follows an eased copy of the scroll position, so one notch of the wheel never jerks the picture.
 * `speed` is in pixels per frame, `moving` stays true a little after the last notch,
 * `up` is the last direction, and `flow` is that direction as a number that turns slowly from 1 to -1.
 * `rising` follows `flow`: a small shake of the wheel does not turn it.
 */
export const scroll = { y: scrollY, speed: 0, moving: false, up: false, flow: 1, rising: false };

const sections = new Map<HTMLElement, { top: number; height: number }>();
const measure = () => sections.forEach((s, e) => Object.assign(s, { top: e.offsetTop, height: e.offsetHeight }));

/** Registers a section so its progress can be asked for on every frame without measuring the page again. */
export function track(element: HTMLElement) {
  sections.set(element, { top: 0, height: 0 });
}

/** 0 when the section reaches the top of the window, 1 when its end reaches the bottom. */
export function progress(element: HTMLElement) {
  const s = sections.get(element)!;
  return clamp((scroll.y - s.top) / Math.max(1, s.height - view.h));
}

/** Where the section's top edge is, measured from the top of the window. */
export const topOf = (element: HTMLElement) => sections.get(element)!.top - scroll.y;

/** Where its bottom edge is. */
export const bottomOf = (element: HTMLElement) => topOf(element) + sections.get(element)!.height;

onResize(measure);
new ResizeObserver(measure).observe(document.querySelector('main')!);

let calm = 0;
export function updateScroll(dt: number) {
  const before = scroll.y;
  const gap = scrollY - scroll.y;
  scroll.y = still || Math.abs(gap) < 0.3 ? scrollY : scroll.y + gap * ease(dt, 11);
  scroll.speed = mix(scroll.speed, clamp((scroll.y - before) * (0.01667 / dt), -90, 90), 0.5);
  if (Math.abs(scroll.speed) < 0.02) scroll.speed = 0;

  if (scroll.speed < -1.2) scroll.up = true;
  else if (scroll.speed > 1.2) scroll.up = false;
  scroll.flow = mix(scroll.flow, scroll.up ? -1 : 1, ease(dt, 5));
  if (scroll.flow < -0.3) scroll.rising = true;
  else if (scroll.flow > 0.3) scroll.rising = false;

  calm = mix(calm, Math.abs(scroll.speed), 0.25);
  if (calm > 1.1) scroll.moving = true;
  else if (calm < 0.3) scroll.moving = false;
}

/** Goes to a place on the page: gliding, or at once with nothing left to catch up. */
export function goTo(y: number, glide: boolean) {
  scrollTo({ top: y, behavior: glide && !still ? 'smooth' : 'instant' });
  if (glide) return;
  scroll.y = scrollY;
  scroll.speed = calm = 0;
}

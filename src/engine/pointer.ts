import { ease, mix, still } from './maths';
import { view } from './view';

/**
 * `tiltX` and `tiltY` run from -1 to 1 and shift the layers a little; `dx` is how fast the pointer moves sideways.
 * `onControl` is true above a button, a link or a panel.
 */
export const pointer = {
  x: innerWidth * 0.6,
  y: innerHeight * 0.35,
  inside: false,
  onControl: false,
  tiltX: 0,
  tiltY: 0,
  dx: 0,
};

addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.inside = true;
    pointer.onControl = e.target instanceof Element && !!e.target.closest('button, a, .sp');
  },
  { passive: true },
);
document.documentElement.addEventListener('pointerleave', () => {
  pointer.inside = false;
});

let lastX = pointer.x;
export function updatePointer(dt: number) {
  pointer.dx = mix(pointer.dx, pointer.x - lastX, 0.6);
  lastX = pointer.x;
  const e = ease(dt, 4.5);
  pointer.tiltX = mix(pointer.tiltX, still ? 0 : (pointer.x / view.w - 0.5) * 2, e);
  pointer.tiltY = mix(pointer.tiltY, still ? 0 : (pointer.y / view.h - 0.5) * 2, e);
}

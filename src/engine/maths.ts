export type Point = [number, number];

export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 before `from`, 1 after `to`, and a soft S curve in between. */
export const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** How far to move towards a target this frame. The same at 60 and 144 frames a second. */
export const ease = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);

/** The visitor asked their device for less motion. */
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

import { addArc, addDust, addFlash, addSparks, crescent } from '../engine/effects';
import { clamp, smooth } from '../engine/maths';

/** Every project has its own weapon, and every weapon its own way of attacking. */
export type Weapon = 'shard' | 'coin' | 'key' | 'scissors' | 'candle';

/** Where the attack happens: his feet, one model unit in pixels, and the weapon's colour. */
interface Hit { x: number; y: number; size: number; colour: string }
interface Attack {
  colour: string;
  /** Length in seconds. */
  length: number;
  /** Which effect goes off on which of the 12 frames. */
  hits: [frame: number, effect: (hit: Hit) => void][];
}

const cutDown = ({ x, y, size, colour }: Hit) =>
  addArc(0.26, { x: x + size * 0.7, y: y - size * 1.05, radius: size * 2.3, angle: -0.15, thick: size * 0.5, colour });

/** The same crescent upside down. */
const cutUp = ({ x, y, size, colour }: Hit) => {
  const cy = y - size * 1.25;
  addFlash(0.26, (c, done) => {
    c.save();
    c.translate(0, cy * 2);
    c.scale(1, -1);
    crescent(c, { x: x + size * 0.8, y: cy, radius: size * 2.3, angle: -0.5, thick: size * 0.5, colour }, done);
    c.restore();
  });
};

/** Two rings run out over the floor. */
const slam = ({ x, y, size, colour }: Hit) => {
  const cx = x + size * 1.75;
  for (const reach of [1.5, 2.6])
    addFlash(0.5, (c, done) => {
      const r = size * reach * (0.3 + done);
      c.globalAlpha = 1 - done;
      c.strokeStyle = colour;
      c.lineWidth = 9 * (1 - done) + 1;
      c.beginPath();
      c.ellipse(cx, y, r, r * 0.3, 0, 0, 6.3);
      c.stroke();
      c.globalAlpha = 1;
    });
  addDust(cx, y, 14, 200);
  addSparks(cx, y - 8, 26, 420, colour);
};

/** A flat ring around him. */
const spin = ({ x, y, size, colour }: Hit) =>
  addFlash(0.5, (c, done) => {
    c.save();
    c.translate(x, y - size);
    c.scale(1, 0.3);
    c.globalAlpha = 1 - done;
    c.strokeStyle = '#fff';
    c.shadowColor = colour;
    c.shadowBlur = 30;
    c.lineWidth = 20 * (1 - done) + 2;
    c.beginPath();
    c.arc(0, 0, size * 2.5, -done * 9, -done * 9 + 3.6);
    c.stroke();
    c.restore();
  });

/** Two blades that close. */
const snip = ({ x, y, size, colour }: Hit) => {
  for (const side of [1, -1])
    addFlash(0.24, (c, done) => {
      const length = size * 1.9;
      const wide = 13 * (1 - done);
      c.save();
      c.translate(x + size * 1.4, y - size * 0.85);
      c.rotate(-0.15 + side * 0.55 * (1 - clamp(done * 2.2)));
      c.globalAlpha = 1 - smooth(0.4, 1, done);
      c.fillStyle = '#fff';
      c.shadowColor = colour;
      c.shadowBlur = 26;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(length * 0.6, -wide, length, 0);
      c.quadraticCurveTo(length * 0.6, wide, 0, 0);
      c.fill();
      c.restore();
    });
  addSparks(x + size * 2.6, y - size, 10, 300, colour);
};

const stab = ({ x, y, size, colour }: Hit) => {
  addFlash(0.2, (c, done) => {
    const length = size * 2.7 * (0.4 + 0.6 * clamp(done * 3));
    const wide = 26 * (1 - done);
    const from = x + size * 1.2;
    const cy = y - size * 0.95;
    const tail = from + length * done * 0.7;
    c.globalAlpha = 1 - smooth(0.4, 1, done);
    c.fillStyle = '#fff';
    c.shadowColor = colour;
    c.shadowBlur = 30;
    c.beginPath();
    c.moveTo(tail, cy);
    c.quadraticCurveTo(from + length * 0.6, cy - wide, from + length, cy);
    c.quadraticCurveTo(from + length * 0.6, cy + wide, tail, cy);
    c.fill();
    c.shadowBlur = 0;
    c.globalAlpha = 1;
  });
  addSparks(x + size * 3.1, y - size, 7, 300, colour);
};

export const ATTACKS: Record<Weapon, Attack> = {
  shard: { colour: '#FF5E6C', length: 0.62, hits: [[3, cutDown], [7, cutUp]] },
  coin: { colour: '#FFC24B', length: 0.82, hits: [[7, slam]] },
  key: { colour: '#FF8A4C', length: 0.72, hits: [[2.5, spin], [5.5, spin]] },
  scissors: { colour: '#FF9FC4', length: 0.7, hits: [[4, snip], [8, snip]] },
  candle: { colour: '#4FE0C8', length: 0.74, hits: [[2, stab], [5, stab], [8, stab]] },
};

import { addArc, addDust, addFlash, addFountain, addSparks, crescent, SWORD_BLUE } from '../engine/effects';
import { clamp, smooth } from '../engine/maths';

/** His own sword, and one weapon for every project. Each has three ways of attacking. */
export type Weapon = 'sword' | 'shard' | 'coin' | 'key' | 'scissors' | 'candle' | 'fork' | 'staff';

/** Where the attack happens: his feet, one model unit in pixels, and the weapon's colour. */
interface Hit { x: number; y: number; size: number; colour: string }
interface Attack {
  /** Length in seconds. */
  length: number;
  /** Which effect goes off after which twelfth of it. */
  hits: [twelfth: number, effect: (hit: Hit) => void][];
}

/** The slash that opens the book. */
export const FIRST_SLASH = { length: 0.52, hits: 0.18 };
const firstSlash = ({ x, y, size, colour }: Hit) => {
  addArc(0.34, { x: x + size * 0.7, y: y - size * 1.05, radius: size * 2, angle: -0.15, thick: size * 0.62, colour });
  addSparks(x + size * 2.1, y - size, 16, 380, colour);
};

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

/** A ring that runs out over the floor. */
const floorRing = (x: number, y: number, radius: number, colour: string) =>
  addFlash(0.5, (c, done) => {
    const r = radius * (0.3 + done);
    c.globalAlpha = 1 - done;
    c.strokeStyle = colour;
    c.lineWidth = 9 * (1 - done) + 1;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.3, 0, 0, 6.3);
    c.stroke();
    c.globalAlpha = 1;
  });

const slam = ({ x, y, size, colour }: Hit) => {
  const cx = x + size * 1.75;
  floorRing(cx, y, size * 1.5, colour);
  floorRing(cx, y, size * 2.6, colour);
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
const blades = (life: number, x: number, y: number, length: number, open: number, colour: string) => {
  for (const side of [1, -1])
    addFlash(life, (c, done) => {
      const wide = 13 * (1 - done);
      c.save();
      c.translate(x, y);
      c.rotate(-0.15 + side * open * (1 - clamp(done * 2.2)));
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
};
const snip = ({ x, y, size, colour }: Hit) => {
  blades(0.24, x + size * 1.4, y - size * 0.85, size * 1.9, 0.55, colour);
  addSparks(x + size * 2.6, y - size, 10, 300, colour);
};
const bigSnip = ({ x, y, size, colour }: Hit) => {
  blades(0.34, x + size * 1.7, y - size * 0.85, size * 2.9, 0.935, colour);
  addSparks(x + size * 3.6, y - size * 1.1, 22, 420, colour);
};

/** A streak straight ahead. */
export const streak = (life: number, x: number, y: number, reach: number, colour: string) =>
  addFlash(life, (c, done) => {
    const length = reach * (0.4 + 0.6 * clamp(done * 3));
    const wide = 26 * (1 - done);
    const tail = x + length * done * 0.7;
    c.globalAlpha = 1 - smooth(0.4, 1, done);
    c.fillStyle = '#fff';
    c.shadowColor = colour;
    c.shadowBlur = 30;
    c.beginPath();
    c.moveTo(tail, y);
    c.quadraticCurveTo(x + length * 0.6, y - wide, x + length, y);
    c.quadraticCurveTo(x + length * 0.6, y + wide, tail, y);
    c.fill();
    c.shadowBlur = 0;
    c.globalAlpha = 1;
  });
const stab = ({ x, y, size, colour }: Hit) => {
  streak(0.2, x + size * 1.2, y - size * 0.95, size * 2.7, colour);
  addSparks(x + size * 3.1, y - size, 7, 300, colour);
};
const lunge = ({ x, y, size, colour }: Hit) => {
  streak(0.3, x + size * 1.7, y - size * 0.58, size * 3.5, colour);
  addSparks(x + size * 3.9, y - size * 0.55, 18, 420, colour);
};

/** A ring and ten rays. */
export const rays = (life: number, x: number, y: number, radius: number, colour: string) =>
  addFlash(life, (c, done) => {
    const grown = Math.sqrt(done);
    c.save();
    c.translate(x, y);
    c.globalAlpha = 1 - done;
    c.strokeStyle = '#fff';
    c.shadowColor = colour;
    c.shadowBlur = 28;
    c.lineCap = 'round';
    c.lineWidth = 12 * (1 - done) + 1;
    c.beginPath();
    c.arc(0, 0, radius * (0.25 + 0.6 * grown), 0, 6.3);
    c.stroke();
    c.strokeStyle = colour;
    c.lineWidth = 7 * (1 - done) + 1;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = i * 0.628 + 0.3;
      const r = radius * (i % 2 ? 1 : 1.35);
      const from = r * grown * 0.75;
      const to = r * (0.35 + grown * 0.65);
      c.moveTo(Math.cos(angle) * from, Math.sin(angle) * from);
      c.lineTo(Math.cos(angle) * to, Math.sin(angle) * to);
    }
    c.stroke();
    c.restore();
  });

/** Where the weapon strikes something in front of him. */
const burst = ({ x, y, size, colour }: Hit) => {
  rays(0.42, x + size * 2.9, y - size * 0.8, size * 1.5, colour);
  addSparks(x + size * 2.9, y - size * 0.8, 24, 460, colour);
};

const fountain = ({ x, y, size, colour }: Hit) => addFountain(x + size * 1.2, y - size * 0.4, size * 0.6, colour);

/** A pillar of light out of the floor. */
const pillar = (hit: Hit) => {
  const { y, size, colour } = hit;
  const x = hit.x + size * 1.5;
  const reach = size * 3.1;
  addFlash(0.55, (c, done) => {
    const height = reach * Math.sqrt(clamp(done * 2.2));
    const wide = reach * 0.2 * (1 - done);
    c.save();
    c.globalAlpha = 1 - smooth(0.35, 1, done);
    c.shadowColor = colour;
    c.shadowBlur = 34;
    for (const [part, fill] of [[1, colour], [0.5, '#fff']] as const) {
      const w = wide * part;
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(x - w, y);
      c.quadraticCurveTo(x - w * 1.3, y - height * 0.55, x, y - height * (0.75 + 0.25 * part));
      c.quadraticCurveTo(x + w * 1.3, y - height * 0.55, x + w, y);
      c.fill();
    }
    c.restore();
  });
  floorRing(x, y, size * 1.4, colour);
  addDust(x, y, 8, 130);
  fountain(hit);
};

/** Fire, water, earth and lightning fly out side by side. */
const ELEMENTS = ['#FF6A2E', '#3FA9FF', '#F0B03E', '#B58CFF'];
const elements = ({ x, y, size }: Hit) => {
  const from = x + size * 1.7;
  const cy = y - size * 0.95;
  addFlash(0.46, (c, done) => {
    const gone = 1 - (1 - done) ** 2;
    c.globalAlpha = 1 - smooth(0.6, 1, done);
    ELEMENTS.forEach((colour, i) => {
      const angle = (i - 1.5) * 0.3;
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      const head = size * (0.3 + 2.4 * gone);
      const tail = Math.max(0, head - size * 1.3 * (1 - done));
      const r = size * 0.17 * (1 - done * 0.4);
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(from + dx * tail, cy + dy * tail);
      c.lineTo(from + dx * head - dy * r, cy + dy * head + dx * r);
      c.arc(from + dx * head, cy + dy * head, r, angle + 1.57, angle - 1.57, true);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(from + dx * head, cy + dy * head, r * 0.5, 0, 6.3);
      c.fill();
    });
    c.globalAlpha = 1;
  });
  for (const colour of ELEMENTS) addSparks(from + size * 0.4, cy, 6, 420, colour);
};

/** The first attack of every weapon is its own; the pictures of the other two are a-<weapon>-b and -c. */
export const WEAPONS: Record<Weapon, { colour: string; attacks: [Attack, Attack, Attack] }> = {
  sword: {
    colour: SWORD_BLUE,
    attacks: [
      { length: FIRST_SLASH.length, hits: [[(FIRST_SLASH.hits / FIRST_SLASH.length) * 12, firstSlash]] },
      { length: 0.6, hits: [[4, cutUp]] },
      { length: 0.56, hits: [[3.6, lunge]] },
    ],
  },
  shard: {
    colour: '#FF5E6C',
    attacks: [
      { length: 0.62, hits: [[3, cutDown], [7, cutUp]] },
      { length: 0.8, hits: [[2.5, spin], [7.6, cutDown]] },
      { length: 0.8, hits: [[3, lunge], [6.6, cutUp]] },
    ],
  },
  coin: {
    colour: '#FFC24B',
    attacks: [
      { length: 0.82, hits: [[7, slam]] },
      { length: 0.9, hits: [[3, spin], [7.3, burst]] },
      { length: 0.85, hits: [[4, cutUp], [4.6, fountain]] },
    ],
  },
  key: {
    colour: '#FF8A4C',
    attacks: [
      { length: 0.72, hits: [[2.5, spin], [5.5, spin]] },
      { length: 0.85, hits: [[5.7, cutDown], [7, slam]] },
      { length: 0.95, hits: [[3, lunge], [7, burst]] },
    ],
  },
  scissors: {
    colour: '#FF9FC4',
    attacks: [
      { length: 0.7, hits: [[4, snip], [8, snip]] },
      { length: 0.8, hits: [[6, bigSnip]] },
      { length: 0.85, hits: [[2.5, spin], [8, snip]] },
    ],
  },
  candle: {
    colour: '#4FE0C8',
    attacks: [
      { length: 0.74, hits: [[2, stab], [5, stab], [8, stab]] },
      { length: 0.85, hits: [[3.8, cutDown], [9, lunge]] },
      { length: 0.95, hits: [[3.5, cutUp], [5.5, pillar]] },
    ],
  },
  fork: {
    colour: '#9BE87A',
    attacks: [
      { length: 0.78, hits: [[2, stab], [6.6, cutUp]] },
      { length: 0.88, hits: [[5.8, cutDown], [7, slam], [7, fountain]] },
      { length: 0.95, hits: [[3, lunge], [6, burst]] },
    ],
  },
  staff: {
    colour: '#B58CFF',
    attacks: [
      { length: 0.86, hits: [[5.8, elements]] },
      { length: 0.95, hits: [[8.6, pillar], [8.6, elements]] },
      { length: 0.92, hits: [[2.5, spin], [6.8, burst]] },
    ],
  },
};

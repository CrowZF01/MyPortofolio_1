import type { Point } from '../../engine/maths';

/** The magic circles, one for fire and one for wind. Drawn once in three layers, which then turn on their own. */
export type Element = 'fire' | 'wind';
const COLOURS = { fire: '#FF7A2E', wind: '#35D6C0' };
const CORES = { fire: '#FFF0C2', wind: '#EFFFFB' };
const SIZE = 640;
const TURN = Math.PI * 2;

type Pen = CanvasRenderingContext2D;

/** One layer. Its middle is (0, 0) and its edge is at 1. Every line gets a glow and a bright core. */
function layer(element: Element, draw: (pen: Pen) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const pen = canvas.getContext('2d')!;
  pen.translate(SIZE / 2, SIZE / 2);
  pen.scale(SIZE / 2.24, SIZE / 2.24);
  pen.lineCap = pen.lineJoin = 'round';
  pen.shadowColor = COLOURS[element];
  for (const [colour, wider, blur] of [[COLOURS[element], 0.026, 26], [CORES[element], 0, 5]] as const) {
    pen.strokeStyle = pen.fillStyle = colour;
    pen.shadowBlur = blur;
    const stroke = pen.stroke.bind(pen);
    pen.stroke = () => {
      const width = pen.lineWidth;
      pen.lineWidth = width + wider;
      stroke();
      pen.lineWidth = width;
    };
    draw(pen);
    pen.stroke = stroke;
  }
  return canvas;
}

function line(pen: Pen, points: Point[], width: number, closed = false) {
  pen.lineWidth = width;
  pen.beginPath();
  points.forEach(([x, y]) => pen.lineTo(x, y));
  if (closed) pen.closePath();
  pen.stroke();
}
function ring(pen: Pen, x: number, y: number, r: number, width: number) {
  pen.lineWidth = width;
  pen.beginPath();
  pen.arc(x, y, r, 0, TURN);
  pen.stroke();
}
const at = (angle: number, r: number): Point => [Math.cos(angle) * r, Math.sin(angle) * r];
function around(pen: Pen, count: number, draw: (i: number) => void) {
  for (let i = 0; i < count; i++) {
    pen.save();
    pen.rotate((i / count) * TURN);
    draw(i);
    pen.restore();
  }
}

/** Letters that belong to no alphabet. Every stroke is a list of points between -1 and 1. */
const RUNES: Point[][][] = [
  [[[-0.6, 1], [-0.6, -1], [0.6, -0.2], [-0.6, 0.3]]],
  [[[0, 1], [0, -1]], [[-0.7, -0.4], [0, -1], [0.7, -0.4]]],
  [[[-0.6, -1], [0.6, 0], [-0.6, 1]], [[0.6, -1], [0.6, 1]]],
  [[[-0.7, 1], [0, -1], [0.7, 1]], [[-0.35, 0.2], [0.35, 0.2]]],
  [[[0, 1], [0, -0.1], [-0.7, -1]], [[0, -0.1], [0.7, -1]]],
  [[[-0.6, -1], [0.6, -1], [-0.6, 1], [0.6, 1]]],
  [[[0, -1], [0.7, 0], [0, 1], [-0.7, 0], [0, -1]]],
];
function runes(pen: Pen, count: number, r: number, size: number) {
  around(pen, count, (i) => {
    pen.translate(0, -r);
    for (const stroke of RUNES[(i * 3 + (i >> 2)) % RUNES.length]) line(pen, stroke.map(([x, y]): Point => [x * size * 0.62, y * size]), 0.011);
  });
}

/** A flame that stands on (0, `foot`). */
function flame(pen: Pen, foot: number, height: number) {
  const w = height * 0.42;
  pen.beginPath();
  pen.moveTo(0, foot - height);
  pen.bezierCurveTo(w * 0.3, foot - height * 0.62, w, foot - height * 0.5, w * 0.82, foot - height * 0.2);
  pen.quadraticCurveTo(w * 0.6, foot, 0, foot);
  pen.quadraticCurveTo(-w * 0.6, foot, -w * 0.82, foot - height * 0.2);
  pen.bezierCurveTo(-w * 0.9, foot - height * 0.42, -w * 0.35, foot - height * 0.5, 0, foot - height);
}
/** A line that rolls up, like wind in an old print. */
function curl(pen: Pen, r: number, turns: number, width: number) {
  const points: Point[] = [];
  for (let i = 0; i <= 40; i++) points.push(at((i / 40) * turns * TURN, r * (1 - (i / 40) * 0.86)));
  line(pen, points, width);
}

const ART: Record<Element, ((pen: Pen) => void)[]> = {
  fire: [
    (pen) => {
      ring(pen, 0, 0, 0.99, 0.02);
      ring(pen, 0, 0, 0.8, 0.012);
      runes(pen, 28, 0.895, 0.052);
      around(pen, 16, () => {
        flame(pen, -1, 0.09);
        pen.fill();
      });
    },
    (pen) => {
      // Three long triangles, and a small flame where each of them points.
      for (let i = 0; i < 3; i++) line(pen, [0, 1, 2].map((k) => at((i / 9 + k / 3) * TURN - Math.PI / 2, 0.79)), 0.011, true);
      ring(pen, 0, 0, 0.42, 0.014);
      around(pen, 9, () => {
        flame(pen, -0.5, 0.13);
        pen.lineWidth = 0.008;
        pen.stroke();
      });
    },
    (pen) => {
      flame(pen, 0.27, 0.58);
      pen.lineWidth = 0.022;
      pen.stroke();
      flame(pen, 0.2, 0.26);
      pen.fill();
    },
  ],
  wind: [
    (pen) => {
      ring(pen, 0, 0, 0.99, 0.014);
      ring(pen, 0, 0, 0.94, 0.008);
      ring(pen, 0, 0, 0.76, 0.012);
      runes(pen, 24, 0.85, 0.05);
    },
    (pen) => {
      // Six waves that roll in from the edge.
      around(pen, 6, () => {
        pen.translate(0.53, 0);
        curl(pen, 0.2, 1.5, 0.013);
        line(pen, [[0.2, 0], [0.17, -0.16], [0.04, -0.33], [-0.12, -0.42]], 0.011);
      });
      ring(pen, 0, 0, 0.3, 0.01);
    },
    (pen) =>
      around(pen, 3, () => {
        pen.translate(0.1, 0);
        curl(pen, 0.13, 1.25, 0.02);
      }),
  ],
};

const made: Partial<Record<Element, HTMLCanvasElement[]>> = {};
const layers = (element: Element) => (made[element] ??= ART[element].map((draw) => layer(element, draw)));
/** Drawing them takes a moment, so it is done before the first spell. */
export const prepareCircles = () => {
  layers('fire');
  layers('wind');
};

interface Circle {
  x: number;
  y: number;
  /** Half its width and height. Unequal, it is seen from the side or lies on the ground. */
  rx: number;
  ry: number;
  lean?: number;
  /** 0 to 1: how much of it has been written. */
  written: number;
  opacity: number;
  /** In seconds. */
  time: number;
}

export function drawCircle(c: Pen, element: Element, { x, y, rx, ry, lean = 0, written, opacity, time }: Circle) {
  if (written <= 0 || opacity <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(lean);
  c.scale(rx * 1.12, ry * 1.12);

  // A little shade under it, so it can be read in front of a bright sky too.
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, 'rgba(26,16,84,.5)');
  shade.addColorStop(0.8, 'rgba(26,16,84,.36)');
  shade.addColorStop(1, 'rgba(26,16,84,0)');
  c.globalAlpha = opacity * written;
  c.fillStyle = shade;
  c.fillRect(-1, -1, 2, 2);

  // It is written round and round, as if by a pen.
  if (written < 1) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 1.5, -Math.PI / 2, -Math.PI / 2 + TURN * written);
    c.clip();
  }
  const [rim, star, heart] = layers(element);
  for (const [picture, turn, strength] of [[rim, 0.7, 1], [star, -1.1, 0.95], [heart, 0, 1]] as const) {
    c.save();
    c.rotate(element === 'wind' && picture === heart ? time * 5 : time * turn);
    c.globalAlpha = opacity * strength;
    c.drawImage(picture, -1, -1, 2, 2);
    c.restore();
  }
  c.restore();
}

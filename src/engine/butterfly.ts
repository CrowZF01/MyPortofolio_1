import { coldGlow } from './images';
import { clamp, still } from './maths';
import { pointer } from './pointer';
import { front as c, small, view } from './view';

const TAIL = 26;

/** A butterfly of light that flies after the pointer and leaves a ribbon behind. */
export const butterfly = { x: pointer.x, y: pointer.y };
/** A few words beside the butterfly about what is under the pointer. Cleared on every frame. */
export const hint = { text: '' };
const speed = { x: 0, y: 0 };
const tail: { x: number; y: number }[] = [];

export function drawButterfly(time: number) {
  if (!pointer.inside) return;
  speed.x = (speed.x + (pointer.x + 20 - butterfly.x) * 0.055) * 0.74;
  speed.y = (speed.y + (pointer.y + 24 - butterfly.y) * 0.055) * 0.74;
  butterfly.x += speed.x;
  butterfly.y += speed.y;
  if (small()) return;

  if (!still) tail.unshift({ x: butterfly.x, y: butterfly.y + Math.sin(time / 80) * 3 });
  tail.length = Math.min(tail.length, TAIL);
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  for (let i = 1; i < tail.length; i++) {
    const fade = 1 - i / TAIL;
    c.globalAlpha = fade * 0.5;
    c.strokeStyle = i % 2 ? '#9FB4FF' : '#8FE4FF';
    c.lineWidth = 9 * fade * fade + 0.5;
    c.beginPath();
    c.moveTo(tail[i - 1].x, tail[i - 1].y);
    c.lineTo(tail[i].x, tail[i].y);
    c.stroke();
  }
  c.globalAlpha = 0.7;
  c.drawImage(coldGlow, butterfly.x - 32, butterfly.y - 32, 64, 64);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;

  c.save();
  c.translate(butterfly.x, butterfly.y);
  c.rotate(clamp(speed.x * 0.03, -0.6, 0.6));
  const beat = Math.hypot(speed.x, speed.y) > 3 ? 38 : 85;
  const open = still ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(time / beat));
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side * open, 1);
    c.fillStyle = 'rgba(244,242,255,.96)';
    c.beginPath();
    c.moveTo(0, -1);
    c.bezierCurveTo(7, -14, 19, -12, 15, -1);
    c.bezierCurveTo(13, 4, 5, 4, 0, 2);
    c.fill();
    c.fillStyle = 'rgba(176,176,255,.95)';
    c.beginPath();
    c.moveTo(0, 1);
    c.bezierCurveTo(7, 3, 12, 8, 8, 14);
    c.bezierCurveTo(4, 14, 1, 8, 0, 4);
    c.fill();
    c.restore();
  }
  c.fillStyle = '#FF8A5C';
  c.beginPath();
  c.ellipse(0, 1.5, 2.2, 6, 0, 0, 6.3);
  c.fill();
  c.restore();
  if (hint.text) drawHint();
}

function drawHint() {
  c.font = '700 16px "Albert Sans", system-ui, sans-serif';
  const w = c.measureText(hint.text).width + 28;
  const x = Math.min(butterfly.x + 18, view.w - w - 8);
  const y = butterfly.y + 8;
  c.fillStyle = '#F1F0FF';
  c.beginPath();
  c.moveTo(x + 8, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w - 8, y + 34);
  c.lineTo(x, y + 34);
  c.fill();
  c.fillStyle = '#130E40';
  c.fillText(hint.text, x + 14, y + 23);
}

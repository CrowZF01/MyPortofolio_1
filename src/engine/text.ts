import { clamp, still } from './maths';

const RUNES = 'ΛΞΠΣΦΨΩΓΔ◇△▽†';
const seen = new WeakSet<Element>();

/** Letters settle out of runes. Each word keeps its final width, so no line moves while it happens. */
function settle(element: HTMLElement) {
  const text = element.textContent ?? '';
  const words = text.split(' ');
  element.textContent = '';
  const spans = words.map((word, i) => {
    const span = document.createElement('span');
    span.className = 'wd';
    span.textContent = word;
    element.append(span, i < words.length - 1 ? ' ' : '');
    return span;
  });
  const widths = spans.map((s) => s.getBoundingClientRect().width);
  spans.forEach((s, i) => (s.style.width = `${widths[i]}px`));

  const length = Math.min(1300, 420 + text.length * 13);
  const start = performance.now();
  const step = (now: number) => {
    const done = clamp((now - start) / length);
    if (done === 1) {
      element.textContent = text;
      return;
    }
    const cut = done * text.length;
    let n = 0;
    words.forEach((word, i) => {
      let out = '';
      for (const letter of word) {
        out += n < cut ? letter : n < cut + 16 ? RUNES[Math.floor(Math.random() * RUNES.length)] : '\u00A0';
        n++;
      }
      n++;
      spans[i].textContent = out;
    });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Shows a `[data-dec]` text for the first time. Until then it is hidden by opening.css. */
export function reveal(element: HTMLElement) {
  if (seen.has(element)) return;
  seen.add(element);
  element.classList.add('said');
  if (!still) settle(element);
}

if (!still) document.documentElement.classList.add('js');

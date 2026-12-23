import './styles/fonts.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/controls.css';
import './styles/opening.css';
import './links';
import { drawButterfly } from './engine/butterfly';
import { drawHits } from './engine/effects';
import { still } from './engine/maths';
import { updatePointer } from './engine/pointer';
import { progress, track, updateScroll } from './engine/scroll';
import { drawSky } from './engine/sky';
import { front, resize, stage, view, world } from './engine/view';
import { drawOpeningStage, drawOpeningWorld, openingSky, updateOpening } from './scenes/opening/opening';
import { startTitle } from './scenes/opening/title';
import { slashOnClick } from './shiba/shiba';

const page = document.querySelector('main')!;
const bar = document.querySelector<HTMLElement>('#bar')!;
track(page);

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  const time = still ? 0 : now;
  updateScroll(dt);
  updatePointer(dt);
  updateOpening(dt, time);

  world.setTransform(view.worldDensity, 0, 0, view.worldDensity, 0, 0);
  world.clearRect(0, 0, view.w, view.h);
  world.imageSmoothingQuality = 'medium';
  drawOpeningWorld(time);

  drawSky(dt, openingSky());

  stage.clearRect(0, 0, view.w, view.h);
  drawOpeningStage(dt, time);

  front.clearRect(0, 0, view.w, view.h);
  drawHits(dt);
  drawButterfly(time);

  bar.style.transform = `scaleX(${progress(page)})`;
  requestAnimationFrame(frame);
}

// A mouse slashes when the button goes down. A finger only when it was a tap, so scrolling never slashes.
addEventListener('pointerdown', (e) => e.pointerType !== 'touch' && slashOnClick(), { passive: true });
addEventListener('click', (e) => (e as PointerEvent).pointerType === 'touch' && slashOnClick());

resize();
Promise.all([document.fonts.load('900 80px Cinzel', 'FELIX'), document.fonts.ready]).then(startTitle, startTitle);
setTimeout(startTitle, 2500);
requestAnimationFrame(frame);

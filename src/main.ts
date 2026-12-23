import './styles/fonts.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/controls.css';
import './styles/opening.css';
import './styles/projects.css';
import './styles/details.css';
import './links';
import { drawButterfly } from './engine/butterfly';
import { drawHits } from './engine/effects';
import { still } from './engine/maths';
import { updatePointer } from './engine/pointer';
import { progress, track, updateScroll } from './engine/scroll';
import { drawSky } from './engine/sky';
import { front, resize, stage, stageCanvas, view, world } from './engine/view';
import { drawHall } from './scenes/hall';
import { cutAir, drawOpeningStage, drawOpeningWorld, hallRise, openingSky, updateOpening } from './scenes/opening/opening';
import { startTitle } from './scenes/opening/title';
import { detailsOpen, route } from './scenes/projects/details';
import { drawProjectsStage, hallCamera, hallVeil, inProjects, updateProjects } from './scenes/projects/projects';
import { attackOnClick } from './shiba/shiba';

const page = document.querySelector('main')!;
const bar = document.querySelector<HTMLElement>('#bar')!;
track(page);

const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav a.l')];
let place = '';
function enter(next: string) {
  if (next === place) return;
  place = next;
  links.forEach((a) => a.classList.toggle('on', a.hash === `#${place}`));
  // In the projects the shiba stands in front of the page, in the opening behind the words.
  stageCanvas.style.zIndex = place === 'arm' ? '5' : '';
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  const time = still ? 0 : now;
  updateScroll(dt);
  updatePointer(dt);
  if (!detailsOpen()) drawPage(dt, time);

  front.clearRect(0, 0, view.w, view.h);
  drawHits(dt);
  drawButterfly(time);
  requestAnimationFrame(frame);
}

function drawPage(dt: number, time: number) {
  updateOpening(dt, time);
  updateProjects(dt);
  enter(inProjects() ? 'arm' : 'hero');

  world.setTransform(view.worldDensity, 0, 0, view.worldDensity, 0, 0);
  world.clearRect(0, 0, view.w, view.h);
  world.imageSmoothingQuality = 'medium';
  if (place === 'hero') drawOpeningWorld();
  drawHall(time, hallRise(), hallCamera(), hallVeil());

  drawSky(dt, openingSky());

  stage.clearRect(0, 0, view.w, view.h);
  if (place === 'hero') drawOpeningStage(dt, time);
  else drawProjectsStage(dt, time);

  bar.style.transform = `scaleX(${progress(page)})`;
}

// A mouse attacks when the button goes down. A finger only when it was a tap, so scrolling never attacks.
const strike = () => !detailsOpen() && attackOnClick();
addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType !== 'touch') strike();
    if (place === 'hero' && !detailsOpen()) cutAir(e.clientX, e.clientY);
  },
  { passive: true },
);
addEventListener('click', (e) => (e as PointerEvent).pointerType === 'touch' && strike());

resize();
Promise.all([document.fonts.load('900 80px Cinzel', 'FELIX'), document.fonts.ready]).then(startTitle, startTitle);
setTimeout(startTitle, 2500);
route();
requestAnimationFrame(frame);

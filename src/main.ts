import './styles/fonts.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/controls.css';
import './styles/opening.css';
import './styles/projects.css';
import './styles/details.css';
import './styles/skills.css';
import './styles/road.css';
import './styles/album.css';
import './styles/ending.css';
import './links';
import { drawButterfly, hint } from './engine/butterfly';
import { cutAir, drawDust, drawHits, hitting } from './engine/effects';
import { still } from './engine/maths';
import { updatePointer } from './engine/pointer';
import { progress, track, updateScroll } from './engine/scroll';
import { drawSky } from './engine/sky';
import { front, frontCanvas, pace, resize, small, stage, stageCanvas, view, world } from './engine/view';
import { albumArrived, albumOpen, albumSpot, albumWantsShiba, drawAlbumWorld, inAlbum } from './scenes/album';
import { camperInWindow, drawEnding, endingArrived, endingReady, inEnding } from './scenes/ending/ending';
import {
  drawOpeningStage,
  drawOpeningWorld,
  onlyCave,
  openingProgress,
  openingSky,
  touchDown,
  updateOpening,
} from './scenes/opening/opening';
import { startTitle } from './scenes/opening/title';
import { detailsOpen, route } from './scenes/projects/details';
import {
  atWork,
  drawProjects,
  drawReturning,
  leaveWork,
  onlyRoom,
  pastOpening,
  projectsSpot,
  quitWork,
  updateProjects,
} from './scenes/projects/projects';
import { drawRoadWorld, inRoad, roadArrived, roadSpot, roadWantsShiba, skillsLeft, updateRoad } from './scenes/road/road';
import { drawJellyfish } from './scenes/road/water';
import { boxCovers } from './scenes/skills/box';
import {
  drawSkillsWorld,
  inSkills,
  skillsArrived,
  skillsSpot,
  skillsWantShiba,
  updateSkills,
} from './scenes/skills/skills';
import { drawTeleport, teleportFollows, teleporting } from './scenes/teleport';
import { fetchTheRest } from './shiba/sheets';
import { attackOnClick, drawShiba, shibaPose } from './shiba/shiba';
import { headingTo, leaping, resetTravel, travel } from './shiba/travel';

const page = document.body;
const bar = document.querySelector<HTMLElement>('#bar')!;
track(page);

const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav a.l')];
type Place = 'hero' | 'arm' | 'room' | 'road' | 'part' | 'end';
let place: Place | '' = '';
function enter(next: Place) {
  if (next === place) return;
  if (place === 'hero' && next === 'arm') touchDown();
  place = next;
  links.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${place}`)));
}

function placeNow(): Place {
  if (!pastOpening()) return 'hero';
  if (inEnding()) return 'end';
  if (inAlbum()) return 'part';
  if (inRoad()) return 'road';
  return inSkills() ? 'room' : 'arm';
}

/** Something lies over the page, so the page itself does not answer to clicks. */
const covered = () => detailsOpen() || albumOpen();

let last = performance.now();
let frontEmpty = false;
function frame(now: number) {
  // A phone with a screen of 120 pictures a second gets half of them: just as smooth to the eye, and the phone stays cool.
  if (small() && now - last < 10) return void requestAnimationFrame(frame);
  pace(now - last);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  hint.text = '';
  const time = still ? 0 : now;
  updateScroll(dt);
  updatePointer(dt);
  if (!detailsOpen()) drawPage(dt, time);

  // A phone has no butterfly, so the front layer is mostly empty there. Then it is not shown at all.
  const empty = small() && !hitting() && !teleporting();
  if (!empty || !frontEmpty) front.clearRect(0, 0, view.w, view.h);
  if (empty !== frontEmpty) frontCanvas.style.display = (frontEmpty = empty) ? 'none' : '';
  drawHits(dt);
  drawTeleport(time);
  drawButterfly(time);
  requestAnimationFrame(frame);
}

function drawPage(dt: number, time: number) {
  updateOpening(dt, time);
  enter(placeNow());
  updateProjects(dt, place === 'hero' ? openingProgress() : undefined);
  updateSkills(dt, time, place === 'room');
  updateRoad(dt);

  world.setTransform(view.worldDensity, 0, 0, view.worldDensity, 0, 0);
  world.clearRect(0, 0, view.w, view.h);
  world.imageSmoothingQuality = 'medium';
  if (place === 'hero') drawOpeningWorld();
  drawProjects(time, 1 - skillsArrived());
  drawSkillsWorld(dt, time, skillsLeft());
  const water = roadArrived() * (1 - albumArrived());
  drawRoadWorld(water);
  drawAlbumWorld(time, albumArrived() * (1 - endingArrived()));

  drawSky(
    dt,
    [
      ...openingSky(),
      ['skills', skillsArrived()],
      ['road', roadArrived()],
      ['album', albumArrived()],
      ['ending', endingArrived()],
    ],
    place === 'hero' ? onlyCave() : place === 'arm' && onlyRoom(),
  );

  drawJellyfish(dt, water);

  stage.clearRect(0, 0, view.w, view.h);
  if (place === 'hero') {
    resetTravel();
    stageCanvas.style.zIndex = '';
    drawOpeningStage(dt, time);
  } else drawPageStage(dt);

  drawEnding(dt, time);

  bar.style.transform = `scaleX(${progress(page)})`;
}

/** The shiba's spots after the opening, in page order. */
const SPOTS = [projectsSpot, skillsSpot, roadSpot, albumSpot];
const ROAD = 2;

const spotNow = () => {
  if (albumWantsShiba()) return 3;
  if (roadWantsShiba()) return ROAD;
  return skillsWantShiba() ? 1 : 0;
};

function drawPageStage(dt: number) {
  const before = shibaPose();
  let pose = travel(dt, SPOTS, spotNow(), before, teleporting());
  if (teleporting()) quitWork();
  else if (headingTo() === 0 && !leaping()) pose = atWork(dt, before);
  else leaveWork(before);
  // In front of the page, except in the opening, on the road and behind an open box, where the words matter more.
  stageCanvas.style.zIndex = (headingTo() === ROAD && !leaping()) || boxCovers() ? '' : '5';
  drawDust(dt);
  drawReturning(dt);
  drawShiba(dt, pose);
}

teleportFollows(
  () => camperInWindow() ?? shibaPose(),
  () => !inEnding() || endingReady(),
);

// Every click cuts the air, and makes the shiba attack. A finger does it only with a tap, so swiping stays calm.
// The one exception is the opening, where every touch cuts.
addEventListener(
  'pointerdown',
  (e) => {
    if (covered()) return;
    if (e.pointerType !== 'touch' && place !== 'end') attackOnClick();
    if (e.pointerType !== 'touch' || place === 'hero') cutAir(e.clientX, e.clientY);
  },
  { passive: true },
);
addEventListener('click', (e) => {
  if ((e as PointerEvent).pointerType !== 'touch' || covered()) return;
  if (place !== 'end') attackOnClick();
  if (place !== 'hero') cutAir(e.clientX, e.clientY);
});

resize();
Promise.all([document.fonts.load('900 80px Cinzel', 'FELIX'), document.fonts.ready]).then(startTitle, startTitle);
setTimeout(startTitle, 2500);
route();
requestAnimationFrame(frame);
// Everything the opening does not need can wait until it is on screen.
const soon = () => setTimeout(fetchTheRest, 300);
if (document.readyState === 'complete') soon();
else addEventListener('load', soon);

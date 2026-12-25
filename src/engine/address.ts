/**
 * Where the pictures are. Every public/img/<name>.webp has two lighter copies, made by art-source/avif.py:
 * l/<name>.avif for a wide window and s/<name>.avif for a phone. The .webp itself is for old browsers,
 * and for pictures that have no copies yet.
 */
/** The mark behind each address, see vite.config.ts. */
declare const __PICTURES__: Record<string, string>;
const mark = (name: string) => (__PICTURES__[name] ? `?v=${__PICTURES__[name]}` : '');

const BASE = `${import.meta.env.BASE_URL}img/`;

/** One white pixel. A browser that can open it can open the light copies. */
const PIXEL =
  'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAAGiAhoNCAyEx2Hh4Wd3HHHAsAAAJA1jjx9IcA=';
async function opensAvif() {
  const image = new Image();
  image.src = PIXEL;
  return image.decode().then(() => image.width > 0, () => false);
}
const copies = (await opensAvif()) ? (innerWidth <= 820 ? 's/' : 'l/') : null;

export const plainAddress = (name: string) => `${BASE}${name}.webp${mark(name)}`;
export const address = (name: string) => (copies ? `${BASE}${copies}${name}.avif${mark(name)}` : plainAddress(name));

/** For a picture in the page: without its light copy it takes the .webp after all. */
function useWebp(image: HTMLImageElement) {
  image.parentElement?.querySelectorAll(':scope > source').forEach((source) => source.remove());
  if (image.src.includes('.avif')) image.src = image.src.replace(/\/[sl]\/([^/]+)\.avif/, '/$1.webp');
}
addEventListener('error', (e) => e.target instanceof HTMLImageElement && e.target.isConnected && useWebp(e.target), true);
// Those that failed before this file was here.
for (const image of document.images) if (image.complete && image.currentSrc && !image.naturalWidth) useWebp(image);

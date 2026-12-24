// Photographs the mockup and the site at the same scroll positions and measures the difference.
//
// Needs Playwright, which is not installed by default because it downloads a browser:
//   npm i --no-save playwright && npx playwright install chromium
// Then run `npm run mockup` and `npm run dev` in two terminals, and:
//   npm run compare                    the menu only
//   npm run compare -- hero 0 0.2 1    a section, at these points of its own scroll
//   npm run compare -- page=finlix 0 1   the page of one project
// CLICK='#more,#nv' clicks these first, and SIZE=1366x641 looks at one other window size.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const SITE = process.env.SITE ?? 'http://localhost:5173/';
const MOCKUP = process.env.MOCKUP ?? 'http://localhost:5174/';
const SIZES = process.env.SIZE ? [process.env.SIZE.split('x').map(Number)] : [[1440, 810], [1000, 760], [390, 844]];
const CLICKS = process.env.CLICK?.split(',') ?? [];
const OUT = new URL('./output/', import.meta.url);
const [section, ...points] = process.argv.slice(2);
const detail = section?.startsWith('page=') ? section.slice(5) : null;

// The mockup asks Google for its fonts. Give it the site's own files so both use the same letters.
const face = async (family, folder, weight) => {
  const file = new URL(`../node_modules/@fontsource/${folder}/files/${folder}-latin-${weight}-normal.woff2`, import.meta.url);
  return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${(await readFile(file)).toString('base64')})}`;
};
const fonts = (await Promise.all([
  ...[500, 700, 900].map((w) => face('Cinzel', 'cinzel', w)),
  ...[400, 500, 600, 700].map((w) => face('Albert Sans', 'albert-sans', w)),
  face('Caveat', 'caveat', 700),
])).join('');

// Freeze chance and time, so only real differences are left.
const freeze = () => {
  Math.random = () => 0.3; // the same whatever order the parts ask in
  let now = 1;
  const queue = new Map();
  let id = 0;
  performance.now = () => now;
  window.requestAnimationFrame = (f) => (queue.set(++id, f), id);
  window.cancelAnimationFrame = (n) => queue.delete(n);
  window.__run = (ms) => {
    for (let t = 0; t < ms; t += 1000 / 60) {
      now += 1000 / 60;
      const due = [...queue.values()];
      queue.clear();
      due.forEach((f) => f(now));
    }
  };
};

const open = async (browser, url, width, height) => {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => console.log(`  error on ${url}: ${e.message}`));
  await page.route('**/fonts.googleapis.com/**', (r) => r.fulfill({ body: fonts, contentType: 'text/css' }));
  await page.addInitScript(freeze);
  await page.goto(detail ? `${url}#${detail}` : url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.mouse.move(width * 0.6, height * 0.3); // the butterfly follows, in the same place on both
  await page.evaluate(() => window.__run(3000));
  return page;
};

const difference = (page, a, b) => page.evaluate(async ([x, y]) => {
  const read = async (src) => {
    const image = new Image();
    image.src = `data:image/png;base64,${src}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const c = canvas.getContext('2d');
    c.drawImage(image, 0, 0);
    return c.getImageData(0, 0, image.width, image.height).data;
  };
  const [p, q] = [await read(x), await read(y)];
  if (p.length !== q.length) return 100;
  let off = 0;
  for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24) off++;
  return (off / (p.length / 4)) * 100;
}, [a.toString('base64'), b.toString('base64')]);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const blank = await browser.newPage();
let worst = 0;
for (const [width, height] of SIZES) {
  const pages = [await open(browser, MOCKUP, width, height), await open(browser, SITE, width, height)];
  for (const point of section ? points : [null]) {
    const shots = [];
    for (const [i, page] of pages.entries()) {
      if (section) {
        await page.evaluate(([id, at]) => {
          const e = document.getElementById(id);
          if (!e) return document.getElementById('det').scrollTo({ top: document.getElementById('det').scrollHeight * at, behavior: 'instant' });
          scrollTo({ top: e.offsetTop + (e.offsetHeight - innerHeight) * at, behavior: 'instant' });
        }, [section, Number(point)]);
        await page.evaluate(() => window.__run(500));
        for (const button of CLICKS) await page.evaluate((b) => document.querySelector(b).click(), button);
        await page.waitForTimeout(700); // pictures that are only fetched once they are needed
        await page.evaluate(() => window.__run(2000));
        // The progress line in the menu depends on how long the whole page is, so it is left out.
        shots.push(await page.screenshot({ style: '#bar{visibility:hidden}', animations: 'disabled' }));
      } else shots.push(await page.locator('.nav').screenshot({ style: 'canvas,.vg,main,footer{display:none!important}' }));
      await writeFile(new URL(`${width}-${section ?? 'nav'}-${point ?? 0}-${i ? 'site' : 'mockup'}.png`, OUT), shots[i]);
    }
    const d = await difference(blank, ...shots);
    worst = Math.max(worst, d);
    console.log(`${width}x${height}  ${section ?? 'menu'} ${point ?? ''}  ${d.toFixed(3)}% different`);
  }
  await Promise.all(pages.map((p) => p.close()));
}
await browser.close();
console.log(worst < 0.5 ? 'Same as the mockup.' : 'Not the same yet, look in tests/output.');
process.exitCode = worst < 0.5 ? 0 : 1;

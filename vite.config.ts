import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

/** Links with a picture need a full address. Vercel tells us which one the site has; elsewhere this one is used. */
const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'felix-portofolio-teal.vercel.app'}`;

/**
 * A short mark of what is in each picture, put behind its address: a-idle.avif?v=3f2a91bc. A changed picture has
 * another address, so a browser can never show an old one that it has kept next to the measures of a new one.
 */
const IMG = new URL('./public/img/', import.meta.url);
const PICTURES = Object.fromEntries(
  readdirSync(IMG)
    .filter((file) => file.endsWith('.webp'))
    .map((file) => {
      const name = file.slice(0, -5);
      const hash = createHash('md5');
      for (const copy of [file, `l/${name}.avif`, `s/${name}.avif`]) {
        const path = new URL(copy, IMG);
        if (existsSync(path)) hash.update(readFileSync(path));
      }
      return [name, hash.digest('hex').slice(0, 8)];
    }),
);
const marked = (html: string) =>
  html.replace(/\/img\/(?:[ls]\/)?([\w-]+)\.(?:avif|webp)(?=")/g, (address, name: string) => (PICTURES[name] ? `${address}?v=${PICTURES[name]}` : address));

export default defineConfig({
  define: { __PICTURES__: JSON.stringify(PICTURES) },
  server: { port: 5173, host: true },
  build: { target: 'es2022' },
  plugins: [
    {
      name: 'site-address',
      transformIndexHtml: { order: 'pre', handler: (html) => marked(html).replaceAll('"SITE/', `"${site}/`) },
    },
  ],
});

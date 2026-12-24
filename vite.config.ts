import { defineConfig } from 'vite';

/** Links with a picture need a full address. Vercel tells us which one the site has; elsewhere this one is used. */
const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'felix-portofolio-teal.vercel.app'}`;

export default defineConfig({
  server: { port: 5173, host: true },
  build: { target: 'es2022' },
  plugins: [{ name: 'site-address', transformIndexHtml: (html) => html.replaceAll('"SITE/', `"${site}/`) }],
});

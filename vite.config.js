import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { SECTIONS } from './src/guide/render.js';

/** Fills the <!-- guide:name --> placeholders in guide.html with pre-rendered content, so it shows before any JS runs. */
const guideSections = () => ({
  name: 'guide-sections',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, ctx) => (ctx.filename.endsWith('guide.html') ? html.replace(/<!-- guide:([\w-]+) -->/g, (m, name) => SECTIONS[name]?.() ?? m) : html),
  },
});

export default defineConfig({
  base: './',
  plugins: [guideSections()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        guide: resolve(import.meta.dirname, 'guide.html'),
      },
    },
  },
  server: { host: true },
});

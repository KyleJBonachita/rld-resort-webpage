import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { SECTIONS } from './src/guide/render.js';

/** Fills the <!-- render:name --> placeholders in the pages with pre-rendered content, so it shows before any JS runs. */
const staticSections = () => ({
  name: 'static-sections',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/<!-- render:([\w-]+) -->/g, (m, name) => SECTIONS[name]?.() ?? m),
  },
});

export default defineConfig({
  base: './',
  plugins: [staticSections()],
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

#!/usr/bin/env node
// Bundles the block-character look (src/index.ts) into one browser script with the global RB:
//   node styles/roblox_cartoon/bundle.ts <out.js>
// `three` is the page's global THREE; postprocessing and the block look go inside. It reuses the drawing stage of
// styles/2.5d_cartoon (its painted world pieces, ink, light and camera) and adds its own block characters.
import path from 'node:path';
import { build } from 'esbuild';

const out = process.argv[2];
if (!out) { console.error('usage: node styles/roblox_cartoon/bundle.ts <out.js>'); process.exit(2); }
await build({
  entryPoints: [path.join(import.meta.dirname, 'src', 'index.ts')], bundle: true, format: 'iife', globalName: 'RB',
  target: 'es2022', minify: true, outfile: out, logLevel: 'error',
  plugins: [{ name: 'global-three', setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'global-three' }));
    b.onLoad({ filter: /.*/, namespace: 'global-three' }, () => ({ contents: 'module.exports = globalThis.THREE;', loader: 'js' }));
  } }],
});

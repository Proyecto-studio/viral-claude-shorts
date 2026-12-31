#!/usr/bin/env node
// Bundles the block-character look (src/index.ts) into one browser script with the global RB:
//   node styles/roblox_cartoon/bundle.ts <out.js>
// `three` is the page's global THREE; postprocessing and the block look go inside. It reuses the drawing stage of
// styles/2.5d_cartoon (its painted world pieces, ink, light and camera) and adds its own block characters.
// The shared sources are resolved against THIS style's node_modules, so the old style does not need to be installed.
import path from 'node:path';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const out = process.argv[2];
if (!out) { console.error('usage: node styles/roblox_cartoon/bundle.ts <out.js>'); process.exit(2); }
const HERE = import.meta.dirname;
const req = createRequire(import.meta.url);
await build({
  entryPoints: [path.join(HERE, 'src', 'index.ts')], bundle: true, format: 'iife', globalName: 'RB',
  target: 'es2022', minify: true, outfile: out, logLevel: 'error',
  plugins: [{ name: 'roblox-cartoon-deps', setup(b) {
    // the page already loads three as a global: never bundle a second copy
    b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 'global-three' }));
    b.onLoad({ filter: /.*/, namespace: 'global-three' }, () => ({ contents: 'module.exports = globalThis.THREE;', loader: 'js' }));
    // addons and postprocessing come from this style's pinned dependencies
    b.onResolve({ filter: /^three\/.+/ }, (a) => ({ path: req.resolve(a.path) }));
    b.onResolve({ filter: /^postprocessing$/ }, () => ({ path: path.join(HERE, 'node_modules', 'postprocessing', 'build', 'index.js') }));
  } }],
});

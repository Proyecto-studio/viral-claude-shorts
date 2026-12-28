// Splits a video into one render task per scene (frame ranges), so several GitHub runners can render in parallel.
//   usage: node .github/scripts/chunk-plan.mjs videos/<topic>
//   prints: chunks=[{"i":0,"f0":0,"f1":135,"scene":"hook"},...] and count=9  (ready for $GITHUB_OUTPUT)
// Each chunk starts and ends exactly on a scene cut: the frames are counted with the same rule HyperFrames uses
// (ceil of duration * fps), so when the chunks are joined the result has exactly the same frames as a single render.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node .github/scripts/chunk-plan.mjs videos/<topic>'); process.exit(2); }
const E = JSON.parse(fs.readFileSync(path.join(dir, 'scenes.json'), 'utf8'));
const fps = E.fps || 30;
const EPS = 1e-6;
const frameAt = (t) => { const raw = t * fps; const near = Math.round(raw); return Math.abs(raw - near) <= 1e-3 ? near : Math.ceil(raw - EPS); };
const N = frameAt(E.duration);
const chunks = [];
let f0 = 0;
E.scenes.forEach((s, i) => {
  const f1 = i === E.scenes.length - 1 ? N : frameAt(s.t1);
  if (f1 <= f0) return;
  chunks.push({ i: chunks.length, f0, f1, scene: s.id });
  f0 = f1;
});
if (f0 !== N) { console.error(`chunk-plan: frames do not add up (${f0} vs ${N})`); process.exit(1); }
console.error(chunks.map((c) => `  chunk ${c.i}: ${c.scene.padEnd(8)} frames ${c.f0}-${c.f1 - 1} (${c.f1 - c.f0} frames, ${((c.f1 - c.f0) / fps).toFixed(2)} s)`).join('\n'));
console.error(`  total: ${N} frames (${(N / fps).toFixed(2)} s) in ${chunks.length} chunks`);
console.log(`chunks=${JSON.stringify(chunks)}`);
console.log(`count=${chunks.length}`);
console.log(`fps=${fps}`);
console.log(`frames=${N}`);
console.log(`style=${E.style}`);

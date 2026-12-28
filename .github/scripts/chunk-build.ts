// Cloud render helper: builds the video's project with the style adapter and narrows it to ONE chunk of frames
// (from frame f0 to f1-1), shifted so that the chunk starts at time 0. A single scene (or the part of it that
// falls inside the chunk) is kept, with its times, keys and words moved back by T0 = f0 / fps. Since every pose is
// computed from absolute time and the scene's own keys, the frames are identical to a full render; the chunks are
// encoded separately by different runners and joined afterwards with ffmpeg.
//   usage: node .github/scripts/chunk-build.ts videos/<topic> <chunkIndex> <f0> <f1>
//   -> rewrites <style>/project/index.html in place and prints the render duration.
import fs from 'node:fs';
import path from 'node:path';
import { load } from '../../core/style.ts';

const [dir, iArg, f0Arg, f1Arg] = process.argv.slice(2);
if (!dir || iArg === undefined || f0Arg === undefined || f1Arg === undefined) {
  console.error('usage: node .github/scripts/chunk-build.ts videos/<topic> <chunkIndex> <f0> <f1>');
  process.exit(2);
}
const { v, E, A } = await load(dir);
const fps = E.fps || 30;
const f0 = Number(f0Arg), f1 = Number(f1Arg);
if (!(f1 > f0)) { console.error(`chunk-build: bad frame range ${f0Arg}-${f1Arg}`); process.exit(2); }
const T0 = f0 / fps, T1 = f1 / fps, D = (f1 - f0) / fps;
const round5 = (x: number) => Number(x.toFixed(5));
const after = (t: number) => round5(Math.max(0, t - T0));   // a time from the full video, expressed in this chunk

type Key = { id: string; t: number; [k: string]: unknown };
type SceneT = { id: string; t0: number; t1: number; keys?: Key[]; [k: string]: unknown };
const scenes = E.scenes
  .filter((s) => s.t1 > T0 + 1e-6 && s.t0 < T1 - 1e-6)
  .map((s) => {
    const c = s as unknown as SceneT;
    const out: SceneT = { ...c, t0: after(c.t0), t1: round5(Math.min(c.t1, T1) - T0) };
    if (c.keys) out.keys = c.keys.map((k) => ({ ...k, t: after(k.t) }));
    return out;
  });
if (!scenes.length) { console.error('chunk-build: no scene overlaps this chunk'); process.exit(2); }
const plan = { ...E, duration: round5(D), scenes };

// words (for the title highlight timing in the engine)
const wf = path.join(v, 'words.json');
const allWords: { w: string; t0: number; t1: number }[] = fs.existsSync(wf) ? JSON.parse(fs.readFileSync(wf, 'utf8')).words || [] : [];
const words = allWords
  .filter((w) => w.t1 > T0 + 1e-6 && w.t0 < T1 - 1e-6)
  .map((w) => ({ ...w, t0: after(w.t0), t1: round5(Math.max(0.001, w.t1 - T0)) }));

// build the full project with the repository's own adapter, then rewrite its index.html for this chunk
const htmlPath = A.build(v);
const proj = path.dirname(htmlPath);
let html = fs.readFileSync(htmlPath, 'utf8');
const before = html;

// root duration
html = html.replace(/(<div id="root"[^>]*data-duration=")[^"]*(")/, `$1${D.toFixed(5)}$2`);
// scenes: keep only this chunk's scenes, each covering the whole chunk window
const secs = scenes.map((s, i) =>
  `      <section id="sc-${s.id}" class="clip scene" data-start="${s.t0}" data-duration="${(s.t1 - s.t0).toFixed(5)}" data-track-index="0" style="z-index:${i + 1}">\n` +
  `        <div class="titles"></div>\n      </section>`).join('\n');
html = html.replace(/(<canvas id="gl"[^>]*><\/canvas>\n)[\s\S]*?(\n\s*<\/div>)/, `$1${secs}$2`);
// no audio inside the chunk: mix.ts adds the voice and the music to the joined video afterwards
html = html.replace(/^[ \t]*<audio[^\n]*\n/m, '');
// data for the engine
html = html.replace(/const SCENES = [\s\S]*?;\n/, `const SCENES = ${JSON.stringify(plan)};\n`);
html = html.replace(/const WORDS = [\s\S]*?;\n/, `const WORDS = ${JSON.stringify(words)};\n`);

if (html === before) { console.error('chunk-build: index.html was not rewritten (template changed?)'); process.exit(1); }
for (const needle of [`const SCENES = ${JSON.stringify(plan)};`, `<section id="sc-${scenes[0].id}"`, `data-duration="${D.toFixed(5)}"`]) {
  if (!html.includes(needle)) { console.error(`chunk-build: missing expected piece in index.html: ${needle.slice(0, 60)}`); process.exit(1); }
}
if (/<audio/.test(html)) { console.error('chunk-build: audio tag still present'); process.exit(1); }
fs.writeFileSync(htmlPath, html);
fs.writeFileSync(path.join(proj, 'chunk.json'), JSON.stringify({ chunk: Number(iArg), f0, f1, T0, T1, duration: D, scenes: scenes.map((s) => s.id) }, null, 1));
console.error(`chunk-build: chunk ${iArg} = frames ${f0}-${f1 - 1} (${f1 - f0} frames, ${D.toFixed(3)} s), scenes: ${scenes.map((s) => s.id).join(', ')}`);
// stdout is key=value only, ready for $GITHUB_OUTPUT
console.log(`style=${E.style}`);
console.log(`fps=${fps}`);
console.log(`frames=${f1 - f0}`);
console.log(`duration=${D.toFixed(5)}`);

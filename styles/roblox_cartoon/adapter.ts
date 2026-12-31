// Roblox cartoon: the 3D style's adapter and engine (styles/3d/adapter.ts make3D) with its own folder, port 3005 and
// video files (world-roblox.ts, visuals-roblox.ts), plus:
//   project/roblox.js: the block look as the global RB (articulated block characters + the painted 3D stage)
//   project/cast.js:   the video's cast.json as the global CAST, so scenes call RB.character('valentin', …)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { make3D } from '../3d/adapter.ts';

const HERE = import.meta.dirname;
export default make3D({
  here: HERE, port: '3005', engine: 'HyperFrames + Three.js + postprocessing (Roblox cartoon)', label: 'Roblox cartoon',
  world: 'world-roblox.ts', visuals: 'visuals-roblox.ts',
  extra(proj, video) {
    const r = spawnSync(process.execPath, [path.join(HERE, 'bundle.ts'), path.join(proj, 'roblox.js')], { cwd: HERE, encoding: 'utf8' });
    if (r.status !== 0) throw new Error('could not bundle the block look (src/):\n' + r.stdout + r.stderr);
    const castFile = path.join(video, 'cast.json');
    if (!fs.existsSync(castFile)) throw new Error(`missing cast.json in ${path.relative(process.cwd(), video) || video} (the characters of this video)`);
    const cast = JSON.parse(fs.readFileSync(castFile, 'utf8'));
    if (!Array.isArray(cast.characters) || !cast.characters.length) throw new Error('cast.json needs a "characters" array with at least one character');
    if (!cast.characters.some((c: { id?: string }) => c.id === cast.main)) throw new Error(`cast.json: "main" (${cast.main}) is not one of the characters`);
    fs.writeFileSync(path.join(proj, 'cast.js'), `globalThis.CAST = ${JSON.stringify(cast)};\n`);
    return ['roblox.js', 'cast.js'];
  },
});

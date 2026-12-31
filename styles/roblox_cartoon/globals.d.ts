// What the block-cartoon scenes see on top of the 3D globals (../3d/globals.d.ts): the block look as the global RB.
// The adapter bundles src/index.ts into project/roblox.js (bundle.ts) and the video's cast.json into project/cast.js,
// both loaded after the 3D library.
declare const RB: typeof import('./src/index.ts');
declare const CAST: import('./src/block.ts').CastFile;

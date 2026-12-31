// =====================================================================
//  Roblox cartoon — what the scenes see as the global `RB`.
//  Articulated block characters (rounded cylindrical head, simple friendly face, vivid colours, clean shadows) drawn
//  from the video's cast.json, standing as lit cards in a vivid block world on the 3D style's engine.
//  It reuses the stage (camera, two-tone light, ink lines, lens blur, grade, painted world pieces) of styles/2.5d_cartoon
//  without changing it; this file adds the block cast (src/block.ts) and bundles into project/roblox.js.
//  RULE (same as 3D): everything is posed from the time t. Same t, same picture: frames are captured out of order.
// =====================================================================
export * from "../../2.5d_cartoon/src/index.ts";
export { cast, characters, character, characterOf, block, blinkAt } from "./block.ts";
export type { CastFile, CastMember, BlockActor, BlockBuild, BlockExpr, BlockOpts, BlockPose, HairStyle, TopStyle } from "./block.ts";

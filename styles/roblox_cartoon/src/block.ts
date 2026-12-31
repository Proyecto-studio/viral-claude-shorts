// Original toy-block characters for the Roblox-like cartoon style, drawn on a 600 x 1000 canvas (soles at y = 975).
// Each person is assembled from rounded blocks with visible joints: cylindrical head, torso, two-part arms with hands,
// two-part legs with shoes. The clothes, hair and simple friendly face are painted per character from cast.json.
// No borrowed characters, brands, faces or assets: everything here is generated from a short description.
import type { Pen } from "../../2.5d_cartoon/src/index.ts";

export type HairStyle = "short" | "gentleman" | "bun" | "curly" | "long" | "ponytail" | "bald" | "buzz";
export type TopStyle = "suit" | "blazer" | "hoodie" | "shirt";
export type BlockBuild = "adult" | "slim" | "stout" | "kid";
export type BlockExpr = "smile" | "grin" | "laugh" | "wonder" | "determined" | "neutral" | "worried" | "smile_closed" | "relief" | "talk";
export type BlockPose = "stand" | "wave" | "cheer" | "idea" | "think" | "point" | "present" | "hips" | "clap";

/** one character in videos/<topic>/cast.json */
export interface CastMember {
  id: string;
  name: string;
  role?: string;
  skin: string;
  hair: { style: HairStyle | string; color: string };
  moustache?: string;
  glasses?: boolean;
  freckles?: boolean;
  earrings?: boolean;
  jacket: string;
  topStyle?: TopStyle | string;
  shirt?: string;
  tie?: string;
  buttons?: string;
  accent?: string;
  cuff?: string;
  pants: string;
  shoes: string;
  build?: BlockBuild | string;
  sleeve?: "long" | "short";
}
export interface CastFile {
  main: string;
  title?: string;
  characters: CastMember[];
}
export interface BlockOpts {
  expr?: BlockExpr;
  pose?: BlockPose;
  /** 0..1: wave swing (wave), arm pump (cheer), clap opening (clap: 0 open .. 1 together) */
  wave?: number;
  /** 0 = eyes open, 1 = blink (see blinkAt) */
  blink?: number;
  /** -1 looks left, 0 center, 1 right */
  look?: number;
  /** body lean in degrees (positive leans right) */
  tilt?: number;
  /** head lean in degrees (positive tilts right) */
  headTilt?: number;
}
export interface BlockActor {
  key: string;
  draw: (p: Pen, light: number) => void;
}

const INK = "#1b2238";
const FEAT = "#2a2030";
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

// ---------------- colour helpers ----------------
type RGB = [number, number, number];
const rgbOf = (c: string): RGB => {
  const h = c.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const hexOf = (c: RGB) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
const mixC = (a: string, b: string, t: number): string => {
  const A = rgbOf(a), B = rgbOf(b);
  return hexOf([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
};
const lighten = (c: string, k: number) => mixC(c, "#ffffff", k);
const darken = (c: string, k: number) => mixC(c, "#0b1226", k);

// ---------------- canvas path helpers ----------------
function rpath(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  g.beginPath();
  g.moveTo(x + q, y);
  g.lineTo(x + w - q, y); g.quadraticCurveTo(x + w, y, x + w, y + q);
  g.lineTo(x + w, y + h - q); g.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  g.lineTo(x + q, y + h); g.quadraticCurveTo(x, y + h, x, y + h - q);
  g.lineTo(x, y + q); g.quadraticCurveTo(x, y, x + q, y);
  g.closePath();
}
function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, ol = 0, ink = INK) {
  rpath(g, x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) { g.lineWidth = ol; g.strokeStyle = ink; g.lineJoin = "round"; g.stroke(); }
}
function ellipse(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, fill: string | null, ol = 0, rot = 0, ink = INK) {
  g.beginPath(); g.ellipse(cx, cy, rx, ry, rad(rot), 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) { g.lineWidth = ol; g.strokeStyle = ink; g.stroke(); }
}
function path(g: CanvasRenderingContext2D, pts: [number, number][], fill: string | null, ol = 0, ink = INK) {
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) { g.lineWidth = ol; g.strokeStyle = ink; g.lineJoin = "round"; g.stroke(); }
}
function line(g: CanvasRenderingContext2D, pts: [number, number][], color: string, w: number, cap: CanvasLineCap = "round") {
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = cap; g.lineJoin = "round"; g.stroke();
}

/**
 * One rounded block: soft directional light from `light` (canvas angle the sun comes FROM), crisp highlight on the
 * lit edge and crisp shade on the far edge, then a clean dark outline. Small details pass flat = true (no shade).
 */
function drawBlock(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string, light: number,
  o: { ol?: number; flat?: boolean; shade?: number } = {}) {
  const ol = o.ol ?? 8, lx = Math.cos(light), ly = Math.sin(light);
  rpath(g, x, y, w, h, r);
  if (o.flat) {
    g.fillStyle = color; g.fill();
    if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
    return;
  }
  const k = o.shade ?? 1;
  const sx = lx < 0 ? x : x + w, sy = ly < 0 ? y : y + h, ex = lx < 0 ? x + w : x, ey = ly < 0 ? y + h : y;
  const gr = g.createLinearGradient(sx, sy, ex, ey);
  gr.addColorStop(0, lighten(color, 0.10 * k)); gr.addColorStop(0.46, color); gr.addColorStop(1, darken(color, 0.20 * k));
  g.fillStyle = gr; g.fill();
  g.save(); rpath(g, x, y, w, h, r); g.clip();
  const litW = Math.max(5, Math.min(w * 0.13, 20)), shadeW = Math.max(6, Math.min(w * 0.17, 25));
  if (lx <= 0) {
    g.fillStyle = `rgba(255,255,255,${0.16 * k})`; g.fillRect(x, y, litW, h);
    g.fillStyle = `rgba(7,14,40,${0.15 * k})`; g.fillRect(x + w - shadeW, y, shadeW, h);
  } else {
    g.fillStyle = `rgba(255,255,255,${0.16 * k})`; g.fillRect(x + w - litW, y, litW, h);
    g.fillStyle = `rgba(7,14,40,${0.15 * k})`; g.fillRect(x, y, shadeW, h);
  }
  const topH = Math.max(5, Math.min(h * 0.10, 12));
  if (ly <= 0) { g.fillStyle = `rgba(255,255,255,${0.10 * k})`; g.fillRect(x, y, w, topH); }
  else { g.fillStyle = `rgba(255,255,255,${0.10 * k})`; g.fillRect(x, y + h - topH, w, topH); }
  g.fillStyle = `rgba(7,14,40,${0.12 * k})`; g.fillRect(x, y + h - Math.max(5, Math.min(h * 0.12, 16)), w, Math.max(5, Math.min(h * 0.12, 16)));
  g.restore();
  rpath(g, x, y, w, h, r);
  g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
}

/** a filled hair/gradient shape following an arbitrary path */
function hairFill(g: CanvasRenderingContext2D, pathFn: () => void, color: string, light: number, ol = 8) {
  const lx = Math.cos(light), ly = Math.sin(light);
  const gr = g.createLinearGradient(300 + lx * 130, 150 + ly * 110, 300 - lx * 130, 150 - ly * 110);
  gr.addColorStop(0, lighten(color, 0.18)); gr.addColorStop(0.45, color); gr.addColorStop(1, darken(color, 0.28));
  g.beginPath(); pathFn();
  g.fillStyle = gr; g.fill();
  if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
}

// ---------------- cast ----------------
const castFile = (): CastFile | undefined => (globalThis as unknown as { CAST?: CastFile }).CAST;
export const cast = (): CastFile => {
  const c = castFile();
  if (!c) throw new Error("RB.cast: cast.json was not loaded (the style adapter writes project/cast.js)");
  return c;
};
export const characters = (): CastMember[] => cast().characters;
export const characterOf = (name?: string): CastMember => {
  const f = cast(), id = name ?? f.main;
  const c = f.characters.find((x) => x.id === id);
  if (!c) throw new Error(`RB.character: "${id}" is not in cast.json (there are: ${f.characters.map((x) => x.id).join(", ")})`);
  return c;
};
/** deterministic blink for frame time t (30 fps): about 4 frames every ~2.5-3 s, different per seed */
export const blinkAt = (t: number, seed = 1): number => {
  const f = Math.floor(t * 30 + seed * 11), period = 78 + (seed % 5) * 9, c = ((f % period) + period) % period;
  return c < 4 ? 1 : 0;
};
/** a block character ready for st.person({ id, who: RB.character('valentin', { expr: 'smile', pose: 'wave' }), at }) */
export const character = (name?: string, opts: BlockOpts = {}): BlockActor => {
  const c = characterOf(name);
  const o: Required<Pick<BlockOpts, "expr" | "pose" | "wave" | "blink" | "look" | "tilt" | "headTilt">> = {
    expr: opts.expr ?? "smile", pose: opts.pose ?? "stand", wave: opts.wave ?? 0.25, blink: opts.blink ?? 0, look: opts.look ?? 0,
    tilt: opts.tilt ?? 0, headTilt: opts.headTilt ?? 0,
  };
  const round = (v: number) => Math.round(v * 1000) / 1000;
  const key = `RB|${c.id}|${JSON.stringify([o.expr, o.pose, round(o.wave), round(o.blink), round(o.look), round(o.tilt), round(o.headTilt)])}`;
  return { key, draw: (p, light) => drawCharacter(p.g, light, c, o) };
};
/** alias with a friendly name for scenes */
export const block = character;

// ---------------- character drawing ----------------
type Resolved = { expr: BlockExpr; pose: BlockPose; wave: number; blink: number; look: number; tilt: number; headTilt: number };

const drawLegs = (g: CanvasRenderingContext2D, light: number, c: CastMember, torsoBottom: number, legW: number) => {
  for (const side of [-1, 1] as const) {
    const cx = 300 + side * (legW + 12) / 2;
    drawBlock(g, cx - legW / 2, torsoBottom + 3, legW, 148, 20, c.pants, light, { ol: 8 });
    drawBlock(g, cx - legW / 2, 786, legW, 160, 19, c.pants, light, { ol: 8 });
    // shoe: slightly wider block resting on the ground with a darker sole
    const sw = legW + 18, sx = cx - sw / 2 + side * 4;
    drawBlock(g, sx, 934, sw, 41, 16, c.shoes, light, { ol: 8 });
    g.save(); rpath(g, sx, 934, sw, 41, 16); g.clip();
    g.fillStyle = "rgba(8,12,34,0.30)"; g.fillRect(sx, 964, sw, 12);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(sx + (Math.cos(light) <= 0 ? 8 : sw - 26), 942, 18, 7);
    g.restore();
    rpath(g, sx, 934, sw, 41, 16); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  }
};

const drawTorso = (g: CanvasRenderingContext2D, light: number, c: CastMember, x: number, y: number, w: number, h: number) => {
  const top = c.topStyle ?? "suit", jacket = c.jacket;
  const bx = (px: number) => 300 + (px - 300) * (w / 250);         // keep suit details proportioned to stout/slim builds
  drawBlock(g, x, y, w, h, 30, jacket, light, { ol: 9 });
  if (top === "suit" || top === "blazer") {
    const shirt = c.shirt ?? "#f7f4ec";
    // white shirt V
    path(g, [[bx(252), y + 2], [bx(348), y + 2], [300, y + 118]], shirt, 7);
    if (top === "suit" && c.tie) {
      const tie = c.tie;
      path(g, [[bx(287), y + 12], [bx(313), y + 12], [bx(319), y + 36], [300, y + 48], [bx(281), y + 36]], tie, 6);
      path(g, [[bx(284), y + 42], [bx(316), y + 42], [bx(323), y + 104], [300, y + 130], [bx(277), y + 104]], tie, 6);
      line(g, [[bx(291), y + 54], [bx(295), y + 98]], lighten(tie, 0.34), 5);
    }
    const lap = lighten(jacket, 0.11);
    path(g, [[bx(252), y + 2], [300, y + 116], [bx(278), y + 127], [bx(214), y + 64], [bx(233), y + 3]], lap, 6);
    path(g, [[bx(348), y + 2], [300, y + 116], [bx(322), y + 127], [bx(386), y + 64], [bx(367), y + 3]], lap, 6);
    // buttons + pocket mark
    const btn = c.buttons ?? "#f1c85a";
    ellipse(g, 300, y + 166, 10, 10, btn, 4); ellipse(g, 300, y + 208, 10, 10, btn, 4);
    line(g, [[bx(356), y + 88], [bx(390), y + 88]], lighten(jacket, 0.28), 6);
    line(g, [[300, y + 136], [300, y + h - 8]], darken(jacket, 0.28), 4);
  } else if (top === "hoodie") {
    const dark = darken(jacket, 0.14), deep = darken(jacket, 0.30);
    // waistband
    rr(g, x + 2, y + h - 42, w - 4, 40, 18, dark, 7);
    for (let i = -2; i <= 2; i++) line(g, [[300 + i * 38, y + h - 34], [300 + i * 38, y + h - 10]], darken(jacket, 0.34), 4);
    // kangaroo pocket
    rr(g, bx(232), y + 170, bx(368) - bx(232), 70, 22, dark, 7);
    line(g, [[300, y + 190], [300, y + 232]], darken(jacket, 0.36), 4);
    // hood collar around the neck
    rr(g, bx(222), y - 12, bx(378) - bx(222), 54, 26, dark, 8);
    ellipse(g, 300, y + 12, 47, 15, deep, 6);
    // drawstrings with knots
    const acc = c.accent ?? "#fff4d8";
    line(g, [[bx(284), y + 30], [bx(280), y + 96]], acc, 8);
    line(g, [[bx(316), y + 30], [bx(320), y + 96]], acc, 8);
    ellipse(g, bx(280), y + 101, 7, 7, acc, 4); ellipse(g, bx(320), y + 101, 7, 7, acc, 4);
  } else {
    // button-up shirt: collar, placket and buttons
    const shirtCol = c.shirt && c.shirt !== jacket ? c.shirt : lighten(jacket, 0.13);
    path(g, [[bx(250), y + 1], [300, y + 34], [bx(277), y + 55], [bx(214), y + 16]], shirtCol, 6);
    path(g, [[bx(350), y + 1], [300, y + 34], [bx(323), y + 55], [bx(386), y + 16]], shirtCol, 6);
    line(g, [[300, y + 58], [300, y + h - 32]], darken(jacket, 0.34), 5);
    const btn = c.buttons ?? "#ffd166";
    for (const dy of [92, 144, 196, 248]) ellipse(g, 300, y + dy, 8, 8, btn, 3);
    rr(g, x + 4, y + h - 27, w - 8, 25, 10, darken(c.pants, 0.08), 6);
    rr(g, bx(282), y + h - 24, bx(318) - bx(282), 19, 5, "#f1c85a", 4);
  }
};

const drawHairBack = (g: CanvasRenderingContext2D, light: number, c: CastMember) => {
  const style = c.hair.style, col = c.hair.color;
  if (style === "long") {
    drawBlock(g, 158, 118, 62, 196, 28, col, light, { ol: 8 });
    drawBlock(g, 380, 118, 62, 196, 28, col, light, { ol: 8 });
  } else if (style === "ponytail") {
    drawBlock(g, 396, 144, 66, 152, 31, col, light, { ol: 8 });
    rr(g, 392, 152, 30, 22, 8, c.accent ?? "#ffd166", 5);
  }
};

/** hair that sits on the head; style comes from cast.json */
const drawHairFront = (g: CanvasRenderingContext2D, light: number, c: CastMember) => {
  const style = c.hair.style, col = c.hair.color, hi = lighten(col, 0.32);
  const sides = () => {
    rr(g, 178, 122, 29, style === "long" ? 96 : 68, 12, col, 7);
    rr(g, 393, 122, 29, style === "long" ? 96 : 68, 12, col, 7);
  };
  if (style === "bald") return;
  if (style === "gentleman") {
    sides();
    hairFill(g, () => {
      g.moveTo(180, 148); g.bezierCurveTo(173, 98, 212, 60, 302, 60); g.bezierCurveTo(386, 60, 427, 96, 420, 146);
      g.bezierCurveTo(417, 159, 404, 157, 397, 145); g.bezierCurveTo(385, 124, 361, 114, 327, 120);
      g.bezierCurveTo(287, 128, 245, 137, 210, 156); g.bezierCurveTo(196, 163, 183, 160, 180, 148); g.closePath();
    }, col, light, 8);
    // swept quiff over the part
    hairFill(g, () => {
      g.moveTo(292, 86); g.bezierCurveTo(324, 62, 377, 63, 409, 95); g.bezierCurveTo(382, 86, 352, 89, 326, 105);
      g.bezierCurveTo(312, 99, 300, 92, 292, 86); g.closePath();
    }, lighten(col, 0.05), light, 6);
    line(g, [[301, 72], [299, 86], [305, 99], [312, 108]], darken(col, 0.45), 5);
    // painted highlights on the lit side
    line(g, [[228, 112], [246, 92], [270, 82]], hi, 7);
    line(g, [[350, 78], [375, 82], [394, 94]], hi, 6);
  } else if (style === "bun") {
    sides();
    ellipse(g, 300, 48, 44, 42, darken(col, 0.05), 8);
    g.save(); g.beginPath(); g.arc(300, 48, 38, 0, Math.PI * 2); g.clip();
    const bg = g.createRadialGradient(286, 32, 4, 300, 48, 46); bg.addColorStop(0, lighten(col, 0.26)); bg.addColorStop(0.55, col); bg.addColorStop(1, darken(col, 0.3));
    g.fillStyle = bg; g.fillRect(250, 0, 100, 100); g.restore();
    ellipse(g, 300, 48, 44, 42, null, 8);
    line(g, [[276, 42], [286, 27], [303, 21]], hi, 6);
    rr(g, 270, 80, 60, 17, 8, c.accent ?? lighten(col, 0.18), 5);
    hairFill(g, () => {
      g.moveTo(180, 150); g.bezierCurveTo(176, 100, 218, 68, 300, 68); g.bezierCurveTo(382, 68, 424, 100, 420, 150);
      g.bezierCurveTo(404, 142, 392, 128, 378, 122); g.bezierCurveTo(348, 140, 252, 140, 222, 122);
      g.bezierCurveTo(208, 128, 196, 142, 180, 150); g.closePath();
    }, col, light, 8);
    line(g, [[222, 108], [252, 88], [288, 83]], hi, 7);
  } else if (style === "curly") {
    // base cap then a crown of rounded curls
    drawBlock(g, 188, 76, 224, 88, 42, col, light, { ol: 0 });
    const curls: [number, number, number][] = [[212, 108, 36], [258, 84, 40], [312, 78, 42], [362, 92, 39], [400, 126, 33], [188, 140, 31], [244, 72, 30], [342, 66, 30]];
    for (const [cx, cy, r] of curls) {
      const rg = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.15, cx, cy, r * 1.15);
      rg.addColorStop(0, lighten(col, 0.22)); rg.addColorStop(0.55, col); rg.addColorStop(1, darken(col, 0.24));
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = rg; g.fill();
      g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    }
    for (const [cx, cy, r] of curls.slice(0, 5)) line(g, [[cx - r * 0.48, cy - r * 0.15], [cx - r * 0.18, cy - r * 0.48], [cx + r * 0.12, cy - r * 0.5]], hi, 6);
  } else if (style === "long") {
    // sides already behind the head; front cap with a soft center part
    hairFill(g, () => {
      g.moveTo(178, 150); g.bezierCurveTo(173, 96, 214, 64, 300, 64); g.bezierCurveTo(386, 64, 427, 96, 422, 150);
      g.bezierCurveTo(408, 154, 396, 140, 384, 128); g.bezierCurveTo(360, 148, 330, 150, 300, 124);
      g.bezierCurveTo(270, 150, 240, 148, 216, 128); g.bezierCurveTo(204, 140, 190, 154, 178, 150); g.closePath();
    }, col, light, 8);
    line(g, [[300, 68], [300, 100], [300, 124]], darken(col, 0.42), 5);
    line(g, [[212, 112], [236, 88], [268, 78]], hi, 7);
    line(g, [[332, 78], [360, 86], [384, 102]], hi, 6);
  } else if (style === "ponytail") {
    sides();
    hairFill(g, () => {
      g.moveTo(180, 150); g.bezierCurveTo(175, 98, 216, 66, 300, 66); g.bezierCurveTo(384, 66, 425, 98, 420, 150);
      g.bezierCurveTo(406, 150, 394, 136, 384, 124); g.bezierCurveTo(360, 146, 332, 150, 304, 128);
      g.bezierCurveTo(286, 144, 258, 156, 228, 148); g.bezierCurveTo(212, 140, 194, 154, 180, 150); g.closePath();
    }, col, light, 8);
    line(g, [[320, 76], [328, 94], [338, 110]], darken(col, 0.42), 5);
    line(g, [[214, 112], [242, 86], [274, 80]], hi, 7);
  } else {
    // short / buzz
    sides();
    hairFill(g, () => {
      g.moveTo(180, 150); g.bezierCurveTo(176, 100, 216, 64, 300, 64); g.bezierCurveTo(386, 64, 424, 100, 420, 150);
      g.bezierCurveTo(408, 156, 398, 146, 388, 130); g.bezierCurveTo(362, 146, 330, 152, 300, 132);
      g.bezierCurveTo(280, 148, 244, 158, 214, 148); g.bezierCurveTo(200, 154, 188, 156, 180, 150); g.closePath();
    }, col, light, 8);
    line(g, [[214, 112], [238, 88], [270, 80]], hi, 7);
    line(g, [[340, 80], [368, 88], [390, 104]], hi, 6);
  }
};

/** simple friendly face: two eyes, brows, cheerful mouth, optional glasses, moustache, freckles, earrings */
const drawFace = (g: CanvasRenderingContext2D, c: CastMember, o: Resolved) => {
  const ink = FEAT, expr = o.expr;
  const closed = o.blink >= 0.5 || expr === "laugh" || expr === "smile_closed" || expr === "relief";
  const browCol = darken(c.hair.color, 0.22);
  // soft cheeks
  g.save(); g.globalAlpha = 0.20;
  ellipse(g, 236, 233, 21, 11, "#ff7b78"); ellipse(g, 364, 233, 21, 11, "#ff7b78");
  g.restore();
  if (c.freckles) {
    for (const cx of [232, 368]) for (const [dx, dy] of [[-11, 0], [0, 4], [11, 0], [-5, 10], [6, 10]]) ellipse(g, cx + dx, 222 + dy, 2.8, 2.8, darken(c.skin, 0.38));
  }
  // eyes
  if (closed) {
    for (const cx of [250, 350]) {
      g.beginPath(); g.ellipse(cx, 198, 18, 15, 0, rad(200), rad(340));
      g.lineWidth = 9; g.strokeStyle = ink; g.lineCap = "round"; g.stroke();
    }
  } else {
    const ew = expr === "wonder" ? 35 : 31, eh = expr === "wonder" ? 43 : 39;
    for (const cx of [250, 350]) {
      rr(g, cx - ew / 2, 192 - eh / 2, ew, eh, ew / 2, "#ffffff", 5, ink);
      const ix = cx - 9 + o.look * 6;
      rr(g, ix, 192 - 9, 18, 24, 9, "#2b2238", 0);
      ellipse(g, ix + 5.5, 187, 4.2, 4.2, "#ffffff");
      ellipse(g, ix + 11, 197, 2, 2, "rgba(255,255,255,0.65)");
    }
  }
  // brows
  const [bin, bout] = expr === "wonder" ? [-11, -8] : expr === "laugh" || expr === "grin" ? [-7, -4] : expr === "determined" ? [8, -4]
    : expr === "worried" ? [-7, 5] : expr === "smile_closed" || expr === "relief" ? [-2, -1] : expr === "neutral" ? [0, 0] : [-1, -2];
  const by = expr === "wonder" ? 152 : expr === "determined" ? 158 : 157;
  for (const side of [-1, 1] as const) {
    const xIn = 300 + side * 22, xOut = 300 + side * 76;
    g.beginPath(); g.moveTo(xIn, by + bin); g.quadraticCurveTo(300 + side * 50, by - 5 + (bin + bout) / 2, xOut, by + bout);
    g.lineWidth = 10; g.strokeStyle = browCol; g.lineCap = "round"; g.stroke();
  }
  // glasses (over the eyes, under the brows' top)
  if (c.glasses) {
    const gc = "#23304f";
    rr(g, 224, 166, 52, 52, 18, "rgba(255,255,255,0.10)", 7, gc);
    rr(g, 324, 166, 52, 52, 18, "rgba(255,255,255,0.10)", 7, gc);
    line(g, [[276, 185], [286, 180], [314, 180], [324, 185]], gc, 7);
    line(g, [[224, 186], [208, 183]], gc, 7); line(g, [[376, 186], [392, 183]], gc, 7);
  }
  // mouths
  const openMouth = (d: () => void, teethY: number, teethW: number) => {
    g.save(); g.beginPath(); d(); g.fillStyle = "#6b2330"; g.fill(); g.clip();
    rr(g, 300 - teethW / 2, teethY, teethW, 16, 6, "#ffffff", 0);
    ellipse(g, 300, 274, 17, 10, "#ef7b86");
    g.restore(); g.beginPath(); d(); g.lineWidth = 6; g.strokeStyle = ink; g.lineJoin = "round"; g.stroke();
  };
  if (expr === "grin") {
    openMouth(() => { g.moveTo(264, 238); g.quadraticCurveTo(300, 248, 336, 238); g.quadraticCurveTo(333, 278, 300, 280); g.quadraticCurveTo(267, 278, 264, 238); g.closePath(); }, 242, 52);
  } else if (expr === "laugh") {
    openMouth(() => { g.moveTo(252, 235); g.quadraticCurveTo(300, 246, 348, 235); g.quadraticCurveTo(342, 290, 300, 292); g.quadraticCurveTo(258, 290, 252, 235); g.closePath(); }, 239, 68);
  } else if (expr === "wonder") {
    ellipse(g, 300, 252, 13, 17, "#6b2330", 6, 0, ink);
  } else if (expr === "talk") {
    ellipse(g, 300, 250, 18, 14, "#6b2330", 6, 0, ink);
    g.save(); g.beginPath(); g.ellipse(300, 250, 18, 14, 0, 0, Math.PI * 2); g.clip(); rr(g, 286, 240, 28, 8, 4, "#ffffff", 0); g.restore();
  } else if (expr === "determined") {
    g.beginPath(); g.moveTo(277, 245); g.quadraticCurveTo(300, 257, 324, 242); g.lineWidth = 10; g.strokeStyle = ink; g.lineCap = "round"; g.stroke();
  } else if (expr === "neutral") {
    g.beginPath(); g.moveTo(282, 248); g.quadraticCurveTo(300, 256, 318, 248); g.lineWidth = 10; g.strokeStyle = ink; g.lineCap = "round"; g.stroke();
  } else if (expr === "worried") {
    g.beginPath(); g.moveTo(280, 253); g.quadraticCurveTo(290, 243, 300, 250); g.quadraticCurveTo(310, 257, 320, 248);
    g.lineWidth = 9; g.strokeStyle = ink; g.lineCap = "round"; g.stroke();
  } else {
    // smile / smile_closed / relief: warm closed smile
    g.beginPath(); g.moveTo(272, 242); g.quadraticCurveTo(300, 267, 328, 242); g.lineWidth = 10; g.strokeStyle = ink; g.lineCap = "round"; g.stroke();
    ellipse(g, 327, 242, 5, 5, ink);
  }
  // moustache for the mentor
  if (c.moustache) {
    for (const side of [-1, 1] as const) {
      g.beginPath(); g.moveTo(300 + side * 4, 239); g.quadraticCurveTo(300 + side * 24, 227, 300 + side * 44, 236);
      g.lineCap = "round"; g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(300 + side * 4, 239); g.quadraticCurveTo(300 + side * 24, 227, 300 + side * 44, 236);
      g.lineCap = "round"; g.lineWidth = 10; g.strokeStyle = c.moustache; g.stroke();
    }
  }
  // earrings
  if (c.earrings) {
    ellipse(g, 178, 246, 8, 8, "#ffd166", 4); ellipse(g, 422, 246, 8, 8, "#ffd166", 4);
  }
};

/** cylindrical head: ears, hair behind, rounded head block, hair on top, friendly face */
const drawHead = (g: CanvasRenderingContext2D, light: number, c: CastMember, o: Resolved) => {
  g.save();
  if (o.headTilt) { g.translate(300, 298); g.rotate(rad(o.headTilt)); g.translate(-300, -298); }
  // ears
  drawBlock(g, 158, 174, 42, 66, 17, darken(c.skin, 0.04), light, { ol: 8 });
  drawBlock(g, 400, 174, 42, 66, 17, darken(c.skin, 0.04), light, { ol: 8 });
  drawHairBack(g, light, c);
  // rounded cylindrical head
  drawBlock(g, 182, 86, 236, 208, 68, c.skin, light, { ol: 9 });
  g.save(); rpath(g, 182, 86, 236, 208, 68); g.clip();
  // cylindrical sheen on the lit side + a soft bottom tone
  const lx = Math.cos(light), ly = Math.sin(light);
  g.fillStyle = "rgba(255,255,255,0.20)";
  rr(g, lx < 0 ? 202 : 372, ly < 0 ? 112 : 190, 24, ly < 0 ? 128 : 82, 12, "rgba(255,255,255,0.20)", 0);
  g.fillStyle = "rgba(10,16,44,0.10)"; g.fillRect(182, 266, 236, 30);
  if (c.hair.style === "bald") {
    g.beginPath(); g.moveTo(228, 118); g.quadraticCurveTo(262, 98, 308, 98); g.lineWidth = 10; g.strokeStyle = "rgba(255,255,255,0.34)"; g.lineCap = "round"; g.stroke();
  }
  g.restore();
  rpath(g, 182, 86, 236, 208, 68); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  drawHairFront(g, light, c);
  drawFace(g, c, o);
  g.restore();
};

/** arm pose: returns [upper arm, elbow] rotations in degrees for each side (-1 left / +1 right) */
const armAngles = (pose: BlockPose, side: -1 | 1, wave: number): [number, number] => {
  const s = Math.sin(clamp(wave, 0, 1) * Math.PI * 2), rest: [number, number] = [-side * 7, -side * 2];
  switch (pose) {
    case "wave": return side === 1 ? [-146 + 4 * s, -45 + 16 * s] : rest;
    case "cheer": return [side === 1 ? -150 + 5 * s : 150 + 5 * s, -side * (30 + 6 * s)];
    case "idea": return side === 1 ? [-150, -22] : [28, -90];
    case "think": return side === 1 ? [28, 132] : rest;
    case "point": return side === 1 ? [-140, -44] : [28, -90];
    case "present": return side === 1 ? [8, 45] : [-8, -45];
    case "hips": return [-side * 28, side * 90];
    case "clap": {
      const gap = clamp(1 - wave, 0, 1);
      return side === 1 ? [25 - 26 * gap, 105 - 105 * gap] : [-25 + 26 * gap, -105 + 105 * gap];
    }
    default: return rest;
  }
};

const drawArm = (g: CanvasRenderingContext2D, light: number, c: CastMember, side: -1 | 1, upperDeg: number, elbowDeg: number, armW: number, torsoW: number) => {
  const top = c.topStyle ?? "suit", jacket = c.jacket;
  const upperH = 132, foreH = 120, handH = 56, w = armW;
  const shX = 300 + side * (torsoW / 2 + w / 2 - 8), shY = 372;
  const shortSleeve = c.sleeve === "short";
  g.save(); g.translate(shX, shY); g.rotate(rad(upperDeg));
  if (shortSleeve) {
    drawBlock(g, -w / 2, -10, w, upperH + 10, 20, c.skin, light, { ol: 8 });
    drawBlock(g, -w / 2, -10, w, 86, 20, jacket, light, { ol: 8 });
  } else {
    drawBlock(g, -w / 2, -10, w, upperH + 10, 20, jacket, light, { ol: 8 });
  }
  g.translate(0, upperH); g.rotate(rad(elbowDeg));
  const fw = w * 0.94;
  drawBlock(g, -fw / 2, -6, fw, foreH + 6, 18, shortSleeve ? c.skin : jacket, light, { ol: 8 });
  if (!shortSleeve) {
    const cuff = c.cuff ?? (top === "suit" || top === "blazer" ? (c.shirt ?? "#f7f4ec") : darken(jacket, 0.16));
    drawBlock(g, -fw / 2 - 1, foreH - 20, fw + 2, 23, 9, cuff, light, { ol: 6 });
  }
  // blocky hand with a small thumb on the inner side
  const hw = fw * 0.92;
  drawBlock(g, -hw / 2, foreH - 4, hw, handH, 18, c.skin, light, { ol: 8 });
  if (c.sleeve !== "short") {
    g.beginPath(); g.ellipse(-side * hw * 0.34, foreH + 24, 9, 15, 0, 0, Math.PI * 2);
    g.fillStyle = lighten(c.skin, 0.04); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  }
  g.restore();
};

function drawCharacter(g: CanvasRenderingContext2D, light: number, c: CastMember, o: Resolved) {
  g.save();
  const bs = c.build === "kid" ? 0.88 : 1;
  const ws = c.build === "stout" ? 1.08 : c.build === "kid" ? 0.94 : c.build === "slim" ? 0.94 : 1;
  if (bs !== 1) { g.translate(300, 975); g.scale(bs, bs); g.translate(-300, -975); }
  if (o.tilt) { g.translate(300, 975); g.rotate(rad(o.tilt)); g.translate(-300, -975); }

  const torsoW = 250 * ws, torsoH = 294, torsoX = 300 - torsoW / 2, torsoTop = 335, torsoBottom = torsoTop + torsoH;
  const legW = 108 * ws, armW = 84 * (c.build === "stout" ? 1.05 : c.build === "slim" ? 0.95 : 1);

  // neck (the head sits on it and the torso covers its base)
  drawBlock(g, 300 - 46, 290, 92, 54, 14, darken(c.skin, 0.07), light, { ol: 8 });
  g.fillStyle = "rgba(10,14,40,0.12)"; g.fillRect(254, 292, 92, 15);
  // legs + torso + head
  drawLegs(g, light, c, torsoBottom, legW);
  drawTorso(g, light, c, torsoX, torsoTop, torsoW, torsoH);
  drawHead(g, light, c, o);
  // arms last: they pivot at the shoulders and overlap the torso edge for a clean joint
  for (const side of [-1, 1] as const) {
    const [up, el] = armAngles(o.pose, side, o.wave);
    drawArm(g, light, c, side, up, el, armW, torsoW);
  }
  g.restore();
}

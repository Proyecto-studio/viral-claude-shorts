// World of "pan-duro" (2.5D cartoon): a small bakery stall on a cobbled plaza, built once.
// Everything here is pd-prefixed: all videos share one global scope in the type check.
type PdPen = InstanceType<typeof CT.Pen>;
type PdStage = ReturnType<typeof CT.stage>;
type PdFront = NonNullable<Parameters<PdStage["person"]>[0]["front"]>;
type PdBatch = InstanceType<typeof CT.Batch>;
type PdV3 = [number, number, number];

const PD: { st?: PdStage; toast?: THREE.Group } = {};

const pdClamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pdEase = (x: number) => { const k = pdClamp(x); return k * k * (3 - 2 * k); };
const pdBack = (x: number) => { const k = pdClamp(x), c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const pdSin = (t: number, f = 1, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);

// ---------------- cast (original drawings from the CT outfit library) ----------------
const pdRosa = {
  jacket: "#a84936", dress: "#b9543f", pants: "#6b3f35", boots: "#5a3b2a", hat: "hair" as const,
  hair: "#ded7cb", skin: "#f5c9a0", buttons: "#f0d58a", build: "stout" as const,
};
const pdLucas = { ...CT.KID };
const pdValentina = {
  jacket: "#2f7a76", dress: "#3f8f8a", pants: "#3b3f52", boots: "#6b4a2e", hat: "hair" as const,
  hair: "#3b241c", skin: "#f5c9a0", buttons: "#f0d58a", build: "adult" as const,
};
const pdTomas = {
  jacket: "#3f6fb5", pants: "#4a4038", boots: "#4a3426", hat: "hair" as const,
  hair: "#5a3b2a", skin: "#f5c9a0", buttons: "#e9d27a", build: "adult" as const,
};
const pdJulian = {
  jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "hair" as const,
  hair: "#c9c2b6", moustache: "#c9c2b6", skin: "#ecd0b6", buttons: "#e6d38a", build: "stout" as const,
};

// ---------------- small flat drawings (apron, snowflakes, drops, questions, check, heat, glow) ----------------
const pdApronDraw = (p: PdPen) => {
  p.poly([[86, 48], [154, 48], [166, 116], [74, 116]], "#f8f3e7", 8);
  p.poly([[72, 106], [168, 106], [190, 282], [50, 282]], "#f8f3e7", 8);
  p.poly([[68, 98], [172, 98], [172, 120], [68, 120]], "#e7dcc6", 6);
  p.poly([[104, 186], [152, 186], [152, 234], [128, 250], [104, 234]], "#ece2cf", 5);
  p.poly([[60, 280], [180, 280], [180, 294], [60, 294]], "#e7dcc6", 5);
};

const pdSnowDraw = (p: PdPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = pdClamp(a);
  g.translate(128, 128);
  for (const [col, w, wb] of [["#2f7fb8", 16, 11], ["#eefcff", 8, 5]] as [string, number, number][]) {
    g.strokeStyle = col; g.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i * Math.PI) / 3);
      g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -98); g.stroke();
      g.lineWidth = wb; g.beginPath();
      g.moveTo(0, -56); g.lineTo(27, -80); g.moveTo(0, -56); g.lineTo(-27, -80);
      g.moveTo(0, -78); g.lineTo(17, -97); g.moveTo(0, -78); g.lineTo(-17, -97);
      g.stroke(); g.restore();
    }
  }
  g.restore();
};

const pdDropDraw = (p: PdPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = pdClamp(a);
  p.poly([[128, 18], [186, 112], [198, 158], [184, 202], [150, 230], [128, 236], [106, 230], [72, 202], [58, 158], [70, 112]], "#5fb8e8", 10);
  p.ell(104, 150, 16, 28, "#c9f1ff", 0, 0, 360, -25);
  p.arc(128, 160, 76, 76, 20, 150, 10, "#2f7fb8");
  g.restore();
};

const pdQDraw = (p: PdPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = pdClamp(a);
  p.poly([[86, 200], [128, 214], [112, 262]], "#fff1c9", 9);
  p.ell(128, 120, 96, 90, "#fff1c9", 10);
  p.ell(118, 106, 96, 90, null, 0);
  g.fillStyle = "#7a3b2a"; g.font = "900 150px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("?", 128, 130);
  g.restore();
};

const pdCheckDraw = (p: PdPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = pdClamp(a);
  p.ell(128, 128, 96, 96, "#eafaf0", 10);
  p.line([[74, 132], [112, 172], [186, 84]], "#2f9e62", 26);
  g.restore();
};

const pdHeatDraw = (p: PdPen, ph: number, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = pdClamp(a); g.lineCap = "round"; g.lineJoin = "round";
  for (const [col, w] of [["#c9541f", 16], ["#ff9a3c", 11], ["#ffe08a", 5]] as [string, number][]) {
    g.strokeStyle = col; g.lineWidth = w;
    for (let i = 0; i < 3; i++) {
      const x0 = 52 + i * 40, pts: [number, number][] = [];
      for (let j = 0; j <= 22; j++) {
        const y = 226 - j * 8.4;
        pts.push([x0 + Math.sin(j * 0.62 + ph * 6.283 + i * 1.7) * 13, y]);
      }
      p.path(pts, false); g.stroke();
    }
  }
  g.restore();
};

const pdGlowDraw = (p: PdPen, a: number) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, `rgba(255,198,92,${0.85 * pdClamp(a)})`);
  gr.addColorStop(0.55, `rgba(255,150,60,${0.4 * pdClamp(a)})`);
  gr.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

const pdSparkDraw = (p: PdPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = pdClamp(a); g.translate(128, 128);
  g.fillStyle = "#fff3b0"; g.strokeStyle = "#f2a53a"; g.lineWidth = 6; g.lineJoin = "round";
  g.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 30 : 112, ang = (i * Math.PI) / 4; const x = Math.cos(ang) * r, y = Math.sin(ang) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke();
  g.restore();
};

const pdSnow = (st: PdStage, at: PdV3, size: number, p: number, rot = 0) => {
  const a = pdClamp(p); if (a <= 0.03) return;
  const k = Math.round(a * 24);
  st.card({ key: `pd-snow|${k}`, cw: 256, ch: 256, at, w: size * (0.55 + 0.45 * a), h: size * (0.55 + 0.45 * a), rot, draw: (pen) => pdSnowDraw(pen, a) });
};
const pdDrop = (st: PdStage, at: PdV3, size: number, p: number) => {
  const a = pdClamp(p); if (a <= 0.03) return;
  const k = Math.round(a * 24);
  st.card({ key: `pd-drop|${k}`, cw: 256, ch: 256, at, w: size, h: size, draw: (pen) => pdDropDraw(pen, a) });
};
const pdQ = (st: PdStage, at: PdV3, size: number, p: number) => {
  const a = pdClamp(p); if (a <= 0.03) return;
  const k = Math.round(a * 24), sc = 0.72 + 0.28 * a;
  st.card({ key: `pd-q|${k}`, cw: 256, ch: 280, at: [at[0], at[1] + 0.08 * a, at[2]], w: size * sc, h: size * (280 / 256) * sc, draw: (pen) => pdQDraw(pen, a) });
};
const pdCheck = (st: PdStage, at: PdV3, size: number, p: number) => {
  const a = pdClamp(p); if (a <= 0.03) return;
  const k = Math.round(a * 24), sc = 0.6 + 0.4 * pdBack(a);
  st.card({ key: `pd-check|${k}`, cw: 256, ch: 256, at, w: size * sc, h: size * sc, rot: (1 - a) * -0.5, draw: (pen) => pdCheckDraw(pen, a) });
};
const pdHeat = (st: PdStage, at: PdV3, size: number, ph: number, a: number) => {
  const al = pdClamp(a); if (al <= 0.03) return;
  const kp = Math.round(((ph % 1) + 1) % 1 * 24), ka = Math.round(al * 16);
  st.card({ key: `pd-heat|${kp}|${ka}`, cw: 180, ch: 260, at: [at[0], at[1] + 0.05 * pdSin(ph, 1), at[2]], w: size, h: size * (260 / 180), draw: (pen) => pdHeatDraw(pen, kp / 24, ka / 16) });
};
const pdGlow = (st: PdStage, at: PdV3, size: number, a: number) => {
  const al = pdClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 16);
  st.card({ key: `pd-glow|${ka}`, cw: 256, ch: 256, at, w: size, h: size, draw: (pen) => pdGlowDraw(pen, ka / 16) });
};
const pdSpark = (st: PdStage, at: PdV3, size: number, a: number) => {
  const al = pdClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 16);
  st.card({ key: `pd-spark|${ka}`, cw: 256, ch: 256, at, w: size, h: size, rot: (1 - al) * 0.6, draw: (pen) => pdSparkDraw(pen, ka / 16) });
};

// ---------------- camera helper ----------------
type PdCam = { pos: PdV3; tgt: PdV3; fov: number; roll?: number };
const pdLook = (st: PdStage, a: PdCam, b: PdCam, k: number) => {
  const e = pdEase(k), m = (p: PdV3, q: PdV3): PdV3 => [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e, p[2] + (q[2] - p[2]) * e];
  st.look(m(a.pos, b.pos), m(a.tgt, b.tgt), a.fov + (b.fov - a.fov) * e, (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * e);
};

// ---------------- people helpers ----------------
const pdRosaAt = (st: PdStage, x: number, z: number, front: PdFront, apron = true) => {
  st.person({ id: 1, who: pdRosa, at: [x, 0.03, z], front });
  if (apron) st.card({ key: "pd-apron", cw: 240, ch: 300, at: [x, 1.02, z + 0.25], w: 0.66, h: 0.825, draw: pdApronDraw });
};

const pdAddBox = (b: PdBatch, mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  b.add(new THREE.BoxGeometry(1, 1, 1), mat, m);
};

// ---------------- painted decals (sign, oven mouth, snowflakes) ----------------
const pdSignTex = CT.paint.ctex("pdSignTex", 512, 160, (g) => {
  g.clearRect(0, 0, 512, 160);
  g.fillStyle = "#f7e8c9"; g.beginPath(); g.roundRect(6, 6, 500, 148, 26); g.fill();
  g.strokeStyle = "#3b2018"; g.lineWidth = 8; g.stroke();
  // little loaf
  g.fillStyle = "#d58c3f"; g.strokeStyle = "#3b2018"; g.lineWidth = 9; g.lineJoin = "round";
  g.beginPath(); g.ellipse(256, 104, 92, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#f7d58f"; g.lineWidth = 8; g.lineCap = "round";
  for (const dx of [-38, 0, 38]) { g.beginPath(); g.moveTo(256 + dx - 12, 92); g.lineTo(256 + dx + 12, 112); g.stroke(); }
  // steam curls
  g.strokeStyle = "#b96a3c"; g.lineWidth = 7; g.lineCap = "round";
  for (const dx of [-30, 0, 30]) { g.beginPath(); g.moveTo(256 + dx, 58); g.bezierCurveTo(240 + dx, 46, 272 + dx, 36, 256 + dx, 22); g.stroke(); }
});

const pdOvenTex = CT.paint.ctex("pdOvenTex", 512, 440, (g) => {
  g.clearRect(0, 0, 512, 440);
  g.strokeStyle = "#7d3f24"; g.lineWidth = 30; g.lineCap = "butt";
  g.beginPath(); g.moveTo(88, 432); g.lineTo(88, 222); g.arc(256, 222, 168, Math.PI, 0); g.lineTo(424, 432); g.stroke();
  g.strokeStyle = "rgba(35,15,10,0.35)"; g.lineWidth = 5;
  for (let a = 200; a < 345; a += 22) { const r = (a * Math.PI) / 180; g.beginPath(); g.moveTo(256 + Math.cos(r) * 152, 222 + Math.sin(r) * 152); g.lineTo(256 + Math.cos(r) * 184, 222 + Math.sin(r) * 184); g.stroke(); }
  const arch = (pad: number) => { g.beginPath(); g.moveTo(88 + pad, 432); g.lineTo(88 + pad, 222); g.arc(256, 222, 168 - pad, Math.PI, 0); g.lineTo(424 - pad, 432); g.closePath(); };
  arch(18); g.fillStyle = "#2a1410"; g.fill();
  const gr = g.createRadialGradient(256, 380, 16, 256, 330, 230);
  gr.addColorStop(0, "#fff2b0"); gr.addColorStop(0.35, "#ffb347"); gr.addColorStop(0.75, "#d9541f"); gr.addColorStop(1, "#4a1810");
  g.save(); g.beginPath(); g.moveTo(142, 432); g.lineTo(142, 240); g.arc(256, 240, 114, Math.PI, 0); g.lineTo(370, 432); g.closePath(); g.fillStyle = gr; g.fill(); g.restore();
  // little fire tongues
  g.fillStyle = "#ffe27a";
  for (const [x, h] of [[216, 34], [256, 52], [296, 30]] as [number, number][]) { g.beginPath(); g.moveTo(x - 16, 432); g.quadraticCurveTo(x - 6, 432 - h, x, 432 - h - 14); g.quadraticCurveTo(x + 8, 432 - h, x + 16, 432); g.closePath(); g.fill(); }
});

const pdInit = (w: World) => {
  const st = PD.st = CT.stage(w, { light: "day" });
  CT.ground(st, { kind: "grass", size: 320, tile: 10 });
  // round cobbled plaza under the stall (warm stone tint so it sits with the grass instead of reading as a pale rug)
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(4.7, 56).rotateX(-Math.PI / 2),
    CT.mat("pd-plaza", { map: CT.paint.rep(CT.paint.cobbleHD(), 9.4 / 2.6, 9.4 / 2.6), color: "#a89a84" }),
  );
  plaza.position.set(0.4, 0.006, -1.7); plaza.receiveShadow = true; st.add(plaza);
  const b = CT.batch();
  // ---- low wooden plinth under the stall ----
  CT.box(b, CT.mat("pd-plinth", "#6b4a34"), [-3.05, 0.0, -5.15], [3.05, 0.07, -3.86], 0);
  // ---- houses and trees around the plaza ----
  CT.house(b, 0, -11.4, { yaw: 0, w: 11.5, d: 7, h: 9.8, style: 4 });
  CT.house(b, -11.8, -10.2, { yaw: 0.24, w: 8, d: 7, h: 8.4, style: 0 });
  CT.house(b, 12.0, -9.8, { yaw: -0.26, w: 8, d: 7, h: 8.4, style: 5 });
  CT.house(b, -6.6, -18.2, { yaw: 0.1, w: 9, d: 7, h: 9.8, style: 2 });
  CT.house(b, 7.2, -17.6, { yaw: -0.12, w: 9, d: 7, h: 9.8, style: 7 });
  CT.tree(b, -6.9, -6.2, { kind: "round", h: 6.4, seed: 3 });
  CT.tree(b, 9.0, -7.2, { kind: "tall", h: 6.8, seed: 5 });
  CT.tree(b, -10.6, -4.2, { kind: "fat", h: 5.6, seed: 7 });
  CT.tree(b, 10.8, -4.4, { kind: "round", h: 5.8, seed: 9 });
  CT.tree(b, -7.4, -1.8, { kind: "bush", h: 2.0, seed: 11 });
  CT.tree(b, 7.6, -2.0, { kind: "bush", h: 2.2, seed: 12 });
  CT.tree(b, -9.8, -13.4, { kind: "cone", h: 9.2, seed: 13 });

  // ---- materials ----
  const wood = CT.mat("pd-wood", { map: CT.paint.planksHD() });
  const woodTop = CT.mat("pd-wood-top", { map: CT.paint.beamHD() });
  const woodDark = CT.mat("pd-wood-dark", "#70452b");
  const woodWarm = CT.mat("pd-wood-warm", "#b97a44");
  const trim = CT.mat("pd-trim", "#f1e2c4");
  const crust = CT.mat("pd-crust", "#d38a3e");
  const crustDark = CT.mat("pd-crust-dark", "#b96f35");
  const crumb = CT.mat("pd-crumb", "#f6d790");
  const red = CT.mat("pd-red", "#dc5346");
  const chrome = CT.mat("pd-chrome", "#dfe7ea");
  const dark = CT.mat("pd-dark", "#33262b");
  const mint = CT.mat("pd-mint", "#9fd4cc");
  const ice = CT.mat("pd-ice", "#c7e8f4");
  const iceDeep = CT.mat("pd-ice-deep", "#8fcbe6");
  const white = CT.mat("pd-white", "#f3efe6");
  const brickM = CT.mat("pd-brick", { map: CT.paint.rep(CT.paint.brick(), 2, 1.3) });
  const stoneCap = CT.mat("pd-stone-cap", "#7c6e66");
  const awnA = CT.mat("pd-awn-a", "#f4b64a");
  const awnB = CT.mat("pd-awn-b", "#fff0d2");
  const gold = CT.mat("pd-gold", "#e8b54a");

  // ---- counter (about waist-high on the 2.16 m cards) ----
  CT.box(b, wood, [-2.7, 0.02, -4.95], [2.7, 0.80, -4.05], 1.4);
  CT.box(b, woodTop, [-2.98, 0.80, -5.08], [2.98, 0.92, -3.92], 1.25);
  CT.box(b, trim, [-2.7, 0.02, -4.04], [2.7, 0.16, -3.98], 0);
  CT.box(b, woodDark, [-2.62, 0.16, -4.045], [-2.46, 0.78, -3.99], 0);
  CT.box(b, woodDark, [2.46, 0.16, -4.045], [2.62, 0.78, -3.99], 0);
  CT.box(b, woodDark, [-2.62, 0.40, -4.04], [2.62, 0.48, -3.99], 0);

  // ---- awning (striped, sloped), valance, poles ----
  const awLen = Math.hypot(3.8, 1.2), awAng = Math.atan2(1.2, 3.8), awY = (6.12 + 4.92) / 2, awZ = (-7.5 + -3.7) / 2;
  for (let i = 0; i < 9; i++) {
    const x = -3.36 + i * 0.84, mat = i % 2 ? awnB : awnA;
    pdAddBox(b, mat, x, awY, awZ, 0.84, 0.08, awLen, awAng);
    pdAddBox(b, mat, x, 4.80, -3.68, 0.84, 0.26, 0.08, 0.08);
  }
  for (const sx of [-3.5, 3.5]) {
    CT.box(b, woodDark, [sx - 0.07, 0.02, -3.8], [sx + 0.07, 4.92, -3.66], 0);
    CT.box(b, gold, [sx - 0.11, 4.88, -3.84], [sx + 0.11, 4.98, -3.62], 0);
  }

  // ---- sign board with a painted loaf, hanging from the awning ----
  CT.box(b, woodDark, [-1.28, 3.30, -3.62], [1.28, 3.98, -3.5], 0);
  CT.box(b, gold, [-1.18, 3.36, -3.51], [1.18, 3.92, -3.47], 0);
  for (const sx of [-0.82, 0.82]) CT.box(b, trim, [sx - 0.03, 3.98, -3.6], [sx + 0.03, 4.62, -3.54], 0);

  // ---- oven on the left ----
  CT.box(b, brickM, [-5.55, 0.02, -5.9], [-3.35, 1.98, -4.15], 0);
  CT.box(b, stoneCap, [-5.66, 0.02, -6.0], [-3.24, 0.24, -4.06], 0);
  CT.box(b, stoneCap, [-5.63, 1.9, -5.98], [-3.27, 2.06, -4.1], 0);
  const dome = new THREE.CylinderGeometry(1.06, 1.06, 1.64, 28);
  dome.rotateX(Math.PI / 2);
  b.add(dome, brickM, new THREE.Matrix4().makeTranslation(-4.45, 2.04, -5.0));
  CT.box(b, brickM, [-5.02, 2.9, -5.52], [-4.42, 4.24, -4.92], 0);
  CT.box(b, stoneCap, [-5.14, 4.22, -5.64], [-4.3, 4.4, -4.8], 0);

  // ---- retro fridge on the right ----
  CT.box(b, dark, [3.7, 0.02, -5.52], [5.2, 0.18, -4.45], 0);
  CT.box(b, mint, [3.55, 0.16, -5.7], [5.35, 2.06, -4.3], 0);
  const fTop = new THREE.CylinderGeometry(0.9, 0.9, 1.4, 28);
  fTop.rotateX(Math.PI / 2);
  b.add(fTop, mint, new THREE.Matrix4().makeTranslation(4.45, 2.06, -5.0));
  CT.box(b, dark, [3.57, 1.31, -4.306], [5.33, 1.345, -4.288], 0);
  CT.box(b, chrome, [3.72, 0.82, -4.29], [3.82, 1.66, -4.2], 0);
  CT.box(b, chrome, [3.78, 1.02, -4.305], [3.86, 1.1, -4.26], 0);
  CT.box(b, chrome, [3.78, 1.42, -4.305], [3.86, 1.5, -4.26], 0);
  CT.box(b, trim, [3.55, 0.36, -4.31], [5.35, 0.46, -4.28], 0);

  // ---- chest freezer at the front-left ----
  CT.box(b, white, [-4.85, 0.03, -2.55], [-2.85, 0.98, -1.35], 0);
  CT.box(b, ice, [-4.9, 0.98, -2.6], [-2.8, 1.1, -1.3], 0);
  CT.box(b, iceDeep, [-4.9, 1.06, -1.36], [-2.8, 1.13, -1.28], 0);
  CT.box(b, chrome, [-4.15, 0.8, -1.345], [-3.55, 0.88, -1.25], 0);
  CT.box(b, dark, [-4.88, 0.0, -2.5], [-2.82, 0.05, -1.4], 0);

  // ---- decal planes (unlit, so they stay crisp) ----
  const decal = (tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number, lit = false) => {
    const mat = lit ? CT.mat("pd-dec-" + tex.uuid, { map: tex }) : new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); st.add(m); return m;
  };
  decal(pdSignTex, 0, 3.64, -3.462, 2.2, 0.52, true);
  decal(pdOvenTex, -4.45, 1.2, -4.118, 1.26, 1.08);
  const snowTex = CT.paint.ctex("pdSnowTex", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); pdSnowDraw(new CT.Pen(g), 1); });
  decal(snowTex, 4.56, 1.64, -4.284, 0.62, 0.62);
  decal(snowTex, 4.56, 0.84, -4.284, 0.34, 0.34);
  decal(snowTex, -3.84, 0.52, -1.335, 0.74, 0.74);

  // ---- counter items: basket of baguettes, cutting board with the hero loaf, toaster ----
  const addCyl = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    b.add(geo, mat, m);
  };
  // basket + baguettes (counter left)
  addCyl(new THREE.CylinderGeometry(0.34, 0.26, 0.3, 20, 1, true), woodWarm, -2.15, 1.05, -4.45);
  addCyl(new THREE.TorusGeometry(0.34, 0.045, 10, 24), woodWarm, -2.15, 1.2, -4.45, Math.PI / 2);
  addCyl(new THREE.TorusGeometry(0.275, 0.04, 8, 22), woodDark, -2.15, 0.94, -4.45, Math.PI / 2);
  addCyl(new THREE.SphereGeometry(0.2, 16, 12), crust, -2.26, 1.42, -4.48, 0.15, 0, 0.28, 0.85, 2.2, 0.85);
  addCyl(new THREE.SphereGeometry(0.2, 16, 12), crustDark, -2.05, 1.46, -4.52, -0.1, 0, -0.22, 0.82, 2.3, 0.82);
  addCyl(new THREE.SphereGeometry(0.2, 16, 12), crust, -2.2, 1.38, -4.32, 0.35, 0, 0.05, 0.8, 2.0, 0.8);

  // cutting board + hero loaf (counter centre)
  CT.box(b, woodWarm, [-0.72, 0.92, -4.62], [0.86, 0.985, -4.04], 0.9);
  CT.box(b, woodDark, [0.86, 0.92, -4.42], [1.02, 0.975, -4.24], 0);
  const loaf = new THREE.SphereGeometry(0.36, 26, 18);
  addCyl(loaf, crust, 0.06, 1.165, -4.33, 0, 0, 0, 0.95, 0.5, 0.64);
  // scored slashes on top of the loaf
  for (const [dx, s] of [[-0.15, -0.35], [0.02, 0], [0.19, 0.35]] as [number, number][]) {
    addCyl(new THREE.BoxGeometry(0.04, 0.03, 0.22), crumb, 0.06 + dx, 1.322 - Math.abs(dx) * 0.12, -4.33, 0, s, 0.12);
  }

  // toaster (counter right)
  CT.box(b, dark, [1.84, 0.92, -4.61], [2.4, 0.945, -4.31], 0);
  CT.box(b, red, [1.72, 0.94, -4.66], [2.52, 1.42, -4.26], 0);
  const topHalf = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 22, 1, false, 0, Math.PI);
  topHalf.rotateZ(Math.PI / 2);
  b.add(topHalf, red, new THREE.Matrix4().makeTranslation(2.12, 1.42, -4.46));
  for (const dz of [-0.09, 0.09]) CT.box(b, dark, [1.86, 1.584, -4.46 + dz - 0.032], [2.38, 1.608, -4.46 + dz + 0.032], 0);
  CT.box(b, chrome, [1.73, 0.94, -4.262], [2.51, 1.02, -4.24], 0);
  CT.box(b, dark, [2.14, 1.06, -4.264], [2.24, 1.38, -4.25], 0);
  CT.box(b, chrome, [2.11, 1.13, -4.245], [2.27, 1.23, -4.18], 0);
  CT.box(b, dark, [2.52, 1.2, -4.46], [2.58, 1.32, -4.38], 0);
  CT.box(b, chrome, [2.54, 1.24, -4.36], [2.66, 1.28, -4.3], 0);

  // toasted slice (moving piece: posed from t in every frame)
  const toast = new THREE.Group();
  const tCrust = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.055), crustDark); tCrust.castShadow = true;
  const tCrumb = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.47, 0.068), crumb);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.072), crustDark); tTop.position.set(0, 0.245, 0);
  toast.add(tCrust, tCrumb, tTop);
  toast.position.set(2.12, 1.12, -4.37);
  st.add(toast); PD.toast = toast;
  CT.build(b, st);
  return st;
};

// ---------------- test shots (core/world.ts -> world.png) ----------------
const pdToastPose = (pop: number, squash = 0, wob = 0) => {
  const t = PD.toast!;
  t.position.set(2.12, 1.12 + 0.52 * pop, -4.37);
  t.rotation.z = wob;
  t.scale.set(1 + 0.06 * squash, 1 - 0.07 * squash, 1);
};

CT.shots([
  // 1. hook: crane down from the plaza to Lucas and Dona Rosa
  { id: "test-plaza", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    const k = pdClamp(u / 0.72);
    st.light("day", { view: [0.08, -1] });
    pdLook(st, { pos: [2.6, 5.0, 12.2], tgt: [0, 2.3, -4.9], fov: 46, roll: 1.2 }, { pos: [1.15, 1.95, 2.25], tgt: [0.02, 1.5, -4.6], fov: 40, roll: 0 }, k);
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: u < 0.55 ? "smile" : "grin", wave: 0.4 + 0.25 * pdSin(t, 0.9) });
    st.person({ id: 2, who: pdLucas, at: [-0.62, 0.03, -3.1], front: { mode: "stand", expr: u < 0.5 ? "neutral" : "smile", look: 0.35, wave: 0.4 + 0.2 * pdSin(t, 1.1) } });
  } },
  // 2. Dona Rosa close-up, drops and snowflake
  { id: "test-rosa", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("day", { view: [-0.2, -1] });
    st.dof(11, [0.28, 1.6, -5.35]);
    pdLook(st, { pos: [1.45, 1.66, -1.9], tgt: [0.28, 1.56, -5.35], fov: 32, roll: 1.5 }, { pos: [1.12, 1.62, -1.65], tgt: [0.26, 1.54, -5.35], fov: 31, roll: 0 }, u);
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: u < 0.5 ? "smile" : "grin", wave: 0.35 + 0.25 * pdSin(t, 1.1), headTilt: u < 0.5 ? 0 : -4, tilt: 1.3 * pdSin(t, 0.3) });
    for (let i = 0; i < 3; i++) {
      const a = pdClamp((u - 0.08 - i * 0.07) / 0.2);
      pdDrop(st, [0.86 + (i - 1) * 0.09 + 0.03 * pdSin(t, 0.6, i * 2), 1.92 + (i % 2) * 0.09 + 0.04 * pdSin(t, 0.8, i), -3.8], 0.2, a);
    }
    pdSnow(st, [0.92, 1.7, -3.8], 0.34, pdClamp((u - 0.24) / 0.16), 0.18 * pdSin(t, 0.4));
    if (u > 0.58) st.effect("stars", [0.8, 1.96, -3.85], 0.36, pdClamp((u - 0.58) / 0.3));
    if (u > 0.3) st.effect("puff", [0.48, 1.42, -4.25], 0.45, pdClamp((u - 0.3) / 0.3));
  } },
  // 3. Valentina, low angle with the retro fridge
  { id: "test-nevera", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("day", { view: [0.25, -1] });
    st.dof(0);
    pdLook(st, { pos: [-0.2, 1.0, 0.65], tgt: [2.35, 1.58, -3.9], fov: 52, roll: -1.5 }, { pos: [-0.02, 1.05, 0.3], tgt: [2.3, 1.56, -3.9], fov: 50, roll: 0 }, u);
    st.person({ id: 3, who: pdValentina, at: [1.75, 0.03, -3.48], front: { mode: "stand", expr: u < 0.45 ? "neutral" : "smile", look: -0.35, tilt: 1.2 * pdSin(t, 0.26), headTilt: 3 } });
    pdQ(st, [2.75, 2.5, -3.6], 0.55, pdClamp((u - 0.18) / 0.22));
    pdSnow(st, [3.35, 2.35, -3.9], 0.62, pdClamp((u - 0.26) / 0.18), 0.12 * pdSin(t, 0.3));
  } },
  // 4. pan from Dona Rosa to the chest freezer
  { id: "test-frio", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("day", { view: [0.1, -1] });
    st.dof(0);
    pdLook(st, { pos: [1.15, 1.58, -1.95], tgt: [0.28, 1.52, -5.35], fov: 32, roll: 1 }, { pos: [-0.3, 1.58, 1.65], tgt: [-3.85, 1.12, -1.95], fov: 36, roll: 0 }, u);
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: "smile", look: 0.2, headTilt: -3 });
    for (let i = 0; i < 3; i++) {
      const a = pdClamp((u - 0.5 - i * 0.08) / 0.2);
      pdSnow(st, [-4.5 + i * 0.62 + 0.08 * pdSin(t, 0.4, i), 1.65 + (i % 2) * 0.32 + 0.05 * pdSin(t, 0.6, i * 2), -1.9], 0.5, a, 0.2 * pdSin(t, 0.3, i));
    }
    if (u > 0.62) st.effect("puff", [-3.85, 1.5, -1.85], 0.6, pdClamp((u - 0.62) / 0.28));
  } },
  // 5. Tomas near the toaster
  { id: "test-tomas", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("day", { view: [-0.3, -1] });
    st.dof(8, [0.7, 1.5, -3.05]);
    pdLook(st, { pos: [-1.35, 1.45, 1.45], tgt: [0.9, 1.34, -4.0], fov: 44, roll: -1 }, { pos: [-1.15, 1.42, 1.1], tgt: [0.9, 1.34, -4.0], fov: 43, roll: 0 }, u);
    st.person({ id: 4, who: pdTomas, at: [0.7, 0.03, -3.05], front: { mode: "stand", expr: u < 0.45 ? "neutral" : "smile", look: -0.35, tilt: 1.2 * pdSin(t, 0.24), headTilt: 3 } });
    pdQ(st, [1.35, 2.38, -3.6], 0.55, pdClamp((u - 0.16) / 0.22));
  } },
  // 6. close on the toaster, Dona Rosa soft in the background
  { id: "test-calor", fn(t: number, u: number) {
    const st = PD.st!;
    const heat = pdClamp((u - 0.25) / 0.2), pop = u < 0.3 ? 0.1 : 0.1 + 0.9 * pdClamp(pdBack((u - 0.3) / 0.3));
    pdToastPose(pop + 0.06 * pdSin(t, 0.7) * heat, 0, heat * 0.04 * pdSin(t, 1.4));
    st.light("day", { view: [0.35, -1] });
    st.dof(11, [2.12, 1.5, -4.4]);
    pdLook(st, { pos: [3.05, 1.52, 0.55], tgt: [1.3, 1.42, -4.4], fov: 38, roll: 1.2 }, { pos: [2.86, 1.5, 0.3], tgt: [1.28, 1.42, -4.4], fov: 37.5, roll: 0.6 }, u);
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: u < 0.5 ? "smile" : "grin", headTilt: u < 0.5 ? 2 : -3, look: 0.2 });
    pdGlow(st, [2.12, 1.72, -4.5], 1.2, heat * (0.65 + 0.22 * pdSin(t, 0.8)));
    pdHeat(st, [1.76, 2.1, -4.2], 0.52, t * 0.8, heat);
    pdHeat(st, [2.47, 2.1, -4.2], 0.52, t * 0.8 + 0.4, heat);
    if (u > 0.25) st.effect("puff", [2.12, 1.95, -4.25], 0.5, pdClamp((u - 0.25) / 0.25));
    if (u > 0.58) st.effect("stars", [2.12, 2.2, -4.1], 0.8, pdClamp((u - 0.58) / 0.3));
  } },
  // 7. from the hero loaf up to Dona Rosa
  { id: "test-duro", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("day", { view: [-0.1, -1] });
    st.dof(10, [0.28, 1.52, -5.35]);
    pdLook(st, { pos: [0.38, 1.16, -2.2], tgt: [0.06, 1.21, -4.33], fov: 34, roll: 1 }, { pos: [0.62, 1.56, -1.85], tgt: [0.28, 1.48, -5.35], fov: 30, roll: 0 }, pdEase(pdClamp((u - 0.15) / 0.6)));
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: u < 0.5 ? "smile" : "smile_closed", headTilt: u < 0.5 ? 0 : -4, look: 0.25, tilt: 1.2 * pdSin(t, 0.3) });
    const loop = pdClamp((u - 0.58) / 0.2);
    pdCheck(st, [1.02, 1.98, -4.4], 0.55, loop);
    pdSnow(st, [1.0, 1.72, -4.3], 0.4, loop, 0.15 * pdSin(t, 0.4));
  } },
  // 8. three-quarter from the right: Don Julian, Dona Rosa behind
  { id: "test-julian", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("day", { view: [0.3, -1] });
    st.dof(8, [1.0, 1.48, -2.8]);
    pdLook(st, { pos: [3.1, 1.45, 1.15], tgt: [0.85, 1.36, -3.5], fov: 42, roll: -1.2 }, { pos: [2.9, 1.44, 0.85], tgt: [0.85, 1.36, -3.5], fov: 41.5, roll: 0 }, u);
    st.person({ id: 5, who: pdJulian, at: [0.95, 0.03, -2.75], front: { mode: "stand", expr: u < 0.45 ? "neutral" : "smile", look: -0.35, headTilt: 3, tilt: 1.2 * pdSin(t, 0.24) } });
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: u < 0.5 ? "smile" : "smile_closed", look: 0.3, headTilt: 2 });
    pdQ(st, [1.72, 2.42, -2.7], 0.52, pdClamp((u - 0.15) / 0.22));
  } },
  // 9. golden hour group shot
  { id: "test-golden", fn(t: number, u: number) {
    const st = PD.st!;
    pdToastPose(0);
    st.light("golden", { view: [0.02, -1], az: 12, el: 7 });
    st.dof(0);
    pdLook(st, { pos: [0.22, 1.9, 5.75], tgt: [0.1, 1.38, -3.9], fov: 48, roll: 0 }, { pos: [0.22, 1.86, 5.3], tgt: [0.1, 1.38, -3.9], fov: 47.5, roll: 0 }, u);
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: u < 0.35 ? "smile" : "grin", wave: 0.45 + 0.25 * pdSin(t, 1.0) });
    st.person({ id: 2, who: pdLucas, at: [-0.58, 0.03, -3.15], front: { mode: "stand", expr: u < 0.35 ? "smile" : "grin", look: 0.25, headTilt: -4, wave: u > 0.35 ? 0.42 + 0.18 * pdSin(t, 1.3) : undefined } });
    st.person({ id: 3, who: pdValentina, at: [0.88, 0.03, -3.2], front: { mode: "stand", expr: u < 0.35 ? "smile" : "smile_closed", headTilt: 4, tilt: 1.2 * pdSin(t, 0.22) } });
    st.person({ id: 4, who: pdTomas, at: [-1.35, 0.03, -2.45], front: { mode: "stand", expr: u < 0.35 ? "smile" : "grin", tilt: 1.2 * pdSin(t, 0.2, 1.2), headTilt: 4 } });
    st.person({ id: 5, who: pdJulian, at: [1.42, 0.03, -2.45], front: { mode: "stand", expr: u < 0.35 ? "smile" : "grin", tilt: 1.2 * pdSin(t, 0.2, 2.4) } });
    for (const [i, [x, y, z]] of [[-1.7, 2.85, -5.6], [1.75, 2.95, -6.0], [-0.55, 3.2, -7.2], [0.95, 2.7, -6.4], [-2.1, 2.2, -4.6], [2.05, 2.25, -4.4]] .entries() as Iterable<[number, PdV3]>) {
      pdSpark(st, [x, y, z], 0.34 + (i % 3) * 0.08, 0.25 + 0.65 * (0.5 + 0.5 * pdSin(t, 0.55, i * 1.7)) * pdClamp((u - 0.15 + i * 0.04) / 0.25));
    }
    if (u > 0.3) st.effect("burst", [0.18, 2.7, -4.9], 1.15, pdClamp((u - 0.3) / 0.3));
    if (u > 0.38) st.effect("stars", [-0.58, 2.35, -3.05], 0.8, pdClamp((u - 0.38) / 0.3));
    if (u > 0.44) st.effect("stars", [0.95, 2.4, -3.05], 0.8, pdClamp((u - 0.44) / 0.3));
  } },
], pdInit, (t, u, shot) => shot.fn(t, u));

// World of "nadie-me-recuerda" (2.5D cartoon): one stage with three sets far apart in the same world:
//   - the plaza with the bakery stall (x ~ 0)          scenes 5-14
//   - Valentina's house, bedroom + kitchen (x ~ +62)    scenes 1-4
//   - Don Julian's old photo studio (x ~ -62)           scenes 15-16
// Every name here is nm-prefixed: all videos share one global scope in the type check.
type NmPen = InstanceType<typeof CT.Pen>;
type NmStage = ReturnType<typeof CT.stage>;
type NmBatch = InstanceType<typeof CT.Batch>;
type NmV3 = [number, number, number];

const NMHX = 62, NMPX = -62;
const NM: { st?: NmStage } = {};

const nmClamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const nmEase = (x: number) => { const k = nmClamp(x); return k * k * (3 - 2 * k); };
const nmBack = (x: number) => { const k = nmClamp(x), c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const nmSin = (t: number, f = 1, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const nmMix = (a: NmV3, b: NmV3, k: number): NmV3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// Spoken lines [start, end] in seconds (from words.json): mouths only move while a line is being said.
const NM_L: Record<string, [number, number]> = {
  l1: [0.71, 3.19], l2: [4.28, 9.19], l3: [10.44, 14.29], l4: [15.30, 18.39], l5: [19.53, 24.01],
  l6: [25.03, 28.95], l7: [30.19, 34.68], l8: [35.67, 38.65], l9: [40.11, 42.56], l10: [43.45, 44.82],
  l11: [45.88, 49.07], l12: [50.13, 54.37], l13: [55.46, 58.07], l14: [59.40, 63.16], l15: [64.72, 71.56],
};

/** Talking mouth levels: 0 closed, 0.45 / 0.8 / 1 open; syllable-like gating, deterministic from t alone. */
const nmTalk = (t: number, line: string, seed = 0): number => {
  const [a, b] = NM_L[line];
  if (t < a - 0.03 || t > b + 0.06) return 0;
  const x = (t - a) * (3.1 + (seed % 3) * 0.22) + seed * 0.61;
  const v = 0.55 * Math.sin(x * Math.PI * 2) + 0.45 * Math.sin(x * Math.PI * 5.2 + 0.7);
  return v < -0.22 ? 0 : v < 0.24 ? 0.45 : v < 0.64 ? 0.8 : 1;
};

/** Walk cycle for short human steps: 2 steps per cycle, cycle length = 2 * stepLen. */
const nmStep = (t: number, speed = 0.85, stepLen = 0.32) => (t * speed) / (2 * stepLen);

// ---------------- cast (outfits from the CT library; distinct voices/faces) ----------------
const nmValentina = {
  jacket: "#2f7a76", dress: "#3f8f8a", pants: "#3b3f52", boots: "#6b4a2e", hat: "hair" as const,
  hair: "#3b241c", skin: "#f5c9a0", buttons: "#f0d58a", build: "adult" as const,
};
const nmMama = {
  jacket: "#a84936", dress: "#b9543f", pants: "#6b3f35", boots: "#5a3b2a", hat: "hair" as const,
  hair: "#4a2d25", skin: "#f5c9a0", buttons: "#f0d58a", build: "adult" as const,
};
const nmLucas = { ...CT.KID };
const nmTomas = {
  jacket: "#3f6fb5", pants: "#4a4038", boots: "#4a3426", hat: "hair" as const,
  hair: "#5a3b2a", skin: "#f5c9a0", buttons: "#e9d27a", build: "adult" as const,
};
const nmJulian = {
  jacket: "#5d7a3a", pants: "#3b3f52", boots: "#4a3426", hat: "cap" as const, cap: "#6b5138",
  hair: "#c9c2b6", moustache: "#d8d2c8", skin: "#ecd0b6", buttons: "#e6d38a", build: "stout" as const,
};
const nmPasajero = (v: number) => {
  const coats = ["#c98a3a", "#8c4a6a", "#4f7b8a", "#7b6a3a"], hairs = ["#3a2a22", "#5a3b2a", "#232226", "#6b4a2a"];
  return { jacket: coats[v % 4], pants: "#3b3f52", boots: "#4a3426", hat: "hair" as const, hair: hairs[v % 4], skin: CT.SKINS[(v + 1) % 4], buttons: "#e6d38a", build: "adult" as const };
};

// ---------------- flat drawings (cards) ----------------
const nmSparkDraw = (p: NmPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = nmClamp(a); g.translate(128, 128);
  g.fillStyle = "#fff3b0"; g.strokeStyle = "#f2a53a"; g.lineWidth = 6; g.lineJoin = "round";
  g.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 30 : 112, ang = (i * Math.PI) / 4; const x = Math.cos(ang) * r, y = Math.sin(ang) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke();
  g.restore();
};

const nmAngerDraw = (p: NmPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = nmClamp(a); g.translate(128, 128);
  for (let i = 0; i < 4; i++) {
    g.save(); g.rotate(Math.PI / 4 + (i * Math.PI) / 2); g.translate(0, -56);
    g.fillStyle = "#e8443a"; g.strokeStyle = "#5a1a1a"; g.lineWidth = 9; g.lineJoin = "round";
    g.beginPath(); g.roundRect(-25, -30, 50, 60, 24); g.fill(); g.stroke();
    g.fillStyle = "#ff8a7a"; g.beginPath(); g.roundRect(-12, -21, 13, 30, 7); g.fill();
    g.restore();
  }
  g.restore();
};

const nmMarkDraw = (p: NmPen, ch: string, col: string, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = nmClamp(a);
  g.translate(128, 132); g.rotate(-0.12);
  g.fillStyle = col; g.strokeStyle = "#33212b"; g.lineWidth = 12; g.lineJoin = "round";
  g.font = "900 210px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0);
  g.restore();
};

const nmHeartDraw = (p: NmPen, a: number) => {
  const g = p.g;
  g.save(); g.globalAlpha = nmClamp(a); g.translate(128, 128);
  g.beginPath(); g.moveTo(0, 92); g.bezierCurveTo(-132, 8, -108, -98, -38, -78); g.bezierCurveTo(-12, -70, 0, -46, 0, -30);
  g.bezierCurveTo(0, -46, 12, -70, 38, -78); g.bezierCurveTo(108, -98, 132, 8, 0, 92); g.closePath();
  g.fillStyle = "#f0566a"; g.fill(); g.lineWidth = 11; g.strokeStyle = "#4a1a2a"; g.lineJoin = "round"; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(-48, -46, 20, 12, -0.6, 0, Math.PI * 2); g.fill();
  g.restore();
};

const nmQDraw = (p: NmPen, a: number) => nmMarkDraw(p, "?", "#ffe08a", a);
const nmExclaimDraw = (p: NmPen, a: number) => nmMarkDraw(p, "!", "#ffd85e", a);

/** cold blue wash drawn as a screen-filling gradient card right in front of the camera */
const nmColdDraw = (p: NmPen, k: number) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 24, 128, 128, 176);
  gr.addColorStop(0, `rgba(30,60,120,${0.06 * k})`);
  gr.addColorStop(0.62, `rgba(22,48,108,${0.34 * k})`);
  gr.addColorStop(1, `rgba(8,18,54,${0.72 * k})`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const nmCold = (st: NmStage, k: number) => {
  if (k <= 0.02) return;
  const kq = Math.round(nmClamp(k) * 24) / 24, c = st.cam;
  const f = new THREE.Vector3(); c.getWorldDirection(f);
  const at: NmV3 = [c.position.x + f.x * 0.62, c.position.y + f.y * 0.62, c.position.z + f.z * 0.62];
  st.card({ key: `nm-cold|${kq}`, cw: 256, ch: 256, at, w: 1.2, h: 1.9, draw: (pen) => nmColdDraw(pen, kq) });
};

const nmSpark = (st: NmStage, at: NmV3, size: number, a: number) => {
  const al = nmClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 16);
  st.card({ key: `nm-spark|${ka}`, cw: 256, ch: 256, at, w: size, h: size, rot: (1 - al) * 0.6, draw: (pen) => nmSparkDraw(pen, ka / 16) });
};
const nmAnger = (st: NmStage, at: NmV3, size: number, a: number, rot = 0) => {
  const al = nmClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 16), sc = 0.55 + 0.45 * nmBack(al);
  st.card({ key: `nm-anger|${ka}`, cw: 256, ch: 256, at, w: size * sc, h: size * sc, rot: rot + (1 - al) * -0.5, draw: (pen) => nmAngerDraw(pen, ka / 16) });
};
const nmMark = (st: NmStage, ch: string, at: NmV3, size: number, a: number, rot = 0) => {
  const al = nmClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 16), sc = 0.55 + 0.45 * nmBack(al), col = ch === "?" ? "#ffe08a" : "#ffd85e";
  st.card({ key: `nm-mark-${ch}|${ka}`, cw: 256, ch: 256, at, w: size * sc, h: size * sc, rot: rot + (1 - al) * -0.35, draw: (pen) => nmMarkDraw(pen, ch, col, ka / 16) });
};
const nmHeart = (st: NmStage, at: NmV3, size: number, a: number, rot = 0) => {
  const al = nmClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 16), sc = 0.5 + 0.5 * nmBack(al);
  st.card({ key: `nm-heart|${ka}`, cw: 256, ch: 256, at, w: size * sc, h: size * sc, rot, draw: (pen) => nmHeartDraw(pen, ka / 16) });
};

/** sepia photograph: which 0 = the group photo (Valentina, mama, Lucas, Tomas), which 1 = daughter portrait */
const nmPhotoDraw = (p: NmPen, stamp: number, which: number) => {
  const g = p.g, INKP = "#3d2a1e";
  const W = 512, H = 640;
  const rect = (x: number, y: number, w: number, h: number, fill: string | CanvasGradient, lw = 0) => {
    g.fillStyle = fill as string; g.fillRect(x, y, w, h); if (lw) { g.strokeStyle = INKP; g.lineWidth = lw; g.strokeRect(x, y, w, h); }
  };
  // paper + frame line
  rect(0, 0, W, H, "#f0e1c2");
  g.strokeStyle = "#c9b089"; g.lineWidth = 5; g.strokeRect(8, 8, W - 16, H - 16);
  const ix = 38, iy = 38, iw = 436, ih = 452;
  g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
  const bg = g.createLinearGradient(0, iy, 0, iy + ih); bg.addColorStop(0, "#d9c098"); bg.addColorStop(0.6, "#b6946a"); bg.addColorStop(1, "#836548");
  g.fillStyle = bg; g.fillRect(ix, iy, iw, ih);
  // soft sun / vignette
  const sun = g.createRadialGradient(330, 120, 10, 330, 120, 250); sun.addColorStop(0, "rgba(255,238,196,0.65)"); sun.addColorStop(1, "rgba(255,238,196,0)");
  g.fillStyle = sun; g.fillRect(ix, iy, iw, ih);
  // distant hills + floor
  g.fillStyle = "#9c7e5b"; g.beginPath(); g.moveTo(ix, 330); g.quadraticCurveTo(150, 250, 280, 316); g.quadraticCurveTo(380, 268, ix + iw, 326); g.lineTo(ix + iw, 410); g.lineTo(ix, 410); g.closePath(); g.fill();
  g.fillStyle = "#7b5f43"; g.fillRect(ix, 388, iw, ih);
  g.fillStyle = "rgba(255,235,196,0.16)"; g.beginPath(); g.ellipse(256, 470, 190, 32, 0, 0, Math.PI * 2); g.fill();
  const ink = (w: number, col = INKP) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
  type Fig = { x: number; feet: number; h: number; hair: string; skin: string; cloth: string; hairK: number; smile: number; female?: boolean; kid?: boolean; cap?: boolean };
  // each figure is drawn with simple flat shapes in sepia tones
  const fig = (f: Fig) => {
    const hr = f.h * 0.088, hy = f.feet - f.h + hr + 4, shw = f.h * (f.kid ? 0.16 : 0.2), top = hy + hr * 0.92;
    // body
    ink(5);
    if (f.female) {
      g.fillStyle = f.cloth; g.beginPath(); g.moveTo(f.x - shw * 0.8, top); g.quadraticCurveTo(f.x - shw * 1.5, f.feet - f.h * 0.16, f.x - shw * 1.55, f.feet); g.lineTo(f.x + shw * 1.55, f.feet); g.quadraticCurveTo(f.x + shw * 1.5, f.feet - f.h * 0.16, f.x + shw * 0.8, top); g.closePath(); g.fill(); g.stroke();
    } else {
      g.fillStyle = f.cloth; g.beginPath(); g.roundRect(f.x - shw, top, shw * 2, f.feet - top - f.h * 0.3, 10); g.fill(); g.stroke();
      g.fillStyle = "#5f4a38"; g.beginPath(); g.roundRect(f.x - shw * 0.86, f.feet - f.h * 0.34, shw * 0.74, f.h * 0.34, 6); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(f.x + shw * 0.12, f.feet - f.h * 0.34, shw * 0.74, f.h * 0.34, 6); g.fill(); g.stroke();
    }
    // neck + head
    ink(4); g.fillStyle = f.skin; g.beginPath(); g.roundRect(f.x - hr * 0.3, hy + hr * 0.7, hr * 0.6, hr * 0.8, 4); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(f.x, hy, hr * 0.92, hr, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // hair
    g.fillStyle = f.hair;
    if (f.hairK === 0) { // long hair (Valentina)
      g.beginPath(); g.moveTo(f.x - hr * 1.04, hy - hr * 0.1); g.quadraticCurveTo(f.x - hr * 1.2, hy - hr * 1.2, f.x, hy - hr * 1.12); g.quadraticCurveTo(f.x + hr * 1.2, hy - hr * 1.2, f.x + hr * 1.04, hy - hr * 0.1); g.lineTo(f.x + hr * 0.9, hy + hr * 0.9); g.lineTo(f.x + hr * 0.56, hy + hr * 0.2); g.quadraticCurveTo(f.x + hr * 0.2, hy - hr * 0.5, f.x - hr * 0.5, hy - hr * 0.34); g.lineTo(f.x - hr * 0.92, hy + hr * 0.88); g.closePath(); g.fill(); g.stroke();
    } else if (f.hairK === 1) { // bun / short mamá hair
      g.beginPath(); g.ellipse(f.x, hy - hr * 0.42, hr * 1.02, hr * 0.68, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(f.x, hy - hr * 1.18, hr * 0.42, hr * 0.38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (f.cap) { // Lucas cap
      g.beginPath(); g.ellipse(f.x, hy - hr * 0.5, hr * 1.02, hr * 0.62, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(f.x + hr * 0.55, hy - hr * 0.36, hr * 0.62, hr * 0.18, 0.05, 0, Math.PI * 2); g.fill(); g.stroke();
    } else { // short hair (Tomás)
      g.beginPath(); g.ellipse(f.x, hy - hr * 0.48, hr * 1.02, hr * 0.66, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    }
    // face: eyes, brows, smile, nose tick
    const ey = hy + hr * 0.05, ex = hr * 0.36;
    g.fillStyle = INKP; g.beginPath(); g.ellipse(f.x - ex, ey, hr * 0.1, hr * 0.14, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(f.x + ex, ey, hr * 0.1, hr * 0.14, 0, 0, Math.PI * 2); g.fill();
    ink(Math.max(3, hr * 0.11)); g.beginPath(); g.moveTo(f.x - ex - hr * 0.2, ey - hr * 0.28); g.quadraticCurveTo(f.x - ex, ey - hr * 0.4, f.x - ex + hr * 0.18, ey - hr * 0.3); g.stroke();
    g.beginPath(); g.moveTo(f.x + ex - hr * 0.18, ey - hr * 0.3); g.quadraticCurveTo(f.x + ex, ey - hr * 0.4, f.x + ex + hr * 0.2, ey - hr * 0.28); g.stroke();
    g.beginPath(); g.moveTo(f.x, ey + hr * 0.12); g.lineTo(f.x - hr * 0.1, ey + hr * 0.34); g.lineTo(f.x + hr * 0.04, ey + hr * 0.36); g.stroke();
    g.beginPath(); g.arc(f.x, ey + hr * 0.42, hr * 0.34, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();
    if (f.smile > 0.6) { g.fillStyle = "#f4e3c6"; g.beginPath(); g.arc(f.x, ey + hr * 0.46, hr * 0.2, 0, Math.PI); g.fill(); }
  };
  if (which === 0) {
    fig({ x: 128, feet: 478, h: 266, hair: "#3a2a20", skin: "#e6cba6", cloth: "#a98a68", hairK: 1, smile: 0.7, female: true });
    fig({ x: 386, feet: 476, h: 258, hair: "#3a2a20", skin: "#e3c6a0", cloth: "#8f8472", hairK: 2, smile: 0.8 });
    fig({ x: 256, feet: 474, h: 252, hair: "#35251d", skin: "#edd2ad", cloth: "#7e968a", hairK: 0, smile: 0.9, female: true });
    fig({ x: 192, feet: 482, h: 168, hair: "#3a2a20", skin: "#edd2ad", cloth: "#b59b78", hairK: 3, smile: 0.9, cap: true });
    // hearts doodle
    g.fillStyle = "#8f4a3c"; g.beginPath(); g.moveTo(320, 156); g.bezierCurveTo(296, 140, 300, 122, 311, 122); g.bezierCurveTo(317, 122, 320, 126, 320, 129); g.bezierCurveTo(320, 126, 323, 122, 329, 122); g.bezierCurveTo(340, 122, 344, 140, 320, 156); g.closePath(); g.fill();
  } else {
    // oval cameo of the daughter (identical to Valentina)
    g.fillStyle = "#cbb089"; g.fillRect(ix, iy, iw, ih);
    const halo = g.createRadialGradient(256, 240, 30, 256, 240, 260); halo.addColorStop(0, "#e9d4ad"); halo.addColorStop(1, "#a98a63");
    g.fillStyle = halo; g.fillRect(ix, iy, iw, ih);
    g.save(); g.beginPath(); g.ellipse(256, 272, 178, 214, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#b59a75"; g.fillRect(ix, iy, iw, ih);
    g.fillStyle = "#e8cea9"; g.beginPath(); g.ellipse(256, 250, 150, 190, 0, 0, Math.PI * 2); g.fill();
    fig({ x: 256, feet: 610, h: 520, hair: "#33231c", skin: "#efd5b0", cloth: "#769287", hairK: 0, smile: 0.85, female: true });
    g.restore();
    g.strokeStyle = "#6b4a30"; g.lineWidth = 9; g.beginPath(); g.ellipse(256, 272, 178, 214, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#c9a25f"; g.lineWidth = 4; g.beginPath(); g.ellipse(256, 272, 188, 224, 0, 0, Math.PI * 2); g.stroke();
  }
  g.restore();
  g.strokeStyle = INKP; g.lineWidth = 5; g.strokeRect(ix, iy, iw, ih);
  // corner photo tabs
  g.fillStyle = "rgba(70,45,28,0.55)";
  for (const [cx, cy, sx, sy] of [[ix, iy, 1, 1], [ix + iw, iy, -1, 1], [ix, iy + ih, 1, -1], [ix + iw, iy + ih, -1, -1]] as [number, number, number, number][]) {
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * 38, cy); g.lineTo(cx, cy + sy * 38); g.closePath(); g.fill();
  }
  // caption
  g.fillStyle = "#4a3323"; g.textAlign = "center"; g.textBaseline = "middle";
  if (which === 0) {
    g.font = "italic 700 24px Georgia, serif"; g.fillText("Valentina, mamá, Lucas y Tomás", 256, 545);
    g.font = "700 25px Georgia, serif"; g.fillStyle = "#7a5a3c"; g.fillText("Verano 2006", 256, 592);
  } else {
    g.font = "900 42px Georgia, serif"; g.fillText("VALENTINA", 256, 542);
    g.font = "italic 700 27px Georgia, serif"; g.fillStyle = "#7a5a3c"; g.fillText("Mi hija · 2006", 256, 590);
  }
  // aged specks
  g.fillStyle = "rgba(90,60,35,0.16)";
  for (const [sx, sy, sr] of [[86, 58, 11], [430, 460, 9], [390, 76, 7], [70, 520, 8], [476, 580, 10]] as [number, number, number][]) { g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill(); }
  // the reveal stamp
  if (stamp > 0.02) {
    g.save(); g.translate(256, 262); g.rotate(-0.2); g.globalAlpha = nmClamp(stamp);
    const sc = 0.7 + 0.3 * nmBack(stamp); g.scale(sc, sc);
    g.strokeStyle = "#9c2f25"; g.fillStyle = "#9c2f25"; g.lineWidth = 9;
    g.strokeRect(-188, -86, 376, 172); g.lineWidth = 3; g.strokeRect(-176, -74, 352, 148);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 52px Arial, sans-serif"; g.fillText("HACE", 0, -38);
    g.font = "900 76px Arial, sans-serif"; g.fillText("20 AÑOS", 0, 36);
    g.restore();
  }
};

const nmPhoto = (st: NmStage, which: number, at: NmV3, w: number, rot = 0, stamp = 0) => {
  const sq = Math.round(nmClamp(stamp) * 20) / 20, ws = Math.round(w * 100) / 100;
  st.card({ key: `nm-photo-${which}|${ws}|${sq}`, cw: 512, ch: 640, at, w: ws, h: ws * (640 / 512), rot, draw: (pen) => nmPhotoDraw(pen, sq, which) });
};

/** Valentina's phone: empty gallery and a contact search with no results */
const nmPhoneDraw = (p: NmPen, k: number) => {
  const g = p.g, W = 440, H = 800;
  const rr = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, lw = 0) => {
    g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  };
  rr(10, 10, W - 20, H - 20, 46, "#1c2029", "#0c0e14", 8);
  rr(26, 42, W - 52, H - 84, 28, "#f6f2e8");
  // header
  g.save(); g.beginPath(); g.roundRect(26, 42, W - 52, H - 84, 28); g.clip();
  g.fillStyle = "#2f7a76"; g.fillRect(26, 42, W - 52, 108);
  g.fillStyle = "#ffffff"; g.font = "900 34px Arial, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Galería", 48, 92);
  g.font = "700 22px Arial, sans-serif"; g.fillStyle = "#ffe08a"; g.fillText("0 fotos tuyas", 248, 94);
  // empty tiles
  for (let i = 0; i < 4; i++) {
    const x = 46 + (i % 2) * 180, y = 170 + Math.floor(i / 2) * 132;
    rr(x, y, 166, 116, 16, i === k ? "#e9e0cf" : "#e4dccd", "#b9ad97", 4);
    g.strokeStyle = "#9f927c"; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(x + 26, y + 86); g.lineTo(x + 62, y + 50); g.lineTo(x + 88, y + 76); g.lineTo(x + 108, y + 60); g.lineTo(x + 140, y + 88); g.stroke();
    g.beginPath(); g.arc(x + 118, y + 32, 11, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = "#8a7a64"; g.font = "700 22px Arial, sans-serif"; g.textAlign = "center"; g.fillText("Sin fotos tuyas", 220, 448);
  // divider + contacts
  g.fillStyle = "#d6ccb8"; g.fillRect(46, 470, W - 92, 3);
  g.fillStyle = "#2f7a76"; g.font = "900 30px Arial, sans-serif"; g.textAlign = "left"; g.fillText("Contactos", 48, 512);
  rr(46, 538, W - 92, 58, 28, "#ffffff", "#2f7a76", 4);
  // magnifier
  g.strokeStyle = "#2f7a76"; g.lineWidth = 5; g.beginPath(); g.arc(76, 564, 11, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(85, 573); g.lineTo(96, 584); g.stroke();
  g.fillStyle = "#2b2a33"; g.font = "700 28px Arial, sans-serif"; g.fillText("Valentina", 112, 568);
  // contact rows (only other people)
  const row = (y: number, name: string, sub: string, col: string) => {
    g.fillStyle = col; g.beginPath(); g.arc(78, y, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = "900 24px Arial, sans-serif"; g.textAlign = "center"; g.fillText(name[0], 78, y + 1);
    g.textAlign = "left"; g.fillStyle = "#2b2a33"; g.font = "700 26px Arial, sans-serif"; g.fillText(name, 116, y - 8);
    g.fillStyle = "#8a8275"; g.font = "600 19px Arial, sans-serif"; g.fillText(sub, 116, y + 18);
  };
  row(636, "Mamá", "llamada perdida", "#c0624d");
  row(700, "Lucas", "mi hermanito", "#4b84bd");
  g.fillStyle = "#c0392b"; g.font = "800 22px Arial, sans-serif"; g.textAlign = "center"; g.fillText("«Valentina» no aparece", 220, 742);
  g.restore();
  // glass reflection
  g.save(); g.beginPath(); g.roundRect(26, 42, W - 52, H - 84, 28); g.clip();
  g.fillStyle = "rgba(255,255,255,0.10)"; g.beginPath(); g.moveTo(250, 42); g.lineTo(388, 42); g.lineTo(120, 758); g.lineTo(-20, 758); g.closePath(); g.fill();
  g.restore();
  // notch
  g.fillStyle = "#1c2029"; g.beginPath(); g.roundRect(164, 54, 112, 24, 12); g.fill();
  g.fillStyle = "#2c3240"; g.beginPath(); g.roundRect(64, 284, 12, 96, 6); g.fill(); g.beginPath(); g.roundRect(W - 76, 250, 12, 56, 6); g.fill();
};
const nmPhone = (st: NmStage, at: NmV3, w: number, rot = 0) => {
  const ws = Math.round(w * 100) / 100;
  st.card({ key: `nm-phone|${ws}`, cw: 440, ch: 800, at, w: ws, h: ws * (800 / 440), rot, draw: (pen) => nmPhoneDraw(pen, 0) });
};

// ---------------- painted textures (window, wall art, studio wall, missing poster) ----------------
const nmWinTex = () => CT.paint.ctex("nmWinTex", 512, 448, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 448); gr.addColorStop(0, "#7ec6ee"); gr.addColorStop(0.55, "#c7e8f8"); gr.addColorStop(1, "#ffe9c4");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 448);
  const sg = g.createRadialGradient(372, 120, 12, 372, 120, 170); sg.addColorStop(0, "rgba(255,246,200,0.95)"); sg.addColorStop(0.4, "rgba(255,225,150,0.45)"); sg.addColorStop(1, "rgba(255,225,150,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 512, 448);
  g.fillStyle = "#ffffff";
  for (const [x, y, w] of [[90, 110, 42], [140, 100, 54], [196, 116, 40], [330, 196, 36], [372, 188, 48], [420, 204, 34]] as [number, number, number][]) { g.beginPath(); g.ellipse(x, y, w, w * 0.52, 0, 0, Math.PI * 2); g.fill(); }
  // hills
  g.fillStyle = "#9cc79a"; g.beginPath(); g.moveTo(0, 340); g.quadraticCurveTo(120, 250, 250, 336); g.quadraticCurveTo(390, 262, 512, 330); g.lineTo(512, 448); g.lineTo(0, 448); g.closePath(); g.fill();
  g.fillStyle = "#79ab7c"; g.beginPath(); g.moveTo(0, 380); g.quadraticCurveTo(170, 316, 330, 382); g.quadraticCurveTo(430, 340, 512, 376); g.lineTo(512, 448); g.lineTo(0, 448); g.closePath(); g.fill();
  // little roofs and trees
  g.fillStyle = "#d98a5f"; g.beginPath(); g.moveTo(70, 384); g.lineTo(112, 346); g.lineTo(154, 384); g.closePath(); g.fill();
  g.fillStyle = "#f3e3c8"; g.fillRect(86, 384, 52, 34); g.fillStyle = "#7a4a32"; g.fillRect(104, 398, 14, 20);
  g.fillStyle = "#c96a4a"; g.beginPath(); g.moveTo(400, 390); g.lineTo(438, 354); g.lineTo(476, 390); g.closePath(); g.fill();
  g.fillStyle = "#f3e3c8"; g.fillRect(414, 390, 48, 32); g.fillStyle = "#7a4a32"; g.fillRect(430, 404, 13, 18);
  g.fillStyle = "#4f8a5c";
  for (const [x, y, r] of [[36, 356, 34], [232, 366, 26], [360, 360, 30], [492, 352, 34]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillRect(x - 5, y + r * 0.7, 10, 26); }
  g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(40, 448); g.lineTo(0, 448); g.closePath(); g.fill();
});

const nmArtTex = (kind: number) => CT.paint.ctex("nmArtTex" + kind, 256, 320, (g) => {
  g.fillStyle = "#efe1c4"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#d9c39b"; g.fillRect(14, 14, 228, 292);
  g.strokeStyle = "#4a3424"; g.lineWidth = 6; g.lineJoin = "round"; g.lineCap = "round";
  if (kind === 0) { // mama and Lucas (family picture with no Valentina)
    g.fillStyle = "#b59a78"; g.beginPath(); g.ellipse(96, 288, 62, 110, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#e6cba6"; g.beginPath(); g.ellipse(96, 128, 34, 38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#4a3024"; g.beginPath(); g.ellipse(96, 104, 38, 26, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#8d8a78"; g.beginPath(); g.roundRect(150, 212, 64, 76, 12); g.fill(); g.stroke();
    g.fillStyle = "#e8d0ac"; g.beginPath(); g.arc(182, 184, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#d98a3c"; g.beginPath(); g.ellipse(182, 164, 28, 15, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#3d2a1e"; g.beginPath(); g.arc(84, 130, 4, 0, Math.PI * 2); g.fill(); g.arc(108, 130, 4, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(96, 140, 12, 0.2, Math.PI - 0.2); g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(172, 186, 3.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(192, 186, 3.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(182, 194, 9, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = "#b23a3a"; g.beginPath(); g.moveTo(128, 64); g.bezierCurveTo(110, 46, 128, 30, 138, 44); g.bezierCurveTo(148, 30, 166, 46, 128, 64); g.fill();
  } else if (kind === 1) { // landscape
    g.fillStyle = "#c9b28a"; g.fillRect(14, 14, 228, 180); g.fillStyle = "#f0d79a"; g.beginPath(); g.arc(190, 76, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#8a7a5e"; g.beginPath(); g.moveTo(14, 194); g.lineTo(90, 96); g.lineTo(142, 160); g.lineTo(184, 112); g.lineTo(242, 194); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#6f6a55"; g.fillRect(14, 194, 228, 112); g.fillStyle = "#a9906a"; g.beginPath(); g.ellipse(128, 250, 64, 20, 0, 0, Math.PI * 2); g.fill();
  } else if (kind === 2) { // old camera
    g.fillStyle = "#8a6a4a"; g.beginPath(); g.roundRect(44, 112, 168, 112, 16); g.fill(); g.stroke();
    g.fillStyle = "#5a4230"; g.beginPath(); g.roundRect(72, 78, 72, 44, 10); g.fill(); g.stroke();
    g.fillStyle = "#d9c39b"; g.beginPath(); g.arc(128, 168, 46, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#4a3424"; g.beginPath(); g.arc(128, 168, 26, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(118, 158, 7, 0, Math.PI * 2); g.fillStyle = "#d9c39b"; g.fill();
    g.fillStyle = "#4a3424"; g.beginPath(); g.roundRect(174, 96, 28, 16, 6); g.fill();
  } else { // flowers in a vase
    g.fillStyle = "#a98d68"; g.beginPath(); g.moveTo(98, 200); g.quadraticCurveTo(84, 260, 106, 292); g.lineTo(150, 292); g.quadraticCurveTo(172, 260, 158, 200); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = "#5f7a4a"; g.lineWidth = 7;
    for (const [dx, dy] of [[-24, -62], [0, -86], [26, -58], [-42, -30], [40, -28]] as [number, number][]) { g.beginPath(); g.moveTo(128, 204); g.quadraticCurveTo(128 + dx * 0.4, 204 + dy * 0.5, 128 + dx, 204 + dy); g.stroke(); g.fillStyle = "#c9785a"; g.beginPath(); g.arc(128 + dx, 204 + dy, 16, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f0d58a"; g.beginPath(); g.arc(128 + dx, 204 + dy, 6, 0, Math.PI * 2); g.fill(); }
  }
});

/** the studio's back wall: dark teal wallpaper, wainscot and a wall of old framed photographs (wall area 8.4 x 5.4 m) */
const nmStudioTex = () => CT.paint.ctex("nmStudioTex", 1024, 680, (g) => {
  g.fillStyle = "#40525b"; g.fillRect(0, 0, 1024, 680);
  g.fillStyle = "rgba(255,255,255,0.035)";
  for (let x = 0; x < 1024; x += 64) g.fillRect(x, 0, 26, 540);
  // wainscot
  g.fillStyle = "#4d3628"; g.fillRect(0, 540, 1024, 140);
  g.fillStyle = "#7a5a3c"; g.fillRect(0, 532, 1024, 16);
  g.fillStyle = "rgba(0,0,0,0.22)";
  for (let x = 0; x < 1024; x += 128) g.fillRect(x + 20, 566, 92, 96);
  const frame = (x: number, y: number, w: number, h: number, kind: number, gold = false) => {
    g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x + 7, y + 9, w, h);
    g.fillStyle = gold ? "#c9a25a" : "#6b4a30"; g.fillRect(x, y, w, h);
    g.fillStyle = "#e6d3ad"; g.fillRect(x + 9, y + 9, w - 18, h - 18);
    const ix = x + 15, iy = y + 15, iw = w - 30, ih = h - 30;
    g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
    g.fillStyle = "#bfa47c"; g.fillRect(ix, iy, iw, ih);
    g.strokeStyle = "#3d2a1e"; g.fillStyle = "#3d2a1e"; g.lineWidth = 4; g.lineJoin = "round";
    if (kind === 0) { // portrait bust
      g.fillStyle = "#8a7358"; g.beginPath(); g.ellipse(ix + iw / 2, iy + ih + 6, iw * 0.42, ih * 0.42, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#e2c8a2"; g.beginPath(); g.ellipse(ix + iw / 2, iy + ih * 0.42, iw * 0.2, ih * 0.22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = "#3d2a1e"; g.beginPath(); g.ellipse(ix + iw / 2, iy + ih * 0.32, iw * 0.22, ih * 0.14, 0, Math.PI, Math.PI * 2); g.fill();
    } else if (kind === 1) { // landscape hills
      g.fillStyle = "#d8bd90"; g.fillRect(ix, iy, iw, ih * 0.55);
      g.fillStyle = "#f2e0b4"; g.beginPath(); g.arc(ix + iw * 0.72, iy + ih * 0.24, iw * 0.13, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#8a7456"; g.beginPath(); g.moveTo(ix, iy + ih * 0.72); g.lineTo(ix + iw * 0.34, iy + ih * 0.34); g.lineTo(ix + iw * 0.58, iy + ih * 0.62); g.lineTo(ix + iw * 0.8, iy + ih * 0.4); g.lineTo(ix + iw, iy + ih * 0.7); g.lineTo(ix + iw, iy + ih); g.lineTo(ix, iy + ih); g.closePath(); g.fill();
      g.fillStyle = "#6b5a42"; g.fillRect(ix, iy + ih * 0.74, iw, ih * 0.26);
    } else if (kind === 2) { // couple
      for (const [cx, r] of [[ix + iw * 0.34, iw * 0.15], [ix + iw * 0.66, iw * 0.15]] as [number, number][]) {
        g.fillStyle = "#8a7358"; g.beginPath(); g.ellipse(cx, iy + ih * 0.95, r * 1.5, ih * 0.34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#e2c8a2"; g.beginPath(); g.arc(cx, iy + ih * 0.42, r * 0.82, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#3d2a1e"; g.beginPath(); g.arc(cx, iy + ih * 0.34, r * 0.84, Math.PI, Math.PI * 2); g.fill();
      }
    } else { // camera silhouette
      g.fillStyle = "#3d2a1e"; g.beginPath(); g.roundRect(ix + iw * 0.16, iy + ih * 0.34, iw * 0.68, ih * 0.48, 8); g.fill();
      g.fillStyle = "#bfa47c"; g.beginPath(); g.arc(ix + iw * 0.5, iy + ih * 0.58, iw * 0.18, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3d2a1e"; g.beginPath(); g.arc(ix + iw * 0.5, iy + ih * 0.58, iw * 0.09, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };
  // frames left of the poster area (poster covers around x 230..400, y 220..470 of the wall)
  frame(40, 70, 150, 190, 0, true);
  frame(56, 300, 140, 110, 1);
  frame(218, 66, 126, 118, 2, true);
  frame(360, 58, 160, 124, 1);
  frame(544, 78, 132, 160, 0);
  frame(560, 270, 160, 110, 3, true);
  frame(744, 62, 120, 150, 2);
  frame(750, 250, 110, 140, 0, true);
  frame(890, 86, 110, 130, 1);
  frame(884, 260, 120, 126, 2);
  frame(44, 446, 130, 74, 3);
  frame(420, 430, 130, 88, 1, true);
  // little brass lamp sconces
  for (const x of [20, 706, 1000]) {
    g.fillStyle = "#c9a25a"; g.fillRect(x - 4, 150, 8, 46); g.beginPath(); g.moveTo(x - 26, 150); g.lineTo(x + 26, 150); g.lineTo(x + 16, 118); g.lineTo(x - 16, 118); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,214,130,0.35)"; g.beginPath(); g.arc(x, 154, 46, 0, Math.PI * 2); g.fill();
  }
});

const nmSignTex = () => CT.paint.ctex("nmSignTex", 640, 170, (g) => {
  g.clearRect(0, 0, 640, 170);
  g.fillStyle = "#f7e8c9"; g.beginPath(); g.roundRect(6, 6, 628, 158, 26); g.fill();
  g.strokeStyle = "#3b2018"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#3b2018"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 72px Georgia, serif";
  g.fillText("PANADERÍA", 380, 94);
  g.strokeStyle = "#d58c3f"; g.fillStyle = "#d58c3f"; g.lineWidth = 8; g.lineJoin = "round";
  g.beginPath(); g.ellipse(96, 112, 62, 24, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#3b2018"; g.lineWidth = 7; g.beginPath(); g.ellipse(96, 112, 62, 24, 0, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "#f7d58f"; g.lineWidth = 7; g.lineCap = "round";
  for (const dx of [-26, 0, 26]) { g.beginPath(); g.moveTo(96 + dx - 8, 102); g.lineTo(96 + dx + 8, 120); g.stroke(); }
  g.strokeStyle = "#b96a3c"; g.lineWidth = 6;
  for (const dx of [-20, 0, 20]) { g.beginPath(); g.moveTo(96 + dx, 78); g.bezierCurveTo(84 + dx, 66, 108 + dx, 54, 96 + dx, 42); g.stroke(); }
});

const nmOvenTex = () => CT.paint.ctex("nmOvenTex", 512, 440, (g) => {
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
  g.fillStyle = "#ffe27a";
  for (const [x, h] of [[216, 34], [256, 52], [296, 30]] as [number, number][]) { g.beginPath(); g.moveTo(x - 16, 432); g.quadraticCurveTo(x - 6, 432 - h, x, 432 - h - 14); g.quadraticCurveTo(x + 8, 432 - h, x + 16, 432); g.closePath(); g.fill(); }
});

const nmSnowDraw = (p: NmPen, a: number) => {
  const g = p.g; g.save(); g.globalAlpha = nmClamp(a); g.translate(128, 128);
  for (const [col, w, wb] of [["#2f7fb8", 16, 11], ["#eefcff", 8, 5]] as [string, number, number][]) {
    g.strokeStyle = col; g.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i * Math.PI) / 3); g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -98); g.stroke();
      g.lineWidth = wb; g.beginPath(); g.moveTo(0, -56); g.lineTo(27, -80); g.moveTo(0, -56); g.lineTo(-27, -80); g.moveTo(0, -78); g.lineTo(17, -97); g.moveTo(0, -78); g.lineTo(-17, -97); g.stroke(); g.restore();
    }
  }
  g.restore();
};

const nmPosterTex = () => CT.paint.ctex("nmPosterTex", 512, 720, (g) => {
  g.clearRect(0, 0, 512, 720);
  g.fillStyle = "#ead9b6"; g.beginPath(); g.roundRect(8, 8, 496, 704, 10); g.fill();
  g.strokeStyle = "#7a5a38"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "rgba(120,85,45,0.18)";
  for (const [x, y, r] of [[80, 90, 54], [440, 620, 70], [60, 650, 40], [460, 80, 36]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#3d2a1e"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 86px Georgia, serif"; g.fillText("SE BUSCA", 256, 88);
  g.fillStyle = "#8a5a30"; g.fillRect(70, 138, 372, 7);
  // portrait box
  g.fillStyle = "#d6bd94"; g.fillRect(116, 168, 280, 320);
  g.strokeStyle = "#3d2a1e"; g.lineWidth = 7; g.strokeRect(116, 168, 280, 320);
  g.save(); g.beginPath(); g.rect(123, 175, 266, 306); g.clip();
  g.fillStyle = "#c2a67c"; g.fillRect(123, 175, 266, 306);
  // Valentina's sepia portrait (long dark hair, teal-sepia dress, same face)
  g.fillStyle = "#6f8a80"; g.beginPath(); g.moveTo(176, 490); g.quadraticCurveTo(256, 420, 336, 490); g.lineTo(350, 500); g.lineTo(162, 500); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#3a2a20"; g.beginPath(); g.moveTo(174, 360); g.quadraticCurveTo(150, 240, 256, 214); g.quadraticCurveTo(362, 240, 338, 360); g.lineTo(330, 452); g.lineTo(302, 372); g.lineTo(210, 372); g.lineTo(182, 452); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ecd0a8"; g.beginPath(); g.ellipse(256, 330, 62, 74, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#3a2a20"; g.beginPath(); g.moveTo(196, 320); g.quadraticCurveTo(206, 246, 256, 246); g.quadraticCurveTo(312, 250, 318, 318); g.quadraticCurveTo(280, 286, 250, 274); g.quadraticCurveTo(224, 290, 196, 320); g.closePath(); g.fill();
  g.fillStyle = "#2f2320"; g.beginPath(); g.ellipse(230, 332, 7, 9, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(282, 332, 7, 9, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#2f2320"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(216, 314); g.quadraticCurveTo(228, 306, 242, 312); g.stroke(); g.beginPath(); g.moveTo(270, 312); g.quadraticCurveTo(284, 306, 296, 314); g.stroke();
  g.beginPath(); g.moveTo(256, 340); g.lineTo(251, 356); g.lineTo(260, 358); g.stroke();
  g.beginPath(); g.arc(256, 362, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.restore();
  g.fillStyle = "#3d2a1e"; g.font = "900 58px Georgia, serif"; g.fillText("VALENTINA", 256, 546);
  g.font = "800 34px Georgia, serif"; g.fillStyle = "#7a3b2a"; g.fillText("DESAPARECIDA", 256, 600);
  g.font = "700 30px Georgia, serif"; g.fillStyle = "#3d2a1e"; g.fillText("hace 20 años", 256, 646);
  g.font = "600 21px Georgia, serif"; g.fillStyle = "#6b5a48"; g.fillText("Cualquier información: Fotografías Don Julián", 256, 688);
});

const nmInit = (w: World): NmStage => {
  const st = NM.st = CT.stage(w, { light: "day" });
  CT.ground(st, { kind: "grass", size: 460, tile: 10 });
  const plaza = new THREE.Mesh(
    new THREE.CircleGeometry(4.7, 56).rotateX(-Math.PI / 2),
    CT.mat("nm-plaza", { map: CT.paint.rep(CT.paint.cobbleHD(), 9.4 / 2.6, 9.4 / 2.6), color: "#a89a84" }),
  );
  plaza.position.set(0.4, 0.006, -1.7); plaza.receiveShadow = true; st.add(plaza);
  const b = CT.batch();

  // ---- shared materials ----
  const M = {
    wood: CT.mat("nm-wood", { map: CT.paint.planksHD() }),
    woodD: CT.mat("nm-wood-d", "#5a3a26"), woodW: CT.mat("nm-wood-w", "#b97a44"), woodL: CT.mat("nm-wood-l", "#d9a873"),
    trim: CT.mat("nm-trim", "#f1e2c4"), crust: CT.mat("nm-crust", "#d38a3e"), crustD: CT.mat("nm-crust-d", "#b96f35"),
    crumb: CT.mat("nm-crumb", "#f6d790"), red: CT.mat("nm-red", "#d2554a"), redD: CT.mat("nm-red-d", "#a23d36"),
    chrome: CT.mat("nm-chrome", "#dfe7ea"), dark: CT.mat("nm-dark", "#33262b"), mint: CT.mat("nm-mint", "#9fd4cc"),
    ice: CT.mat("nm-ice", "#c7e8f4"), iceD: CT.mat("nm-ice-d", "#8fcbe6"), white: CT.mat("nm-white", "#f5f1e8"),
    brick: CT.mat("nm-brick", { map: CT.paint.rep(CT.paint.brick(), 2, 1.3) }), stone: CT.mat("nm-stone", "#7c6e66"),
    awnA: CT.mat("nm-awn-a", "#f4b64a"), awnB: CT.mat("nm-awn-b", "#fff0d2"), gold: CT.mat("nm-gold", "#e8b54a"),
    iron: CT.mat("nm-iron", "#2c3038"), black: CT.mat("nm-black", "#23262d"), brass: CT.mat("nm-brass", "#d6a44c"),
    // house
    floorH: CT.mat("nm-floor-h", { map: CT.paint.planksHD() }), plaster: CT.mat("nm-plaster", "#f0dab8"), plasterD: CT.mat("nm-plaster-d", "#dfc198"),
    sage: CT.mat("nm-sage", "#7fa08a"), sageD: CT.mat("nm-sage-d", "#5f806d"), cream: CT.mat("nm-cream", "#f4ead6"),
    teal: CT.mat("nm-teal", "#3f8f8a"), tealD: CT.mat("nm-teal-d", "#2e6c69"), tealL: CT.mat("nm-teal-l", "#6fb3ac"),
    curry: CT.mat("nm-curry", "#e3a03a"), curryD: CT.mat("nm-curry-d", "#c9872b"), curtain: CT.mat("nm-curtain", "#e8a64a"),
    curtainD: CT.mat("nm-curtain-d", "#c98732"), rug: CT.mat("nm-rug", "#b5503f"), rugL: CT.mat("nm-rug-l", "#e6c17d"),
    leaf: CT.mat("nm-leaf", "#4f8f57"), pot: CT.mat("nm-pot", "#c96a4a"), orange: CT.mat("nm-orange", "#f09a3a"),
    lampGlow: CT.mat("nm-lamp-glow", { color: "#ffe7ad", emissive: "#ffb84d", emissiveIntensity: 0.7 }),
    // studio
    sWall: CT.mat("nm-s-wall", "#40525b"), sWood: CT.mat("nm-s-wood", "#4d3628"), sWoodL: CT.mat("nm-s-wood-l", "#7a5a3c"),
    sFloor: CT.mat("nm-s-floor", { map: CT.paint.planksHD(), color: "#a6805f" }), sRug: CT.mat("nm-s-rug", "#7d3f3a"), sRugL: CT.mat("nm-s-rug-l", "#c99a5a"),
    sepiaA: CT.mat("nm-sepia-a", "#d8c19a"), sepiaB: CT.mat("nm-sepia-b", "#b99b72"), sepiaC: CT.mat("nm-sepia-c", "#8a6a4a"),
  };
  const addBox = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    b.add(new THREE.BoxGeometry(1, 1, 1), mat, m);
  };
  const addCyl = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    b.add(geo, mat, m);
  };
  const addSph = (r: number, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => addCyl(new THREE.SphereGeometry(r, 18, 14), mat, x, y, z, 0, 0, 0, sx, sy, sz);
  /** box in local coordinates of a zone placed at offsetX */
  const lBox = (ox: number, mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) =>
    CT.box(b, mat, [ox + x0, y0, z0], [ox + x1, y1, z1], tile);
  const decal = (tex: THREE.Texture, x: number, y: number, z: number, w: number, h: number, lit = false, ry = 0) => {
    const mat = lit ? CT.mat("nm-dec-" + tex.uuid, { map: tex }) : new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; st.add(m); return m;
  };

  // ===================== PLAZA (x ~ 0) =====================
  // low wooden plinth under the stall
  CT.box(b, M.woodW, [-3.05, 0.0, -5.15], [3.05, 0.07, -3.86], 0);
  // houses and trees around the plaza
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

  // counter
  CT.box(b, M.wood, [-2.7, 0.02, -4.95], [2.7, 0.80, -4.05], 1.4);
  CT.box(b, M.woodL, [-2.98, 0.80, -5.08], [2.98, 0.92, -3.92], 1.2);
  CT.box(b, M.trim, [-2.7, 0.02, -4.04], [2.7, 0.16, -3.98], 0);
  CT.box(b, M.woodD, [-2.62, 0.16, -4.045], [-2.46, 0.78, -3.99], 0);
  CT.box(b, M.woodD, [2.46, 0.16, -4.045], [2.62, 0.78, -3.99], 0);
  CT.box(b, M.woodD, [-2.62, 0.40, -4.04], [2.62, 0.48, -3.99], 0);

  // awning + poles + sign board
  const awLen = Math.hypot(3.8, 1.2), awAng = Math.atan2(1.2, 3.8), awY = (6.12 + 4.92) / 2, awZ = (-7.5 + -3.7) / 2;
  for (let i = 0; i < 9; i++) {
    const x = -3.36 + i * 0.84, mat = i % 2 ? M.awnB : M.awnA;
    addBox(mat, x, awY, awZ, 0.84, 0.08, awLen, awAng);
    addBox(mat, x, 4.80, -3.68, 0.84, 0.26, 0.08, 0.08);
  }
  for (const sx of [-3.5, 3.5]) {
    CT.box(b, M.woodD, [sx - 0.07, 0.02, -3.8], [sx + 0.07, 4.92, -3.66], 0);
    CT.box(b, M.gold, [sx - 0.11, 4.88, -3.84], [sx + 0.11, 5.0, -3.62], 0);
  }
  CT.box(b, M.woodD, [-1.3, 3.28, -3.64], [1.3, 4.0, -3.5], 0);
  CT.box(b, M.gold, [-1.2, 3.34, -3.51], [1.2, 3.94, -3.47], 0);
  for (const sx of [-1.02, 1.02]) CT.box(b, M.trim, [sx - 0.03, 3.96, -3.6], [sx + 0.03, 4.6, -3.54], 0);

  // oven (left) + retro fridge (right) + chest freezer (front-left)
  CT.box(b, M.brick, [-5.55, 0.02, -5.9], [-3.35, 1.98, -4.15], 0);
  CT.box(b, M.stone, [-5.66, 0.02, -6.0], [-3.24, 0.24, -4.06], 0);
  CT.box(b, M.stone, [-5.63, 1.9, -5.98], [-3.27, 2.06, -4.1], 0);
  const dome = new THREE.CylinderGeometry(1.06, 1.06, 1.64, 28); dome.rotateX(Math.PI / 2);
  b.add(dome, M.brick, new THREE.Matrix4().makeTranslation(-4.45, 2.04, -5.0));
  CT.box(b, M.brick, [-5.02, 2.9, -5.52], [-4.42, 4.24, -4.92], 0);
  CT.box(b, M.stone, [-5.14, 4.22, -5.64], [-4.3, 4.4, -4.8], 0);
  CT.box(b, M.dark, [3.7, 0.02, -5.52], [5.2, 0.18, -4.45], 0);
  CT.box(b, M.mint, [3.55, 0.16, -5.7], [5.35, 2.06, -4.3], 0);
  const fTop = new THREE.CylinderGeometry(0.9, 0.9, 1.4, 28); fTop.rotateX(Math.PI / 2);
  b.add(fTop, M.mint, new THREE.Matrix4().makeTranslation(4.45, 2.06, -5.0));
  CT.box(b, M.dark, [3.57, 1.31, -4.306], [5.33, 1.345, -4.288], 0);
  CT.box(b, M.chrome, [3.72, 0.82, -4.29], [3.82, 1.66, -4.2], 0);
  CT.box(b, M.chrome, [3.78, 1.02, -4.305], [3.86, 1.1, -4.26], 0);
  CT.box(b, M.chrome, [3.78, 1.42, -4.305], [3.86, 1.5, -4.26], 0);
  CT.box(b, M.trim, [3.55, 0.36, -4.31], [5.35, 0.46, -4.28], 0);
  CT.box(b, M.white, [-4.85, 0.03, -2.55], [-2.85, 0.98, -1.35], 0);
  CT.box(b, M.ice, [-4.9, 0.98, -2.6], [-2.8, 1.1, -1.3], 0);
  CT.box(b, M.iceD, [-4.9, 1.06, -1.36], [-2.8, 1.13, -1.28], 0);
  CT.box(b, M.chrome, [-4.15, 0.8, -1.345], [-3.55, 0.88, -1.25], 0);
  CT.box(b, M.dark, [-4.88, 0.0, -2.5], [-2.82, 0.05, -1.4], 0);

  // counter items: basket of baguettes, cutting board + hero loaf, red toaster
  addCyl(new THREE.CylinderGeometry(0.34, 0.26, 0.3, 20, 1, true), M.woodW, -2.15, 1.05, -4.45);
  addCyl(new THREE.TorusGeometry(0.34, 0.045, 10, 24), M.woodW, -2.15, 1.2, -4.45, Math.PI / 2);
  addCyl(new THREE.TorusGeometry(0.275, 0.04, 8, 22), M.woodD, -2.15, 0.94, -4.45, Math.PI / 2);
  addSph(0.2, M.crust, -2.26, 1.42, -4.48, 0.85, 2.2, 0.85); addSph(0.2, M.crustD, -2.05, 1.46, -4.52, 0.82, 2.3, 0.82); addSph(0.2, M.crust, -2.2, 1.38, -4.32, 0.8, 2.0, 0.8);
  CT.box(b, M.woodW, [-0.72, 0.92, -4.62], [0.86, 0.985, -4.04], 0.9);
  CT.box(b, M.woodD, [0.86, 0.92, -4.42], [1.02, 0.975, -4.24], 0);
  addSph(0.36, M.crust, 0.06, 1.165, -4.33, 0.95, 0.5, 0.64);
  for (const [dx, s] of [[-0.15, -0.35], [0.02, 0], [0.19, 0.35]] as [number, number][]) addCyl(new THREE.BoxGeometry(0.04, 0.03, 0.22), M.crumb, 0.06 + dx, 1.322 - Math.abs(dx) * 0.12, -4.33, 0, s, 0.12);
  CT.box(b, M.dark, [1.84, 0.92, -4.61], [2.4, 0.945, -4.31], 0);
  CT.box(b, M.red, [1.72, 0.94, -4.66], [2.52, 1.42, -4.26], 0);
  const topHalf = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 22, 1, false, 0, Math.PI); topHalf.rotateZ(Math.PI / 2);
  b.add(topHalf, M.red, new THREE.Matrix4().makeTranslation(2.12, 1.42, -4.46));
  for (const dz of [-0.09, 0.09]) CT.box(b, M.dark, [1.86, 1.584, -4.46 + dz - 0.032], [2.38, 1.608, -4.46 + dz + 0.032], 0);
  CT.box(b, M.chrome, [1.73, 0.94, -4.262], [2.51, 1.02, -4.24], 0);
  CT.box(b, M.chrome, [2.11, 1.13, -4.245], [2.27, 1.23, -4.18], 0);
  CT.box(b, M.chrome, [2.54, 1.24, -4.36], [2.66, 1.28, -4.3], 0);
  // flower crates beside the stall
  for (const [x, z, mat, c] of [[3.05, -3.35, M.woodW, 0], [3.05, -3.35, M.woodD, 1], [-3.15, -3.35, M.woodW, 0]] as [number, number, THREE.Material, number][]) {
    if (!c) addBox(mat, x, 0.28, z, 0.62, 0.5, 0.62);
    else { addBox(M.leaf, x, 0.62, z, 0.5, 0.22, 0.5); for (const [dx, dz] of [[-0.15, 0.1], [0.1, -0.14], [0.14, 0.15], [-0.1, -0.12]] as [number, number][]) addSph(0.09, M.pot, x + dx, 0.78, z + dz); }
  }

  // ===================== HOUSE (x ~ +62): bedroom + kitchen in an open diorama =====================
  const H = NMHX;
  lBox(H, M.floorH, -4.32, 0.0, -3.32, 4.32, 0.06, 3.4, 1.5);
  lBox(H, M.plaster, -4.38, 0.06, -3.38, 4.38, 5.9, -3.14);
  lBox(H, M.plasterD, -4.38, 0.06, -3.38, -4.18, 5.9, 3.6);
  lBox(H, M.plasterD, 4.18, 0.06, -3.38, 4.38, 5.9, 3.6);
  // wainscot + rail + baseboard + battens (back wall and inner left wall)
  lBox(H, M.sage, -4.18, 0.06, -3.14, 4.18, 1.08, -3.1);
  lBox(H, M.woodD, -4.18, 0.06, -3.1, 4.18, 0.18, -3.04);
  lBox(H, M.woodW, -4.18, 1.06, -3.14, 4.18, 1.16, -3.04);
  for (let x = -3.85; x < 4.1; x += 0.62) lBox(H, M.sageD, x - 0.025, 0.18, -3.1, x + 0.025, 1.06, -3.075);
  lBox(H, M.sage, -4.18, 0.06, -3.1, -4.15, 1.08, 3.5);
  lBox(H, M.woodW, -4.18, 1.05, -3.14, -4.12, 1.14, 3.5);
  // ---- window above the bed ----
  const wx = -2.0, wy = 2.62, ww = 1.9, wh = 1.62;
  lBox(H, M.woodW, wx - ww / 2 - 0.13, wy - wh / 2 - 0.1, -3.14, wx - ww / 2 + 0.02, wy + wh / 2 + 0.12, -2.98);
  lBox(H, M.woodW, wx + ww / 2 - 0.02, wy - wh / 2 - 0.1, -3.14, wx + ww / 2 + 0.13, wy + wh / 2 + 0.12, -2.98);
  lBox(H, M.woodW, wx - ww / 2 - 0.22, wy + wh / 2 - 0.02, -3.14, wx + ww / 2 + 0.22, wy + wh / 2 + 0.13, -2.94);
  lBox(H, M.woodL, wx - ww / 2 - 0.27, wy - wh / 2 - 0.15, -3.14, wx + ww / 2 + 0.27, wy - wh / 2 - 0.01, -2.8);
  lBox(H, M.woodW, wx - 0.035, wy - wh / 2, -3.0, wx + 0.035, wy + wh / 2, -2.92);
  lBox(H, M.woodW, wx - ww / 2, wy - 0.035, -3.0, wx + ww / 2, wy + 0.035, -2.92);
  addCyl(new THREE.CylinderGeometry(0.035, 0.035, 2.95, 10), M.woodD, H + wx, wy + wh / 2 + 0.3, -2.78, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) addSph(0.075, M.gold, H + wx + s * 1.5, wy + wh / 2 + 0.3, -2.78);
  for (const s of [-1, 1]) {
    const cx = wx + s * 1.1;
    lBox(H, M.curtain, cx - 0.2, 1.25, -2.9, cx + 0.2, 3.6, -2.76);
    for (let j = 0; j < 4; j++) lBox(H, M.curtainD, cx - 0.19 + j * 0.1, 1.25, -2.9, cx - 0.15 + j * 0.1, 3.6, -2.75);
    lBox(H, M.curryD, cx - 0.22, 2.02, -2.92, cx + 0.22, 2.13, -2.74);
  }
  // ---- framed pictures + wall clock (family wall) ----
  const frameOnBack = (lx: number, ly: number, w: number, h: number, kind: number, mat: THREE.Material = M.woodD) => {
    lBox(H, mat, lx - w / 2 - 0.055, ly - h / 2 - 0.055, -3.14, lx + w / 2 + 0.055, ly + h / 2 + 0.055, -3.07);
    decal(nmArtTex(kind), H + lx, ly, -3.062, w, h);
  };
  frameOnBack(0.08, 2.86, 0.48, 0.6, 0, M.gold);
  frameOnBack(0.8, 2.6, 0.52, 0.42, 1);
  addCyl(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 24), M.woodD, H + 0.44, 3.72, -3.1, Math.PI / 2);
  addCyl(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 24), M.cream, H + 0.44, 3.72, -3.095, Math.PI / 2);
  addBox(M.dark, H + 0.44, 3.78, -3.05, 0.035, 0.14, 0.02);
  addBox(M.dark, H + 0.49, 3.72, -3.045, 0.11, 0.035, 0.02);

  // ---- bed (x -3.15..-1.15, z -2.98..-0.12) ----
  const bx0 = -3.15, bx1 = -1.15, bz0 = -2.98, bz1 = -0.12;
  lBox(H, M.woodD, bx0 - 0.08, 0.06, bz0 - 0.07, bx1 + 0.08, 0.32, bz1 + 0.08);
  lBox(H, M.woodW, bx0 - 0.1, 0.06, bz0 - 0.1, bx1 + 0.1, 1.28, bz0 + 0.04);
  lBox(H, M.woodL, bx0 - 0.05, 1.24, bz0 - 0.12, bx1 + 0.05, 1.38, bz0 + 0.02);
  lBox(H, M.woodW, bx0 - 0.1, 0.06, bz1 - 0.02, bx0 - 0.01, 0.64, bz1 + 0.09);
  lBox(H, M.woodW, bx1 + 0.01, 0.06, bz1 - 0.02, bx1 + 0.1, 0.64, bz1 + 0.09);
  lBox(H, M.woodL, bx0 - 0.11, 0.56, bz1 - 0.04, bx1 + 0.11, 0.72, bz1 + 0.09);
  lBox(H, M.cream, bx0, 0.32, bz0 + 0.02, bx1, 0.68, bz1);
  lBox(H, M.white, bx0 - 0.01, 0.64, bz0 + 0.02, bx1 + 0.01, 0.69, bz1);
  addBox(M.white, H + (bx0 + bx1) / 2, 0.8, -2.5, 0.98, 0.22, 0.54, 0.1, 0, 0.03);
  addBox(M.curry, H + (bx0 + bx1) / 2 + 0.74, 0.8, -2.14, 0.34, 0.3, 0.34, 0, 0.25, 0.08);
  lBox(H, M.teal, bx0 - 0.06, 0.62, -1.72, bx1 + 0.06, 0.82, bz1 + 0.1);
  lBox(H, M.tealL, bx0 - 0.06, 0.79, -1.72, bx1 + 0.06, 0.83, -1.56);
  lBox(H, M.teal, bx0 - 0.06, 0.3, bz1 + 0.06, bx1 + 0.06, 0.83, bz1 + 0.16);
  lBox(H, M.tealD, bx0 - 0.06, 0.3, bz1 + 0.145, bx1 + 0.06, 0.37, bz1 + 0.175);
  lBox(H, M.curry, bx0 - 0.07, 0.82, -0.98, bx1 + 0.07, 0.86, -0.64);
  lBox(H, M.curryD, bx0 - 0.07, 0.54, -0.665, bx1 + 0.07, 0.86, -0.625);

  // ---- bedside table + lamp + alarm clock (right of the bed) ----
  lBox(H, M.woodW, -1.03, 0.06, -3.0, -0.62, 0.6, -2.56);
  lBox(H, M.woodL, -1.07, 0.6, -3.04, -0.58, 0.67, -2.52);
  lBox(H, M.woodL, -1.0, 0.24, -2.56, -0.65, 0.5, -2.545);
  addSph(0.035, M.brass, H - 0.82, 0.38, -2.54);
  addCyl(new THREE.CylinderGeometry(0.05, 0.13, 0.2, 16), M.brass, H - 0.84, 0.77, -2.78);
  addCyl(new THREE.CylinderGeometry(0.16, 0.25, 0.32, 20), M.lampGlow, H - 0.84, 1.09, -2.78);
  addCyl(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 16), M.cream, H - 0.72, 0.735, -2.57, Math.PI / 2);
  addBox(M.red, H - 0.72, 0.74, -2.61, 0.22, 0.16, 0.11);

  // ---- round rug ----
  addCyl(new THREE.CylinderGeometry(1.32, 1.32, 0.03, 40), M.rug, H - 1.7, 0.075, 0.55);
  addCyl(new THREE.CylinderGeometry(1.06, 1.06, 0.02, 40), M.rugL, H - 1.7, 0.086, 0.55);
  addCyl(new THREE.CylinderGeometry(0.82, 0.82, 0.02, 40), M.rug, H - 1.7, 0.094, 0.55);

  // ---- kitchen: table, chair, counter, cabinets, lamp ----
  CT.box(b, M.woodW, [H + 1.42, 0.86, -1.62], [H + 3.08, 0.94, -0.42], 0.8);
  for (const [legx, legz] of [[1.52, -1.52], [2.98, -1.52], [1.52, -0.52], [2.98, -0.52]]) lBox(H, M.woodD, legx - 0.055, 0.06, legz - 0.055, legx + 0.055, 0.86, legz + 0.055);
  lBox(H, M.curry, 1.86, 0.94, -1.63, 2.56, 0.952, -0.41);
  addCyl(new THREE.SphereGeometry(0.24, 18, 10), M.tealL, H + 2.2, 1.0, -1.02, 0, 0, 0, 1, 0.4, 1);
  for (const [dx, dz] of [[-0.08, 0.02], [0.08, 0.03], [0.0, -0.08], [0.01, 0.1]] as [number, number][]) addSph(0.075, M.orange, H + 2.2 + dx, 1.08, -1.02 + dz);
  addCyl(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 16), M.white, H + 2.86, 1.02, -0.62);
  addCyl(new THREE.TorusGeometry(0.055, 0.016, 8, 16), M.white, H + 2.86, 1.02, -0.55, Math.PI / 2);
  addCyl(new THREE.CylinderGeometry(0.18, 0.15, 0.025, 20), M.white, H + 1.65, 0.955, -0.68);
  // chair left of table
  const chx = 1.1, chz = -1.05;
  lBox(H, M.woodW, chx - 0.23, 0.47, chz - 0.23, chx + 0.23, 0.54, chz + 0.23);
  for (const [dx, dz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) lBox(H, M.woodD, chx + dx - 0.035, 0.06, chz + dz - 0.035, chx + dx + 0.035, 0.47, chz + dz + 0.035);
  lBox(H, M.woodW, chx - 0.27, 0.54, chz - 0.24, chx - 0.2, 1.22, chz + 0.24);
  lBox(H, M.woodL, chx - 0.26, 0.9, chz - 0.2, chx - 0.21, 1.0, chz + 0.02);
  lBox(H, M.woodL, chx - 0.26, 0.76, chz - 0.2, chx - 0.21, 0.86, chz + 0.02);
  // counter along the right wall
  lBox(H, M.sage, 3.5, 0.06, -3.06, 4.18, 0.88, 0.2);
  lBox(H, M.woodD, 3.5, 0.06, -3.06, 3.54, 0.14, 0.2);
  lBox(H, M.woodW, 3.44, 0.88, -3.1, 4.18, 0.96, 0.24);
  lBox(H, M.sageD, 3.475, 0.16, -2.98, 3.5, 0.82, -1.5);
  lBox(H, M.sageD, 3.475, 0.16, -1.42, 3.5, 0.82, 0.12);
  addBox(M.brass, H + 3.46, 0.5, -1.56, 0.05, 0.12, 0.05); addBox(M.brass, H + 3.46, 0.5, -1.34, 0.05, 0.12, 0.05);
  lBox(H, M.cream, 4.13, 0.96, -3.06, 4.18, 1.84, 0.2);
  lBox(H, M.cream, 3.68, 1.86, -3.04, 4.18, 2.98, -0.3);
  for (const [z0, z1] of [[-2.96, -2.08], [-1.98, -1.1], [-1.0, -0.38]]) {
    lBox(H, M.plasterD, 3.665, 1.92, z0, 3.69, 2.92, z1);
    addSph(0.035, M.brass, H + 3.64, 2.04, z1 - 0.1);
  }
  // copper kettle + jars on the counter
  addCyl(new THREE.CylinderGeometry(0.13, 0.17, 0.24, 18), M.redD, H + 3.86, 1.1, -2.68);
  addCyl(new THREE.SphereGeometry(0.11, 14, 10), M.redD, H + 3.86, 1.23, -2.68, 0, 0, 0, 1, 0.45, 1);
  addSph(0.045, M.woodD, H + 3.86, 1.3, -2.68);
  addBox(M.brass, H + 3.68, 1.16, -2.68, 0.14, 0.05, 0.06, 0, 0, 0.45);
  addCyl(new THREE.TorusGeometry(0.1, 0.022, 8, 18, Math.PI), M.woodD, H + 3.86, 1.24, -2.68);
  for (const [jz, jh, jm] of [[-1.85, 0.3, M.mint], [-1.5, 0.24, M.cream], [-1.18, 0.34, M.curry]] as [number, number, THREE.Material][]) {
    addCyl(new THREE.CylinderGeometry(0.085, 0.095, jh, 16), jm, H + 3.86, 0.96 + jh / 2, jz);
    addCyl(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 16), M.woodD, H + 3.86, 0.96 + jh + 0.02, jz);
  }
  // pendant lamp over the table
  addCyl(new THREE.CylinderGeometry(0.014, 0.014, 2.75, 8), M.dark, H + 2.25, 4.0, -1.02);
  addCyl(new THREE.CylinderGeometry(0.09, 0.34, 0.3, 20), M.curry, H + 2.25, 2.64, -1.02);
  addSph(0.1, M.lampGlow, H + 2.25, 2.52, -1.02);
  // shelf with books and a plant right of the window (fills the wall by the kitchen)
  lBox(H, M.woodW, -0.62, 3.42, -3.14, 0.52, 3.48, -2.96);
  for (const [bx, bh, bm] of [[-0.52, 0.28, M.red], [-0.44, 0.24, M.teal], [-0.35, 0.3, M.curry], [-0.27, 0.22, M.sage]] as [number, number, THREE.Material][]) lBox(H, bm, bx, 3.48, -3.1, bx + 0.075, 3.48 + bh, -2.98);
  addCyl(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 14), M.pot, H + 0.28, 3.56, -3.02);
  addSph(0.14, M.leaf, H + 0.28, 3.74, -3.02, 1, 0.9, 0.8);

  // ===================== FOTO ESTUDIO DON JULIAN (x ~ -62) =====================
  const S = NMPX;
  lBox(S, M.sFloor, -4.3, 0.0, -3.3, 4.3, 0.06, 3.4, 1.5);
  lBox(S, M.sWood, -4.38, 0.06, -3.4, 4.38, 5.9, -3.16);
  lBox(S, M.sWood, -4.38, 0.06, -3.4, -4.2, 5.9, 3.5);
  lBox(S, M.sWood, 4.2, 0.06, -3.4, 4.38, 5.9, 3.5);
  lBox(S, M.woodD, -4.3, 0.06, -3.16, 4.3, 0.22, -3.04);
  lBox(S, M.woodD, -4.38, 5.6, -3.4, 4.38, 5.9, 3.5);
  // rug
  lBox(S, M.sRug, -2.5, 0.06, -0.9, 1.7, 0.09, 2.6);
  lBox(S, M.sRugL, -2.32, 0.09, -0.74, 1.52, 0.098, 2.44);
  lBox(S, M.sRug, -2.12, 0.098, -0.56, 1.32, 0.104, 2.26);
  // counter with ledgers, photo stacks and a brass desk lamp
  lBox(S, M.sWoodL, -2.7, 0.06, -2.46, 0.7, 1.04, -1.76);
  lBox(S, M.woodW, -2.82, 1.04, -2.56, 0.82, 1.13, -1.66);
  lBox(S, M.sWood, -2.62, 0.2, -1.77, -1.72, 0.94, -1.72);
  lBox(S, M.sWood, -1.62, 0.2, -1.77, -0.72, 0.94, -1.72);
  lBox(S, M.sWood, -0.62, 0.2, -1.77, 0.28, 0.94, -1.72);
  lBox(S, M.woodD, -2.6, 0.92, -1.75, -1.74, 0.98, -1.7);
  lBox(S, M.woodD, -1.6, 0.92, -1.75, -0.74, 0.98, -1.7);
  for (const hx of [-2.44, -1.92, -1.44, -0.92, -0.44, 0.08]) addSph(0.04, M.brass, S + hx, 0.72, -1.7);
  // ledgers and photo piles
  addBox(M.redD, S - 2.2, 1.17, -2.14, 0.62, 0.07, 0.44); addBox(M.cream, S - 2.2, 1.215, -2.14, 0.56, 0.035, 0.38);
  addBox(M.sageD, S - 2.16, 1.235, -2.12, 0.52, 0.045, 0.36);
  addBox(M.woodD, S - 1.35, 1.165, -2.18, 0.46, 0.05, 0.36); addBox(M.sepiaA, S - 1.33, 1.2, -2.16, 0.4, 0.03, 0.3);
  addBox(M.sepiaB, S - 1.36, 1.215, -2.17, 0.36, 0.02, 0.27);
  addBox(M.woodD, S - 0.35, 1.18, -2.2, 0.4, 0.1, 0.3, 0, 0.2, 0);
  addBox(M.sepiaC, S - 0.35, 1.24, -2.2, 0.34, 0.03, 0.25, 0, 0.2, 0);
  // brass desk lamp on the counter
  addCyl(new THREE.CylinderGeometry(0.11, 0.15, 0.06, 16), M.brass, S + 0.42, 1.16, -2.08);
  addCyl(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 10), M.brass, S + 0.42, 1.4, -2.08);
  addCyl(new THREE.CylinderGeometry(0.08, 0.2, 0.2, 18), M.sageD, S + 0.36, 1.68, -2.08, 0, 0, 0.25);
  addCyl(new THREE.SphereGeometry(0.085, 14, 10), M.lampGlow, S + 0.42, 1.6, -2.08);
  // old camera on a wooden tripod (right side of the studio)
  const camX = S + 2.35, camZ = -0.75, camY = 1.62;
  for (const [dx, dz, rz, rx] of [[0.0, -0.3, 0.2, 0.22], [0.3, 0.16, -0.2, -0.12], [-0.3, 0.16, 0.2, -0.12]] as [number, number, number, number][]) {
    addCyl(new THREE.CylinderGeometry(0.035, 0.028, 1.55, 10), M.woodD, camX + dx * 0.7, 0.8, camZ + dz * 0.5, rx, 0, rz);
  }
  addCyl(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 14), M.brass, camX, camY - 0.16, camZ);
  addBox(M.woodW, camX, camY + 0.1, camZ, 0.52, 0.44, 0.34);
  addBox(M.black, camX, camY + 0.1, camZ, 0.4, 0.3, 0.35);
  addBox(M.woodD, camX, camY + 0.1, camZ + 0.3, 0.46, 0.36, 0.3);
  addCyl(new THREE.CylinderGeometry(0.13, 0.15, 0.22, 18), M.brass, camX, camY + 0.1, camZ + 0.5, Math.PI / 2);
  addCyl(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 18), M.ice, camX, camY + 0.1, camZ + 0.62, Math.PI / 2);
  addBox(M.black, camX, camY + 0.4, camZ, 0.34, 0.18, 0.44);
  addCyl(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), M.brass, camX - 0.12, camY + 0.05, camZ - 0.02, 0, 0, Math.PI / 2);
  addCyl(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 16), M.redD, camX - 0.3, camY + 0.3, camZ + 0.06, 0, 0, Math.PI / 2);
  // red leather armchair (left of the counter, for clients)
  lBox(S, M.redD, 2.9, 0.06, 0.5, 4.1, 0.55, 1.7);
  lBox(S, M.redD, 2.9, 0.55, 1.38, 4.1, 1.7, 1.82);
  lBox(S, M.red, 2.84, 0.55, 0.5, 3.06, 1.05, 1.74);
  lBox(S, M.red, 3.94, 0.55, 0.5, 4.16, 1.05, 1.74);
  lBox(S, M.red, 3.06, 0.55, 0.5, 3.94, 0.72, 1.38);
  for (const [dx, dz] of [[2.98, 0.58], [4.02, 0.58], [2.98, 1.62], [4.02, 1.62]] as [number, number][]) lBox(S, M.woodD, dx - 0.06, 0.06, dz - 0.06, dx + 0.06, 0.56, dz + 0.06);
  // sepia drapes at both sides of the back wall + floor lamp
  lBox(S, M.sepiaC, -4.2, 0.06, -3.1, -3.6, 5.6, -2.86);
  lBox(S, M.sepiaB, -4.2, 0.06, -3.1, -3.82, 5.6, -2.8);
  lBox(S, M.sepiaC, 3.6, 0.06, -3.1, 4.2, 5.6, -2.86);
  lBox(S, M.sepiaB, 3.82, 0.06, -3.1, 4.2, 5.6, -2.8);
  addCyl(new THREE.CylinderGeometry(0.2, 0.26, 0.07, 18), M.brass, S - 3.35, 0.1, 0.35);
  addCyl(new THREE.CylinderGeometry(0.035, 0.045, 2.1, 12), M.brass, S - 3.35, 1.15, 0.35);
  addCyl(new THREE.CylinderGeometry(0.22, 0.4, 0.42, 20), M.curtain, S - 3.35, 2.3, 0.35);
  addCyl(new THREE.SphereGeometry(0.12, 14, 10), M.lampGlow, S - 3.35, 2.16, 0.35);
  // shelf with albums on the right wall
  lBox(S, M.woodW, 3.86, 2.5, -2.9, 4.2, 2.58, -0.6);
  for (const [az, ah, am] of [[-2.8, 0.4, M.redD], [-2.36, 0.34, M.sageD], [-1.98, 0.44, M.sepiaC], [-1.5, 0.36, M.tealD], [-1.1, 0.4, M.curryD]] as [number, number, THREE.Material][]) lBox(S, am, 3.92, 2.58, az, 4.18, 2.58 + ah, az + 0.36);

  CT.build(b, st);

  // ===================== decals =====================
  const signTex = nmSignTex(), ovenTex = nmOvenTex();
  decal(signTex, 0, 3.64, -3.462, 2.36, 0.63, true);
  decal(ovenTex, -4.45, 1.2, -4.118, 1.26, 1.08);
  const snowTex = CT.paint.ctex("nmSnowTex", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); nmSnowDraw(new CT.Pen(g), 1); });
  decal(snowTex, 4.56, 1.64, -4.284, 0.62, 0.62);
  decal(snowTex, 4.56, 0.84, -4.284, 0.34, 0.34);
  decal(snowTex, -3.84, 0.52, -1.335, 0.74, 0.74);

  // house window + studio wall + missing poster
  decal(nmWinTex(), H + wx, wy, -3.132, ww, wh, true);
  decal(nmStudioTex(), NMPX, 2.95, -3.155, 8.4, 5.4, true);
  decal(nmPosterTex(), NMPX - 1.32, 2.95, -3.125, 1.3, 1.83);
  return st;
};

// ---------------- camera + soft light helpers ----------------
type NmCam = { pos: NmV3; tgt: NmV3; fov: number; roll?: number };
const nmLook = (st: NmStage, a: NmCam, b: NmCam, k: number) => {
  const e = nmEase(k), m = (p: NmV3, q: NmV3): NmV3 => [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e, p[2] + (q[2] - p[2]) * e];
  st.look(m(a.pos, b.pos), m(a.tgt, b.tgt), a.fov + (b.fov - a.fov) * e, (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * e);
};

const nmGlowDraw = (p: NmPen, a: number) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, `rgba(255,238,180,${0.85 * a})`); gr.addColorStop(0.4, `rgba(255,200,110,${0.38 * a})`); gr.addColorStop(1, "rgba(255,180,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const nmGlow = (st: NmStage, at: NmV3, size: number, a: number) => {
  const al = nmClamp(a); if (al <= 0.03) return;
  const ka = Math.round(al * 12);
  st.card({ key: `nm-glow|${ka}`, cw: 256, ch: 256, at, w: size, h: size, draw: (pen) => nmGlowDraw(pen, ka / 12) });
};

// ---------------- world test: 12 shots, 2 s each ----------------
CT.shots([
  // 1. house diorama, wide
  { id: "test-casa", fn(t: number, u: number) {
    const st = NM.st!, H = NMHX;
    st.light("golden", { view: [0.1, -1], az: 148, el: 22 });
    st.dof(0);
    nmLook(st, { pos: [H + 0.9, 3.3, 11.4], tgt: [H + 0.1, 2.35, -3.0], fov: 44, roll: 0 }, { pos: [H + 0.6, 3.0, 9.6], tgt: [H + 0.1, 2.3, -3.0], fov: 43, roll: 0 }, u);
    st.person({ id: 1, who: nmValentina, at: [H - 2.15, 0.3, -2.05], front: { mode: "sit", expr: "worried", headTilt: 4, talk: nmTalk(t, "l1") } });
    st.person({ id: 2, who: nmMama, at: [H + 2.5, 0.06, 0.5], front: { mode: "stand", expr: "angry", facing: -1 } });
    st.person({ id: 3, who: nmLucas, at: [H + 1.35, 0.06, 0.8], front: { mode: "stand", expr: "scared", look: 0.3 } });
  } },
  // 2. bedroom close: Valentina wakes up in bed, talking
  { id: "test-despierta", fn(t: number, u: number) {
    const st = NM.st!, H = NMHX;
    st.light("golden", { view: [0.1, -1], az: 150, el: 20 });
    st.dof(7, [H - 2.15, 1.35, -2.1]);
    nmLook(st, { pos: [H - 0.55, 1.62, 1.05], tgt: [H - 2.0, 1.32, -2.6], fov: 40, roll: -1.2 }, { pos: [H - 0.65, 1.6, 0.9], tgt: [H - 2.05, 1.34, -2.6], fov: 39, roll: 0 }, u);
    st.person({ id: 1, who: nmValentina, at: [H - 2.15, 0.3, -2.05], front: { mode: "sit", expr: u < 0.3 ? "scared" : "worried", look: -0.25, headTilt: 5, talk: nmTalk(t, "l1") } });
    nmSpark(st, [H - 1.15, 2.35, -2.4], 0.26, 0.5 + 0.4 * nmSin(t, 0.5));
  } },
  // 3. kitchen: angry Mama + scared Lucas
  { id: "test-mama", fn(t: number, u: number) {
    const st = NM.st!, H = NMHX;
    st.light("golden", { view: [-0.1, -1], az: 150, el: 22 });
    st.dof(7, [H + 2.3, 1.3, 0.7]);
    nmLook(st, { pos: [H + 1.78, 1.5, 5.0], tgt: [H + 1.86, 1.02, 0.7], fov: 41, roll: 1 }, { pos: [H + 1.78, 1.48, 4.7], tgt: [H + 1.86, 1.03, 0.7], fov: 40.5, roll: 0 }, u);
    st.person({ id: 2, who: nmMama, at: [H + 2.5, 0.06, 0.62], front: { mode: "stand", expr: "furious", look: -0.4, headTilt: 4, tilt: 1.6 * nmSin(t, 0.5), talk: nmTalk(t, "l2", 1) } });
    st.person({ id: 3, who: nmLucas, at: [H + 1.28, 0.06, 0.9], front: { mode: "stand", expr: "scared", look: 0.4, headTilt: -5 } });
    nmAnger(st, [H + 2.6, 2.02, 0.55], 0.42, nmClamp((u - 0.12) / 0.2), 0.1);
  } },
  // 4. plaza: Valentina walks in short steps to Tomas
  { id: "test-tomas", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("day", { view: [0.1, -1], az: 20, el: 24 });
    st.dof(6, [-0.5, 1.3, -2.9]);
    const k = nmEase(nmClamp(u / 0.55)), x = -1.45 + 0.47 * k, walking = u < 0.58;
    nmLook(st, { pos: [0.92, 1.55, 1.35], tgt: [-0.5, 1.26, -2.9], fov: 42.5, roll: 1 }, { pos: [0.85, 1.52, 1.2], tgt: [-0.48, 1.27, -2.9], fov: 42, roll: 0 }, u);
    st.person({ id: 5, who: nmValentina, at: [x, 0.03, -2.55], walk: [1, 0.12], side: { mode: walking ? "march" : "stand", phase: nmStep(t, 0.85, 0.32), stride: 0.42, expr: walking ? "determined" : "smile", talk: walking ? 0 : nmTalk(t, "l5") }, front: { mode: "stand", expr: "smile", talk: nmTalk(t, "l5"), wave: walking ? undefined : 0.4 + 0.2 * nmSin(t, 1.1) } });
    st.person({ id: 4, who: nmTomas, at: [-0.38, 0.03, -3.0], front: { mode: "stand", expr: u < 0.6 ? "neutral" : "worried", look: -0.35, headTilt: 3 } });
    nmSpark(st, [-1.0, 2.25, -2.7], 0.3, nmClamp((u - 0.1) / 0.2) * 0.8);
  } },
  // 5. phone card + crying Valentina
  { id: "test-celular", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("golden", { view: [0.1, -1], az: 10, el: 10 });
    st.dof(7, [0.3, 1.45, -1.6]);
    nmLook(st, { pos: [1.05, 1.52, 1.95], tgt: [0.0, 1.28, -2.0], fov: 40, roll: -1 }, { pos: [0.95, 1.5, 1.68], tgt: [-0.02, 1.3, -2.0], fov: 38.5, roll: 0 }, u);
    st.person({ id: 5, who: nmValentina, at: [-0.5, 0.03, -1.65], front: { mode: "stand", expr: "cry", look: 0.35, headTilt: -6, talk: nmTalk(t, "l7") } });
    nmPhone(st, [0.42, 1.46, -1.4], 0.56, -0.06 + 0.03 * nmSin(t, 0.35));
  } },
  // 6. cold plaza doubt: passers-by ignore her
  { id: "test-duda", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("golden", { view: [0, -1], az: -10, el: 8 });
    st.dof(6, [0.25, 1.3, -2.6]);
    nmLook(st, { pos: [0.45, 1.5, 3.4], tgt: [0.15, 1.28, -2.8], fov: 42, roll: 1 }, { pos: [0.4, 1.48, 3.0], tgt: [0.15, 1.3, -2.8], fov: 41, roll: 0 }, u);
    st.person({ id: 5, who: nmValentina, at: [0.25, 0.03, -2.55], front: { mode: "stand", expr: "cry", look: u < 0.5 ? -0.3 : 0.15, headTilt: 3 * nmSin(t, 0.3), talk: nmTalk(t, "l8") } });
    for (let i = 0; i < 3; i++) {
      const px = -2.7 + ((t * 1.25 + i * 1.7) % 5.4), dir = 1;
      st.person({ id: 11 + i, who: nmPasajero(i), at: [px, 0.03, -1.05 - i * 0.42], walk: [dir, 0.1], side: { mode: "march", phase: nmStep(t, 1.25, 0.36), stride: 0.5, expr: "neutral" } });
    }
    nmCold(st, 0.78);
    nmMark(st, "?", [1.0, 2.05, -2.5], 0.55, nmClamp((u - 0.15) / 0.25) * (0.7 + 0.3 * nmSin(t, 0.5)));
  } },
  // 7. golden arrival: Don Julian
  { id: "test-julian", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("golden", { view: [0.05, -1], az: 16, el: 10 });
    st.dof(6, [-0.15, 1.35, -2.2]);
    nmLook(st, { pos: [1.0, 1.42, 2.3], tgt: [-0.08, 1.28, -2.3], fov: 41, roll: 1 }, { pos: [0.9, 1.4, 2.05], tgt: [-0.08, 1.3, -2.3], fov: 40, roll: 0 }, u);
    st.person({ id: 6, who: nmJulian, at: [-0.72, 0.03, -2.45], front: { mode: "stand", expr: "tender", look: 0.35, headTilt: 4, talk: nmTalk(t, "l9") } });
    st.person({ id: 5, who: nmValentina, at: [0.6, 0.03, -2.25], front: { mode: "stand", expr: "wonder", look: -0.38, headTilt: -4 } });
    nmGlow(st, [-1.6, 2.5, -3.4], 3.2, 0.6 + 0.2 * nmSin(t, 0.4));
    for (let i = 0; i < 4; i++) nmSpark(st, [-1.5 + i * 0.7, 2.3 + (i % 2) * 0.5, -3.2], 0.3, 0.3 + 0.6 * (0.5 + 0.5 * nmSin(t, 0.5, i * 1.6)));
  } },
  // 8. the old group photo
  { id: "test-foto", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("golden", { view: [0.05, -1], az: 12, el: 12 });
    st.dof(5, [0.1, 1.4, -1.7]);
    nmLook(st, { pos: [0.35, 1.45, 0.95], tgt: [0.08, 1.36, -2.0], fov: 38, roll: -1 }, { pos: [0.3, 1.44, 0.7], tgt: [0.08, 1.4, -2.0], fov: 36, roll: 0 }, u);
    st.person({ id: 6, who: nmJulian, at: [-0.95, 0.03, -2.55], front: { mode: "stand", expr: "tender", look: 0.3, talk: nmTalk(t, "l11") } });
    st.person({ id: 5, who: nmValentina, at: [1.05, 0.03, -2.5], front: { mode: "stand", expr: "wonder", look: -0.3, headTilt: 4 } });
    nmPhoto(st, 0, [0.08, 1.42, -1.62], 0.86, -0.05 + 0.02 * nmSin(t, 0.3));
  } },
  // 9. the stamp on the photo
  { id: "test-sello", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("golden", { view: [0.05, -1], az: 8, el: 10 });
    st.dof(0);
    nmLook(st, { pos: [0.05, 1.46, 0.35], tgt: [0.02, 1.42, -1.75], fov: 36, roll: 0 }, { pos: [0.05, 1.46, 0.1], tgt: [0.02, 1.42, -1.75], fov: 34, roll: 0 }, u);
    nmPhoto(st, 0, [0.0, 1.44, -1.7], 0.92, 0.03, nmClamp((u - 0.2) / 0.3));
    nmCold(st, 0.35);
  } },
  // 10. Don Julian's studio wide
  { id: "test-estudio", fn(t: number, u: number) {
    const st = NM.st!, P = NMPX;
    st.light("golden", { view: [0, 1], az: 158, el: 20 });
    st.dof(0);
    nmLook(st, { pos: [P + 0.9, 2.25, 8.9], tgt: [P + 0.28, 2.05, -3.2], fov: 44, roll: 1 }, { pos: [P + 0.75, 2.2, 8.4], tgt: [P + 0.28, 2.05, -3.2], fov: 43.5, roll: 0 }, u);
    st.person({ id: 6, who: nmJulian, at: [P - 0.35, 0.06, -1.25], front: { mode: "stand", expr: "sad", look: 0.2, headTilt: 4, talk: nmTalk(t, "l15") } });
    nmGlow(st, [P + 0.42, 1.85, -2.0], 1.9, 0.55 + 0.15 * nmSin(t, 0.4));
    nmGlow(st, [P - 3.35, 2.35, 0.5], 2.6, 0.5 + 0.12 * nmSin(t, 0.33, 1));
  } },
  // 11. final two-shot in the studio with the daughter's portrait
  { id: "test-final", fn(t: number, u: number) {
    const st = NM.st!, P = NMPX;
    st.light("golden", { view: [0, -1], az: -14, el: 9 });
    st.dof(6, [P, 1.35, 1.6]);
    nmLook(st, { pos: [P + 0.12, 1.42, 7.5], tgt: [P + 0.02, 1.3, 1.4], fov: 40, roll: 1 }, { pos: [P + 0.08, 1.4, 6.7], tgt: [P + 0.02, 1.32, 1.4], fov: 38.5, roll: 0 }, u);
    st.person({ id: 6, who: nmJulian, at: [P - 0.66, 0.06, 1.55], front: { mode: "stand", expr: "sad", look: 0.36, headTilt: 4, talk: nmTalk(t, "l15") } });
    st.person({ id: 5, who: nmValentina, at: [P + 0.72, 0.06, 1.75], front: { mode: "stand", expr: "scared", look: -0.36, headTilt: -4 } });
    nmPhoto(st, 1, [P + 0.03, 1.52, 1.25], 0.58, 0.04 + 0.02 * nmSin(t, 0.28));
    nmGlow(st, [P + 0.03, 1.55, 1.2], 1.3, 0.35 + 0.1 * nmSin(t, 0.4));
    nmCold(st, 0.42);
  } },
  // 12. short-step walk cycle, side view
  { id: "test-walk", fn(t: number, u: number) {
    const st = NM.st!;
    st.light("day", { view: [1, -0.3], az: 24, el: 22 });
    st.dof(0);
    const x = -1.5 + (t - 22) * 0.9;
    nmLook(st, { pos: [-0.5, 1.35, 1.9], tgt: [-0.95, 0.98, -2.3], fov: 38, roll: 0 }, { pos: [-0.1, 1.35, 1.9], tgt: [-0.45, 0.98, -2.3], fov: 38, roll: 0 }, u);
    st.person({ id: 5, who: nmValentina, at: [x, 0.03, -2.3], walk: [1, 0], side: { mode: "march", phase: nmStep(t, 0.9, 0.32), stride: 0.42, expr: "determined" } });
  } },
], nmInit, (t, u, shot) => shot.fn(t, u));

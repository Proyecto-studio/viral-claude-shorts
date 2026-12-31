// Casting sheet (silent): 13 male characters, one bust portrait per scene, same painted street and framing: twelve
// different hairstyles plus the entrepreneur (navy suit, tie, gentleman side part). All the hair shapes and the suit
// front are part of the cartoon look (CT: hat "hair" + hairStyle/beard, shirt/tie).
type Cast = {
  id: number; expr: import("../../styles/2.5d_cartoon/src/index.ts").Expr; look: number;
  who: import("../../styles/2.5d_cartoon/src/index.ts").Outfit;
};
const CAST: Record<string, Cast> = {
  p01: { id: 11, expr: "smile", look: 0.3, who: { jacket: "#2f8f8a", pants: "#2c3550", boots: "#5a3b2a", buttons: "#f4e3b2", hat: "hair", hairStyle: "short", hair: "#4a2f22", moustache: "#4a2f22", skin: CT.SKINS[1], build: "adult" } },
  p02: { id: 12, expr: "grin", look: -0.2, who: { jacket: "#c0392b", pants: "#2b2f3d", boots: "#3a2a22", buttons: "#f6d58a", hat: "hair", hairStyle: "quiff", hair: "#1f1a1a", skin: CT.SKINS[0], build: "adult" } },
  p03: { id: 13, expr: "smile", look: 0.2, who: { jacket: "#3f8f5a", pants: "#5a4030", boots: "#4a2f22", buttons: "#f4e3b2", hat: "hair", hairStyle: "curly", hair: "#8a4b2a", skin: CT.SKINS[2], build: "adult" } },
  p04: { id: 14, expr: "grin", look: 0, who: { jacket: "#e0a33a", pants: "#4a3b2a", boots: "#3a2a22", buttons: "#fff2cf", hat: "hair", hairStyle: "afro", hair: "#1f1a1a", moustache: "#1f1a1a", skin: CT.SKINS[3], build: "adult" } },
  p05: { id: 15, expr: "smile_closed", look: 0.3, who: { jacket: "#3b6fb5", pants: "#33384a", boots: "#5a3b2a", buttons: "#f4e3b2", hat: "hair", hairStyle: "long", hair: "#e0b04a", skin: CT.SKINS[1], build: "adult" } },
  p06: { id: 16, expr: "grin", look: 0.1, who: { jacket: "#4a6fa5", pants: "#3b3f52", boots: "#5a3b2a", buttons: "#e8e2d0", hat: "hair", hairStyle: "mullet", hair: "#a06a3a", moustache: "#a06a3a", skin: CT.SKINS[0], build: "stout" } },
  p07: { id: 17, expr: "smile_closed", look: 0.2, who: { jacket: "#6b7f3a", pants: "#3a3f2f", boots: "#3a2a22", buttons: "#d9d2a8", hat: "hair", hairStyle: "buzz", hair: "#3a2a22", beard: "#3a2a22", moustache: "#3a2a22", skin: CT.SKINS[2], build: "stout" } },
  p08: { id: 18, expr: "grin", look: -0.2, who: { jacket: "#3a3d47", pants: "#24262e", boots: "#1f1a1a", buttons: "#c9ced6", hat: "hair", hairStyle: "mohawk", hair: "#241a1a", skin: CT.SKINS[1], build: "adult" } },
  p09: { id: 19, expr: "smile", look: 0.3, who: { jacket: "#2f8f6a", pants: "#3a3f52", boots: "#4a2f22", buttons: "#f4e3b2", hat: "hair", hairStyle: "dreads", hair: "#3a2a22", skin: "#d8a074", build: "adult" } },
  p10: { id: 20, expr: "smile_closed", look: 0.2, who: { jacket: "#6a4fb0", pants: "#2f3a52", boots: "#5a3b2a", buttons: "#f4e3b2", hat: "hair", hairStyle: "bun", hair: "#a0522d", skin: CT.SKINS[2], build: "adult" } },
  p11: { id: 21, expr: "smile", look: 0.1, who: { jacket: "#8a5a34", pants: "#3b3f52", boots: "#3a2a22", buttons: "#f0dfb8", hat: "hair", hairStyle: "bald", beard: "#b9b1a5", moustache: "#f2efe8", skin: CT.SKINS[0], build: "stout" } },
  p12: { id: 22, expr: "smile", look: -0.2, who: { jacket: "#4d8fd6", pants: "#5a4030", boots: "#4a2f22", buttons: "#f4e3b2", hat: "hair", hairStyle: "bowl", hair: "#2b1e1a", skin: CT.SKINS[1], build: "adult" } },
  p13: { id: 23, expr: "smile", look: 0.2, who: { jacket: "#2b3a67", pants: "#243055", boots: "#3a2a20", buttons: "#d9b65a", hat: "hair", hairStyle: "gentleman", hair: "#3a2a1e", shirt: "#f7f4ec", tie: "#b23a48", skin: CT.SKINS[1], build: "adult" } },
};

CT.shots(Object.keys(CAST).map((id) => ({ id })), pjcInit, (_t, u, shot) => {
  const st = PJC.st!, c = CAST[shot.id], n = Number(shot.id.slice(1));
  st.light("day", { view: [0, -1] });
  // chest-up portrait at the adult's scale (feet at y = 0, head centre near 1.44 m): slow push-in, a hair of sideways
  // drift and a small dutch tilt that alternates left/right
  const cy = 1.43 - 0.025 * u, d = 2.92 - 0.1 * u;
  st.look([0.08 * Math.sin(n * 2.1), cy, d], [0, cy, 0], 34, (n % 2 ? 1 : -1) * 1.1);
  st.dof(8, [0, 1.44, 0]);
  st.person({ id: c.id, who: c.who, at: [0, 0, 0], blink: false, front: { mode: "stand", expr: c.expr, look: c.look, blink: false } });
});

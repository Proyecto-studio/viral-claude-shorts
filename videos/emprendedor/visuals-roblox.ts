// Four storyboard scenes for "emprender en equipo", posed from t (same t, same picture). The cast comes from cast.json:
// Valentín (main entrepreneur), Valentina, Mateo, Sofía, Don Raúl and Doña Carmen (the first client).
const empAt = (st: ReturnType<typeof RB.stage>, id: number, name: string, at: [number, number, number], opts: Parameters<typeof RB.character>[1]) => {
  st.person({ id, who: RB.character(name, opts), at });
};
const empKey = (s: Scene, id: string, fallback: number) => s.keys?.find((k) => k.id === id)?.t ?? fallback;

/** a simple painted heart for the celebration cards (200 x 200 canvas) */
const empHeart = (g: CanvasRenderingContext2D, fill: string) => {
  g.beginPath();
  g.moveTo(100, 174); g.bezierCurveTo(38, 132, 18, 96, 18, 64); g.bezierCurveTo(18, 36, 42, 18, 66, 18);
  g.bezierCurveTo(84, 18, 96, 29, 100, 44); g.bezierCurveTo(104, 29, 116, 18, 134, 18);
  g.bezierCurveTo(158, 18, 182, 36, 182, 64); g.bezierCurveTo(182, 96, 162, 132, 100, 174); g.closePath();
  g.fillStyle = fill; g.fill();
  g.lineWidth = 11; g.strokeStyle = "#1b2238"; g.lineJoin = "round"; g.stroke();
  g.beginPath(); g.moveTo(48, 66); g.quadraticCurveTo(52, 42, 78, 40); g.lineWidth = 10; g.strokeStyle = "rgba(255,255,255,0.65)"; g.lineCap = "round"; g.stroke();
};

RB.shots([
  { id: "idea" },
  { id: "equipo" },
  { id: "obra" },
  { id: "cliente" },
], empInit, (t, u, shot, s) => {
  const st = EMP.st!;
  const base = s.t0;
  st.light("day", { view: [0, -1], az: 62, el: 50 });

  if (shot.id === "idea") {
    // Hook: Valentín doubts for a moment, then the idea lights up.
    const ideaT = empKey(s, "idea", base + Math.min(1.0, (s.t1 - base) * 0.22));
    const lit = t >= ideaT, pop = RB.clamp01((t - ideaT) / 0.55);
    st.dof(6.5, [0, 1.45, -1.2]);
    st.look([0.25 + 0.16 * u, 1.63, 5.65 - 0.35 * u], [0, 1.12, -1.2], 37, -1.6 + 1.2 * u);
    empAt(st, 1, "valentin", [0, EMP_GY, -1.2], {
      pose: lit ? "idea" : "think",
      expr: lit ? (pop < 0.45 ? "wonder" : "grin") : "determined",
      headTilt: lit ? 3 : -4,
      tilt: lit ? 2.2 * Math.sin(pop * Math.PI) : -1,
      look: lit ? 0.15 : -0.3,
      blink: RB.blinkAt(t, 1),
    });
    if (lit) st.effect("burst", [0.7, 1.74, -0.86], 0.58, pop);
    return;
  }

  if (shot.id === "equipo") {
    // Step 1: the team. Four friends wave and cheer in front of IDEA LAB.
    const wv = (ph: number) => 0.5 + 0.5 * Math.sin((t - base) * 5.0 + ph);
    st.dof(5, [0, 1.3, -1.4]);
    st.look([0.18 + 0.2 * u, 1.73, 8.9 - 0.45 * u], [0, 1.06, -1.2], 40, 1.8 - 1.4 * u);
    // back row
    empAt(st, 2, "valentina", [-1.32, EMP_GY, -2.25], { pose: "wave", expr: "grin", wave: wv(0.6), tilt: 1.3 * Math.sin((t - base) * 2.2 + 0.3), blink: RB.blinkAt(t, 2) });
    empAt(st, 3, "mateo", [1.30, EMP_GY, -2.25], { pose: "cheer", expr: "laugh", wave: wv(0.0), tilt: 1.8 * Math.sin((t - base) * 3.0) });
    // front row
    empAt(st, 4, "sofia", [0.52, EMP_GY, -0.95], { pose: "wave", expr: "smile", wave: wv(0.35), headTilt: -3, blink: RB.blinkAt(t, 4) });
    empAt(st, 1, "valentin", [-0.48, EMP_GY, -0.95], { pose: "cheer", expr: "grin", wave: wv(0.75), tilt: -1.2 * Math.sin((t - base) * 2.4 + 0.5), blink: RB.blinkAt(t, 1) });
    return;
  }

  if (shot.id === "obra") {
    // Step 2: hands on. Mateo gets an idea at the laptop, Valentín presents, Don Raúl listens.
    const popT = empKey(s, "prueben", base + Math.min(1.6, (s.t1 - base) * 0.24));
    const pop = RB.clamp01((t - popT) / 0.55);
    st.dof(5, [0.3, 1.3, -1.5]);
    st.look([0.5 + 0.14 * u, 1.66, 7.15 - 0.35 * u], [0.38, 1.07, -1.5], 40, 1.6 - 0.6 * u);
    empAt(st, 5, "raul", [-0.90, EMP_GY, -1.65], { pose: "think", expr: "smile", look: 0.65, headTilt: 2 * Math.sin((t - base) * 1.6), blink: RB.blinkAt(t, 5) });
    empAt(st, 1, "valentin", [0.0, EMP_GY, -1.10], { pose: "present", expr: "grin", look: 0.45, headTilt: -2, tilt: 1.0 * Math.sin((t - base) * 2.4), blink: RB.blinkAt(t, 1) });
    empAt(st, 3, "mateo", [0.88, EMP_GY, -2.05], { pose: t >= popT ? "idea" : "think", expr: t >= popT ? "grin" : "wonder", tilt: 1.6 * Math.sin(pop * Math.PI), blink: RB.blinkAt(t, 3) });
    if (t >= popT) st.effect("burst", [1.47, 1.79, -1.62], 0.42, pop);
    return;
  }

  // Step 3: the first happy client. Doña Carmen claps, Valentín waves, the team celebrates behind them.
  const joyT = empKey(s, "sonrie", base + Math.min(2.0, (s.t1 - base) * 0.3));
  const joy = RB.clamp01((t - joyT) / 0.55);
  const wv = (ph: number) => 0.5 + 0.5 * Math.sin((t - base) * 6.0 + ph);
  st.dof(4.5, [0, 1.3, -1.3]);
  st.look([0.1 + 0.12 * u, 1.74, 9.7 - 0.35 * u], [0, 1.09, -1.3], 40, 1.2 - 0.9 * u);
  // back row
  empAt(st, 2, "valentina", [-1.38, EMP_GY, -2.45], { pose: "cheer", expr: "laugh", wave: wv(0.2), tilt: 2.0 * Math.sin((t - base) * 3.1) });
  empAt(st, 3, "mateo", [0.0, EMP_GY, -2.65], { pose: "cheer", expr: "grin", wave: wv(0.7), tilt: -2.0 * Math.sin((t - base) * 3.4 + 0.4), blink: RB.blinkAt(t, 3) });
  empAt(st, 4, "sofia", [1.38, EMP_GY, -2.45], { pose: "wave", expr: "grin", wave: wv(0.4), headTilt: 3, blink: RB.blinkAt(t, 4) });
  // front row: Valentín and his first client
  empAt(st, 1, "valentin", [-0.58, EMP_GY, -0.95], { pose: "wave", expr: "grin", wave: wv(0.9), tilt: 1.2 * Math.sin((t - base) * 2.8), blink: RB.blinkAt(t, 1) });
  empAt(st, 6, "carmen", [0.58, EMP_GY, -0.95], { pose: "clap", wave: 0.5 + 0.45 * Math.sin((t - base) * 6.5 + 0.5), expr: t >= joyT ? "grin" : "smile", headTilt: -3, tilt: 1.2 * Math.sin((t - base) * 2.8 + 0.8), blink: RB.blinkAt(t, 6) });
  if (t >= joyT) {
    st.effect("burst", [-1.58, 1.88, -2.05], 0.46, joy);
    st.effect("burst", [1.58, 1.94, -2.05], 0.42, RB.clamp01((t - joyT - 0.12) / 0.55));
    const heart = (x: number, y: number, z: number, ph: number, size: number, fill: string) => st.card({
      key: "emp-heart-" + fill, cw: 200, ch: 200, draw: (p) => empHeart(p.g, fill),
      at: [x, y + 0.05 * Math.sin(t * 2.3 + ph), z], w: size, h: size,
    });
    heart(0.02 + 0.06 * Math.sin(t * 1.4), 1.84, -0.55, 0.0, 0.36, "#ff5d8f");
    heart(1.02 + 0.05 * Math.sin(t * 1.6 + 1), 1.68, -0.6, 1.2, 0.28, "#ff8fa3");
  }
});

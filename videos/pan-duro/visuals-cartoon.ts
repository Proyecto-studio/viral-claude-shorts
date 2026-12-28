// Visuals of "pan-duro" (2.5D cartoon): 9 shots with Dona Rosa the baker and four customers.
// Every shot reuses the world built in world-cartoon.ts (PD.st); moments are driven by the scene keys.
const pdvK = (s: Scene, id: string) => s.keys?.find((k) => k.id === id)?.t ?? s.t0;

CT.shots([
  // 1. hook: crane down from the plaza to Lucas asking Dona Rosa
  { id: "hook", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kPreg = pdvK(s, "pregunta"), kDuro = pdvK(s, "duro");
    pdToastPose(0);
    const k = pdClamp(u / 0.55);
    st.light("day", { view: [0.08, -1] });
    pdLook(st, { pos: [2.6, 5.0, 12.2], tgt: [0, 2.3, -4.9], fov: 46, roll: 1.2 }, { pos: [0.75, 1.95, 2.35], tgt: [-0.15, 1.46, -4.6], fov: 40, roll: 0 }, k);
    const asked = t >= kPreg, hard = t >= kDuro;
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: hard ? "smile_closed" : "smile", wave: 0.4 + 0.25 * pdSin(t, 0.9), headTilt: hard ? -3 : 0, look: 0.15 });
    st.person({ id: 2, who: pdLucas, at: [-0.62, 0.03, -3.1], front: { mode: "stand", expr: hard ? "grin" : asked ? "smile" : "neutral", look: 0.35, headTilt: asked ? (hard ? 4 : 0) : -3, tilt: 1.4 * pdSin(t, 0.32), wave: 0.4 + 0.2 * pdSin(t, 1.1) } });
    pdQ(st, [-0.15, 2.36, -3.15], 0.5, pdClamp((t - kPreg + 0.05) / 0.4));
    if (t > kDuro) st.effect("puff", [0.42, 1.5, -4.25], 0.42, pdClamp((t - kDuro) / 0.5));
  } },
  // 2. almidon: Dona Rosa close-up; water drops pop around her, then a snowflake as she lets go
  { id: "almidon", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kAlm = pdvK(s, "almidon"), kSuel = pdvK(s, "suelta");
    pdToastPose(0);
    st.light("day", { view: [-0.2, -1] });
    st.dof(11, [0.34, 1.56, -5.35]);
    pdLook(st, { pos: [1.27, 1.642, -1.39], tgt: [0.34, 1.55, -5.35], fov: 33.4, roll: 1.5 }, { pos: [1.13, 1.62, -1.115], tgt: [0.34, 1.54, -5.35], fov: 33, roll: 0 }, u);
    const letGo = t >= kSuel;
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: letGo ? "grin" : "smile", wave: 0.35 + 0.25 * pdSin(t, 1.1), headTilt: letGo ? -4 : 0, tilt: 1.3 * pdSin(t, 0.3) });
    for (let i = 0; i < 3; i++) {
      const a = pdClamp((t - kAlm - 0.1 - i * 0.12) / 0.45);
      pdDrop(st, [0.87 + i * 0.07 + 0.03 * pdSin(t, 0.6, i * 2), 1.78 + (i % 2) * 0.09 + 0.04 * pdSin(t, 0.8, i), -3.85], 0.19, a);
    }
    pdSnow(st, [0.9, 1.5, -3.85], 0.3, pdClamp((t - kSuel + 0.05) / 0.45), 0.18 * pdSin(t, 0.4));
    if (t > kSuel) st.effect("stars", [0.8, 1.86, -3.9], 0.34, pdClamp((t - kSuel + 0.05) / 0.6));
    if (t > kSuel - 0.25) st.effect("puff", [0.68, 1.5, -3.9], 0.42, pdClamp((t - kSuel + 0.25) / 0.6));
  } },
  // 3. nevera: low angle on Valentina next to the mint retro fridge
  { id: "nevera", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kNev = pdvK(s, "nevera");
    pdToastPose(0);
    st.light("day", { view: [0.25, -1] });
    st.dof(0);
    pdLook(st, { pos: [-0.2, 1.0, 0.65], tgt: [2.35, 1.58, -3.9], fov: 52, roll: -1.5 }, { pos: [-0.02, 1.05, 0.3], tgt: [2.3, 1.56, -3.9], fov: 50, roll: 0 }, u);
    const said = t >= kNev - 0.05;
    st.person({ id: 3, who: pdValentina, at: [1.75, 0.03, -3.48], front: { mode: "stand", expr: said ? "smile" : "neutral", look: -0.35, tilt: 1.2 * pdSin(t, 0.26), headTilt: 3 } });
    pdQ(st, [2.75, 2.5, -3.6], 0.55, pdClamp((t - kNev + 0.3) / 0.45));
    pdSnow(st, [3.35, 2.35, -3.9], 0.62, pdClamp((t - kNev + 0.2) / 0.45), 0.12 * pdSin(t, 0.3));
  } },
  // 4. frio: hold on Dona Rosa, then pan to the chest freezer by the oven
  { id: "frio", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kEnd = pdvK(s, "endurece"), kCong = pdvK(s, "congelador");
    pdToastPose(0);
    st.light("day", { view: [0.1, -1] });
    st.dof(0);
    const pan = pdEase(pdClamp((t - (kEnd + 0.55)) / 3.0));
    pdLook(st, { pos: [1.15, 1.58, -1.95], tgt: [0.28, 1.52, -5.35], fov: 32, roll: 1 }, { pos: [-0.3, 1.58, 1.65], tgt: [-3.85, 1.12, -1.95], fov: 36, roll: 0 }, pan);
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: "smile", look: pan > 0.2 ? -0.4 : 0.2, headTilt: -3 });
    for (let i = 0; i < 3; i++) {
      const a = pdClamp((t - (kCong - 1.6) - i * 0.16) / 0.5);
      pdSnow(st, [-4.5 + i * 0.62 + 0.08 * pdSin(t, 0.4, i), 1.45 + (i % 2) * 0.26 + 0.05 * pdSin(t, 0.6, i * 2), -1.9], 0.44, a, 0.2 * pdSin(t, 0.3, i));
    }
    if (t > kCong - 0.6) st.effect("puff", [-3.85, 1.5, -1.85], 0.6, pdClamp((t - (kCong - 0.6)) / 0.8));
  } },
  // 5. tostada: Tomas asks beside the counter, the red toaster on the right
  { id: "tostada", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kTos = pdvK(s, "tostamos");
    pdToastPose(0);
    st.light("day", { view: [-0.3, -1] });
    st.dof(8, [0.7, 1.5, -3.05]);
    pdLook(st, { pos: [-1.35, 1.45, 1.45], tgt: [0.9, 1.34, -4.0], fov: 44, roll: -1 }, { pos: [-1.15, 1.42, 1.1], tgt: [0.9, 1.34, -4.0], fov: 43, roll: 0 }, u);
    const said = t >= kTos - 0.03;
    st.person({ id: 4, who: pdTomas, at: [0.7, 0.03, -3.05], front: { mode: "stand", expr: said ? "smile" : "neutral", look: -0.35, tilt: 1.2 * pdSin(t, 0.24), headTilt: 3 } });
    pdQ(st, [1.35, 2.38, -3.6], 0.55, pdClamp((t - kTos + 0.25) / 0.45));
  } },
  // 6. calor: close on the red toaster; the toast pops up golden with heat waves and a warm glow
  { id: "calor", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kCal = pdvK(s, "calor"), kAbl = pdvK(s, "ablanda");
    const heat = pdClamp((t - (kCal - 0.1)) / 0.45);
    const pop = 0.1 * pdClamp((t - (kCal - 0.15)) / 0.15) + 0.9 * pdBack((t - kCal + 0.05) / 0.42);
    pdToastPose(pop + 0.06 * pdSin(t, 0.7) * heat, 0, heat * 0.04 * pdSin(t, 1.4));
    st.light("day", { view: [0.35, -1] });
    st.dof(11, [2.12, 1.5, -4.4]);
    pdLook(st, { pos: [3.3, 1.51, 0.45], tgt: [1.65, 1.43, -4.4], fov: 38.4, roll: 1.2 }, { pos: [3.12, 1.5, 0.2], tgt: [1.65, 1.43, -4.4], fov: 37.8, roll: 0.6 }, u);
    const happy = t >= kAbl;
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: happy ? "grin" : "smile", headTilt: happy ? -3 : 2, look: 0.2 });
    pdGlow(st, [2.12, 1.72, -4.5], 1.2, heat * (0.65 + 0.22 * pdSin(t, 0.8)));
    pdHeat(st, [1.76, 2.1, -4.2], 0.5, t * 0.8, heat);
    pdHeat(st, [2.4, 2.1, -4.2], 0.5, t * 0.8 + 0.4, heat);
    if (t > kCal) st.effect("puff", [2.12, 1.95, -4.25], 0.5, pdClamp((t - kCal) / 0.5));
    if (t > kAbl) st.effect("stars", [2.05, 1.95, -4.1], 0.72, pdClamp((t - kAbl) / 0.6));
  } },
  // 7. duro: from the hero loaf on the board up to Dona Rosa; a check mark, then a snowflake
  { id: "duro", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kDan = pdvK(s, "danado"), kSec = pdvK(s, "seco");
    pdToastPose(0);
    st.light("day", { view: [-0.1, -1] });
    st.dof(10, [0.28, 1.52, -5.35]);
    const pan = pdEase(pdClamp((t - (s.t0 + 0.2)) / 1.1));
    pdLook(st, { pos: [0.38, 1.16, -2.2], tgt: [0.06, 1.21, -4.33], fov: 34, roll: 1 }, { pos: [0.62, 1.56, -1.85], tgt: [0.28, 1.48, -5.35], fov: 30, roll: 0 }, pan);
    const good = t >= kDan;
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: good ? "smile_closed" : "smile", headTilt: good ? -4 : 0, look: 0.25, tilt: 1.2 * pdSin(t, 0.3) });
    pdCheck(st, [0.66, 1.82, -5.15], 0.32, pdClamp((t - kDan + 0.05) / 0.45));
    pdSnow(st, [0.66, 1.38, -5.15], 0.28, pdClamp((t - kSec + 0.05) / 0.45), 0.15 * pdSin(t, 0.4));
  } },
  // 8. comer: three-quarter shot from the right on Don Julian, Dona Rosa behind the counter
  { id: "comer", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kCom = pdvK(s, "comer");
    pdToastPose(0);
    st.light("day", { view: [0.3, -1] });
    st.dof(8, [1.0, 1.48, -2.8]);
    pdLook(st, { pos: [3.1, 1.45, 1.15], tgt: [0.85, 1.36, -3.5], fov: 42, roll: -1.2 }, { pos: [2.9, 1.44, 0.85], tgt: [0.85, 1.36, -3.5], fov: 41.5, roll: 0 }, u);
    const said = t >= kCom - 0.25;
    st.person({ id: 5, who: pdJulian, at: [0.95, 0.03, -2.75], front: { mode: "stand", expr: said ? "smile" : "neutral", look: -0.35, headTilt: 3, tilt: 1.2 * pdSin(t, 0.24) } });
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: t >= kCom ? "grin" : "smile", look: 0.3, headTilt: 2 });
    pdQ(st, [1.78, 2.04, -2.75], 0.48, pdClamp((t - kCom + 0.55) / 0.4));
  } },
  // 9. final: golden hour, the whole group celebrates as the last line lands
  { id: "final", fn(t: number, u: number, s: Scene) {
    const st = PD.st!;
    const kCla = pdvK(s, "claro"), kDes = pdvK(s, "desperdicia");
    pdToastPose(0);
    st.light("golden", { view: [0.02, -1], az: 12, el: 7 });
    st.dof(0);
    pdLook(st, { pos: [0.22, 1.9, 5.75], tgt: [0.1, 1.38, -3.9], fov: 48, roll: 0 }, { pos: [0.22, 1.86, 5.3], tgt: [0.1, 1.38, -3.9], fov: 47.5, roll: 0 }, u);
    const yes = t >= kCla - 0.05, cheer = t >= kDes - 0.05;
    pdRosaAt(st, 0.28, -5.35, { mode: "stand", expr: yes ? "grin" : "smile", wave: 0.45 + 0.25 * pdSin(t, 1.0) });
    st.person({ id: 2, who: pdLucas, at: [-0.58, 0.03, -3.15], front: { mode: "stand", expr: yes ? "grin" : "smile", look: 0.25, headTilt: -4, wave: cheer ? 0.42 + 0.18 * pdSin(t, 1.3) : undefined } });
    st.person({ id: 3, who: pdValentina, at: [0.88, 0.03, -3.2], front: { mode: "stand", expr: yes ? "smile_closed" : "smile", headTilt: 4, tilt: 1.2 * pdSin(t, 0.22) } });
    st.person({ id: 4, who: pdTomas, at: [-1.35, 0.03, -2.45], front: { mode: "stand", expr: yes ? "grin" : "smile", tilt: 1.2 * pdSin(t, 0.2, 1.2), headTilt: 4 } });
    st.person({ id: 5, who: pdJulian, at: [1.42, 0.03, -2.45], front: { mode: "stand", expr: yes ? "grin" : "smile", tilt: 1.2 * pdSin(t, 0.2, 2.4) } });
    for (const [i, [x, y, z]] of [[-1.7, 2.85, -5.6], [1.75, 2.95, -6.0], [-0.55, 3.2, -7.2], [0.95, 2.7, -6.4], [-2.1, 2.2, -4.6], [2.05, 2.25, -4.4]].entries() as Iterable<[number, PdV3]>) {
      pdSpark(st, [x, y, z], 0.34 + (i % 3) * 0.08, 0.25 + 0.65 * (0.5 + 0.5 * pdSin(t, 0.55, i * 1.7)) * pdClamp((t - kCla - i * 0.1) / 0.6));
    }
    if (t > kDes) st.effect("burst", [0.18, 2.7, -4.9], 1.15, pdClamp((t - kDes) / 0.65));
    if (t > kDes + 0.1) st.effect("stars", [-0.58, 2.35, -3.05], 0.8, pdClamp((t - kDes - 0.1) / 0.55));
    if (t > kDes + 0.18) st.effect("stars", [0.95, 2.4, -3.05], 0.8, pdClamp((t - kDes - 0.18) / 0.55));
  } },
], pdInit, (t, u, shot, s) => shot.fn(t, u, s));

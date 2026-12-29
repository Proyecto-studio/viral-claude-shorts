// Visuals of "nadie-me-recuerda" (2.5D cartoon), episode 1: 16 shots.
// Every shot reuses the world built in world-cartoon.ts (NM.st): the house (x ~ +62), the plaza (x ~ 0) and the photo studio (x ~ -62).
// Moments are driven by the scene keys; mouths move while each line is spoken (nmTalk); walking uses short, quick steps (nmStep).
const nmvK = (s: Scene, id: string) => s.keys?.find((k) => k.id === id)?.t ?? s.t0;
const nmvIn = (t: number, t0: number, d = 0.4) => nmClamp((t - t0) / d);
const nmvPop = (t: number, t0: number, d = 0.4) => nmBack(nmvIn(t, t0, d));

CT.shots([
  // 1. despierta: Valentina wakes up in her warm bedroom, looks around and calls her mother
  { id: "despierta", fn(t: number, u: number, s: Scene) {
    const st = NM.st!, H = NMHX;
    const kVal = nmvK(s, "valentina");
    st.light("golden", { view: [0.1, -1], az: 150, el: 20 });
    st.dof(7, [H - 2.15, 1.35, -2.1]);
    nmLook(st, { pos: [H - 0.4, 1.64, 1.2], tgt: [H - 1.95, 1.3, -2.6], fov: 41, roll: -1.4 }, { pos: [H - 0.62, 1.6, 0.9], tgt: [H - 2.05, 1.34, -2.6], fov: 39, roll: 0 }, nmEase(u));
    const wake = t < kVal - 0.15;
    st.person({ id: 1, who: nmValentina, at: [H - 2.15, 0.3, -2.05], front: { mode: "sit", expr: wake ? "scared" : "worried", look: wake ? -0.25 : 0.15, headTilt: wake ? -4 : 5, tilt: 0.8 * nmSin(t, 0.3), talk: nmTalk(t, "l1") } });
    nmSpark(st, [H - 1.15, 2.38, -2.4], 0.26, 0.5 + 0.4 * nmSin(t, 0.5));
    nmSpark(st, [H - 0.86, 2.98, -2.55], 0.2, nmvPop(t, kVal - 0.1, 0.5) * (0.55 + 0.35 * nmSin(t, 0.6, 1)));
  } },
  // 2. mama: the kitchen; Mama explodes with anger, Lucas shrinks beside her
  { id: "mama", fn(t: number, u: number, s: Scene) {
    const st = NM.st!, H = NMHX;
    const kQuien = nmvK(s, "quien"), kHija = nmvK(s, "hija");
    st.light("golden", { view: [-0.1, -1], az: 150, el: 22 });
    st.dof(7, [H + 2.3, 1.3, 0.7]);
    nmLook(st, { pos: [H + 1.78, 1.5, 5.0], tgt: [H + 1.86, 1.02, 0.7], fov: 41, roll: 1 }, { pos: [H + 1.76, 1.48, 4.45], tgt: [H + 1.86, 1.05, 0.7], fov: 40, roll: 0 }, nmEase(u));
    const said = t >= kQuien - 0.35, yell = t >= kHija - 0.15;
    st.person({ id: 2, who: nmMama, at: [H + 2.5, 0.06, 0.62], front: { mode: "stand", expr: yell ? "furious" : said ? "angry" : "stern", look: -0.4, headTilt: 4, tilt: (yell ? 2.2 : 1.2) * nmSin(t, 0.5), talk: nmTalk(t, "l2", 1) } });
    st.person({ id: 3, who: nmLucas, at: [H + 1.28, 0.06, 0.9], front: { mode: "stand", expr: yell ? "scared" : "worried", look: 0.4, headTilt: -5, tilt: 0.6 * nmSin(t, 0.7, 1) } });
    nmAnger(st, [H + 2.62, 2.02, 0.55], 0.44, nmvPop(t, kQuien - 0.2, 0.4) * (0.75 + 0.25 * nmSin(t, 0.6)), 0.1 + 0.08 * nmSin(t, 0.5));
    if (t > kQuien - 0.05) st.effect("burst", [H + 2.5, 2.15, 0.42], 0.95, nmClamp((t - kQuien + 0.05) / 0.55));
    if (t > kHija) st.effect("puff", [H + 2.15, 1.55, 0.42], 0.5, nmClamp((t - kHija) / 0.55));
  } },
  // 3. hermanito: Valentina pleads to Lucas with tears; Mama stands behind him, furious
  { id: "hermanito", fn(t: number, u: number, s: Scene) {
    const st = NM.st!, H = NMHX;
    const kLucas = nmvK(s, "lucas"), kRec = nmvK(s, "reconoces");
    st.light("golden", { view: [0.1, -1], az: 150, el: 22 });
    st.dof(6, [H + 0.9, 1.28, 0.7]);
    nmLook(st, { pos: [H + 0.42, 1.5, 3.3], tgt: [H + 1.42, 1.24, 0.1], fov: 42, roll: 1 }, { pos: [H + 0.4, 1.47, 3.15], tgt: [H + 1.32, 1.24, 0.1], fov: 41.5, roll: 0 }, nmEase(u));
    const plead = t >= kRec - 0.1;
    st.person({ id: 1, who: nmValentina, at: [H + 0.88, 0.06, 0.75], front: { mode: "stand", expr: plead ? "cry" : "sad", facing: 1, look: 0.42, headTilt: 6, tilt: 1.0 * nmSin(t, 0.35), talk: nmTalk(t, "l3") } });
    st.person({ id: 3, who: nmLucas, at: [H + 1.42, 0.06, 0.12], front: { mode: "stand", expr: "scared", facing: -1, look: -0.4, headTilt: -4, tilt: -0.7 * nmSin(t, 0.5) } });
    st.person({ id: 2, who: nmMama, at: [H + 1.9, 0.06, -0.02], front: { mode: "stand", expr: "angry", facing: -1, look: -0.4, headTilt: 3, tilt: 0.6 * nmSin(t, 0.4, 1) } });
    nmHeart(st, [H + 1.1, 2.12, 0.72], 0.3, nmvPop(t, kLucas + 0.4, 0.4) * (0.55 + 0.3 * nmSin(t, 0.5)), 0.12 * nmSin(t, 0.4));
  } },
  // 4. senora_rara: Lucas points and yells; Mama shields him, two exclamation marks and her anger mark pop
  { id: "senora_rara", fn(t: number, u: number, s: Scene) {
    const st = NM.st!, H = NMHX;
    const kMama = nmvK(s, "mama"), kRara = nmvK(s, "rara");
    st.light("golden", { view: [-0.1, -1], az: 150, el: 22 });
    st.dof(7, [H + 1.55, 1.25, 0.95]);
    nmLook(st, { pos: [H + 1.42, 1.5, 4.3], tgt: [H + 1.9, 1.15, 0.75], fov: 42, roll: 1 }, { pos: [H + 1.48, 1.48, 3.95], tgt: [H + 1.9, 1.15, 0.75], fov: 41, roll: 0 }, nmEase(u));
    st.person({ id: 3, who: nmLucas, at: [H + 1.5, 0.06, 1.0], front: { mode: "stand", expr: "scared", facing: -1, look: -0.35, headTilt: 4, tilt: 1.4 * nmSin(t, 0.9), wave: 0.34 + 0.16 * nmSin(t, 1.5), talk: nmTalk(t, "l4", 2) } });
    st.person({ id: 2, who: nmMama, at: [H + 2.42, 0.06, 0.62], front: { mode: "stand", expr: t >= kRara ? "furious" : "angry", facing: -1, look: -0.35, headTilt: 3, tilt: 1.0 * nmSin(t, 0.45, 0.8) } });
    nmMark(st, "!", [H + 1.34, 1.72, 0.95], 0.3, nmvPop(t, kMama - 0.05, 0.35) * (0.8 + 0.2 * nmSin(t, 0.7)), 0.08);
    nmMark(st, "!", [H + 2.02, 1.8, 0.8], 0.3, nmvPop(t, kRara - 0.05, 0.35) * (0.8 + 0.2 * nmSin(t, 0.7, 1)), -0.06);
    nmAnger(st, [H + 2.62, 2.0, 0.55], 0.4, nmvPop(t, kRara + 0.05, 0.4) * (0.75 + 0.25 * nmSin(t, 0.6)), 0.1);
  } },
  // 5. tomas: sunny plaza; Valentina walks in with short quick steps, stops and waves at Tomas
  { id: "tomas", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kVal = nmvK(s, "valentina");
    st.light("day", { view: [0.1, -1], az: 20, el: 24 });
    st.dof(6, [-0.5, 1.3, -2.9]);
    const k = nmEase(nmClamp((t - s.t0) / 2.1)), walking = t < s.t0 + 2.1, x = -1.45 + 0.47 * k;
    nmLook(st, { pos: [0.92, 1.55, 1.35], tgt: [-0.5, 1.26, -2.9], fov: 42.5, roll: 1 }, { pos: [0.85, 1.52, 1.2], tgt: [-0.48, 1.27, -2.9], fov: 42, roll: 0 }, nmEase(u));
    const tk = nmTalk(t, "l5");
    st.person({ id: 5, who: nmValentina, at: [x, 0.03, -2.55], view: walking ? "side" : "front", walk: walking ? [1, 0] : undefined,
      side: { mode: walking ? "march" : "stand", phase: nmStep(t, 0.85, 0.32), stride: 0.42, expr: "determined", talk: tk },
      front: { mode: "stand", expr: "smile", look: 0.26, headTilt: 3, tilt: 0.8 * nmSin(t, 0.4), wave: 0.46 + 0.16 * nmSin(t, 1.3), talk: tk } });
    st.person({ id: 4, who: nmTomas, at: [-0.38, 0.03, -3.0], front: { mode: "stand", expr: t < kVal ? "neutral" : "nervous", look: -0.4, headTilt: 3, tilt: 0.6 * nmSin(t, 0.4, 1) } });
    nmSpark(st, [-0.98, 2.3, -2.6], 0.28, nmvPop(t, kVal - 0.08, 0.35) * (0.55 + 0.35 * nmSin(t, 0.7)));
  } },
  // 6. lo_siento: Tomas scratches his head, embarrassed; Valentina's face falls, the light turns a little cold
  { id: "lo_siento", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kSiento = nmvK(s, "siento");
    st.light("day", { view: [-0.1, -1], az: 18, el: 22 });
    st.dof(6, [-0.64, 1.32, -2.8]);
    nmLook(st, { pos: [0.16, 1.52, 1.35], tgt: [-0.64, 1.28, -2.8], fov: 42, roll: 1 }, { pos: [0.1, 1.5, 1.12], tgt: [-0.68, 1.29, -2.8], fov: 40.5, roll: 0 }, nmEase(u));
    const hurt = t >= kSiento - 0.1;
    st.person({ id: 5, who: nmValentina, at: [-0.98, 0.03, -2.55], front: { mode: "stand", expr: hurt ? "sad" : "worried", facing: 1, look: 0.42 - (hurt ? 0.3 * nmClamp((t - kSiento) / 1.0) : 0), headTilt: hurt ? -5 : 3, tilt: 0.7 * nmSin(t, 0.32), talk: 0 } });
    st.person({ id: 4, who: nmTomas, at: [-0.38, 0.03, -3.0], front: { mode: "stand", expr: "nervous", facing: -1, look: -0.38, headTilt: 5, tilt: 1.3 * nmSin(t, 0.36), talk: nmTalk(t, "l6") } });
    nmCold(st, 0.34 * nmClamp((t - kSiento) / 1.4));
  } },
  // 7. celular: Valentina cries; her phone pops in with an empty gallery and a contact search that finds no "Valentina"
  { id: "celular", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kNom = nmvK(s, "nombre");
    st.light("golden", { view: [0.1, -1], az: 10, el: 10 });
    st.dof(7, [0.3, 1.45, -1.6]);
    nmLook(st, { pos: [1.05, 1.52, 1.95], tgt: [-0.12, 1.28, -2.0], fov: 40, roll: -1 }, { pos: [0.95, 1.5, 1.68], tgt: [-0.09, 1.3, -2.0], fov: 39.2, roll: 0 }, nmEase(u));
    st.person({ id: 5, who: nmValentina, at: [-0.35, 0.03, -1.65], front: { mode: "stand", expr: "cry", look: 0.35, headTilt: -6, tilt: 0.8 * nmSin(t, 0.3), talk: nmTalk(t, "l7") } });
    const pin = nmvPop(t, s.t0 + 0.2, 0.55), pw = 0.42 + 0.14 * pin;
    nmPhone(st, [0.42 + 0.05 * (1 - pin), 1.46, -1.4], pw, -0.06 + 0.03 * nmSin(t, 0.35) - 0.25 * (1 - pin));
    nmSpark(st, [0.62, 1.05, -1.34], 0.15, nmvPop(t, kNom - 0.05, 0.4) * (0.55 + 0.3 * nmSin(t, 0.7)));
  } },
  // 8. existo: the plaza turns cold and blue; passers-by walk across without looking at her; two question marks
  { id: "existo", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kNad = nmvK(s, "nadie"), kEx = nmvK(s, "existo");
    st.light("golden", { view: [0, -1], az: -10, el: 8 });
    st.dof(6, [0.25, 1.3, -2.6]);
    nmLook(st, { pos: [0.45, 1.5, 3.4], tgt: [0.15, 1.28, -2.8], fov: 42, roll: 1 }, { pos: [0.4, 1.48, 2.95], tgt: [0.15, 1.3, -2.8], fov: 41, roll: 0 }, nmEase(u));
    st.person({ id: 5, who: nmValentina, at: [0.25, 0.03, -2.55], front: { mode: "stand", expr: "cry", look: u < 0.5 ? -0.3 : 0.12, headTilt: 3 * nmSin(t, 0.3), tilt: 0.8 * nmSin(t, 0.25, 1), talk: nmTalk(t, "l8") } });
    for (let i = 0; i < 3; i++) {
      const px = -2.7 + ((t * 1.25 + i * 1.7) % 5.4);
      st.person({ id: 11 + i, who: nmPasajero(i), at: [px, 0.03, -1.05 - i * 0.42], walk: [1, 0.1], side: { mode: "march", phase: nmStep(t, 1.25, 0.36), stride: 0.5, expr: "neutral" } });
    }
    nmCold(st, 0.62 + 0.22 * nmEase(u));
    nmMark(st, "?", [1.0, 2.05, -2.5], 0.55, nmvPop(t, kNad, 0.45) * (0.72 + 0.28 * nmSin(t, 0.5)), 0.05);
    nmMark(st, "?", [-0.36, 2.2, -2.5], 0.34, nmvPop(t, kEx - 0.05, 0.4) * (0.72 + 0.28 * nmSin(t, 0.5, 1)), -0.12);
  } },
  // 9. te_recuerdo: warm golden light; Don Julian smiles tenderly and Valentina lifts her eyes in wonder
  { id: "te_recuerdo", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kRec = nmvK(s, "recuerdo"), kVal = nmvK(s, "valentina");
    st.light("golden", { view: [0.05, -1], az: 16, el: 10 });
    st.dof(6, [-0.15, 1.35, -2.2]);
    nmLook(st, { pos: [1.0, 1.42, 2.3], tgt: [-0.08, 1.28, -2.3], fov: 41, roll: 1 }, { pos: [0.9, 1.4, 2.05], tgt: [-0.08, 1.3, -2.3], fov: 40, roll: 0 }, nmEase(u));
    st.person({ id: 6, who: nmJulian, at: [-0.72, 0.03, -2.45], front: { mode: "stand", expr: "tender", look: 0.35, headTilt: 4, tilt: 0.7 * nmSin(t, 0.3), talk: nmTalk(t, "l9") } });
    st.person({ id: 5, who: nmValentina, at: [0.6, 0.03, -2.25], front: { mode: "stand", expr: t < kRec - 0.2 ? "sad" : "wonder", look: -0.38, headTilt: -4, tilt: 0.6 * nmSin(t, 0.28, 1), talk: 0 } });
    nmGlow(st, [-1.6, 2.5, -3.4], 3.2, 0.6 + 0.2 * nmSin(t, 0.4));
    for (let i = 0; i < 4; i++) nmSpark(st, [-1.5 + i * 0.7, 2.3 + (i % 2) * 0.5, -3.2], 0.3, nmClamp(nmvIn(t, kRec - 0.15 + i * 0.1, 0.4)) * (0.3 + 0.6 * (0.5 + 0.5 * nmSin(t, 0.5, i * 1.6))));
    nmHeart(st, [0.06, 2.06, -2.3], 0.32, nmvPop(t, kVal - 0.05, 0.45) * (0.7 + 0.22 * nmSin(t, 0.5, 0.5)), 0.1 * nmSin(t, 0.45));
  } },
  // 10. me_conoce: close on Valentina, thunderstruck; warm bokeh, an exclamation mark and a little burst of stars
  { id: "me_conoce", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kUst = nmvK(s, "usted"), kCon = nmvK(s, "conoce");
    st.light("golden", { view: [0.1, -1], az: 14, el: 10 });
    st.dof(8, [0.55, 1.46, -2.25]);
    nmLook(st, { pos: [0.9, 1.56, 0.55], tgt: [0.55, 1.44, -2.25], fov: 38, roll: 1 }, { pos: [0.88, 1.52, 0.35], tgt: [0.55, 1.45, -2.25], fov: 35.5, roll: 0 }, nmEase(u));
    st.person({ id: 5, who: nmValentina, at: [0.55, 0.03, -2.25], front: { mode: "stand", expr: t < kUst - 0.1 ? "wonder" : "shock", facing: -1, look: -0.34, headTilt: -3, tilt: 0.7 * nmSin(t, 0.4), talk: nmTalk(t, "l10") } });
    nmMark(st, "!", [0.84, 1.88, -2.25], 0.3, nmvPop(t, kCon - 0.06, 0.35) * (0.8 + 0.2 * nmSin(t, 0.6)), 0.06);
    if (t > kCon - 0.05) st.effect("stars", [0.55, 2.08, -2.3], 0.7, nmClamp((t - kCon + 0.05) / 0.55));
  } },
  // 11. la_foto: Don Julian holds up the old group photo; Valentina leans in, curious, as the camera drifts closer
  { id: "la_foto", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kBus = nmvK(s, "busco"), kFoto = nmvK(s, "foto");
    st.light("golden", { view: [0.05, -1], az: 12, el: 12 });
    st.dof(6, [0.02, 1.44, -1.72]);
    nmLook(st, { pos: [0.9, 1.48, 3.0], tgt: [-0.02, 1.34, -2.2], fov: 42, roll: 1 }, { pos: [0.86, 1.46, 2.75], tgt: [-0.02, 1.35, -2.2], fov: 41.5, roll: 0 }, nmEase(u));
    st.person({ id: 6, who: nmJulian, at: [-0.72, 0.03, -2.55], front: { mode: "stand", expr: "tender", look: 0.32, headTilt: 3, tilt: 0.6 * nmSin(t, 0.3), talk: nmTalk(t, "l11") } });
    st.person({ id: 5, who: nmValentina, at: [0.64, 0.03, -2.45], front: { mode: "stand", expr: t >= kFoto - 0.15 ? "wonder" : "neutral", facing: -1, look: -0.3, headTilt: 4, tilt: 0.6 * nmSin(t, 0.3, 1) } });
    const pulse = 1 + 0.025 * nmSin(t, 0.45);
    nmPhoto(st, 0, [0.02, 1.46, -1.72], 0.5 * pulse, -0.05 + 0.03 * nmSin(t, 0.32));
    nmSpark(st, [0.02, 1.9, -1.68], 0.22, nmvPop(t, kFoto - 0.05, 0.4) * (0.55 + 0.35 * nmSin(t, 0.7)));
    if (t > kBus) st.effect("stars", [0.02, 1.86, -1.7], 0.55, nmClamp((t - kBus) / 0.6));
  } },
  // 12. esa_soy_yo: hard cut to a giant close-up of the photo, then the camera pulls back to reveal Don Julian and Valentina (waving) while a spark pops on each person (Mama, Lucas, Tomas, her)
  { id: "esa_soy_yo", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kEsa = nmvK(s, "esa"), kMam = nmvK(s, "mama"), kTom = nmvK(s, "tomas"), kLuc = kMam + 0.86;
    st.light("golden", { view: [0.05, -1], az: 12, el: 12 });
    const a = nmEase(nmClamp((t - (s.t0 + 0.6)) / 3.8));
    nmLook(st, { pos: [0.0, 1.47, 0.08], tgt: [0.02, 1.44, -1.72], fov: 40, roll: 0.6 }, { pos: [0.7, 1.5, 2.6], tgt: [0.02, 1.36, -2.1], fov: 41.5, roll: 0 }, a);
    st.dof(4 + 4 * a, [0.02, 1.44, -1.72]);
    st.person({ id: 6, who: nmJulian, at: [-0.72, 0.03, -2.55], front: { mode: "stand", expr: "tender", look: 0.32, headTilt: 3, tilt: 0.6 * nmSin(t, 0.3) } });
    st.person({ id: 5, who: nmValentina, at: [0.64, 0.03, -2.45], front: { mode: "stand", expr: "wonder", facing: -1, look: -0.3, headTilt: 4, tilt: 1.1 * nmSin(t, 0.6), wave: 0.42 + 0.18 * nmSin(t, 1.4), talk: nmTalk(t, "l12") } });
    const pulse = 1 + 0.02 * nmSin(t, 0.45);
    nmPhoto(st, 0, [0.02, 1.46, -1.72], 0.5 * pulse, -0.05 + 0.03 * nmSin(t, 0.32));
    if (t > kEsa - 0.05) st.effect("stars", [0.02, 2.02, -1.8], 0.85, nmClamp((t - kEsa + 0.05) / 0.55));
    const spp = 0.18 * (1 - 0.38 * a);
    nmSpark(st, [0.02, 1.518, -1.66], spp, nmvPop(t, kEsa, 0.38) * (0.62 + 0.3 * nmSin(t, 0.7)));
    nmSpark(st, [-0.105, 1.524, -1.66], spp, nmvPop(t, kMam, 0.38) * (0.62 + 0.3 * nmSin(t, 0.7, 1)));
    nmSpark(st, [-0.0425, 1.452, -1.66], spp, nmvPop(t, kLuc, 0.38) * (0.62 + 0.3 * nmSin(t, 0.7, 2)));
    nmSpark(st, [0.147, 1.521, -1.66], spp, nmvPop(t, kTom, 0.38) * (0.62 + 0.3 * nmSin(t, 0.7, 3)));
  } },
  // 13. veinte_anos: Don Julian, grave, beside the photo; when he says "veinte" the red stamp HACE 20 ANOS slams onto it
  { id: "veinte_anos", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kVeinte = nmvK(s, "veinte");
    st.light("golden", { view: [0.05, -1], az: 8, el: 10 });
    st.dof(6, [0.2, 1.42, -1.45]);
    nmLook(st, { pos: [0.02, 1.5, 2.35], tgt: [-0.05, 1.36, -1.75], fov: 40, roll: 0.8 }, { pos: [0.0, 1.48, 2.08], tgt: [-0.05, 1.36, -1.75], fov: 38.5, roll: 0 }, nmEase(u));
    const stamp = nmClamp((t - kVeinte + 0.04) / 0.34), hit = t >= kVeinte;
    const shake = hit ? 0.014 * Math.exp(-(t - kVeinte) * 5) * nmSin(t, 6) : 0;
    nmPhoto(st, 0, [0.2 + shake, 1.42 - shake * 0.5, -1.45], 0.58, 0.015 + 0.01 * nmSin(t, 0.3), stamp);
    st.person({ id: 6, who: nmJulian, at: [-0.64, 0.03, -1.95], front: { mode: "stand", expr: hit ? "sad" : "stern", look: 0.34, headTilt: 3, tilt: 0.6 * nmSin(t, 0.3), talk: nmTalk(t, "l13") } });
    nmCold(st, 0.26 + 0.24 * nmClamp((t - kVeinte) / 0.6));
  } },
  // 14. quien_soy: tight on Valentina, horrified; slow push-in, cold blue wash
  { id: "quien_soy", fn(t: number, u: number, s: Scene) {
    const st = NM.st!;
    const kQuien = nmvK(s, "quien");
    st.light("golden", { view: [0.1, -1], az: 6, el: 9 });
    st.dof(9, [0.55, 1.46, -2.25]);
    nmLook(st, { pos: [0.82, 1.54, 0.6], tgt: [0.55, 1.44, -2.25], fov: 37, roll: 1 }, { pos: [0.78, 1.5, 0.32], tgt: [0.55, 1.45, -2.25], fov: 35, roll: 0 }, nmEase(u));
    const horror = t >= kQuien - 0.12;
    st.person({ id: 5, who: nmValentina, at: [0.55, 0.03, -2.25], front: { mode: "stand", expr: horror ? "scared" : "cry", look: -0.05 + 0.1 * nmSin(t, 0.2), headTilt: 2 * nmSin(t, 0.3), tilt: 0.9 * nmSin(t, 0.55), talk: nmTalk(t, "l14") } });
    nmCold(st, 0.42 + 0.3 * nmEase(u));
  } },
  // 15. igual_que_mi_hija: dark studio; Don Julian in tears beside the portrait of his daughter, who looks exactly like Valentina
  { id: "igual_que_mi_hija", fn(t: number, u: number, s: Scene) {
    const st = NM.st!, P = NMPX;
    const kVal = nmvK(s, "valentina"), kHija = nmvK(s, "hija");
    st.light("golden", { view: [0.05, -1], az: -8, el: 10 });
    st.dof(7, [P - 0.3, 1.45, -1.2]);
    nmLook(st, { pos: [P + 0.12, 1.52, 2.35], tgt: [P - 0.04, 1.42, -1.3], fov: 41, roll: 1 }, { pos: [P + 0.06, 1.5, 2.1], tgt: [P - 0.04, 1.42, -1.3], fov: 39, roll: 0 }, nmEase(u));
    const tear = t >= kHija - 0.15;
    st.person({ id: 6, who: nmJulian, at: [P - 0.36, 0.06, -1.2], front: { mode: "stand", expr: tear ? "cry" : "sad", look: 0.34, headTilt: 4, tilt: 0.8 * nmSin(t, 0.3), talk: nmTalk(t, "l15") } });
    const pulse = 1 + 0.02 * nmSin(t, 0.45);
    nmPhoto(st, 1, [P + 0.4, 1.5, -1.5], 0.55 * pulse, 0.03 + 0.02 * nmSin(t, 0.3));
    nmGlow(st, [P + 0.4, 1.52, -1.42], 1.5, 0.28 + 0.12 * nmSin(t, 0.4) + 0.3 * nmvPop(t, kHija - 0.1, 0.45) * (0.7 + 0.3 * nmSin(t, 0.8)));
    nmSpark(st, [P + 0.64, 1.82, -1.42], 0.2, nmvPop(t, kHija - 0.05, 0.4) * (0.6 + 0.3 * nmSin(t, 0.7)));
    nmSpark(st, [P + 0.16, 1.78, -1.42], 0.16, nmvPop(t, kVal, 0.4) * (0.55 + 0.3 * nmSin(t, 0.7, 1)));
    nmCold(st, 0.34);
    if (t > kHija) st.effect("stars", [P + 0.4, 1.98, -1.45], 0.6, nmClamp((t - kHija) / 0.6));
  } },
  // 16. desaparecio: final two-shot in the studio; Don Julian weeps, Valentina is frozen, the portrait glows between them; slow push-in
  { id: "desaparecio", fn(t: number, u: number, s: Scene) {
    const st = NM.st!, P = NMPX;
    const kDes = nmvK(s, "desaparecio"), kVeinte = nmvK(s, "veinte");
    st.light("golden", { view: [0, -1], az: -14, el: 9 });
    st.dof(6, [P, 1.35, 1.6]);
    nmLook(st, { pos: [P + 0.12, 1.42, 7.5], tgt: [P + 0.02, 1.3, 1.4], fov: 40, roll: 1 }, { pos: [P + 0.08, 1.4, 6.55], tgt: [P + 0.02, 1.32, 1.4], fov: 38.5, roll: 0 }, nmEase(u));
    const sad = t >= kDes - 0.1;
    st.person({ id: 6, who: nmJulian, at: [P - 0.66, 0.06, 1.55], front: { mode: "stand", expr: sad ? "cry" : "sad", look: 0.36, headTilt: 4, tilt: 0.7 * nmSin(t, 0.3), talk: nmTalk(t, "l15") } });
    st.person({ id: 5, who: nmValentina, at: [P + 0.72, 0.06, 1.75], front: { mode: "stand", expr: "scared", look: -0.36, headTilt: -4, tilt: 0.7 * nmSin(t, 0.28, 1) } });
    const pulse = 1 + 0.02 * nmSin(t, 0.4);
    nmPhoto(st, 1, [P + 0.03, 1.52, 1.25], 0.58 * pulse, 0.04 + 0.02 * nmSin(t, 0.28));
    nmGlow(st, [P + 0.03, 1.55, 1.2], 1.3, 0.35 + 0.1 * nmSin(t, 0.4) + 0.25 * nmvPop(t, kVeinte, 0.6) * (0.6 + 0.3 * nmSin(t, 0.8)));
    nmCold(st, 0.42 + 0.16 * nmEase(u));
    nmSpark(st, [P + 0.34, 1.9, 1.18], 0.24, nmvPop(t, kDes - 0.05, 0.45) * (0.6 + 0.3 * nmSin(t, 0.7)));
    nmSpark(st, [P - 0.26, 1.84, 1.18], 0.2, nmvPop(t, kVeinte, 0.45) * (0.6 + 0.3 * nmSin(t, 0.7, 1)));
    if (t > kVeinte) st.effect("stars", [P + 0.03, 2.0, 1.2], 0.75, nmClamp((t - kVeinte) / 0.6));
  } },
], nmInit, (t, u, shot, s) => shot.fn(t, u, s));

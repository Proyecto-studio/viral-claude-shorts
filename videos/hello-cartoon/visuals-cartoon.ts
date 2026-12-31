// A quick test of the cartoon (2.5D) style, with no voice: both scenes use the street built in world-cartoon.ts.
CT.shots([
  { id: 'day', fn(t: number, u: number, s: Scene) {
    const st = HCN.st!, wave = s.keys?.find((k) => k.id === 'wave')?.t ?? 1.7;
    const walking = t < wave - 0.3, x = -1.9 + (Math.min(t, wave - 0.3) - s.t0) * 1.0;   // crosses the street, then stops
    st.light('day', { view: [0.35, -1] });
    st.look([1.2 + u * 0.35, 1.55, 2.2 - u * 0.5], [-0.2, 0.95, -4], 40, 3);   // medium shot: the kid fills the safe zone
    st.person({ id: 1, who: CT.KID, at: [x, 0, -4], walk: walking ? [1, 0] : undefined,
      side: { mode: 'march', phase: CT.walkPhase(t, 1.2), expr: 'smile' },
      front: { mode: 'stand', expr: t > wave ? 'grin' : 'smile', wave: t > wave ? 0.72 + 0.28 * Math.sin((t - wave) * 9) : undefined } });
    st.person({ id: 2, who: CT.townsfolk(1), at: [-1.8, 0, -6.5], front: { mode: 'stand', expr: t > wave + 0.2 ? 'smile_closed' : 'neutral', look: 1 } });
  } },
  { id: 'sunset', fn(t: number, u: number, s: Scene) {
    const st = HCN.st!, laugh = s.keys?.find((k) => k.id === 'laugh')?.t ?? 4.6;
    st.light('golden', { view: [0.2, -1], az: 10, el: 8 });
    st.look([1.3, 1.25, 3.0 - u * 0.4], [0.2, 0.95, -2.6], 34, -4);   // kid in the safe zone, with a slow push-in
    st.dof(13, [0.2, 1.6, -2.6]);
    st.person({ id: 1, who: CT.KID, at: [0.2, 0, -2.6], front: { mode: 'stand', expr: t > laugh ? 'laugh' : 'grin', headTilt: t > laugh ? 4 : 0 } });
    st.person({ id: 2, who: CT.townsfolk(1), at: [-1.6, 0, -6.5], front: { mode: 'stand', expr: 'smile_closed' } });
    if (t > laugh) st.effect('burst', [0.68, 1.28, -2.35], 0.5, CT.clamp01((t - laugh) / 0.5));   // beside the kid, inside the safe zone and clear of the title
  } },
], hcnInit, (t, u, shot, s) => shot.fn(t, u, s));

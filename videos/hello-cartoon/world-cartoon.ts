// The world of the hello-cartoon test: one painted street (houses, trees, cobbled road), built once.
const HCN: { st?: ReturnType<typeof CT.stage> } = {};
const hcnInit = (w: World) => {
  const st = HCN.st = CT.stage(w, { light: 'day' });
  CT.ground(st, { kind: 'grass', size: 300, tile: 8 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 120).rotateX(-Math.PI / 2), CT.mat('hcn-road', { map: CT.paint.rep(CT.paint.cobbleHD(), 2, 40) }));
  road.position.y = 0.01; road.receiveShadow = true; st.add(road);
  const b = CT.batch();
  // houses on both sides of the street, fronts facing it
  [-15, -4, 7].forEach((z, i) => {
    CT.house(b, -9, z, { yaw: Math.PI / 2, w: 8, d: 7, h: [7, 8.4, 9.8][i % 3], style: i });
    CT.house(b, 8.5, z + 4, { yaw: -Math.PI / 2, w: 8, d: 7, h: [8.4, 7, 9.8][i % 3], style: i + 2 });
  });
  CT.tree(b, -4.4, -10, { kind: 'round', h: 6, seed: 2 });
  CT.tree(b, 4.2, -2, { kind: 'tall', h: 6, seed: 5 });
  CT.tree(b, 4.4, -16, { kind: 'bush', h: 3, seed: 8 });
  CT.build(b, st);
  return st;
};
// test shots (core/world.ts): the street by day and at golden hour, with the kid in each pose
CT.shots([
  { id: 'test-street', light: 'day' as const },
  { id: 'test-golden', light: 'golden' as const },
], hcnInit, (t, u, shot) => {
  const st = HCN.st!;
  st.light(shot.light, { view: [0.35, -1] });
  st.look([1.6, 1.7, 6.5 - u], [0.2, 1.0, -4], 40, 3);
  st.person({ id: 1, who: CT.KID, at: [0.2, 0, -4], front: { mode: 'stand', expr: u < 0.5 ? 'smile' : 'laugh', wave: u > 0.5 ? 0.6 : undefined } });
  st.person({ id: 3, who: CT.PARENT, at: [2.2, 0, -11], front: { mode: 'stand', expr: 'neutral', look: -1 } });
});

// The world of personajes-cartoon: a painted street that ends in a row of houses facing the camera, with trees and
// cobbles. Built once; every shot is a bust portrait against this same street.
const PJC: { st?: ReturnType<typeof CT.stage> } = {};
const pjcInit = (w: World) => {
  const st = PJC.st = CT.stage(w, { light: 'day' });
  CT.ground(st, { kind: 'grass', size: 300, tile: 8 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 54).rotateX(-Math.PI / 2), CT.mat('pjc-road', { map: CT.paint.rep(CT.paint.cobbleHD(), 2.5, 18) }));
  road.position.set(0, 0.01, 3); road.receiveShadow = true; st.add(road);
  const b = CT.batch();
  // row of houses closing the street, fronts facing the camera (+z)
  [-5.6, 0, 5.6].forEach((x, i) => CT.house(b, x, -27, { w: 6.2, d: 7, h: [8.6, 9.4, 7.8][i], style: i }));
  CT.tree(b, -4.3, -21, { kind: 'round', h: 6.2, seed: 3 });
  CT.tree(b, 4.6, -20, { kind: 'tall', h: 7.0, seed: 6 });
  CT.tree(b, 3.0, -17, { kind: 'bush', h: 2.4, seed: 9 });
  CT.tree(b, -3.4, -15.5, { kind: 'bush', h: 2.0, seed: 4 });
  CT.build(b, st);
  return st;
};

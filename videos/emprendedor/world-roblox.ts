// World of "emprender en equipo": a vivid block plaza in front of the IDEA LAB studio, with blocky trees, a table and
// a laptop. Built once; every scene of visuals-roblox.ts moves the camera and poses the block cast (cast.json).
const EMP: { st?: ReturnType<typeof RB.stage> } = {};
const EMP_GY = 0.02;   // top of the plaza tiles (characters stand here)

const empInit = (w: World) => {
  const st = EMP.st = RB.stage(w, { light: "day" });
  RB.ground(st, { kind: "grass", size: 320, tile: 8 });
  const b = RB.batch();
  const M = (key: string, color: string) => RB.mat("emp-" + key, color);
  const wall = M("wall", "#fff0cf"), trim = M("trim", "#fffaf0"), roof = M("roof", "#ff6b6b"), plinth = M("plinth", "#1fb7a6");
  const glass = M("glass", "#8bdcff"), frame = M("frame", "#fffaf0"), door = M("door", "#20b5a4"), gold = M("gold", "#f4c34f");
  const floorA = M("floorA", "#f8e3b6"), floorB = M("floorB", "#ffeecb");
  const leafA = M("leafA", "#2fae63"), leafB = M("leafB", "#56d487"), trunk = M("trunk", "#9b6238");
  const wood = M("wood", "#e6a25a"), woodDark = M("woodDark", "#b9783f"), navy = M("navy", "#28324f"), tealDark = M("tealDark", "#168f84");
  const coral = M("coral", "#ff6b6b"), yellow = M("yellow", "#ffd166"), purple = M("purple", "#7b4dff");
  const box = (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => RB.box(b, m, [x0, y0, z0], [x1, y1, z1]);

  // plaza: warm checker tiles that never move
  for (let ix = -4; ix < 4; ix++) for (let iz = -6; iz < 5; iz++) {
    const m = (ix + iz) & 1 ? floorA : floorB;
    box(m, ix * 1.1 - 0.02, 0, iz * 1.1 - 0.02, (ix + 1) * 1.1 + 0.02, EMP_GY, (iz + 1) * 1.1 + 0.02);
  }

  // IDEA LAB studio: a bright block facade (front at z = -5.8)
  const F = -5.8;
  box(wall, -5, 0, -9.0, 5, 4.4, F);
  box(plinth, -5.06, 0, F - 0.04, 5.06, 0.52, F + 0.06);
  box(trim, -5.14, 4.26, F - 0.06, 5.14, 4.44, F + 0.10);
  box(roof, -5.32, 4.44, -9.30, 5.32, 4.88, F + 0.26);
  // door with white frame, glass peephole, gold handle and a step
  box(frame, -1.34, 0, F - 0.01, 1.34, 3.06, F + 0.07);
  box(door, -1.16, 0, F + 0.02, 1.16, 2.80, F + 0.12);
  box(glass, -0.52, 1.56, F + 0.12, 0.52, 2.30, F + 0.14);
  box(gold, 0.78, 1.34, F + 0.12, 0.92, 1.56, F + 0.18);
  box(frame, -1.68, 0, F - 0.01, 1.68, 0.10, F + 0.62);
  // side windows with cross bars
  for (const cx of [-2.10, 2.10]) {
    box(frame, cx - 0.74, 1.18, F - 0.01, cx + 0.74, 2.96, F + 0.07);
    box(glass, cx - 0.58, 1.32, F + 0.07, cx + 0.58, 2.82, F + 0.10);
    box(frame, cx - 0.05, 1.32, F + 0.10, cx + 0.05, 2.82, F + 0.13);
    box(frame, cx - 0.58, 2.02, F + 0.10, cx + 0.58, 2.12, F + 0.13);
  }

  // blocky trees framing the plaza (trunks + stacked leaf cubes)
  const tree = (x: number, z: number, th: number, s: number) => {
    box(trunk, x - 0.22, 0, z - 0.22, x + 0.22, th, z + 0.22);
    box(leafA, x - s * 0.95, th - 0.10, z - s * 0.72, x + s * 0.95, th + s * 1.30, z + s * 0.72);
    box(leafB, x - s * 0.64, th + s * 1.10, z - s * 0.58, x + s * 0.64, th + s * 2.02, z + s * 0.58);
    box(leafA, x - s * 0.44, th + s * 0.32, z + s * 0.52, x + s * 0.44, th + s * 0.92, z + s * 0.94);
  };
  tree(-3.05, -4.55, 2.30, 1.08);
  tree(3.15, -4.75, 2.10, 1.00);
  // planter bushes by the studio
  for (const [bx, z, m] of [[-2.65, -5.25, leafA], [2.65, -5.25, leafA]] as const) {
    box(woodDark, bx - 0.45, 0, z - 0.35, bx + 0.45, 0.42, z + 0.35);
    box(m, bx - 0.52, 0.40, z - 0.42, bx + 0.52, 0.92, z + 0.42);
    box(leafB, bx - 0.30, 0.88, z - 0.28, bx + 0.30, 1.18, z + 0.28);
  }

  // work table at the right of the plaza with a laptop and a few prototype blocks
  const tx0 = 1.25, tx1 = 2.85, tz0 = -3.12, tz1 = -2.28, top = 0.94;
  box(wood, tx0, top - 0.12, tz0, tx1, top, tz1);
  for (const [lx, lz] of [[tx0 + 0.10, tz0 + 0.10], [tx1 - 0.18, tz0 + 0.10], [tx0 + 0.10, tz1 - 0.18], [tx1 - 0.18, tz1 - 0.18]] as const)
    box(woodDark, lx, 0, lz, lx + 0.08, top - 0.12, lz + 0.08);
  // laptop: keyboard base, upright lid and its lit screen
  box(navy, 1.62, top, -2.98, 2.30, top + 0.06, -2.44);
  box(navy, 1.62, top + 0.06, -3.05, 2.30, top + 0.66, -2.98);
  // colored prototype cubes and a small mug on the table
  box(yellow, 1.36, top, -2.90, 1.56, top + 0.20, -2.70);
  box(purple, 1.40, top + 0.20, -2.86, 1.56, top + 0.38, -2.70);
  box(coral, 1.36, top, -2.64, 1.54, top + 0.18, -2.46);

  RB.build(b, st);

  // painted signs (canvas textures): studio sign above the door and the laptop screen
  const sign = RB.mat("emp-sign", { map: RB.paint.ctex("emp-idea-lab", 768, 224, (g) => {
    g.fillStyle = "#ff6b6b"; g.beginPath(); g.roundRect(8, 8, 752, 208, 44); g.fill();
    g.lineWidth = 12; g.strokeStyle = "#fff8e8"; g.beginPath(); g.roundRect(8, 8, 752, 208, 44); g.stroke();
    g.fillStyle = "#fff8e8"; g.font = "900 126px Arial, Helvetica, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("IDEA LAB", 384, 118);
  }) });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 1.15), sign);
  signMesh.position.set(0, 3.54, F + 0.16);
  st.add(signMesh);

  const screen = RB.mat("emp-screen", { map: RB.paint.ctex("emp-laptop-screen", 512, 420, (g) => {
    g.fillStyle = "#15213d"; g.fillRect(0, 0, 512, 420);
    g.fillStyle = "#26365f"; g.fillRect(0, 0, 512, 48);
    for (const [x, c] of [[24, "#ff6b6b"], [55, "#ffd166"], [86, "#56d487"]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x, 24, 9, 0, Math.PI * 2); g.fill(); }
    const lines: [number, string, number][] = [[110, "#5eead4", 190], [145, "#ffd166", 280], [180, "#8fd6ff", 140], [215, "#ff8fa3", 230], [250, "#56d487", 300], [285, "#c4b5fd", 170], [320, "#8fd6ff", 250], [355, "#ffd166", 120]];
    lines.forEach(([y, c, w], i) => { g.fillStyle = "#2a3a68"; g.fillRect(40, y - 5, 70, 14); g.fillStyle = c; g.fillRect(130, y - 5, w, 14); if (i % 3 === 2) g.fillStyle = "#e2e8f0", g.fillRect(130 + w + 14, y - 5, 60, 14); });
    g.fillStyle = "#56d487"; g.beginPath(); g.arc(452, 360, 28, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#15213d"; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(438, 360); g.lineTo(448, 371); g.lineTo(468, 348); g.stroke();
  }) });
  const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.52), screen);
  scrMesh.position.set(1.96, top + 0.37, -2.965);
  st.add(scrMesh);

  return st;
};

import * as THREE from "three";
import { COLORS as C } from "../../art/tokens";
import { TEAMS } from "../../sim";
import { Kit, ball, box, cyl, ring, type Baked } from "./kit";

/** Where things are, shared by the room, the characters and movement. */
export const ROOM = { halfWidth: 5, halfDepth: 4 } as const;
export const TELLY = { x: 0.75, y: 2.43, z: -3.72, width: 3.84, height: 2.16 } as const;
export const TABLES = [
  { x: 0.8, z: 0.2 },
  { x: 3.25, z: 1.35 },
] as const;
export const BAR_STOOLS = [
  { x: -1.95, z: -1.3 },
  { x: -1.95, z: 0.2 },
  { x: -1.95, z: 1.7 },
] as const;
export const TABLE_STOOLS = [
  { x: 1.7, z: -0.35 },
  { x: 2.35, z: 2.0 },
  { x: 4.15, z: 0.75 },
] as const;
export interface Seat {
  readonly x: number;
  readonly z: number;
  /** Height of the seat's top. */
  readonly y: number;
}
export const SEATS: readonly Seat[] = [
  ...BAR_STOOLS.map((s) => ({ ...s, y: 0.66 })),
  ...TABLE_STOOLS.map((s) => ({ ...s, y: 0.54 })),
];
export const LAMPS = [
  { x: -3.1, z: -1 },
  { x: -3.1, z: 1.6 },
  { x: TABLES[0].x, z: TABLES[0].z },
  { x: TABLES[1].x, z: TABLES[1].z },
] as const;
export const LAMP_HEIGHT = 3.15;

/** The floor only receives shadows, so it is baked apart from the rest. */
export function bakeFloor(): Baked {
  const kit = new Kit();
  kit.add(box(10.5, 0.5, 8.5, 0.15), C.plankGap, 0, -0.31, 0);
  const tones = [C.plankMid, C.plankDark, C.plankLight];
  const rows = 14;
  const width = 10 / rows;
  let n = 0;
  for (let row = 0; row < rows; row++) {
    let z = -4;
    let length = 1 + ((row * 37) % 13) / 10;
    while (z < 4) {
      const l = Math.min(length, 4 - z);
      const tone = tones[(row * 5 + n * 7) % 3]!;
      kit.add(box(width - 0.035, 0.12, Math.max(l - 0.035, 0.05), 0.03), tone, -5 + width * (row + 0.5), 0, z + l / 2);
      n += 1;
      z += l;
      length = 2.2 + ((n * 31) % 9) / 10;
    }
  }
  const rug: [number, string, number][] = [
    [2.35, C.stoolRed, 0.075],
    [2.1, C.foam, 0.08],
    [1.98, C.pubGreen, 0.085],
    [0.9, C.leaf, 0.088],
  ];
  rug.forEach(([r, colour, y], i) => kit.add(cyl(r, r, 0.04 + i * 0.005, 56), colour, 1.9, y, 0.9));
  return kit.bake();
}

function addWalls(kit: Kit) {
  kit.add(box(10.5, 3.7, 0.3, 0.08), C.wallCream, 0, 1.85, -4.12);
  kit.add(box(0.3, 3.7, 8.5, 0.08), C.wallCream, -5.12, 1.85, 0);
  kit.add(box(10.6, 0.2, 0.46, 0.08), C.wallCap, 0, 3.75, -4.12);
  kit.add(box(0.46, 0.2, 8.6, 0.08), C.wallCap, -5.12, 3.75, 0);
  kit.add(box(10, 1.15, 0.12, 0.04), C.pubGreenDark, 0, 0.6, -3.95);
  kit.add(box(0.12, 1.15, 8, 0.04), C.pubGreenDark, -4.95, 0.6, 0);
  for (let i = 0; i < 10; i++) kit.add(box(0.8, 0.75, 0.08, 0.05), C.pubGreen, -4.5 + i, 0.65, -3.88);
  kit.add(box(10, 0.13, 0.22, 0.05), C.timber, 0, 1.2, -3.92);
  kit.add(box(0.22, 0.13, 8, 0.05), C.timber, -4.92, 1.2, 0);
  kit.add(box(10, 0.2, 0.18, 0.05), C.timberDark, 0, 0.13, -3.9);
  // window frame
  kit.add(box(1.6, 1.9, 0.16, 0.08), C.honey, -2.75, 2.5, -3.92, { outline: true });
  kit.add(box(0.07, 1.62, 0.06, 0.02), C.honey, -2.75, 2.5, -3.8);
  kit.add(box(1.32, 0.07, 0.06, 0.02), C.honey, -2.75, 2.5, -3.8);
  // telly surround and sign board
  kit.add(box(TELLY.width + 0.26, TELLY.height + 0.29, 0.2, 0.1), C.tellyFrame, TELLY.x, TELLY.y, -3.84, { outline: true });
  kit.add(box(0.16, 0.92, 3.5, 0.06), C.timberDark, -4.85, 3.45, 0.3, { outline: true });
  // framed pictures
  for (const [x, y, w, h, colour] of [
    [3.35, 3.05, 0.62, 0.5, C.blobApricot],
    [4.2, 3.0, 0.7, 0.6, C.skyline],
  ] as const) {
    kit.add(box(w, h, 0.1, 0.04), C.tapBrass, x, y, -3.92, { outline: true });
    kit.add(box(w - 0.16, h - 0.16, 0.04, 0.02), colour, x, y, -3.85);
    kit.add(ball(0.1), C.foam, x, y, -3.84, { scale: [1, 1, 0.3] });
  }
}

export function addPint(kit: Kit, x: number, y: number, z: number) {
  kit.add(cyl(0.095, 0.075, 0.24, 16), C.stoutBrown, x, y + 0.12, z, { outline: true });
  kit.add(cyl(0.1, 0.1, 0.07, 16), C.foam, x, y + 0.265, z);
}

function addStool(kit: Kit, x: number, z: number, height: number, colour: string) {
  kit.add(cyl(0.27, 0.27, 0.14), colour, x, height, z, { outline: true });
  kit.add(cyl(0.055, 0.055, height, 12), C.tapBrass, x, height / 2, z);
  kit.add(cyl(0.2, 0.23, 0.06, 24), C.timberDark, x, 0.1, z);
}

function addBar(kit: Kit) {
  // back bar on the left wall
  for (const y of [1.55, 2.25]) kit.add(box(0.5, 0.1, 4.6, 0.04), C.timber, -4.68, y, 0.3);
  for (const z of [-2, 0.3, 2.6]) kit.add(box(0.5, 1.6, 0.12, 0.04), C.timberDark, -4.68, 2, z);
  kit.add(box(0.62, 0.18, 4.95, 0.06), C.honey, -4.66, 2.88, 0.3);
  const bottles = [C.pubGreen, C.blobApricot, C.tapBrass, C.stoolRed, C.skyline, C.machinePurple];
  for (let shelf = 0; shelf < 2; shelf++) {
    for (let i = 0; i < 14; i++) {
      const z = -1.75 + i * 0.315 + shelf * 0.05;
      if (Math.abs(z - 0.3) < 0.1) continue;
      const y = shelf ? 2.3 : 1.6;
      const colour = bottles[(i * 5 + shelf * 2) % bottles.length]!;
      kit.add(cyl(0.085, 0.095, 0.32, 12), colour, -4.62, y + 0.16, z);
      kit.add(cyl(0.034, 0.045, 0.14, 8), colour, -4.62, y + 0.38, z);
      kit.add(box(0.02, 0.12, 0.12, 0.008), C.foam, -4.53, y + 0.15, z);
    }
  }
  // counter
  kit.add(box(0.85, 1.05, 5.1, 0.1), C.timber, -3.1, 0.55, 0.3, { outline: true });
  for (let i = 0; i < 5; i++) kit.add(box(0.08, 0.68, 0.8, 0.05), C.honey, -2.66, 0.58, -1.7 + i);
  kit.add(box(1.15, 0.16, 5.4, 0.08), C.honey, -3.1, 1.14, 0.3, { outline: true });
  kit.add(cyl(0.05, 0.05, 5, 12), C.tapBrass, -2.5, 0.28, 0.3, { rotate: [Math.PI / 2, 0, 0] });
  // taps
  kit.add(box(0.24, 0.14, 1.15, 0.06), C.tapBrass, -3.25, 1.75, 1.35, { outline: true });
  for (const z of [0.98, 1.72]) kit.add(cyl(0.05, 0.05, 0.6, 12), C.tapBrass, -3.25, 1.46, z);
  [C.stoolRed, C.foam, C.pubGreen].forEach((colour, i) => {
    kit.add(cyl(0.05, 0.035, 0.34, 12), colour, -3.2, 1.98, 1 + i * 0.35, { outline: true });
    kit.add(cyl(0.025, 0.025, 0.16, 8), C.tapBrass, -3.08, 1.63, 1 + i * 0.35);
  });
  addPint(kit, -2.85, 1.22, 0.1);
  addPint(kit, -2.8, 1.22, 2.3);
  addPint(kit, -3.05, 1.22, 2.55);
  for (const s of BAR_STOOLS) addStool(kit, s.x, s.z, 0.62, C.stoolRed);
}

function addSeating(kit: Kit) {
  for (const { x, z } of TABLES) {
    kit.add(cyl(0.72, 0.72, 0.13, 40), C.honey, x, 0.78, z, { outline: true });
    kit.add(cyl(0.6, 0.6, 0.02, 40), C.plankLight, x, 0.85, z);
    kit.add(cyl(0.1, 0.14, 0.7, 16), C.timberDark, x, 0.4, z);
    kit.add(cyl(0.36, 0.4, 0.09), C.timberDark, x, 0.13, z);
  }
  addPint(kit, 0.6, 0.86, 0.35);
  addPint(kit, 1.05, 0.86, 0);
  addPint(kit, 3.1, 0.86, 1.55);
  kit.add(cyl(0.2, 0.2, 0.03, 20), C.foam, 3.5, 0.87, 1.15);
  kit.add(ball(0.13), C.blobApricot, 3.5, 0.9, 1.15, { scale: [1, 0.5, 1] });
  for (const s of TABLE_STOOLS) addStool(kit, s.x, s.z, 0.5, C.pubGreenDark);
}

function addCorner(kit: Kit) {
  // casino machine, "coming soon"
  const x = 4.35;
  const z = -3.2;
  kit.add(box(0.95, 2.05, 0.8, 0.16), C.machinePurple, x, 1.05, z, { outline: true });
  kit.add(box(0.72, 0.6, 0.08, 0.05), C.arcade, x, 1.4, z + 0.4);
  for (const dx of [-0.2, 0, 0.2]) kit.add(box(0.16, 0.36, 0.05, 0.03), C.foam, x + dx, 1.4, z + 0.45);
  kit.add(box(0.8, 0.12, 0.3, 0.05), C.brassGold, x, 0.92, z + 0.45, { outline: true });
  kit.add(ball(0.1), C.stoolRed, x + 0.62, 1.5, z + 0.1, { outline: true });
  kit.add(cyl(0.03, 0.03, 0.5, 8), C.tapBrass, x + 0.62, 1.22, z + 0.1);
  kit.add(box(0.85, 0.26, 0.2, 0.08), C.brassGold, x, 2.16, z + 0.2, { outline: true });
  // plant
  kit.add(cyl(0.3, 0.22, 0.46, 20), C.stoolRed, -1.45, 0.3, -3.4, { outline: true });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    kit.add(ball(0.2), i % 2 ? C.pubGreen : C.leaf, -1.45 + Math.cos(a) * 0.24, 0.75 + (i % 4) * 0.15, -3.4 + Math.sin(a) * 0.2, { scale: [1, 1.25, 1] });
  }
  // club bunting along the front edge of the left wall cap
  TEAMS.forEach((team, i) => {
    kit.add(new THREE.ConeGeometry(0.13, 0.28, 3), team.colour, -4.86, 3.5, 2.35 + i * 0.13, { rotate: [Math.PI, 0, 0], scale: [0.25, 1, 0.45] });
  });
}

export function bakeRoom(): Baked {
  const kit = new Kit();
  addWalls(kit);
  addBar(kit);
  addSeating(kit);
  addCorner(kit);
  return kit.bake();
}

export function bakeLamps(): Baked {
  const kit = new Kit();
  for (const { x, z } of LAMPS) {
    kit.add(cyl(0.018, 0.018, 1.5, 6), C.ink, x, LAMP_HEIGHT + 0.95, z);
    kit.add(cyl(0.04, 0.4, 0.32, 28), C.pubGreenDark, x, LAMP_HEIGHT + 0.1, z, { outline: true });
    kit.add(ball(0.13), C.foam, x, LAMP_HEIGHT - 0.08, z);
  }
  return kit.bake();
}

export function bakePlayerRing(): Baked {
  return new Kit().add(ring(0.52, 0.035), C.brassGold, 0, 0.09, 0, { rotate: [Math.PI / 2, 0, 0] }).bake();
}

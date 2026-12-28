import type * as THREE from "three";
import { COLORS as C } from "../../art/tokens";
import { Kit, ball, box, cyl, ring } from "./kit";

/** Where things are, shared by the room, the people and movement. Metres. */
export const ROOM = { halfWidth: 5, halfDepth: 4, height: 3.35 } as const;
export const TELLY = { x: 1, y: 2.18, z: -3.878, width: 3.36, height: 1.89 } as const;
export const TABLES = [
  { x: 1.35, z: 0.75, r: 0.46 },
  { x: 3.05, z: 1.75, r: 0.46 },
  { x: 1.4, z: -2.55, r: 0.4 },
  { x: -0.55, z: 3.05, r: 0.42 },
] as const;

export interface Seat {
  readonly x: number;
  readonly z: number;
  /** Height of the seat's top. */
  readonly y: number;
  /** Which way someone sitting here faces. */
  readonly facing: number;
}
const STOOL_TOP = 0.775;
const CHAIR_TOP = 0.505;
const BAR_STOOLS: readonly Seat[] = [-2.1, -1.1, -0.1, 0.9].map((z) => ({ x: -2.35, z, y: STOOL_TOP, facing: 0.9 }));
const chair = (x: number, z: number, facing: number): Seat => ({ x, z, y: CHAIR_TOP, facing });
/** Taken by Bridie and Fitz. */
export const TAKEN_CHAIRS = [chair(0.75, 0.2, 0.85), chair(3.1, 0.95, 0)] as const;
const FREE_CHAIRS: readonly Seat[] = [
  chair(1.95, 1.25, -2.3),
  chair(2.55, 2.35, 2.4),
  chair(3.75, 1.6, -1.45),
  chair(-1.15, 2.75, 1.1),
  chair(0.05, 3.3, -1.95),
];
/** Everywhere the player can sit. */
export const SEATS: readonly Seat[] = [...BAR_STOOLS, ...FREE_CHAIRS];

export const LAMPS = [
  { x: -3.18, y: 2.45, z: -1.6 },
  { x: -3.18, y: 2.45, z: 1 },
  { x: 1.35, y: 2.3, z: 0.75 },
  { x: 3.05, y: 2.3, z: 1.75 },
] as const;

/** The floor only receives shadows, so it is baked apart from the rest. */
export function bakeFloor(): THREE.BufferGeometry {
  const kit = new Kit();
  kit.add(box(11.1, 0.42, 9.1, 0.04), C.barWoodDark, 0, -0.35, 0, { gloss: 0.4 });
  kit.add(box(10.6, 0.16, 8.6, 0.03), C.barWood, 0, -0.1, 0);
  const tones = [C.floorMid, C.floorLight, C.floorDark];
  const rows = 30;
  const width = 10 / rows;
  let n = 0;
  for (let row = 0; row < rows; row++) {
    let z = -4;
    let length = 0.7 + ((row * 37) % 13) / 8;
    while (z < 4) {
      const l = Math.min(length, 4 - z);
      kit.add(box(width - 0.01, 0.04, Math.max(l - 0.01, 0.02)), tones[(row * 5 + n * 7) % 3]!, -5 + width * (row + 0.5), 0, z + l / 2, { gloss: 0.15 });
      n += 1;
      z += l;
      length = 1.7 + ((n * 31) % 9) / 8;
    }
  }
  const rug: [number, number, string][] = [
    [3.7, 2.9, C.oxblood],
    [3.5, 2.7, C.smokeWall],
    [3.42, 2.62, C.oxblood],
    [2.9, 2.1, C.panelGreenDark],
    [2.8, 2.0, C.oxblood],
  ];
  rug.forEach(([w, d, colour], i) => kit.add(box(w, 0.012, d), colour, 2.1, 0.026 + i * 0.004, 1.2));
  return kit.bake();
}

function addWalls(kit: Kit) {
  const h = ROOM.height;
  kit.add(box(10.3, h, 0.16), C.smokeWall, 0, h / 2, -4.09);
  kit.add(box(0.16, h, 8.3), C.smokeWall, -5.09, h / 2, 0);
  kit.add(box(10.4, 0.06, 0.2), C.barWood, 0, h + 0.03, -4.09);
  kit.add(box(0.2, 0.06, 8.4), C.barWood, -5.09, h + 0.03, 0);
  kit.add(box(10, 0.09, 0.08), C.smokeCap, 0, h - 0.06, -3.98);
  kit.add(box(0.08, 0.09, 8), C.smokeCap, -4.98, h - 0.06, 0);
  kit.add(box(10, 1.1, 0.05), C.panelGreenDark, 0, 0.57, -3.99);
  kit.add(box(0.05, 1.1, 8), C.panelGreenDark, -4.99, 0.57, 0);
  for (let i = 0; i < 14; i++) kit.add(box(0.6, 0.78, 0.03, 0.012), C.panelGreen, -4.62 + i * 0.71, 0.6, -3.955);
  for (let i = 0; i < 11; i++) kit.add(box(0.03, 0.78, 0.6, 0.012), C.panelGreen, -4.955, 0.6, -3.6 + i * 0.71);
  for (const [y, t] of [[1.14, 0.05], [0.08, 0.13]] as const) {
    kit.add(box(10, t, 0.09), C.barWood, 0, y, -3.96, { gloss: 0.3 });
    kit.add(box(0.09, t, 8), C.barWood, -4.96, y, 0, { gloss: 0.3 });
  }
  // telly surround
  kit.add(box(TELLY.width + 0.14, TELLY.height + 0.17, 0.09, 0.02), C.stoutBlack, TELLY.x, TELLY.y, -3.93, { gloss: 0.4 });
  // window
  kit.add(box(1.32, 1.9, 0.08), C.barWood, -2.6, 2.2, -3.98);
  kit.add(box(0.03, 1.74, 0.03), C.barWood, -2.6, 2.2, -3.92);
  for (const y of [1.75, 2.5]) kit.add(box(1.16, 0.03, 0.03), C.barWood, -2.6, y, -3.92);
  kit.add(box(1.45, 0.05, 0.2), C.barWood, -2.6, 1.25, -3.9);
  // pictures: a print, a crooked team photo gone yellow, a boat
  const frame = (x: number, y: number, w: number, hh: number, tilt: number, colour: string) => {
    kit.add(box(w, hh, 0.035), C.barWoodDark, x, y, -3.985, { rotate: [0, 0, tilt], gloss: 0.3 });
    kit.add(box(w - 0.08, hh - 0.08, 0.01), colour, x, y, -3.963, { rotate: [0, 0, tilt] });
  };
  frame(3.25, 2.72, 0.5, 0.62, 0, C.foam);
  kit.add(cyl(0.12, 0.12, 0.01), C.oxblood, 3.25, 2.77, -3.954, { rotate: [Math.PI / 2, 0, 0] });
  kit.add(box(0.42, 0.18, 0.01), C.panelGreenDark, 3.25, 2.52, -3.954);
  frame(3.92, 2.6, 0.62, 0.44, -0.1, C.smokeCap);
  for (let i = 0; i < 6; i++) {
    const x = 3.92 - 0.2 + i * 0.08;
    const y = 2.58 - (i - 2.5) * 0.008;
    kit.add(box(0.055, 0.14, 0.008), C.tweed, x, y - 0.04, -3.952);
    kit.add(ball(0.024), C.skinSallow, x, y + 0.06, -3.952, { scale: [1, 1.1, 0.4] });
  }
  frame(3.35, 1.95, 0.62, 0.42, 0.02, C.coatSlate);
  // dartboard
  for (const [r, colour, t] of [[0.24, C.stoutBlack, 0.04], [0.2, C.foam, 0.046], [0.15, C.panelGreenDark, 0.05], [0.09, C.oxblood, 0.054], [0.03, C.foam, 0.058]] as const)
    kit.add(cyl(r, r, t, 32), colour, -4.96, 2.05, 3.1, { rotate: [0, 0, Math.PI / 2] });
}

export function addPint(kit: Kit, x: number, y: number, z: number, left = 1) {
  kit.add(cyl(0.046, 0.035, 0.15, 14), C.stoutBlack, x, y + 0.075, z, { gloss: 0.8 });
  if (left > 0) kit.add(cyl(0.047, 0.046, 0.03, 14), C.foam, x, y + 0.165, z);
}

function addBar(kit: Kit) {
  const wood = { gloss: 0.3 };
  // back bar
  kit.add(box(0.45, 0.95, 4.9), C.barWood, -4.72, 0.5, -0.3, wood);
  kit.add(box(0.5, 0.05, 5), C.barWoodDark, -4.7, 1, -0.3, { gloss: 0.6 });
  kit.add(box(0.03, 1.75, 4.7), C.barWoodDark, -4.94, 2, -0.3);
  kit.add(box(0.02, 1.4, 1.5), C.coatSlate, -4.915, 2, -0.3, { gloss: 0.8 });
  for (const y of [1.45, 1.95, 2.45]) for (const z of [-1.85, 1.25]) kit.add(box(0.26, 0.035, 1.45), C.barWood, -4.8, y, z, wood);
  for (const z of [-2.62, -1.08, 0.48, 2.02]) kit.add(box(0.3, 1.85, 0.07), C.barWood, -4.8, 1.98, z, wood);
  kit.add(box(0.38, 0.12, 4.95), C.barWood, -4.78, 2.94, -0.3, wood);
  kit.add(box(0.05, 0.52, 2.5), C.barWoodDark, -4.75, 3.2, -0.3, wood);
  const bottles = [C.bottleGreen, C.bottleAmber, C.smokeCap, C.bottleRed, C.bottleGreen, C.bottleAmber];
  for (let shelf = 0; shelf < 3; shelf++)
    for (const [side, middle] of [-1.85, 1.25].entries())
      for (let i = 0; i < 10; i++) {
        const k = i * 5 + shelf * 2 + side * 3;
        if (k % 11 === 7) continue; // gaps where someone took one
        const z = middle - 0.6 + i * 0.133;
        const y = 1.47 + shelf * 0.5;
        const h = 0.2 + ((i * 7 + shelf) % 4) * 0.022;
        const colour = bottles[k % 6]!;
        kit.add(cyl(0.038, 0.04, h, 10), colour, -4.8, y + h / 2, z, { gloss: 0.8 });
        kit.add(cyl(0.013, 0.018, 0.09, 8), colour, -4.8, y + h + 0.04, z, { gloss: 0.8 });
        kit.add(cyl(0.041, 0.041, 0.07, 10), C.foam, -4.8, y + h * 0.42, z);
      }
  // counter
  kit.add(box(0.6, 1.02, 5), C.barWood, -3.2, 0.53, -0.3, wood);
  for (let i = 0; i < 7; i++) kit.add(box(0.025, 0.7, 0.58, 0.01), C.barWoodDark, -2.89, 0.56, -2.43 + i * 0.71, wood);
  kit.add(box(0.8, 0.06, 5.2, 0.02), C.barWood, -3.18, 1.08, -0.3, { gloss: 0.75 });
  kit.add(cyl(0.022, 0.022, 5, 10), C.brassGold, -2.72, 0.2, -0.3, { rotate: [Math.PI / 2, 0, 0], gloss: 1 });
  // ring marks, a bar towel, taps
  for (const [x, z] of [[-2.95, 0.05], [-3.05, 0.14], [-2.92, -1.3], [-3.2, 1.9], [-3.02, -2.3]] as const)
    kit.add(ring(0.045, 0.005, Math.PI * 2, 20), C.stoutBlack, x, 1.111, z, { rotate: [Math.PI / 2, 0, 0], scale: [1, 1, 0.3] });
  kit.add(box(0.26, 0.012, 0.6), C.oxblood, -3.02, 1.115, 0.7);
  kit.add(box(0.262, 0.013, 0.09), C.foam, -3.02, 1.115, 0.52);
  kit.add(box(0.09, 0.07, 0.62, 0.02), C.brassGold, -3.28, 1.46, 0.7, { gloss: 1 });
  for (const z of [0.5, 0.9]) kit.add(cyl(0.025, 0.03, 0.36, 12), C.brassGold, -3.28, 1.27, z, { gloss: 1 });
  [C.oxblood, C.stoutBlack, C.panelGreen, C.foam].forEach((colour, i) => {
    kit.add(cyl(0.02, 0.014, 0.2, 10), colour, -3.27, 1.6, 0.47 + i * 0.153, { gloss: 0.5 });
  });
  addPint(kit, -3.0, 1.11, 1.52);
  addPint(kit, -3.1, 1.11, 1.68);
  addPint(kit, -2.96, 1.11, -1.9, 0);
  // stools; the last one has been taped up
  BAR_STOOLS.forEach(({ x, z }, i) => {
    kit.add(cyl(0.185, 0.185, 0.07, 28), C.oxblood, x, 0.74, z, { gloss: 0.35 });
    kit.add(cyl(0.188, 0.188, 0.018, 28), C.brassGold, x, 0.705, z, { gloss: 1 });
    kit.add(cyl(0.026, 0.026, 0.68, 10), C.brassGold, x, 0.36, z, { gloss: 1 });
    kit.add(cyl(0.17, 0.2, 0.03, 28), C.brassGold, x, 0.035, z, { gloss: 1 });
    if (i === 3) {
      kit.add(box(0.36, 0.006, 0.05), C.tweed, x, 0.778, z, { rotate: [0, 0.6, 0] });
      kit.add(box(0.3, 0.006, 0.05), C.tweed, x, 0.782, z, { rotate: [0, -0.7, 0] });
    }
  });
}

function addSeating(kit: Kit) {
  for (const { x, z, r } of TABLES) {
    kit.add(cyl(r, r, 0.045, 36), C.barWood, x, 0.76, z, { gloss: 0.6 });
    kit.add(cyl(r + 0.004, r + 0.004, 0.014, 36), C.brassGold, x, 0.742, z, { gloss: 1 });
    kit.add(cyl(0.032, 0.04, 0.68, 12), C.stoutBlack, x, 0.4, z);
    kit.add(cyl(0.05, 0.24, 0.05, 28), C.stoutBlack, x, 0.055, z);
  }
  for (const [x, z, left] of [[1.25, 0.88, 1], [1.5, 0.6, 0], [2.92, 1.85, 1], [1.32, -2.5, 0], [-0.45, 2.95, 1]] as const) addPint(kit, x, 0.785, z, left);
  kit.add(box(0.2, 0.008, 0.28), C.foam, 3.2, 0.79, 1.6, { rotate: [0, 0.5, 0] });
  for (const { x, z, facing } of [...TAKEN_CHAIRS, ...FREE_CHAIRS]) {
    const cos = Math.cos(facing);
    const sin = Math.sin(facing);
    const at = (lx: number, y: number, lz: number) => [x + lx * cos + lz * sin, y, z - lx * sin + lz * cos] as const;
    const turn = { rotate: [0, facing, 0] as const, gloss: 0.2 };
    kit.add(box(0.4, 0.045, 0.4), C.barWoodDark, ...at(0, 0.46, 0), turn);
    kit.add(box(0.36, 0.035, 0.36, 0.015), C.panelGreen, ...at(0, 0.49, 0), turn);
    for (const i of [-1, 1]) {
      for (const k of [-1, 1]) kit.add(cyl(0.016, 0.013, 0.45, 8), C.barWoodDark, ...at(i * 0.17, 0.23, k * 0.17));
      kit.add(cyl(0.014, 0.016, 0.46, 8), C.barWoodDark, ...at(i * 0.17, 0.69, -0.19));
    }
    kit.add(box(0.4, 0.13, 0.025), C.barWoodDark, ...at(0, 0.86, -0.2), turn);
  }
  // bench under the telly
  kit.add(box(2.9, 0.42, 0.5), C.barWood, 1.4, 0.24, -3.62);
  kit.add(box(2.86, 0.12, 0.52, 0.05), C.panelGreen, 1.4, 0.5, -3.6, { gloss: 0.35 });
  kit.add(box(2.86, 0.5, 0.12, 0.05), C.panelGreen, 1.4, 0.82, -3.86, { gloss: 0.35 });
  // the machine nobody has plugged in
  kit.add(box(0.62, 1.75, 0.55, 0.03), C.barWoodDark, 4.45, 0.9, -3.55, { gloss: 0.3 });
  kit.add(box(0.46, 0.62, 0.02), C.arcade, 4.45, 1.3, -3.27);
  kit.add(box(0.42, 0.58, 0.02), C.screenNavy, 4.45, 1.3, -3.262);
}

export function bakeRoom(): THREE.BufferGeometry {
  const kit = new Kit();
  addWalls(kit);
  addBar(kit);
  addSeating(kit);
  return kit.bake();
}

export function bakeLamps(): THREE.BufferGeometry {
  const kit = new Kit();
  for (const { x, y, z } of LAMPS) {
    kit.add(cyl(0.007, 0.007, ROOM.height - y, 6), C.stoutBlack, x, y + (ROOM.height - y) / 2 + 0.1, z);
    kit.add(cyl(0.05, 0.22, 0.16, 24), C.brassGold, x, y + 0.06, z, { gloss: 1 });
  }
  return kit.bake();
}

export const bakePlayerDisc = () => new Kit().add(cyl(0.3, 0.32, 0.035, 40), C.brassGold, 0, 0.018, 0, { gloss: 1 }).bake();

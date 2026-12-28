import * as THREE from "three";
import { COLORS as C } from "../../art/tokens";
import { Kit, ball, box, cyl, ring, type Vec3 } from "./kit";
import { addPint } from "./roomGeometry";

export type Look = "player" | "mossy" | "deco" | "bridie" | "fitz";
export type Pose = "stand" | "bar" | "hip" | "sit";

interface Build {
  skin: string;
  top: string;
  legs: string;
  hair: string;
  /** Overall height, 1 is about 1.75m. */
  size: number;
  /** Width of the shoulders and of the belly, 1 is average. */
  shoulders: number;
  belly: number;
  nose: number;
  /** How far the head hangs forward. */
  stoop: number;
  /** Outer end of each brow against the inner: up is stern, down is worried. */
  brow: number;
  coat?: boolean;
}

const BUILDS: Record<Look, Build> = {
  player: { skin: C.skinPlayer, top: C.coatRust, legs: C.tweed, hair: C.hairDark, size: 1, shoulders: 1, belly: 0.95, nose: 0.85, stoop: 0.02, brow: -0.012 },
  mossy: { skin: C.skinRuddy, top: C.shirtLinen, legs: C.stoutBlack, hair: C.hairWhite, size: 1, shoulders: 1.2, belly: 1.45, nose: 1.35, stoop: 0.05, brow: 0.02 },
  deco: { skin: C.skinOlive, top: C.coatSlate, legs: C.stoutBlack, hair: C.hairDark, size: 1.02, shoulders: 1.32, belly: 1.3, nose: 1.1, stoop: 0.02, brow: 0.035 },
  bridie: { skin: C.skinPale, top: C.coatCamel, legs: C.tweed, hair: C.hairWhite, size: 0.88, shoulders: 0.95, belly: 1.2, nose: 1.1, stoop: 0.07, brow: 0.015 },
  fitz: { skin: C.skinSallow, top: C.coatOlive, legs: C.tweed, hair: C.hairSandy, size: 1.08, shoulders: 0.88, belly: 0.88, nose: 1.4, stoop: 0.11, brow: -0.04, coat: true },
};

const lathe = (points: readonly (readonly [number, number])[], start = 0, sweep = Math.PI * 2) =>
  new THREE.LatheGeometry(
    new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(18).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y)),
    24,
    start,
    sweep,
  );

function addHead(kit: Kit, look: Look, b: Build, y: number, z: number) {
  const at = (x: number, dy: number, dz: number): Vec3 => [x, y + dy, z + dz];
  const long = look === "fitz" ? 1.12 : 1;
  kit.add(ball(0.15), b.skin, ...at(0, 0, 0), { scale: [0.92, 1.12 * long, 0.98] });
  // jowls, chin, cheekbones
  for (const s of [-1, 1]) {
    kit.add(ball(0.068), b.skin, ...at(s * 0.075, -0.085 * long, 0.05), { scale: [1, 1, 0.95] });
    kit.add(ball(0.04), C.noseRed, ...at(s * 0.085, -0.03, 0.105), { scale: [1, 0.75, 0.6] });
    kit.add(ball(0.042), C.noseRed, ...at(s * 0.142, -0.01, -0.005), { scale: [0.45, 1.25, 0.85] });
    // sunken eyes under a heavy lid
    kit.add(ball(0.027), C.foam, ...at(s * 0.055, 0.025, 0.125));
    kit.add(ball(0.013), C.ink, ...at(s * 0.055, 0.02, 0.149));
    kit.add(ball(0.031), b.skin, ...at(s * 0.055, 0.042, 0.122), { scale: [1.1, 0.75, 1] });
    kit.limb(at(s * 0.02, 0.07 - b.brow / 2, 0.143), at(s * 0.1, 0.075 + b.brow, 0.118), look === "player" ? 0.01 : 0.017, look === "player" ? 0.008 : 0.012, b.hair);
  }
  kit.add(ball(0.055), b.skin, ...at(0, -0.15 * long, 0.07));
  // a nose that has been in the way once or twice
  kit.limb(at(0, 0.045, 0.135), at(0.012, -0.015, 0.165 + 0.02 * b.nose), 0.02, 0.026 * b.nose, b.skin);
  kit.add(ball(0.042 * b.nose), C.noseRed, ...at(0.01, -0.035, 0.17 + 0.022 * b.nose), { scale: [1, 0.9, 1] });

  switch (look) {
    case "mossy":
      for (const s of [-1, 1]) kit.limb(at(s * 0.012, -0.072, 0.18), at(s * 0.115, -0.125, 0.12), 0.034, 0.014, C.hairWhite);
      for (const s of [-1, 1]) kit.add(ball(0.055), C.hairWhite, ...at(s * 0.12, 0.03, -0.045), { scale: [0.6, 1.2, 1.2] });
      kit.add(ball(0.175), C.tweed, ...at(0, 0.125, -0.015), { scale: [1.06, 0.4, 1.12] });
      kit.add(box(0.21, 0.02, 0.12, 0.009), C.tweed, ...at(0, 0.1, 0.17), { rotate: [0.2, 0, 0] });
      break;
    case "deco":
      kit.add(ball(0.155), b.hair, ...at(0, 0.055, -0.03), { scale: [0.98, 0.95, 0.98] });
      kit.add(ball(0.075), b.hair, ...at(0.01, 0.175, 0.055), { scale: [1.2, 0.65, 1] });
      kit.add(ball(0.135), b.hair, ...at(0, -0.145, 0.055), { scale: [1.05, 0.95, 0.85] });
      kit.add(ball(0.075), b.hair, ...at(0, -0.075, 0.115), { scale: [1.35, 0.5, 0.75] });
      break;
    case "bridie":
      kit.add(ball(0.158), b.hair, ...at(0, 0.05, -0.035), { scale: [1, 1.02, 1] });
      kit.add(ball(0.075), b.hair, ...at(0.01, 0.2, -0.05));
      for (const s of [-1, 1]) kit.add(ring(0.042, 0.007, Math.PI * 2, 18), C.brassGold, ...at(s * 0.056, 0.02, 0.158), { gloss: 1 });
      kit.add(ring(0.032, 0.008, Math.PI, 10), C.oxblood, ...at(0, -0.12, 0.135));
      break;
    case "fitz":
      kit.add(ball(0.158), C.hatPurple, ...at(0, 0.115, -0.015), { scale: [0.98, 0.85, 1.02] });
      kit.add(cyl(0.155, 0.158, 0.065, 24), C.foam, ...at(0, 0.108, -0.01), { scale: [0.96, 1, 1.02] });
      kit.limb(at(-0.03, -0.12, 0.14), at(0.035, -0.112, 0.14), 0.01, 0.007, C.oxblood);
      break;
    case "player":
      kit.add(ball(0.156), b.hair, ...at(0, 0.055, -0.03), { scale: [0.97, 0.98, 0.98] });
      kit.limb(at(-0.03, -0.112, 0.138), at(0.03, -0.112, 0.138), 0.009, 0.009, C.oxblood);
      break;
  }
}

/** One person, facing +z with their feet on y = 0. */
export function bakePerson(look: Look, pose: Pose, { scarf, seat = 0.5 }: { scarf?: string; seat?: number } = {}): THREE.BufferGeometry {
  const b = BUILDS[look];
  const kit = new Kit();
  const sitting = pose === "sit";
  const hip = sitting ? seat / b.size + 0.09 : 0.86;
  const shoulder = hip + 0.52;
  const w = b.shoulders;

  for (const s of [-1, 1]) {
    if (sitting) {
      const foot = Math.max(0.09, hip - 0.5);
      kit.limb([s * 0.1, hip, 0], [s * 0.14, hip + 0.01, 0.38], 0.1, 0.07, b.legs);
      kit.limb([s * 0.14, hip + 0.01, 0.38], [s * 0.12, foot, 0.34], 0.068, 0.05, b.legs);
      kit.add(box(0.11, 0.08, 0.26, 0.035), C.stoutBlack, s * 0.12, foot - 0.04, 0.4);
    } else {
      kit.limb([s * 0.1, hip, 0], [s * 0.115, 0.46, 0.03], 0.105, 0.072, b.legs);
      kit.limb([s * 0.115, 0.46, 0.03], [s * 0.12, 0.1, -0.02], 0.07, 0.052, b.legs);
      kit.add(box(0.115, 0.09, 0.27, 0.035), C.stoutBlack, s * 0.13, 0.05, 0.045);
    }
  }

  // torso: one sagging lathe, belly forward
  const long = b.coat && !sitting;
  const hem: [number, number][] = long ? [[0.27, -0.42], [0.24, -0.2]] : [[0.19, -0.09]];
  const torso = lathe([...hem, [0.2 * b.belly, 0.04], [0.205 * b.belly, 0.16], [0.19 * (b.belly + w) * 0.5, 0.3], [0.2 * w, 0.42], [0.16 * w, 0.5], [0.07, 0.56]]);
  kit.add(torso, b.top, 0, hip, 0.02, { scale: [1.05, 1, 0.82] });
  if (look === "mossy") {
    const apron = (points: [number, number][], half: number) =>
      kit.add(lathe(points, -half, half * 2), C.panelGreen, 0, hip, 0.02, { scale: [1.06, 1, 0.85] });
    apron([[0.27, -0.46], [0.285, -0.2], [0.302, 0.08], [0.298, 0.18]], 1.1);
    apron([[0.298, 0.16], [0.262, 0.3], [0.246, 0.4]], 0.6);
  } else {
    kit.add(box(0.014, long ? 0.8 : 0.42, 0.012), C.stoutBlack, 0.01, hip + (long ? 0.0 : 0.16), 0.02 + 0.17 * b.belly, { rotate: [long ? -0.05 : 0.03, 0, 0] });
  }

  // arms
  const y = shoulder;
  const relaxed = (s: number): [Vec3, Vec3] => [[s * 0.29 * w, y - 0.33, -0.01], [s * 0.26 * w, y - 0.56, 0.1]];
  const onHip = (s: number): [Vec3, Vec3] => [[s * 0.42 * w, y - 0.28, -0.05], [s * 0.23 * w, y - 0.43, 0.1]];
  const holding = (s: number): [Vec3, Vec3] => [[s * 0.31 * w, y - 0.29, 0.06], [s * 0.17, y - 0.25, 0.33]];
  const onTable = (s: number): [Vec3, Vec3] => [[s * 0.3 * w, y - 0.28, 0.12], [s * 0.13, y - 0.27, 0.38]];
  const onCounter = (s: number): [Vec3, Vec3] => [[s * 0.38 * w, y - 0.24, 0.16], [s * 0.3 * w, y - 0.32, 0.42]];
  const arms: Record<Pose, [[Vec3, Vec3], [Vec3, Vec3]]> = {
    stand: [relaxed(-1), relaxed(1)],
    hip: [onHip(-1), holding(1)],
    sit: [onTable(-1), onTable(1)],
    bar: [onCounter(-1), onCounter(1)],
  };
  arms[pose].forEach(([elbow, hand], i) => {
    const s = i ? 1 : -1;
    kit.limb([s * 0.185 * w, y - 0.09, 0], elbow, 0.078, 0.062, b.top);
    kit.limb(elbow, hand, 0.056, 0.044, look === "mossy" ? b.skin : b.top);
    kit.add(ball(0.058), b.skin, ...hand, { scale: [0.95, 0.85, 1.1] });
  });
  if (pose === "hip") addPint(kit, 0.17, y - 0.28, 0.37);

  kit.limb([0, y - 0.02, 0], [0, y + 0.09, b.stoop], 0.075, 0.068, b.skin);
  addHead(kit, look, b, y + 0.235, 0.03 + b.stoop);

  if (scarf) {
    for (let i = 0; i < 12; i++)
      kit.add(ring(0.105, 0.045, Math.PI / 6 + 0.02, 5), i % 2 ? scarf : C.foam, 0, y + 0.045, 0.015 + b.stoop / 2, { rotate: [Math.PI / 2 + 0.15, 0, (i * Math.PI) / 6] });
    for (let i = 0; i < 7; i++) kit.add(box(0.085, 0.056, 0.03, 0.006), i % 2 ? C.foam : scarf, 0.07, y - 0.03 - i * 0.052, 0.185 * Math.max(1, b.belly * 0.95) + Math.min(i, 3) * 0.008);
  }

  const baked = kit.bake();
  baked.scale(b.size, b.size, b.size);
  return baked;
}

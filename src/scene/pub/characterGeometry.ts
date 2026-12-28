import * as THREE from "three";
import { COLORS as C } from "../../art/tokens";
import { Kit, ball, box, ring, type Baked } from "./kit";

export type CharacterLook = "player" | "mossy" | "deco" | "bridie" | "fitz";

const BODY_COLOUR: Record<CharacterLook, string> = {
  player: C.blobCoral,
  mossy: C.blobPeach,
  deco: C.blobApricot,
  bridie: C.blobSand,
  fitz: C.blobLilac,
};

const curve = (points: [number, number][], divisions: number) =>
  new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)))
    .getPoints(divisions)
    .map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));

function addAccessory(kit: Kit, look: CharacterLook) {
  switch (look) {
    case "player":
      return;
    case "mossy": {
      kit.add(ball(0.36), C.capGrey, 0, 0.98, -0.02, { scale: [1.04, 0.42, 1.08], outline: true });
      kit.add(box(0.46, 0.06, 0.26, 0.03), C.capGrey, 0, 0.93, 0.32, { outline: true });
      for (const s of [-1, 1]) kit.add(ball(0.1), C.hairSilver, s * 0.085, 0.59, 0.41, { scale: [1.25, 0.55, 0.6], outline: true });
      const apron = curve([[0.397, 0.1], [0.452, 0.26], [0.457, 0.4], [0.452, 0.54]], 12);
      kit.add(new THREE.LatheGeometry(apron, 24, -0.85, 1.7), C.pubGreen, 0, 0.05, 0);
      kit.add(box(0.24, 0.13, 0.05, 0.02), C.foam, 0, 0.36, 0.47, { outline: true });
      return;
    }
    case "deco":
      for (const [x, h] of [[-0.16, 0.16], [-0.05, 0.23], [0.08, 0.24], [0.18, 0.15]] as const)
        kit.add(new THREE.ConeGeometry(0.12, 0.3, 14), C.timberDark, x, 1.03 + h * 0.4, 0.05, { rotate: [0.3, 0, -x * 2], outline: true });
      return;
    case "bridie":
      kit.add(ball(0.38), C.hairSilver, 0, 0.93, -0.09, { scale: [1, 0.62, 0.95], outline: true });
      kit.add(ball(0.16), C.hairSilver, 0, 1.25, -0.1, { outline: true });
      for (const s of [-1, 1]) kit.add(ring(0.105, 0.018), C.tapBrass, s * 0.155, 0.73, 0.41);
      kit.add(ball(0.13), C.stoolRed, 0.34, 0.36, 0.4, { outline: true });
      return;
    case "fitz":
      kit.add(ball(0.39), C.machinePurple, 0, 0.95, -0.02, { scale: [1, 0.68, 1], outline: true });
      kit.add(ring(0.36, 0.07), C.foam, 0, 0.93, -0.01, { rotate: [Math.PI / 2, 0, 0] });
      kit.add(ball(0.1), C.foam, 0, 1.26, 0, { outline: true });
      return;
  }
}

function addScarf(kit: Kit, colour: string) {
  for (let i = 0; i < 12; i++)
    kit.add(ring(0.405, 0.085, Math.PI / 6 + 0.01, 6), i % 2 ? colour : C.foam, 0, 0.46, 0, { rotate: [Math.PI / 2, 0, (i * Math.PI) / 6] });
  for (let i = 0; i < 4; i++)
    kit.add(box(0.17, 0.1, 0.07, 0.03), i % 2 ? C.foam : colour, 0.2, 0.38 - i * 0.095, 0.45, { outline: true });
}

/** One character, facing +z, feet on y = 0, about 1.1 units tall. */
export function bakeCharacter(look: CharacterLook, scarf?: string, cheering = false): Baked {
  const kit = new Kit();
  const skin = BODY_COLOUR[look];
  const profile = curve([[0, 0], [0.26, 0.01], [0.38, 0.09], [0.43, 0.26], [0.43, 0.5], [0.4, 0.72], [0.31, 0.9], [0.17, 1], [0, 1.03]], 32);
  kit.add(new THREE.LatheGeometry(profile, 36), skin, 0, 0.08, 0, { outline: true });
  for (const s of [-1, 1]) {
    kit.add(ball(0.12), skin, s * 0.17, 0.08, 0.08, { scale: [1, 0.7, 1.25], outline: true });
    kit.add(ball(0.115), skin, s * 0.46, cheering ? 0.86 : 0.42, cheering ? 0.05 : 0.12, { outline: true });
    kit.add(ball(0.072), C.ink, s * 0.155, 0.73, 0.36, { scale: [0.85, 1.25, 0.5] });
    kit.add(ball(0.026), C.eyeShine, s * 0.155 + 0.022, 0.77, 0.4);
    kit.add(ball(0.05), C.cheek, s * 0.265, 0.62, 0.31, { scale: [1.1, 0.65, 0.4] });
  }
  if (cheering) kit.add(ball(0.07), C.ink, 0, 0.6, 0.39, { scale: [1.1, 1.1, 0.4] });
  else kit.add(ring(0.05, 0.013, Math.PI, 12), C.ink, 0, 0.655, 0.4, { rotate: [0, 0, Math.PI] });
  if (scarf) addScarf(kit, scarf);
  addAccessory(kit, look);
  return kit.bake();
}

import type { ReactNode } from "react";
import { createInstances } from "@react-three/drei";
import { CapsuleGeometry, SphereGeometry } from "three";
import { BLOB, BLOB_EYES } from "./materials";
import { mergeParts } from "./mergeParts";

// Raise this if the pub ever holds more blobs than this at once.
const MAX_AVATARS = 32;

const [Bodies, Body] = createInstances();
const [Arms, ArmPair] = createInstances();
const [Eyes, EyePair] = createInstances();
const [Feet, FootPair] = createInstances();

export { Body, ArmPair, EyePair, FootPair };

const bodyGeometry = new CapsuleGeometry(0.32, 0.35, 4, 12);
const armsGeometry = mergeParts([
  {
    geometry: new CapsuleGeometry(0.08, 0.18, 4, 8),
    position: [-0.38, -0.05, 0],
    rotation: [0, 0, Math.PI / 10],
  },
  {
    geometry: new CapsuleGeometry(0.08, 0.18, 4, 8),
    position: [0.38, -0.05, 0],
    rotation: [0, 0, -Math.PI / 10],
  },
]);
const eyesGeometry = mergeParts([
  { geometry: new SphereGeometry(0.045, 8, 8), position: [-0.12, 0.15, 0.3] },
  { geometry: new SphereGeometry(0.045, 8, 8), position: [0.12, 0.15, 0.3] },
]);
const feetGeometry = mergeParts([
  { geometry: new SphereGeometry(0.11, 8, 8), position: [-0.14, 0.08, 0.05] },
  { geometry: new SphereGeometry(0.11, 8, 8), position: [0.14, 0.08, 0.05] },
]);

// Culling is off because three caches an instanced mesh's bounds, and blobs
// walk out of them. The whole room is always in frame anyway.
const SHARED = { limit: MAX_AVATARS, frustumCulled: false } as const;

/**
 * Draws every <Avatar> inside it with one draw call per body part, however
 * many avatars there are. Only bodies cast shadows.
 */
export function AvatarInstances({ children }: { children: ReactNode }) {
  return (
    <Bodies {...SHARED} geometry={bodyGeometry} material={BLOB} castShadow>
      <Arms {...SHARED} geometry={armsGeometry} material={BLOB}>
        <Eyes {...SHARED} geometry={eyesGeometry} material={BLOB_EYES}>
          <Feet {...SHARED} geometry={feetGeometry} material={BLOB}>
            {children}
          </Feet>
        </Eyes>
      </Arms>
    </Bodies>
  );
}

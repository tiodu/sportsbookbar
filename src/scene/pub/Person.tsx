import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { paintMaterial } from "./kit";
import { bakePerson, type Look, type Pose } from "./personGeometry";

export interface PersonProps {
  look: Look;
  pose: Pose;
  scarf?: string;
  /** Height of the seat, when sitting. */
  seat?: number;
  walking?: boolean;
  /** Offsets the breathing so a room full of people does not move in step. */
  phase?: number;
}

/** Someone in the pub. Slow breathing at rest, a heavy roll when walking. */
export function Person({ look, pose, scarf, seat, walking = false, phase = 0 }: PersonProps) {
  const body = useMemo(() => bakePerson(look, pose, { scarf, seat }), [look, pose, scarf, seat]);
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime + phase;
    const ease = 1 - Math.exp(-10 * delta);
    const roll = walking ? Math.sin(t * 7) * 0.055 : Math.sin(t * 0.7) * 0.008;
    const lean = walking ? 0.07 : 0;
    g.rotation.z += (roll - g.rotation.z) * ease;
    g.rotation.x += (lean - g.rotation.x) * ease;
    g.position.y = walking ? Math.abs(Math.sin(t * 7)) * 0.025 : 0;
    g.scale.y = 1 + Math.sin(t * 1.6) * 0.004;
  });

  return (
    <group ref={ref}>
      <mesh geometry={body} material={paintMaterial} castShadow receiveShadow />
    </group>
  );
}

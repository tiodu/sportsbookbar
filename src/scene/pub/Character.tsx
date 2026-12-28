import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { bakeCharacter, type CharacterLook } from "./characterGeometry";
import { Toon } from "./Toon";

export interface CharacterProps {
  look: CharacterLook;
  scarf?: string;
  moving?: boolean;
  cheering?: boolean;
  /** Offsets the idle breathing so a crowd does not move in step. */
  phase?: number;
}

/** A pub character. Breathes when idle, bounces when walking, jumps when cheering. */
export function Character({ look, scarf, moving = false, cheering = false, phase = 0 }: CharacterProps) {
  const baked = useMemo(() => bakeCharacter(look, scarf, cheering), [look, scarf, cheering]);
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.elapsedTime + phase;
    const hop = cheering ? Math.abs(Math.sin(t * 7)) : moving ? Math.abs(Math.sin(t * 9)) : 0;
    const stretch = cheering || moving ? (hop - 0.5) * 0.16 : Math.sin(t * 2.2) * 0.018;
    g.position.y = hop * (cheering ? 0.45 : 0.1);
    g.scale.set(1 - stretch / 2, 1 + stretch, 1 - stretch / 2);
  });

  return (
    <group ref={ref}>
      <Toon baked={baked} />
    </group>
  );
}

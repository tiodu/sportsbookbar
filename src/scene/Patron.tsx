import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Avatar } from "./Avatar";
import { useBanterLine, type Speaker } from "./banter";
import { SpeechBubble } from "./SpeechBubble";
import { wanderOffset } from "./wander";

interface PatronProps {
  basePosition: readonly [number, number];
  color: string;
  /** Desyncs this patron's wander from the others. */
  phase: number;
  speaker: Speaker;
  lines: readonly string[];
}

export function Patron({ basePosition, color, phase, speaker, lines }: PatronProps) {
  const groupRef = useRef<THREE.Group>(null);
  const line = useBanterLine(speaker, lines);

  useFrame((state) => {
    if (!groupRef.current) return;
    const [ox, oz] = wanderOffset(state.clock.elapsedTime, {
      radius: 0.4,
      speed: 0.35,
      phase,
    });
    groupRef.current.position.set(basePosition[0] + ox, 0, basePosition[1] + oz);
  });

  return (
    <group ref={groupRef}>
      <Avatar color={color} isMoving />
      {line && <SpeechBubble text={line} />}
    </group>
  );
}

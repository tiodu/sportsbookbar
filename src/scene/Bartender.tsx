import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Avatar } from "./Avatar";
import { useBanterLine } from "./banter";
import { SpeechBubble } from "./SpeechBubble";
import { COLORS } from "../art/tokens";
import { wanderOffset } from "./wander";

// Temporary until wired to real match state in Phase 1. Placeholder
// pub-voice flavour lines only — not tied to any actual bet, odds or
// match yet. Not Mossy yet either; that's a Phase 1 identity concern
// once betting exists.
const BARTENDER_LINES = [
  "Same again, is it.",
  "We'll have the telly sorted by kick-off. Allegedly.",
  "Mind the step, it's been that way since before me.",
];

interface BartenderProps {
  basePosition: readonly [number, number];
}

export function Bartender({ basePosition }: BartenderProps) {
  const groupRef = useRef<THREE.Group>(null);
  const line = useBanterLine("bartender", BARTENDER_LINES);

  useFrame((state) => {
    if (!groupRef.current) return;
    const [ox, oz] = wanderOffset(state.clock.elapsedTime, {
      radius: 0.18,
      speed: 0.5,
      phase: 0,
    });
    groupRef.current.position.set(basePosition[0] + ox, 0, basePosition[1] + oz);
  });

  return (
    <group ref={groupRef}>
      <Avatar color={COLORS.cream} isMoving />
      {line && <SpeechBubble text={line} />}
    </group>
  );
}

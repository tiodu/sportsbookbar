import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ArmPair, Body, EyePair, FootPair } from "./avatarInstances";

export interface AvatarProps {
  color: string;
  /** Squashes and stretches while true, per the art-direction motion rules. */
  isMoving?: boolean;
}

const REST_SCALE = new THREE.Vector3(1, 1, 1);

/**
 * A blob avatar: rounded capsule body, stub arms and feet, simple eyes.
 * Reusable for the player and every NPC — pass a colour and go.
 * Must be rendered inside <AvatarInstances>.
 */
export function Avatar({ color, isMoving = false }: AvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!bodyRef.current) return;
    if (isMoving) {
      const t = state.clock.elapsedTime * 9;
      const squash = 1 + Math.sin(t) * 0.08;
      const inverse = 1 / Math.sqrt(squash);
      bodyRef.current.scale.set(inverse, squash, inverse);
    } else {
      bodyRef.current.scale.lerp(REST_SCALE, 0.15);
    }
  });

  return (
    <group>
      <group ref={bodyRef} position={[0, 0.45, 0]}>
        <Body color={color} />
        <ArmPair color={color} />
        <EyePair />
      </group>
      {/* outside the squash/stretch group so the feet stay planted */}
      <FootPair color={color} />
    </group>
  );
}

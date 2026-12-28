import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TEAMS_BY_ID } from "../sim";
import { usePlayer } from "../store/usePlayer";
import { Character } from "./pub/Character";
import { bakePlayerRing } from "./pub/roomGeometry";
import { Toon } from "./pub/Toon";

const WALK_SPEED = 3; // world units per second
const FLOOR = 0.06;
const FACING_CAMERA = Math.PI / 4;

/**
 * The player. Where they are and where they're going lives in the store;
 * this moves them along the path and turns them to face the way they walk.
 */
export function Player() {
  const walking = usePlayer((s) => s.path.length > 0);
  const seated = usePlayer((s) => s.seat !== null);
  const ring = useMemo(bakePlayerRing, []);
  const root = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const before = usePlayer.getState();
    if (before.path.length > 0) before.advance(WALK_SPEED * Math.min(delta, 0.1));
    const { position, path, seat } = usePlayer.getState();
    if (!root.current || !turn.current) return;

    const ease = 1 - Math.exp(-14 * delta);
    if (seat) root.current.position.lerp(new THREE.Vector3(seat.x, seat.y, seat.z), ease);
    else root.current.position.set(position.x, THREE.MathUtils.lerp(root.current.position.y, FLOOR, ease), position.z);

    const next = path[0];
    const facing = next ? Math.atan2(next.x - position.x, next.z - position.z) : FACING_CAMERA;
    const gap = facing - turn.current.rotation.y;
    turn.current.rotation.y += Math.atan2(Math.sin(gap), Math.cos(gap)) * ease;
  });

  return (
    <group ref={root} position={[usePlayer.getState().position.x, FLOOR, usePlayer.getState().position.z]}>
      {!seated && <Toon baked={ring} castShadow={false} />}
      <group ref={turn} rotation={[0, FACING_CAMERA, 0]}>
        <Character look="player" scarf={TEAMS_BY_ID.LEO.colour} moving={walking} />
      </group>
    </group>
  );
}

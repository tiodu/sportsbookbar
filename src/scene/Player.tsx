import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TEAMS_BY_ID } from "../sim";
import { usePlayer } from "../store/usePlayer";
import { paintMaterial } from "./pub/kit";
import { Person } from "./pub/Person";
import { bakePlayerDisc } from "./pub/roomGeometry";

const WALK_SPEED = 2.2; // world units per second
const FLOOR = 0.02;
const FACING_CAMERA = Math.PI / 4;

/**
 * The player. Where they are and where they're going lives in the store;
 * this moves them along the path and turns them to face the way they walk.
 */
export function Player() {
  const walking = usePlayer((s) => s.path.length > 0);
  const seat = usePlayer((s) => s.seat);
  const disc = useMemo(bakePlayerDisc, []);
  const root = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const before = usePlayer.getState();
    if (before.path.length > 0) before.advance(WALK_SPEED * Math.min(delta, 0.1));
    const { position, path, seat } = usePlayer.getState();
    if (!root.current || !turn.current) return;

    const ease = 1 - Math.exp(-9 * delta);
    if (seat) root.current.position.lerp(new THREE.Vector3(seat.x, FLOOR, seat.z), ease);
    else root.current.position.set(position.x, FLOOR, position.z);

    const next = path[0];
    const facing = next ? Math.atan2(next.x - position.x, next.z - position.z) : (seat?.facing ?? FACING_CAMERA);
    const gap = facing - turn.current.rotation.y;
    turn.current.rotation.y += Math.atan2(Math.sin(gap), Math.cos(gap)) * ease;
  });

  return (
    <group ref={root} position={[usePlayer.getState().position.x, FLOOR, usePlayer.getState().position.z]}>
      {!seat && <mesh geometry={disc} material={paintMaterial} receiveShadow />}
      <group ref={turn} rotation={[0, FACING_CAMERA, 0]}>
        <Person look="player" pose={seat ? "sit" : "stand"} seat={seat?.y} scarf={TEAMS_BY_ID.LEO.colour} walking={walking} />
      </group>
    </group>
  );
}

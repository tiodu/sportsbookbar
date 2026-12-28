import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import type * as THREE from "three";
import { COLORS } from "../art/tokens";
import { usePlayer } from "../store/usePlayer";
import { CameraFit } from "./CameraFit";
import { Player } from "./Player";
import { Cast } from "./pub/Cast";
import { findPath } from "./pub/paths";
import { PubLights, PubRoom } from "./pub/PubRoom";

// Fixed isometric view. r3f aims the camera at the origin by itself, and
// CameraFit then slides and zooms it so the room exactly fills the screen.
const CAMERA = { position: [10, 9.4, 10], zoom: 60, near: 0.1, far: 100 } as const;

export function Scene() {
  const roomRef = useRef<THREE.Group>(null);

  return (
    <Canvas
      flat
      shadows
      orthographic
      camera={{ ...CAMERA, position: [...CAMERA.position] }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={[COLORS.backdrop]} />
      <PubLights />
      <group ref={roomRef}>
        <PubRoom
          onFloor={(x, z) => {
            const { position, walk } = usePlayer.getState();
            walk(findPath(position, { x, z }));
          }}
          onSeat={(seat) => {
            const { position, walk } = usePlayer.getState();
            walk(findPath(position, seat), seat);
          }}
        />
      </group>
      <Cast />
      <Player />
      <CameraFit contentRef={roomRef} />
    </Canvas>
  );
}

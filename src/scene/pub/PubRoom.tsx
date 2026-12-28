import { useEffect, useMemo, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { COLORS as C, FONT_CONDENSED, FONT_DISPLAY } from "../../art/tokens";
import { paint } from "./kit";
import { LAMPS, LAMP_HEIGHT, ROOM, SEATS, TELLY, type Seat, bakeFloor, bakeLamps, bakeRoom } from "./roomGeometry";
import { Toon } from "./Toon";

const drawSign = () =>
  paint(1024, 256, (g, w, h) => {
    g.fillStyle = C.pubGreenDark;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = C.brassGold;
    g.lineWidth = 12;
    g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = C.brassGold;
    g.font = `400 104px ${FONT_DISPLAY}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("The Rising Sign", w / 2, h / 2 + 6);
  });

const drawWindow = () =>
  paint(256, 320, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, C.skyBlue);
    sky.addColorStop(1, C.skyGold);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = C.skyline;
    for (const [x, bw, bh] of [[0, 70, 90], [70, 60, 130], [130, 60, 80], [190, 66, 115]] as const) g.fillRect(x, h - bh, bw, bh);
    g.fillStyle = C.foam;
    for (let i = 0; i < 7; i++) g.fillRect(16 + i * 34, h - 50 - (i % 3) * 18, 12, 14);
  });

/** Placeholder picture until the live match is wired in (phase 3). */
const drawIdleTelly = () =>
  paint(1024, 576, (g, w, h) => {
    g.fillStyle = C.pitch;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = C.foam;
    g.lineWidth = 7;
    g.strokeRect(40, 40, w - 80, h - 80);
    g.beginPath();
    g.moveTo(w / 2, 40);
    g.lineTo(w / 2, h - 40);
    g.stroke();
    g.beginPath();
    g.arc(w / 2, h / 2, 150, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = C.screenNavy;
    g.fillRect(0, h / 2 - 85, w, 170);
    g.fillStyle = C.brassGold;
    g.font = `600 130px ${FONT_CONDENSED}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("Kick-off soon", w / 2, h / 2 + 6);
  });

const drawGlow = () =>
  paint(128, 128, (g) => {
    const light = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    light.addColorStop(0, C.lampGlow);
    light.addColorStop(1, `${C.lampGlow}00`);
    g.fillStyle = light;
    g.fillRect(0, 0, 128, 128);
  });

/** Canvas text needs its font loaded first, so redraw once fonts are in. */
function usePainted(draw: () => THREE.CanvasTexture): THREE.CanvasTexture {
  const [texture, setTexture] = useState(draw);
  useEffect(() => {
    let live = true;
    void Promise.all([
      document.fonts.load(`400 40px ${FONT_DISPLAY}`),
      document.fonts.load(`600 40px ${FONT_CONDENSED}`),
    ]).then(() => {
      if (live) setTexture(draw());
    });
    return () => {
      live = false;
    };
  }, [draw]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function PubLights() {
  return (
    <>
      <hemisphereLight args={[C.fillSky, C.fillGround, 1.35]} />
      <directionalLight
        color={C.keyLight}
        position={[5, 11, 7.5]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={5}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-8, 8, 8, -8, 0.5, 30]} />
      </directionalLight>
      {LAMPS.map(({ x, z }) => (
        <pointLight key={`${x},${z}`} color={C.lampGlow} position={[x, LAMP_HEIGHT - 0.35, z]} intensity={5} distance={5.2} decay={1.7} />
      ))}
    </>
  );
}

interface PubRoomProps {
  /** The floor was tapped at this point. */
  onFloor?: (x: number, z: number) => void;
  /** A stool was tapped. */
  onSeat?: (seat: Seat) => void;
}

/** The whole static pub. */
export function PubRoom({ onFloor, onSeat }: PubRoomProps) {
  const { floor, room, lamps } = useMemo(() => ({ floor: bakeFloor(), room: bakeRoom(), lamps: bakeLamps() }), []);
  const sign = usePainted(drawSign);
  const view = usePainted(drawWindow);
  const telly = usePainted(drawIdleTelly);

  const glow = useMemo(
    () => new THREE.SpriteMaterial({ map: drawGlow(), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }),
    [],
  );

  const tap = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onFloor?.(event.point.x, event.point.z);
  };

  return (
    <group>
      <Toon baked={floor} castShadow={false} />
      <Toon baked={room} />
      <Toon baked={lamps} castShadow={false} />
      <mesh position={[-4.76, 3.45, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.3, 0.78]} />
        <meshBasicMaterial map={sign} />
      </mesh>
      <mesh position={[-2.75, 2.5, -3.83]}>
        <planeGeometry args={[1.32, 1.62]} />
        <meshBasicMaterial map={view} />
      </mesh>
      <mesh position={[TELLY.x, TELLY.y, TELLY.z]}>
        <planeGeometry args={[TELLY.width, TELLY.height]} />
        <meshBasicMaterial map={telly} />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false} onClick={tap}>
        <planeGeometry args={[ROOM.halfWidth * 2, ROOM.halfDepth * 2]} />
      </mesh>
      {SEATS.map((seat) => (
        <mesh
          key={`${seat.x},${seat.z}`}
          visible={false}
          position={[seat.x, 0.5, seat.z]}
          onClick={(event) => {
            event.stopPropagation();
            onSeat?.(seat);
          }}
        >
          <cylinderGeometry args={[0.4, 0.4, 1, 12]} />
        </mesh>
      ))}
      {LAMPS.map(({ x, z }) => (
        <sprite key={`${x},${z}`} material={glow} position={[x, LAMP_HEIGHT - 0.12, z]} scale={1.7} />
      ))}
    </group>
  );
}

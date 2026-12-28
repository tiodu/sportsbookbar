import { forwardRef } from "react";
import type * as THREE from "three";
import { usePlayer } from "../store/usePlayer";
import { COLORS } from "../art/tokens";
import { Telly } from "./Telly";
import { Bartender } from "./Bartender";
import { Patron } from "./Patron";
import { Player } from "./Player";
import { AvatarInstances } from "./avatarInstances";
import {
  TABLE_POSITIONS,
  brassGeometry,
  counterTopGeometry,
  skirtingGeometry,
  wallsGeometry,
  woodGeometry,
} from "./furniture";
import { BRASS, COUNTER_TOP, WOOD } from "./materials";

// Temporary until wired to real match state in Phase 1. Placeholder
// pub-voice flavour lines only — not tied to any actual bet, odds or
// match yet.
const PATRON_LINES: readonly (readonly string[])[] = [
  [
    "Grand stretch in the evenings.",
    "This stool's got my name on it. Not literally. Yet.",
    "I'll have what he's regretting.",
  ],
  [
    "Quiet one tonight.",
    "Careful with that door, it bites.",
    "I've been coming here since it was somewhere else.",
  ],
  [
    "Is the big screen working yet?",
    "I'll just have the one. Historically inaccurate, but I'll have the one.",
    "Whoever's playing, I hope it's soon.",
  ],
];

const PATRON_COLORS = [COLORS.gold, COLORS.shamrock, COLORS.brass] as const;

/**
 * The room. Floor, walls, counter, tables, screen placeholder, door,
 * cabinet — plus everyone standing in it.
 *
 * The forwarded ref wraps only the fixed content (not the NPCs or the
 * player, who move) so src/scene/CameraFit.tsx can measure the room's
 * bounding box once and fit the camera frustum to it.
 */
export const Bar = forwardRef<THREE.Group, object>(function Bar(_props, fixedContentRef) {
  const setTarget = usePlayer((s) => s.setTarget);

  return (
    <group>
      <group ref={fixedContentRef}>
        {/* Floor — click or tap to walk there */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          onClick={(event) => {
            event.stopPropagation();
            setTarget({ x: event.point.x, z: event.point.z });
          }}
        >
          <planeGeometry args={[16, 12]} />
          <meshStandardMaterial color={COLORS.oak} roughness={0.85} metalness={0.05} />
        </mesh>

        <mesh geometry={wallsGeometry} material={WOOD} receiveShadow />
        <mesh geometry={skirtingGeometry} material={WOOD} />
        <mesh geometry={woodGeometry} material={WOOD} castShadow />
        <mesh geometry={counterTopGeometry} material={COUNTER_TOP} castShadow />
        <mesh geometry={brassGeometry} material={BRASS} />

        {/* Wall-mounted screen placeholder — at the screen spill's x=1.5,
            so its glow lands on the wall around it, not on the counter */}
        <Telly position={[1.5, 2.6, -5.85]} />
      </group>

      {/* NPCs — outside the fixed-content group: they wander, and
          shouldn't perturb the camera fit above. */}
      <AvatarInstances>
        <Bartender basePosition={[-5, -5.5]} />
        {TABLE_POSITIONS.map((pos, i) => (
          // i ranges over TABLE_POSITIONS, which is the same length as
          // PATRON_COLORS and PATRON_LINES, so both indices are always in range.
          <Patron
            key={i}
            basePosition={pos}
            color={PATRON_COLORS[i]!}
            phase={i * 2.1}
            lines={PATRON_LINES[i]!}
          />
        ))}

        {/* Player */}
        <Player />
      </AvatarInstances>
    </group>
  );
});

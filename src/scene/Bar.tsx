import { forwardRef } from "react";
import type * as THREE from "three";
import { usePlayer } from "../store/usePlayer";
import { COLORS } from "../art/tokens";
import { Telly } from "./Telly";
import { Bartender } from "./Bartender";
import { Patron } from "./Patron";
import { Player } from "./Player";
import type { Speaker } from "./banter";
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
const PATRONS: readonly {
  /** Index into TABLE_POSITIONS. */
  table: number;
  /** From the table's centre: clear of table and stools for the whole wander. */
  offset: readonly [number, number];
  color: string;
  speaker: Speaker;
  lines: readonly string[];
}[] = [
  {
    table: 0,
    offset: [-1.5, 0],
    color: COLORS.gold,
    speaker: "patron0",
    lines: [
      "Grand stretch in the evenings.",
      "This stool's got my name on it. Not literally. Yet.",
      "I'll have what he's regretting.",
    ],
  },
  {
    table: 1,
    offset: [-1.5, 0],
    color: COLORS.shamrock,
    speaker: "patron1",
    lines: [
      "Quiet one tonight.",
      "Careful with that door, it bites.",
      "I've been coming here since it was somewhere else.",
    ],
  },
  {
    table: 2,
    offset: [0.8, -1.39],
    color: COLORS.brass,
    speaker: "patron2",
    lines: [
      "Is the big screen working yet?",
      "I'll just have the one. Historically inaccurate, but I'll have the one.",
      "Whoever's playing, I hope it's soon.",
    ],
  },
];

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
        {PATRONS.map(({ table, offset, color, speaker, lines }, i) => {
          const [x, z] = TABLE_POSITIONS[table]!;
          return (
            <Patron
              key={speaker}
              basePosition={[x + offset[0], z + offset[1]]}
              color={color}
              phase={i * 2.1}
              speaker={speaker}
              lines={lines}
            />
          );
        })}

        {/* Player */}
        <Player />
      </AvatarInstances>
    </group>
  );
});

import { BoxGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry } from "three";
import { COLORS } from "../art/tokens";
import { mergeParts, placeParts, type Part } from "./mergeParts";

/**
 * The room's static geometry, merged by material so that it costs one draw
 * call per material rather than one per plank. To add something fixed, add
 * its parts to the right merge at the bottom. Something that moves or needs
 * its own click target should be a separate mesh.
 */

// Positions here are chosen to line up with the lighting rig in
// src/scene/lighting/BarLights.tsx: the bar lamp sits at x=-5.5 (so the
// counter lives on that side, not the opposite one), the screen spill
// sits at x=1.5 (so the telly lives there, not co-located with the
// counter), and the snug lamp sits at (4, 1) (so a table sits under it).
export const TABLE_POSITIONS: readonly (readonly [number, number])[] = [
  [-4, 1.5],
  [-1, 4],
  [4, 1],
];
const COUNTER_POSITION = [-5, 0, -4.2] as const;
// Clear of the counter (on the left) and the telly (near centre).
const TOILETS_DOOR_POSITION = [5, 1.1, -5.92] as const;
const CASINO_MACHINE_POSITION = [7.2, 0, -5] as const;

const STOOL_COUNT = 3;
const STOOL_RADIUS = 0.85;

function tableParts(): Part[] {
  const parts: Part[] = [
    // pedestal
    {
      geometry: new CylinderGeometry(0.08, 0.12, 0.7, 12),
      position: [0, 0.35, 0],
      color: COLORS.stout,
    },
    // tabletop
    {
      geometry: new CylinderGeometry(0.55, 0.55, 0.06, 24),
      position: [0, 0.72, 0],
      color: COLORS.mahogany,
    },
  ];
  for (let i = 0; i < STOOL_COUNT; i++) {
    const angle = (i / STOOL_COUNT) * Math.PI * 2;
    const x = Math.cos(angle) * STOOL_RADIUS;
    const z = Math.sin(angle) * STOOL_RADIUS;
    parts.push(
      {
        geometry: new CylinderGeometry(0.05, 0.05, 0.44, 8),
        position: [x, 0.22, z],
        color: COLORS.stout,
      },
      {
        geometry: new CylinderGeometry(0.22, 0.22, 0.06, 16),
        position: [x, 0.46, z],
        color: COLORS.mahogany,
      },
    );
  }
  return parts;
}

const counterBase: Part = {
  geometry: new BoxGeometry(5, 1, 0.8),
  position: [0, 0.5, 0],
  color: COLORS.mahogany,
};
const counterTop: Part = { geometry: new BoxGeometry(5.3, 0.08, 1), position: [0, 1.04, 0] };
const footRail: Part = {
  geometry: new CylinderGeometry(0.03, 0.03, 5, 8),
  position: [0, 0.15, 0.35],
  rotation: [0, 0, Math.PI / 2],
};

const door: Part = { geometry: new BoxGeometry(1, 2.2, 0.08), color: COLORS.mahogany };
const doorKnob: Part = { geometry: new SphereGeometry(0.04, 8, 8), position: [0.35, 0, 0.06] };

// Placeholder for the casino machine. The real one, and its arcade-purple
// identity, is parked (see docs/PARKING-LIST.md), so this stays a plain
// wooden cabinet for now.
const cabinet: Part = {
  geometry: new BoxGeometry(0.7, 1.1, 0.6),
  position: [0, 0.55, 0],
  color: COLORS.stout,
};
const cabinetKnob: Part = { geometry: new SphereGeometry(0.03, 8, 8), position: [0, 0.55, 0.31] };

/** Back and side wall. */
export const wallsGeometry = mergeParts([
  { geometry: new PlaneGeometry(16, 4), position: [0, 2, -6], color: COLORS.plaster },
  {
    geometry: new PlaneGeometry(12, 4),
    position: [-8, 2, 0],
    rotation: [0, Math.PI / 2, 0],
    color: COLORS.plaster,
  },
]);

export const skirtingGeometry = mergeParts([
  { geometry: new BoxGeometry(16, 0.15, 0.05), position: [0, 0.075, -5.95], color: COLORS.stout },
  { geometry: new BoxGeometry(0.05, 0.15, 12), position: [-7.95, 0.075, 0], color: COLORS.stout },
]);

/** Every matte wooden thing that casts a shadow. */
export const woodGeometry = mergeParts([
  ...placeParts([counterBase], COUNTER_POSITION),
  ...placeParts([door], TOILETS_DOOR_POSITION),
  ...placeParts([cabinet], CASINO_MACHINE_POSITION),
  ...TABLE_POSITIONS.flatMap(([x, z]) => placeParts(tableParts(), [x, 0, z])),
]);

export const counterTopGeometry = mergeParts(placeParts([counterTop], COUNTER_POSITION));

export const brassGeometry = mergeParts([
  ...placeParts([footRail], COUNTER_POSITION),
  ...placeParts([doorKnob], TOILETS_DOOR_POSITION),
  ...placeParts([cabinetKnob], CASINO_MACHINE_POSITION),
]);

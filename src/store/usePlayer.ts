import { create } from "zustand";

export interface FloorPoint {
  x: number;
  z: number;
}

/** A seat: where it is, how high its top sits and which way it faces. */
export interface SeatPoint extends FloorPoint {
  y: number;
  facing: number;
}

export const PLAYER_START: FloorPoint = { x: -1.2, z: 1.3 };

interface PlayerState {
  position: FloorPoint;
  /** Points still to walk through. Empty when standing still. */
  path: readonly FloorPoint[];
  /** The stool to climb onto once the path is walked. */
  heading: SeatPoint | null;
  /** The stool being sat on. */
  seat: SeatPoint | null;
  walk: (path: readonly FloorPoint[], heading?: SeatPoint) => void;
  /** Moves up to `distance` along the path. */
  advance: (distance: number) => void;
}

export const usePlayer = create<PlayerState>((set) => ({
  position: PLAYER_START,
  path: [],
  heading: null,
  seat: null,
  walk: (path, heading) =>
    set(path.length > 0 ? { path, heading: heading ?? null, seat: null } : {}),
  advance: (distance) =>
    set(({ position, path, heading }) => {
      let at = position;
      let left = distance;
      const rest = [...path];
      while (rest.length > 0) {
        const next = rest[0]!;
        const gap = Math.hypot(next.x - at.x, next.z - at.z);
        if (gap > left) {
          at = { x: at.x + ((next.x - at.x) / gap) * left, z: at.z + ((next.z - at.z) / gap) * left };
          return { position: at, path: rest };
        }
        left -= gap;
        at = next;
        rest.shift();
      }
      return { position: at, path: rest, seat: heading, heading: null };
    }),
}));

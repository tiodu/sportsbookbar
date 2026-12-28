import { describe, expect, it } from "vitest";
import { findPath, isFree } from "./paths";
import { SEATS, TABLES } from "./roomGeometry";
import { PLAYER_START } from "../../store/usePlayer";

describe("findPath", () => {
  it("starts the player somewhere they can stand", () => {
    expect(isFree(PLAYER_START.x, PLAYER_START.z)).toBe(true);
  });

  it("reaches a free point anywhere on the floor without crossing furniture", () => {
    for (let x = -4.8; x <= 4.8; x += 0.8) {
      for (let z = -3.8; z <= 3.8; z += 0.8) {
        const path = findPath(PLAYER_START, { x, z });
        expect(path.length).toBeGreaterThan(0);
        let at = PLAYER_START;
        for (const next of path) {
          for (let t = 0; t <= 1; t += 0.02)
            expect(isFree(at.x + (next.x - at.x) * t, at.z + (next.z - at.z) * t, 0.02)).toBe(true);
          at = next;
        }
      }
    }
  });

  it("gets within reach of every stool", () => {
    for (const seat of SEATS) {
      const end = findPath(PLAYER_START, seat).at(-1)!;
      expect(Math.hypot(end.x - seat.x, end.z - seat.z)).toBeLessThan(1);
    }
  });

  it("walks round a table rather than through it", () => {
    const table = TABLES[0];
    expect(findPath({ x: table.x, z: table.z - 1.2 }, { x: table.x, z: 3.0 }).length).toBeGreaterThan(1);
  });
});

import type { FloorPoint } from "../../store/usePlayer";
import { CAST } from "./regulars";
import { SEATS, TABLES } from "./roomGeometry";

/**
 * Walking round the furniture: A* over a coarse grid, then straightened, so
 * the player takes the few direct lines a person would.
 */

const CELL = 0.2;
const RADIUS = 0.38;
const MIN_X = -2.1;
const MAX_X = 4.6;
const MIN_Z = -3.4;
const MAX_Z = 3.6;
const COLS = Math.round((MAX_X - MIN_X) / CELL) + 1;
const ROWS = Math.round((MAX_Z - MIN_Z) / CELL) + 1;

const CIRCLES: readonly { x: number; z: number; r: number }[] = [
  ...TABLES.map((t) => ({ ...t, r: 0.72 })),
  ...SEATS.map(({ x, z }) => ({ x, z, r: 0.27 })),
  ...CAST.filter((c) => c.x > MIN_X).map(({ x, z }) => ({ x, z, r: 0.4 })),
  { x: -1.45, z: -3.4, r: 0.4 }, // plant
  { x: 4.35, z: -3.2, r: 0.65 }, // casino machine
];

/** `slack` forgives a graze of that many units, for checking whole lines. */
export function isFree(x: number, z: number, slack = 0): boolean {
  if (x < MIN_X - slack || x > MAX_X + slack || z < MIN_Z - slack || z > MAX_Z + slack) return false;
  return CIRCLES.every((c) => Math.hypot(x - c.x, z - c.z) >= c.r + RADIUS - slack);
}

const pointOf = (i: number): FloorPoint => ({
  x: MIN_X + (i % COLS) * CELL,
  z: MIN_Z + Math.floor(i / COLS) * CELL,
});

const FREE: readonly boolean[] = Array.from({ length: COLS * ROWS }, (_, i) => {
  const p = pointOf(i);
  return isFree(p.x, p.z);
});

function nearestFree(to: FloorPoint): number {
  let best = 0;
  let bestDistance = Infinity;
  FREE.forEach((free, i) => {
    if (!free) return;
    const p = pointOf(i);
    const d = Math.hypot(p.x - to.x, p.z - to.z);
    if (d < bestDistance) {
      best = i;
      bestDistance = d;
    }
  });
  return best;
}

function clearLine(a: FloorPoint, b: FloorPoint): boolean {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.05);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (!isFree(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false;
  }
  return true;
}

/** Points to walk through, ending as near `to` as the furniture allows. */
export function findPath(from: FloorPoint, to: FloorPoint): FloorPoint[] {
  const goal = nearestFree(to);
  const end = isFree(to.x, to.z) ? to : pointOf(goal);
  if (clearLine(from, end)) return [end];

  const start = nearestFree(from);
  const target = pointOf(goal);
  const cost = new Map<number, number>([[start, 0]]);
  const cameFrom = new Map<number, number>();
  const open = new Set([start]);
  const estimate = (i: number) => {
    const p = pointOf(i);
    return cost.get(i)! + Math.hypot(p.x - target.x, p.z - target.z);
  };

  while (open.size > 0) {
    let current = -1;
    let lowest = Infinity;
    for (const i of open) {
      const f = estimate(i);
      if (f < lowest) {
        lowest = f;
        current = i;
      }
    }
    if (current === goal) break;
    open.delete(current);
    const col = current % COLS;
    const row = Math.floor(current / COLS);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const c = col + dc;
        const r = row + dr;
        if ((!dc && !dr) || c < 0 || r < 0 || c >= COLS || r >= ROWS) continue;
        const next = r * COLS + c;
        if (!FREE[next] || !clearLine(pointOf(current), pointOf(next))) continue;
        const g = cost.get(current)! + Math.hypot(dc, dr) * CELL;
        if (g < (cost.get(next) ?? Infinity) - 1e-9) {
          cost.set(next, g);
          cameFrom.set(next, current);
          open.add(next);
        }
      }
    }
  }
  if (goal !== start && !cameFrom.has(goal)) return [];

  const cells: FloorPoint[] = [end];
  for (let i: number | undefined = goal; i !== undefined; i = cameFrom.get(i)) cells.unshift(pointOf(i));

  // Straighten: from each point, jump to the furthest one in plain sight.
  const path: FloorPoint[] = [];
  let at = from;
  let index = 0;
  while (index < cells.length) {
    let next = index;
    for (let j = cells.length - 1; j > index; j--) {
      if (clearLine(at, cells[j]!)) {
        next = j;
        break;
      }
    }
    at = cells[next]!;
    path.push(at);
    index = next + 1;
  }
  return path;
}

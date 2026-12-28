import { TEAMS_BY_ID } from "../../sim";
import type { Speaker } from "../banter";
import type { Look, Pose } from "./personGeometry";
import { TAKEN_CHAIRS } from "./roomGeometry";

export interface CastMember {
  readonly look: Look;
  readonly pose: Pose;
  readonly speaker: Speaker;
  readonly x: number;
  readonly z: number;
  /** Floor height: Mossy stands on a duckboard behind the bar. */
  readonly y: number;
  readonly facing: number;
  /** Height of the chair, when sitting. */
  readonly seat?: number;
  readonly scarf?: string;
  readonly lines: readonly string[];
}

// Placeholder lines until they react to the real match.
export const CAST: readonly CastMember[] = [
  {
    look: "mossy",
    speaker: "bartender",
    pose: "bar",
    x: -3.86,
    z: -0.3,
    y: 0.12,
    facing: Math.PI / 2 - 0.25,
    lines: ["Same again, is it.", "I've never placed a bet in my life. Forty years.", "Mind the step, it's been that way since before me."],
  },
  {
    look: "deco",
    speaker: "patron0",
    pose: "hip",
    x: 0.2,
    z: -1.6,
    y: 0.02,
    facing: 1.1,
    scarf: TEAMS_BY_ID.LEO.colour,
    lines: ["We're winning this. Easily.", "That's my stool, by the way.", "Best squad in the league. Look it up."],
  },
  {
    look: "bridie",
    speaker: "patron1",
    pose: "sit",
    ...TAKEN_CHAIRS[0],
    seat: TAKEN_CHAIRS[0].y,
    y: 0.02,
    scarf: TEAMS_BY_ID.CAP.colour,
    lines: ["Quiet one tonight.", "I was coming here before Mossy was.", "I'll finish this row, then I'll be annoyed."],
  },
  {
    look: "fitz",
    speaker: "patron2",
    pose: "sit",
    ...TAKEN_CHAIRS[1],
    seat: TAKEN_CHAIRS[1].y,
    y: 0.02,
    scarf: TEAMS_BY_ID.PIS.colour,
    lines: ["This is our year.", "I've a good feeling about tonight.", "Statistically, we're due one."],
  },
];

import { TEAMS_BY_ID } from "../../sim";
import type { Speaker } from "../banter";
import type { CharacterLook } from "./characterGeometry";

export interface CastMember {
  readonly look: CharacterLook;
  readonly speaker: Speaker;
  readonly x: number;
  readonly z: number;
  /** Floor height: Mossy stands on a duckboard to be seen over the bar. */
  readonly y: number;
  readonly facing: number;
  readonly scarf?: string;
  readonly lines: readonly string[];
}

// Placeholder lines until they react to the real match.
export const CAST: readonly CastMember[] = [
  {
    look: "mossy",
    speaker: "bartender",
    x: -3.95,
    z: -0.95,
    y: 0.5,
    facing: 1.08,
    lines: ["Same again, is it.", "I've never placed a bet in my life. Forty years.", "Mind the step, it's been that way since before me."],
  },
  {
    look: "deco",
    speaker: "patron0",
    x: -0.15,
    z: 1.15,
    y: 0.06,
    facing: 0.75,
    scarf: TEAMS_BY_ID.LEO.colour,
    lines: ["We're winning this. Easily.", "That's my stool, by the way.", "Best squad in the league. Look it up."],
  },
  {
    look: "bridie",
    speaker: "patron1",
    x: 1.75,
    z: 2.1,
    y: 0.06,
    facing: 0.7,
    scarf: TEAMS_BY_ID.CAP.colour,
    lines: ["Quiet one tonight.", "I was coming here before Mossy was.", "I'll finish this row, then I'll be annoyed."],
  },
  {
    look: "fitz",
    speaker: "patron2",
    x: 3.6,
    z: 2.45,
    y: 0.06,
    facing: 0.8,
    scarf: TEAMS_BY_ID.PIS.colour,
    lines: ["This is our year.", "I've a good feeling about tonight.", "Statistically, we're due one."],
  },
];

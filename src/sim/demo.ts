/**
 * A fixed-seed, scripted match for demo mode, per docs/ARCHITECTURE.md:
 * "demo.ts holds a fixed seed plus an optional event override track, so
 * the demo match produces the same goals at the same minutes every run,
 * and the player's bet lands at full time."
 */

import { mulberry32, type Rng } from "./rng";
import { TEAMS_BY_ID, type TeamId } from "./teams";
import {
  createMatch,
  tick,
  type MatchState,
  type MatchTiming,
  type ScriptedEvent,
  type TickOptions,
} from "./match";
import type { Side } from "./events";

export const DEMO_SEED = 20260901;

// Matchday 3. A clear favourite at home, and two clubs whose supporters are
// already in the pub (.claude/skills/pub-identity/SKILL.md).
export const DEMO_HOME_TEAM_ID: TeamId = "LEO";
export const DEMO_AWAY_TEAM_ID: TeamId = "PIS";
/** The favourite, and the side the demo's bet is placed on. */
export const DEMO_BACKED_SIDE: Side = "home";

export const DEMO_FORM_HOME = 1.0;
export const DEMO_FORM_AWAY = 1.0;

/**
 * Lines the match up with the beats in .claude/skills/demo-script/SKILL.md.
 * In real seconds from the first tick:
 *
 *   0:00.0 kickoff phase, 0:03.0 play starts, 1:28.5 half time,
 *   1:34.5 second half, 1:45.0 THE goal, 3:00.0 full time,
 *   3:05.0 settlement, 3:30.0 ad break.
 *
 * A half lasts 85.5s here, against 60s in a normal match.
 */
export const DEMO_TIMING: MatchTiming = {
  matchMinutesPerTick: 45 / 855,
  kickoffSeconds: 3,
  halfTimeSeconds: 6,
  fullTimeSeconds: 5,
  settlementSeconds: 25,
};

/**
 * One goal, for the backed side, after the bet window at 1:15 has closed.
 * It ends 1-0, so the 1:45 goal is the one that pays out. Near misses and
 * yellow cards outside this list still roll from DEMO_SEED; goals and red
 * cards cannot.
 */
export const DEMO_EVENT_SCRIPT: readonly ScriptedEvent[] = [
  { minute: 23, event: { type: "nearMiss", minute: 23, team: "home" } },
  { minute: 50.5, event: { type: "goal", minute: 50.5, team: "home", scorerNumber: 9 } },
  { minute: 66, event: { type: "card", minute: 66, team: "away", colour: "yellow" } },
  { minute: 84, event: { type: "nearMiss", minute: 84, team: "away" } },
];

const DEMO_OPTIONS: TickOptions = { script: DEMO_EVENT_SCRIPT, timing: DEMO_TIMING };

export function createDemoMatch(): MatchState {
  const home = TEAMS_BY_ID[DEMO_HOME_TEAM_ID];
  const away = TEAMS_BY_ID[DEMO_AWAY_TEAM_ID];
  return createMatch(DEMO_SEED, home, away, DEMO_FORM_HOME, DEMO_FORM_AWAY);
}

/** A fresh rng for the demo match. Reuse the same instance across ticks. */
export function createDemoRng(): Rng {
  return mulberry32(DEMO_SEED);
}

/** Advances a demo match by one tick, applying the scripted events and demo timing. */
export function tickDemoMatch(state: MatchState, rng: Rng): MatchState {
  return tick(state, rng, DEMO_OPTIONS);
}

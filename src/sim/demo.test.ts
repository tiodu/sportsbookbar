import { describe, expect, it } from "vitest";
import {
  DEMO_BACKED_SIDE,
  DEMO_EVENT_SCRIPT,
  createDemoMatch,
  createDemoRng,
  tickDemoMatch,
} from "./demo";
import { TICK_SECONDS, type MatchState } from "./match";

/** Every state of the demo, indexed by tick; index * TICK_SECONDS is real seconds. */
function runDemo(ticks: number): MatchState[] {
  const rng = createDemoRng();
  const states = [createDemoMatch()];
  for (let i = 0; i < ticks; i++) {
    states.push(tickDemoMatch(states[i]!, rng));
  }
  return states;
}

const secondsUntil = (states: MatchState[], reached: (s: MatchState) => boolean) =>
  states.findIndex(reached) * TICK_SECONDS;

describe("demo mode", () => {
  it("produces the same goals at the same minutes on every run", () => {
    function runToFullTime() {
      let state = createDemoMatch();
      const rng = createDemoRng();
      const totalTicks = 4000;
      for (let i = 0; i < totalTicks; i++) {
        state = tickDemoMatch(state, rng);
      }
      return state;
    }

    const runA = runToFullTime();
    const runB = runToFullTime();
    expect(runA).toEqual(runB);

    const scriptedGoals = DEMO_EVENT_SCRIPT.filter((s) => s.event.type === "goal");
    const actualGoals = runA.events.filter((e) => e.type === "goal");
    expect(actualGoals.length).toBe(scriptedGoals.length);
    for (const scripted of scriptedGoals) {
      expect(actualGoals.some((g) => g.minute === scripted.minute)).toBe(true);
    }
  });

  it("hits the demo script's beats in real seconds", () => {
    const states = runDemo(2200);
    const goalAt = secondsUntil(states, (s) => s.homeGoals + s.awayGoals > 0);
    expect(Math.abs(goalAt - 105)).toBeLessThanOrEqual(1);
    const fullTimeAt = secondsUntil(states, (s) => s.phase === "fullTime");
    expect(Math.abs(fullTimeAt - 180)).toBeLessThanOrEqual(1);
    const adBreakAt = secondsUntil(states, (s) => s.phase === "adBreak");
    expect(Math.abs(adBreakAt - 210)).toBeLessThanOrEqual(1);

    // Live football, not a pause, when the telly and the bet are shown.
    expect(states[45 / TICK_SECONDS]!.phase).toBe("firstHalf");
    expect(states[75 / TICK_SECONDS]!.phase).toBe("firstHalf");
  });

  it("the backed side scores the only goal, wins, and sees no red card", () => {
    const end = runDemo(2200).at(-1)!;
    const backed = DEMO_BACKED_SIDE === "home" ? end.homeGoals : end.awayGoals;
    expect(backed).toBe(1);
    expect(end.homeGoals + end.awayGoals).toBe(1);
    expect(end.events.some((e) => e.type === "card" && e.colour === "red")).toBe(false);
  });

  it("the backed side is the clear favourite pre-match and at 1:15, and shortens on the goal", () => {
    const states = runDemo(1100);
    const other = DEMO_BACKED_SIDE === "home" ? "away" : "home";
    for (const second of [0, 75]) {
      const prices = states[second / TICK_SECONDS]!.liveOdds.matchWinner;
      expect(prices[DEMO_BACKED_SIDE]!).toBeLessThan(2);
      expect(prices[other]! / prices[DEMO_BACKED_SIDE]!).toBeGreaterThan(2);
    }
    const before = states[1040]!.liveOdds.matchWinner[DEMO_BACKED_SIDE]!;
    const after = states[1060]!.liveOdds.matchWinner[DEMO_BACKED_SIDE]!;
    expect(before - after).toBeGreaterThan(0.3);
  });
});

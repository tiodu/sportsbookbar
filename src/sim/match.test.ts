import { describe, expect, it } from "vitest";
import {
  AD_BREAK_DURATION_SECONDS,
  HALF_LENGTH_MINUTES,
  TICK_SECONDS,
  createMatch,
  tick,
} from "./match";
import { MAX_PRICE } from "./odds";
import { generateFixtures } from "./season";
import { TEAMS, TEAMS_BY_ID } from "./teams";
import { mulberry32 } from "./rng";

const home = TEAMS_BY_ID.ARI;
const away = TEAMS_BY_ID.LEO;

function runTicks(count: number, seed = 1) {
  const rng = mulberry32(seed);
  let state = createMatch(seed, home, away, 1.0, 1.0);
  for (let i = 0; i < count; i++) {
    state = tick(state, rng);
  }
  return state;
}

describe("createMatch", () => {
  it("starts at kickoff, minute 0, scoreless, with pre-match odds already set", () => {
    const state = createMatch(1, home, away, 1.0, 1.0);
    expect(state.phase).toBe("kickoff");
    expect(state.minute).toBe(0);
    expect(state.homeGoals).toBe(0);
    expect(state.awayGoals).toBe(0);
    expect(state.events).toEqual([]);
    expect(state.liveOdds.matchWinner.home).toBeGreaterThan(1);
  });
});

describe("tick", () => {
  it("emits exactly one kickoff event, on the very first tick", () => {
    const rng = mulberry32(1);
    const state0 = createMatch(1, home, away, 1.0, 1.0);
    const state1 = tick(state0, rng);
    expect(state1.events.filter((e) => e.type === "kickoff").length).toBe(1);
    const state2 = tick(state1, rng);
    expect(state2.events.filter((e) => e.type === "kickoff").length).toBe(1);
  });

  it("progresses through every phase in order, ending steady in adBreak", () => {
    // Enough ticks to comfortably clear kickoff + both halves + halfTime +
    // fullTime + settlement + into adBreak.
    const totalMatchTicks = Math.ceil(90 / 0.075);
    const state = runTicks(totalMatchTicks + 2000);
    expect(state.phase).toBe("adBreak");
    expect(state.minute).toBe(HALF_LENGTH_MINUTES * 2);
  });

  it("stays in adBreak once reached (terminal for a single MatchState)", () => {
    const totalMatchTicks = Math.ceil(90 / 0.075);
    const settled = runTicks(totalMatchTicks + 2000);
    const rng = mulberry32(1);
    const next = tick(settled, rng);
    expect(next.phase).toBe("adBreak");
  });

  it("is fully deterministic for a given seed", () => {
    const a = runTicks(5000, 42);
    const b = runTicks(5000, 42);
    expect(a).toEqual(b);
  });

  it("fires exactly one halfTime event at 45 and one fullTime event at 90", () => {
    const state = runTicks(3000, 7);
    expect(state.events.filter((e) => e.type === "halfTime")).toEqual([
      { type: "halfTime", minute: 45 },
    ]);
    expect(state.events.filter((e) => e.type === "fullTime")).toEqual([
      { type: "fullTime", minute: 90 },
    ]);
  });

  it("plays 90 minutes in exactly 120 real seconds, with no float-drift tick", () => {
    const rng = mulberry32(1);
    let state = createMatch(1, home, away, 1.0, 1.0);
    let playTicks = 0;
    while (state.phase !== "fullTime") {
      if (state.phase === "firstHalf" || state.phase === "secondHalf") playTicks += 1;
      state = tick(state, rng);
    }
    expect(playTicks).toBe(1200);
  });

  it("reprices on a red card, against the side sent off", () => {
    const script = [
      { minute: 20, event: { type: "card", minute: 20, team: "home", colour: "red" } },
    ] as const;
    const rng = mulberry32(3);
    let state = createMatch(1, home, away, 1.0, 1.0);
    const before = state.liveOdds;
    while (state.sentOff.home === 0) {
      expect(state.liveOdds).toBe(before); // nothing else has moved the price
      state = tick(state, rng, { script });
    }
    expect(state.phase).toBe("firstHalf");
    expect(state.liveOdds.matchWinner.home!).toBeGreaterThan(before.matchWinner.home!);
    expect(state.liveOdds.matchWinner.away!).toBeLessThan(before.matchWinner.away!);
  });

  it("only ever holds sane or suspended prices, and suspends everything at full time", () => {
    for (let seed = 0; seed < 100; seed++) {
      const rng = mulberry32(seed);
      let state = createMatch(seed, home, away, 1.0, 1.0);
      let checked: typeof state.liveOdds | null = null;
      while (state.phase !== "fullTime") {
        state = tick(state, rng);
        if (state.liveOdds === checked) continue;
        checked = state.liveOdds;
        for (const market of Object.values(checked)) {
          for (const price of Object.values(market) as (number | null)[]) {
            if (price !== null && !(price > 1 && price <= MAX_PRICE)) {
              throw new Error(`seed ${seed}, minute ${state.minute}: price ${price}`);
            }
          }
        }
      }
      expect(state.liveOdds).toEqual({
        matchWinner: { home: null, draw: null, away: null },
        overUnder: { over: null, under: null },
        btts: { yes: null, no: null },
      });
    }
  });

  it("keeps cards and reds in the spec's range, with Scorpio City the dirtiest", () => {
    const rng = mulberry32(11);
    const cards = new Map(TEAMS.map((t) => [t.id, 0]));
    let matches = 0;
    let reds = 0;
    for (let season = 0; season < 20; season++) {
      for (const fixture of generateFixtures(TEAMS.map((t) => t.id))) {
        let state = createMatch(1, TEAMS_BY_ID[fixture.home], TEAMS_BY_ID[fixture.away], 1, 1);
        while (state.phase !== "fullTime") state = tick(state, rng);
        matches += 1;
        for (const event of state.events) {
          if (event.type !== "card") continue;
          const id = event.team === "home" ? fixture.home : fixture.away;
          cards.set(id, cards.get(id)! + 1);
          if (event.colour === "red") reds += 1;
        }
      }
    }
    const total = [...cards.values()].reduce((a, b) => a + b, 0);
    expect(total / matches).toBeGreaterThan(3);
    expect(total / matches).toBeLessThan(5);
    expect(reds / matches).toBeGreaterThan(0.1);
    expect(reds / matches).toBeLessThan(0.25);
    const others = [...cards].filter(([id]) => id !== "SCO").map(([, n]) => n);
    expect(cards.get("SCO")!).toBeGreaterThan(Math.max(...others) * 1.25);
  });

  it("respects the fixed 10Hz tick rate constant", () => {
    expect(TICK_SECONDS).toBe(0.1);
  });

  it("documents a positive ad-break duration for callers to use", () => {
    expect(AD_BREAK_DURATION_SECONDS).toBeGreaterThan(0);
  });
});

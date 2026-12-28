/**
 * The match state machine and the fixed 10Hz tick function, per
 * docs/ARCHITECTURE.md's Time and Match lifecycle sections.
 */

import type { Rng } from "./rng";
import type { Team } from "./teams";
import {
  buildScoreMatrix,
  computeMatchLambdas,
  priceBtts,
  priceMatchWinner,
  priceOverUnder,
  remainingLambda,
  type BttsPrices,
  type MatchWinnerPrices,
  type OverUnderPrices,
} from "./odds";
import {
  RED_CARD_LAMBDA_FACTOR,
  RED_CARD_SHARE,
  applyExpectedRedCards,
  computeCardRate,
  computeNearMissRates,
  rollTickEvents,
  type MatchEvent,
  type TickRates,
} from "./events";

export type MatchPhase =
  | "kickoff"
  | "firstHalf"
  | "halfTime"
  | "secondHalf"
  | "fullTime"
  | "settlement"
  | "adBreak";

// Fixed 10Hz sim clock, per docs/ARCHITECTURE.md.
export const TICK_SECONDS = 0.1;
// "120 real seconds equals 90 match minutes... one sim tick is 0.1 real
// seconds, so 0.075 match minutes" — docs/ARCHITECTURE.md, Time section.
export const MATCH_MINUTES_PER_TICK = 0.075;
export const HALF_LENGTH_MINUTES = 45;

/**
 * How match time maps onto real time. Pure presentation: it changes how
 * long a match takes to watch, never its expected goals, cards or prices.
 */
export interface MatchTiming {
  /** Rounded so that a half is a whole number of ticks. */
  readonly matchMinutesPerTick: number;
  readonly kickoffSeconds: number;
  readonly halfTimeSeconds: number;
  readonly fullTimeSeconds: number;
  readonly settlementSeconds: number;
}

// The pauses aren't given in the architecture doc. Chosen for a
// believable presentational pace; tune freely.
export const DEFAULT_TIMING: MatchTiming = {
  matchMinutesPerTick: MATCH_MINUTES_PER_TICK,
  kickoffSeconds: 3,
  halfTimeSeconds: 15,
  fullTimeSeconds: 3,
  settlementSeconds: 5,
};

export const AD_BREAK_DURATION_SECONDS = 20;

function secondsToTicks(seconds: number): number {
  return Math.round(seconds / TICK_SECONDS);
}

export interface LiveOdds {
  matchWinner: MatchWinnerPrices;
  overUnder: OverUnderPrices;
  btts: BttsPrices;
}

export interface ScriptedEvent {
  minute: number;
  event: MatchEvent;
}

export interface TickOptions {
  /**
   * Forces specific events at specific minutes. While a script is active,
   * goals and red cards come only from it (see src/sim/demo.ts).
   */
  readonly script?: readonly ScriptedEvent[];
  readonly timing?: MatchTiming;
}

export interface SentOff {
  home: number;
  away: number;
}

export interface MatchState {
  readonly seed: number;
  readonly home: Team;
  readonly away: Team;
  readonly formHome: number;
  readonly formAway: number;
  readonly baseLambdaHome: number;
  readonly baseLambdaAway: number;
  readonly phase: MatchPhase;
  readonly phaseElapsedTicks: number;
  readonly minute: number;
  readonly homeGoals: number;
  readonly awayGoals: number;
  readonly sentOff: SentOff;
  readonly events: readonly MatchEvent[];
  readonly liveOdds: LiveOdds;
}

type PricingState = Omit<MatchState, "liveOdds">;

/** Attaches odds priced from the state's own score, clock and red cards. */
function reprice(state: PricingState): MatchState {
  return { ...state, liveOdds: computeLiveOdds(state) };
}

function computeLiveOdds(state: PricingState): LiveOdds {
  const { home, away, sentOff, minute, homeGoals, awayGoals } = state;
  const { lambdaHome, lambdaAway } = applyExpectedRedCards(
    {
      lambdaHome: state.baseLambdaHome * RED_CARD_LAMBDA_FACTOR ** sentOff.home,
      lambdaAway: state.baseLambdaAway * RED_CARD_LAMBDA_FACTOR ** sentOff.away,
    },
    home,
    away,
    HALF_LENGTH_MINUTES * 2 - minute,
  );
  const remHome = remainingLambda(lambdaHome, minute);
  const remAway = remainingLambda(lambdaAway, minute);
  const matrix = buildScoreMatrix(remHome, remAway);
  return {
    matchWinner: priceMatchWinner(matrix, homeGoals, awayGoals),
    overUnder: priceOverUnder(matrix, homeGoals + awayGoals),
    btts: priceBtts(matrix, homeGoals, awayGoals),
  };
}

/** Creates a fresh match at kickoff, with pre-match odds already priced. */
export function createMatch(
  seed: number,
  home: Team,
  away: Team,
  formHome: number,
  formAway: number,
): MatchState {
  const { lambdaHome, lambdaAway } = computeMatchLambdas(
    home.attack,
    home.defence,
    away.attack,
    away.defence,
    formHome,
    formAway,
  );
  const sentOff: SentOff = { home: 0, away: 0 };
  return reprice({
    seed,
    home,
    away,
    formHome,
    formAway,
    baseLambdaHome: lambdaHome,
    baseLambdaAway: lambdaAway,
    phase: "kickoff",
    phaseElapsedTicks: 0,
    minute: 0,
    homeGoals: 0,
    awayGoals: 0,
    sentOff,
    events: [],
  });
}

function effectiveRates(state: MatchState): TickRates {
  const homeMultiplier = RED_CARD_LAMBDA_FACTOR ** state.sentOff.home;
  const awayMultiplier = RED_CARD_LAMBDA_FACTOR ** state.sentOff.away;
  const nearMiss = computeNearMissRates(
    state.home.attack,
    state.home.defence,
    state.away.attack,
    state.away.defence,
    state.formHome,
    state.formAway,
  );
  return {
    goalHome: state.baseLambdaHome * homeMultiplier,
    goalAway: state.baseLambdaAway * awayMultiplier,
    nearMissHome: nearMiss.home * homeMultiplier,
    nearMissAway: nearMiss.away * awayMultiplier,
    cardHome: computeCardRate(state.home.id, state.home.defence),
    cardAway: computeCardRate(state.away.id, state.away.defence),
    redCardShare: RED_CARD_SHARE,
  };
}

function withEvents(
  state: MatchState,
  newEvents: readonly MatchEvent[],
): readonly MatchEvent[] {
  return newEvents.length > 0 ? [...state.events, ...newEvents] : state.events;
}

function tickPlay(
  state: MatchState,
  rng: Rng,
  { script, timing = DEFAULT_TIMING }: TickOptions,
  halfStartMinute: number,
  nextPhase: "halfTime" | "fullTime",
): MatchState {
  // The clock is derived from a tick count, not accumulated, so float drift
  // can't add a tick to a half.
  const ticksPerHalf = Math.round(HALF_LENGTH_MINUTES / timing.matchMinutesPerTick);
  const tickMinutes = HALF_LENGTH_MINUTES / ticksPerHalf;
  const elapsedTicks = state.phaseElapsedTicks + 1;
  const halfIsOver = elapsedTicks >= ticksPerHalf;
  const nextMinute = halfIsOver
    ? halfStartMinute + HALF_LENGTH_MINUTES
    : halfStartMinute + elapsedTicks * tickMinutes;

  const scripted = script?.filter((s) => s.minute > state.minute && s.minute <= nextMinute) ?? [];

  // Once a script is active, goals and red cards are ONLY ever the
  // scripted ones — otherwise a random one on some other tick could still
  // flip the outcome the script is meant to guarantee. Near misses and
  // yellows don't affect the result, so they keep rolling for texture.
  const rates = effectiveRates(state);
  const randomRates = script ? { ...rates, goalHome: 0, goalAway: 0, redCardShare: 0 } : rates;
  const randomEvents = rollTickEvents(rng, state.minute, tickMinutes, randomRates);
  const rolled = [...scripted.map((s) => s.event), ...randomEvents];

  let homeGoals = state.homeGoals;
  let awayGoals = state.awayGoals;
  let sentOff = state.sentOff;
  let oddsChanged = halfIsOver;

  for (const event of rolled) {
    if (event.type === "goal") {
      if (event.team === "home") homeGoals += 1;
      else awayGoals += 1;
      oddsChanged = true;
    } else if (event.type === "card" && event.colour === "red") {
      sentOff =
        event.team === "home"
          ? { ...sentOff, home: sentOff.home + 1 }
          : { ...sentOff, away: sentOff.away + 1 };
      oddsChanged = true;
    }
  }

  if (halfIsOver) {
    rolled.push({ type: nextPhase, minute: nextMinute });
  }

  const next: MatchState = {
    ...state,
    minute: nextMinute,
    homeGoals,
    awayGoals,
    sentOff,
    events: withEvents(state, rolled),
    phase: halfIsOver ? nextPhase : state.phase,
    phaseElapsedTicks: halfIsOver ? 0 : elapsedTicks,
  };
  return oddsChanged ? reprice(next) : next;
}

function tickPause(
  state: MatchState,
  durationSeconds: number,
  nextPhase: MatchPhase,
): MatchState {
  const ticksSoFar = state.phaseElapsedTicks + 1;
  if (ticksSoFar >= secondsToTicks(durationSeconds)) {
    return { ...state, phase: nextPhase, phaseElapsedTicks: 0 };
  }
  return { ...state, phaseElapsedTicks: ticksSoFar };
}

/**
 * Advances the match by exactly one 10Hz tick. Pass the same `rng`
 * instance across the whole match's lifetime (create it once via
 * `mulberry32(seed)`) — recreating it from the seed each call would
 * replay the same random draws every tick.
 *
 * `options` must likewise stay the same for the whole match. It carries the
 * demo's scripted events and time compression; omit it for a normal match.
 */
export function tick(state: MatchState, rng: Rng, options: TickOptions = {}): MatchState {
  const { timing = DEFAULT_TIMING } = options;
  switch (state.phase) {
    case "kickoff": {
      const isEntry = state.phaseElapsedTicks === 0;
      const withKickoffEvent = isEntry
        ? withEvents(state, [{ type: "kickoff", minute: 0 }])
        : state.events;
      return tickPause({ ...state, events: withKickoffEvent }, timing.kickoffSeconds, "firstHalf");
    }

    case "firstHalf":
      return tickPlay(state, rng, options, 0, "halfTime");

    case "halfTime":
      return tickPause(state, timing.halfTimeSeconds, "secondHalf");

    case "secondHalf":
      return tickPlay(state, rng, options, HALF_LENGTH_MINUTES, "fullTime");

    case "fullTime":
      return tickPause(state, timing.fullTimeSeconds, "settlement");

    case "settlement":
      return tickPause(state, timing.settlementSeconds, "adBreak");

    case "adBreak":
      // Terminal here — starting the next fixture is a season-level
      // decision made by whatever calls tick() (future store code), not
      // something match.ts decides on its own. AD_BREAK_DURATION_SECONDS
      // documents the intended presentational pace for that caller.
      return { ...state, phaseElapsedTicks: state.phaseElapsedTicks + 1 };
  }
}

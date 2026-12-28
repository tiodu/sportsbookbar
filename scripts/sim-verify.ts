/**
 * The calibration test at the bottom of docs/LEAGUE-SPEC.md, run as
 * "npm run sim:verify". Lives outside src/sim/ (which imports only from
 * ./index.ts, per CLAUDE.md non-negotiable #1) and imports only the
 * public API surface, same as any other consumer would.
 *
 * It has two halves, because the first cannot fail on calibration:
 *
 * 1. 10,000 quick-simmed seasons. Scores are sampled from the same matrix
 *    that sets the probabilities, so this checks the league's shape (goals,
 *    home advantage, spread) and that the sampler is sound. It says nothing
 *    about the engine the player actually watches.
 * 2. Live seasons, played tick by tick through createMatch()/tick(). The
 *    realised results are compared with the probabilities recovered from the
 *    PRICED odds, margin divided out, bucket by bucket. Nothing here is
 *    shared between the two sides, so a pricing error, or an engine that
 *    scores at a different rate from the one priced, fails it.
 *
 * "No club finishing on more than 85% or fewer than 15% of available
 * points" is read here as each club's *average* points fraction across
 * all simulated seasons, not a per-season hard cap — a single season's
 * points fraction is expected to swing widely by chance (that's the
 * "season feels like it has a narrative" bit in the league spec's Goal
 * model section), and a hard per-season cap checked across 10,000 x 12
 * = 120,000 team-seasons would fail on outlier variance alone even for
 * a well-balanced model.
 */

import {
  OVERROUND,
  TEAMS,
  TEAMS_BY_ID,
  computeForm,
  createMatch,
  generateFixtures,
  mulberry32,
  simulateSeason,
  tick,
  type MatchResult,
  type Price,
  type TeamId,
} from "../src/sim/index";

const SEASON_COUNT = 10_000;
const SIM_VERIFY_SEED = 777; // fixed, for reproducible verification runs
const CALIBRATION_TOLERANCE_PP = 2;

const LIVE_SEASON_COUNT = 3_000;
const LIVE_SEED = 4242;
const BUCKET_WIDTH_PP = 5;
// A bucket is held to the 2pp tolerance only if that is at least this many
// standard errors, i.e. if a gap of 2pp could not plausibly be luck.
// Thinner buckets fail only on a gap beyond 2pp plus this many errors.
const REQUIRED_STANDARD_ERRORS = 3;
// About eight standard errors at this sample size.
const GOALS_TOLERANCE = 0.03;

const rng = mulberry32(SIM_VERIFY_SEED);

let totalMatches = 0;
let totalGoals = 0;
let homeWins = 0;
let draws = 0;
let awayWins = 0;
let sumPredictedHome = 0;
let sumPredictedDraw = 0;
let sumPredictedAway = 0;

const pointsFractionSum = new Map<TeamId, number>(TEAMS.map((t) => [t.id, 0]));
const seasonsCounted = new Map<TeamId, number>(TEAMS.map((t) => [t.id, 0]));

for (let s = 0; s < SEASON_COUNT; s++) {
  const { results, table } = simulateSeason(rng, TEAMS);

  for (const result of results) {
    totalMatches += 1;
    totalGoals += result.homeGoals + result.awayGoals;
    if (result.homeGoals > result.awayGoals) homeWins += 1;
    else if (result.homeGoals === result.awayGoals) draws += 1;
    else awayWins += 1;

    sumPredictedHome += result.preMatchProbabilities.home;
    sumPredictedDraw += result.preMatchProbabilities.draw;
    sumPredictedAway += result.preMatchProbabilities.away;
  }

  for (const row of table) {
    const maxPoints = row.played * 3;
    const fraction = maxPoints > 0 ? row.points / maxPoints : 0;
    pointsFractionSum.set(row.teamId, (pointsFractionSum.get(row.teamId) ?? 0) + fraction);
    seasonsCounted.set(row.teamId, (seasonsCounted.get(row.teamId) ?? 0) + 1);
  }
}

const meanGoalsPerMatch = totalGoals / totalMatches;
const homeWinRate = homeWins / totalMatches;
const drawRate = draws / totalMatches;
const awayWinRate = awayWins / totalMatches;
const avgPredictedHome = sumPredictedHome / totalMatches;
const avgPredictedDraw = sumPredictedDraw / totalMatches;
const avgPredictedAway = sumPredictedAway / totalMatches;

interface Check {
  label: string;
  pass: boolean;
  detail: string;
}

const checks: Check[] = [];

checks.push({
  label: "Mean goals per match in [2.4, 3.0]",
  pass: meanGoalsPerMatch >= 2.4 && meanGoalsPerMatch <= 3.0,
  detail: meanGoalsPerMatch.toFixed(3),
});

checks.push({
  label: "Home win rate in [42%, 48%]",
  pass: homeWinRate >= 0.42 && homeWinRate <= 0.48,
  detail: `${(homeWinRate * 100).toFixed(2)}%`,
});

checks.push({
  label: "Draw rate in [22%, 28%]",
  pass: drawRate >= 0.22 && drawRate <= 0.28,
  detail: `${(drawRate * 100).toFixed(2)}%`,
});

let spreadOk = true;
const spreadDetails: string[] = [];
for (const team of TEAMS) {
  const seasons = seasonsCounted.get(team.id) ?? 0;
  const avgFraction = seasons > 0 ? (pointsFractionSum.get(team.id) ?? 0) / seasons : 0;
  const ok = avgFraction >= 0.15 && avgFraction <= 0.85;
  if (!ok) spreadOk = false;
  spreadDetails.push(`${team.id} ${(avgFraction * 100).toFixed(1)}%`);
}
checks.push({
  label: "No club averaging outside [15%, 85%] of available points across all seasons",
  pass: spreadOk,
  detail: spreadDetails.join(", "),
});

function calibrationCheck(label: string, predicted: number, realised: number): Check {
  const gapPp = Math.abs(predicted - realised) * 100;
  return {
    label: `Quick sim, ${label}: model probability tracks realised frequency (within ${CALIBRATION_TOLERANCE_PP}pp)`,
    pass: gapPp <= CALIBRATION_TOLERANCE_PP,
    detail: `predicted ${(predicted * 100).toFixed(2)}% vs realised ${(realised * 100).toFixed(2)}% (gap ${gapPp.toFixed(2)}pp)`,
  };
}
checks.push(calibrationCheck("Home win", avgPredictedHome, homeWinRate));
checks.push(calibrationCheck("Draw", avgPredictedDraw, drawRate));
checks.push(calibrationCheck("Away win", avgPredictedAway, awayWinRate));

// --- The live tick engine against its own prices ---

interface Bucket {
  selection: string;
  index: number;
  count: number;
  hits: number;
  impliedSum: number;
}
const buckets = new Map<string, Bucket>();

function impliedProbability(price: Price): number {
  if (price === null) throw new Error("A pre-match selection is suspended");
  return 1 / price / OVERROUND;
}

function record(selection: string, price: Price, won: boolean): void {
  const implied = impliedProbability(price);
  const index = Math.floor((implied * 100) / BUCKET_WIDTH_PP);
  const key = `${selection}:${index}`;
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { selection, index, count: 0, hits: 0, impliedSum: 0 };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  bucket.hits += won ? 1 : 0;
  bucket.impliedSum += implied;
}

/** The Poisson mean whose P(two goals or fewer) equals `under`. */
function goalsImpliedByUnder(under: number): number {
  let low = 0;
  let high = 20;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (Math.exp(-mid) * (1 + mid + (mid * mid) / 2) > under) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

const liveRng = mulberry32(LIVE_SEED);
const fixtures = generateFixtures(TEAMS.map((t) => t.id));
const cardsByTeam = new Map<TeamId, number>(TEAMS.map((t) => [t.id, 0]));
let liveMatches = 0;
let liveGoals = 0;
let liveGoalsSquared = 0;
let pricedGoals = 0;
let cards = 0;
let reds = 0;

for (let s = 0; s < LIVE_SEASON_COUNT; s++) {
  const results: MatchResult[] = [];
  for (const { matchday, home, away } of fixtures) {
    let state = createMatch(
      s,
      TEAMS_BY_ID[home],
      TEAMS_BY_ID[away],
      computeForm(results, home),
      computeForm(results, away),
    );
    const { matchWinner, overUnder, btts } = state.liveOdds;
    while (state.phase !== "fullTime") state = tick(state, liveRng);

    const { homeGoals, awayGoals } = state;
    const total = homeGoals + awayGoals;
    const bothScored = homeGoals > 0 && awayGoals > 0;
    record("home", matchWinner.home, homeGoals > awayGoals);
    record("draw", matchWinner.draw, homeGoals === awayGoals);
    record("away", matchWinner.away, homeGoals < awayGoals);
    record("over 2.5", overUnder.over, total > 2.5);
    record("under 2.5", overUnder.under, total < 2.5);
    record("btts yes", btts.yes, bothScored);
    record("btts no", btts.no, !bothScored);

    liveMatches += 1;
    liveGoals += total;
    liveGoalsSquared += total * total;
    pricedGoals += goalsImpliedByUnder(impliedProbability(overUnder.under));
    for (const event of state.events) {
      if (event.type !== "card") continue;
      cards += 1;
      if (event.colour === "red") reds += 1;
      const id = event.team === "home" ? home : away;
      cardsByTeam.set(id, (cardsByTeam.get(id) ?? 0) + 1);
    }
    results.push({
      matchday,
      home,
      away,
      homeGoals,
      awayGoals,
      preMatchProbabilities: {
        home: impliedProbability(matchWinner.home),
        draw: impliedProbability(matchWinner.draw),
        away: impliedProbability(matchWinner.away),
      },
    });
  }
}

const bucketLines: string[] = [];
let judged = 0;
let thin = 0;
let badBuckets = 0;
let worstJudgedGap = 0;
const selections = ["home", "draw", "away", "over 2.5", "under 2.5", "btts yes", "btts no"];
for (const b of [...buckets.values()].sort(
  (x, y) => selections.indexOf(x.selection) - selections.indexOf(y.selection) || x.index - y.index,
)) {
  const implied = b.impliedSum / b.count;
  const realised = b.hits / b.count;
  const gapPp = (realised - implied) * 100;
  // From the implied probability, so an empty-handed tiny bucket isn't
  // credited with zero error.
  const errorPp = Math.sqrt((implied * (1 - implied)) / b.count) * 100;
  const isJudged = errorPp * REQUIRED_STANDARD_ERRORS <= CALIBRATION_TOLERANCE_PP;
  const limit = CALIBRATION_TOLERANCE_PP + (isJudged ? 0 : REQUIRED_STANDARD_ERRORS * errorPp);
  const ok = Math.abs(gapPp) <= limit;
  if (!ok) badBuckets += 1;
  if (isJudged) {
    judged += 1;
    worstJudgedGap = Math.max(worstJudgedGap, Math.abs(gapPp));
  } else {
    thin += 1;
  }
  const from = b.index * BUCKET_WIDTH_PP;
  bucketLines.push(
    `  ${ok ? "ok  " : "FAIL"} ${b.selection.padEnd(10)} ${`${from}-${from + BUCKET_WIDTH_PP}%`.padEnd(8)}` +
      ` n=${String(b.count).padStart(6)}  implied ${(implied * 100).toFixed(2).padStart(5)}%` +
      `  realised ${(realised * 100).toFixed(2).padStart(5)}%  gap ${gapPp >= 0 ? "+" : ""}${gapPp.toFixed(2)}pp` +
      ` (s.e. ${errorPp.toFixed(2)})${isJudged ? "" : "  thin sample"}`,
  );
}

checks.push({
  label: `Live engine: results track priced odds within ${CALIBRATION_TOLERANCE_PP}pp in every bucket the sample supports`,
  pass: badBuckets === 0 && judged > 0,
  detail: `${judged} buckets judged, worst gap ${worstJudgedGap.toFixed(2)}pp; ${thin} too thin for a 2pp verdict; ${badBuckets} failed`,
});

const liveMean = liveGoals / liveMatches;
const pricedMean = pricedGoals / liveMatches;
const goalsError = Math.sqrt((liveGoalsSquared / liveMatches - liveMean ** 2) / liveMatches);
checks.push({
  label: `Live engine: goals per match within ${GOALS_TOLERANCE} of the goals the over/under price implies`,
  pass: Math.abs(liveMean - pricedMean) <= GOALS_TOLERANCE,
  detail: `live ${liveMean.toFixed(3)} (s.e. ${goalsError.toFixed(3)}) vs priced ${pricedMean.toFixed(3)}, gap ${(liveMean - pricedMean).toFixed(3)}`,
});

const cardsPerMatch = cards / liveMatches;
const redsPerMatch = reds / liveMatches;
checks.push({
  label: "Live engine: 3 to 5 cards and 0.1 to 0.25 reds per match",
  pass:
    cardsPerMatch >= 3 && cardsPerMatch <= 5 && redsPerMatch >= 0.1 && redsPerMatch <= 0.25,
  detail: `${cardsPerMatch.toFixed(2)} cards, ${redsPerMatch.toFixed(3)} reds`,
});

const [dirtiest, runnerUp] = [...cardsByTeam].sort((a, b) => b[1] - a[1]);
const perTeamMatch = (n: number) => (n / ((liveMatches * 2) / TEAMS.length)).toFixed(2);
checks.push({
  label: "Live engine: Scorpio City lead the league in cards",
  pass: dirtiest![0] === "SCO",
  detail: `${dirtiest![0]} ${perTeamMatch(dirtiest![1])} a match, then ${runnerUp![0]} ${perTeamMatch(runnerUp![1])}`,
});

console.log(
  `Live engine: ${liveMatches.toLocaleString()} matches played tick by tick (seed ${LIVE_SEED}).`,
);
console.log("Realised frequency against probability implied by the priced odds:\n");
console.log(`${bucketLines.join("\n")}\n`);
console.log(
  `Quick sim: ${SEASON_COUNT.toLocaleString()} seasons, ${totalMatches.toLocaleString()} matches (seed ${SIM_VERIFY_SEED}).\n`,
);
for (const check of checks) {
  console.log(`${check.pass ? "PASS" : "FAIL"}  ${check.label}`);
  console.log(`      ${check.detail}`);
}

const allPass = checks.every((c) => c.pass);
console.log(`\n${allPass ? "All checks passed." : "One or more checks FAILED."}`);
process.exit(allPass ? 0 : 1);

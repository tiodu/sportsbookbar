import { useState } from "react";
import { useFrame } from "@react-three/fiber";

// One conversation for the whole room, so bubbles never pile up. Each turn is
// one speaker's line, then quiet.
const LINE_SECONDS = 4;
const GAP_SECONDS = 3;
const TURN_SECONDS = LINE_SECONDS + GAP_SECONDS;

/** Everyone who talks, in turn order. */
export const SPEAKERS = ["bartender", "patron0", "patron2", "patron1"] as const;
export type Speaker = (typeof SPEAKERS)[number];

/**
 * The line `speaker` is saying right now, or null while it isn't their turn.
 * Driven only by the scene clock, which every speaker shares, so at most one
 * of them ever gets a line.
 */
export function useBanterLine(speaker: Speaker, lines: readonly string[]): string | null {
  const [line, setLine] = useState<string | null>(null);

  useFrame(({ clock }) => {
    // Opens on a gap, so the room is seen before anyone speaks.
    const elapsed = clock.elapsedTime - GAP_SECONDS;
    const turn = Math.floor(elapsed / TURN_SECONDS);
    const isSpeaking =
      turn >= 0 &&
      elapsed - turn * TURN_SECONDS < LINE_SECONDS &&
      SPEAKERS[turn % SPEAKERS.length] === speaker;
    const round = Math.floor(turn / SPEAKERS.length);
    setLine(isSpeaking ? (lines[round % lines.length] ?? null) : null);
  });

  return line;
}

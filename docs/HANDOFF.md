# Handoff, 28 December 2026

Read this first in a new session. Branch: `claude/vite-react-three-scaffold-t7zfwr`. `main` still shows the old dark room and has not been updated; ask the owner before pushing there.

## Where the project is

- **Phase 1, fixes: done.** Live match engine, honest `sim:verify`, demo match timing (goal 1:45, full time 3:00), offline fonts, phone framing.
- **Phase 2, style: open.** The game currently runs the first toy style (`src/scene/pub/`). It works, but the owner no longer wants that look: it reads as childish for a betting product. Do not extend it.
- **Next phases:** 3 live telly, 4 the bet, 5 goal and win moments, 6 ad break, clubs, league table, 7 rehearsal.

## The style decision

| Version | Verdict | Page |
|---|---|---|
| Toy pub (Archero 2) | Liked, then rejected: too childish for gambling | https://claude.ai/artifact/3HuVbYviEUBUtQtF2aNoGA |
| Architect's model | "Could be a start", but bland, no soul | https://claude.ai/artifact/XNxxqXbbphmCeYZTG2pN2x |
| Painted regulars | Proposed, awaiting the owner's verdict | https://claude.ai/artifact/PQGqmrNKn5XBfRsVkPh9AU |

The owner liked these references: Beryl Cook, The Triplets of Belleville, Team Fortress 2, Disco Elysium, Thank Goodness You're Here!. Borrow qualities, never copy an artist's work.

The tension to hold: soul comes from adult caricature (age, wear, attitude), childishness from cute proportions. UK ad guidance flags child-oriented cartoon styles and exaggerated features, so test with "who is this for?" and get specialist advice before anything is public.

`.claude/skills/art-direction/SKILL.md` and `src/art/tokens.ts` still describe the toy style. Once the owner approves a style, rewrite both in one commit.

## Files for the painted style

`docs/style-test/`: portraits, plus the source that made them. `f.glsl` sculpts and lights the characters, `cast.cjs` holds each face's settings, `run.cjs` renders, `paint.py` applies the paint filter. Run from that folder: `Q=1.4 node run.cjs`, then `python3 paint.py 6 mossy`. `model-room.mjs` is the scene for the architect's model room, whose layout is the starting point for the painted room.

## Decided

- Mossy is the bartender. Demo match is Leo United v Pisces Harps.
- `leagueAvgGoals` is 1.22. The 15 to 85% points rule is an average across seasons.
- No subagents unless the owner asks.

## Waiting on the owner

1. Is "painted regulars" the style? Close-ups when talking to someone? A character artist?
2. Should odds drift with the clock in play? Recommended: yes. Today they only change on goals, red cards and half time.
3. Remove the casino machine and goal confetti? Recommended: yes. Both are in the demo script, so update it too.
4. When to update `main`.

## Not checked

- 60fps on a real laptop or phone.
- `npm run demo` is listed in CLAUDE.md but does not exist yet.

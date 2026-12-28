---
name: art-direction
description: Palette, lighting rig, typography and material rules for SportsbookBar. Load before any change to colour, light, material, font or UI styling anywhere in the codebase.
---

# SportsbookBar art direction

A toy pub you want to pick up. Chunky, bright and friendly, in the spirit of Archero 2, on a golden evening. Approved by the owner on 28 December 2026.

Visual reference, with renders of the room, cast, interface and goal moment: https://claude.ai/artifact/3HuVbYviEUBUtQtF2aNoGA. Its scene.js file is the test scene the renders came from. It is a reference for shapes, colours and light, not code to ship: it uses about 510 draw calls against a budget of 120.

Take the feel of Archero 2, never its characters, props, icons or interface art. Everything here is original.

## Palette

Token: honey, hex #D08A4C, use: counter top, tables, shelves, window frames.
Token: timber, hex #A35A30, use: counter body, rails, shelving.
Token: timberDark, hex #7A3F24, use: table legs, skirting, sign frame.
Token: plankLight, hex #D4975A, use: floor planks.
Token: plankMid, hex #C98A4E, use: floor planks.
Token: plankDark, hex #BD7C43, use: floor planks.
Token: plankGap, hex #7D4A28, use: floor base showing between planks.
Token: wallCream, hex #F4D9A6, use: upper walls, panels.
Token: wallCap, hex #FBE9C6, use: tops of the cutaway walls.
Token: foam, hex #FFF3DA, use: pint heads, scarf stripes, interface panels, text on dark.
Token: pubGreen, hex #2F8F63, use: wall panels, rug, Mossy's apron.
Token: pubGreenDark, hex #1F6B4B, use: panelling behind, lampshades, sign field.
Token: backdrop, hex #17453A, use: everything outside the room.
Token: stoolRed, hex #D9483B, use: bar stools, rug edge, plant pot.
Token: brassGold, hex #FFC94D, use: wins, the selected choice, sign lettering, player ring.
Token: tapBrass, hex #F2B63C, use: taps, foot rail, fittings.
Token: ink, hex #3A2030, use: outlines and text. Never pure black.
Token: screenNavy, hex #142436, use: scoreboard and behind data.
Token: pitch, hex #37C872, use: the pitch on the telly.
Token: crt, hex #35E0D6, use: live match information only.
Token: arcade, hex #B44BFF, use: the casino machine, and nothing else.
Token: alert, hex #E07050, use: errors, insufficient balance.

Characters, small props and light.

Token: blobCoral, hex #FF7F6B, use: player body.
Token: blobPeach, hex #F6CFA2, use: Mossy body.
Token: blobApricot, hex #F2A55C, use: Deco body.
Token: blobSand, hex #E8C8A8, use: Bridie body.
Token: blobLilac, hex #B9B2F5, use: Fitz body.
Token: cheek, hex #FF8F7A, use: cheeks.
Token: eyeShine, hex #FFFFFF, use: eye highlight only.
Token: capGrey, hex #6B6F78, use: Mossy cap.
Token: hairSilver, hex #DCD6E6, use: Bridie hair, Mossy moustache.
Token: leaf, hex #46A878, use: plant, light rug centre.
Token: stoutBrown, hex #4A2413, use: stout in a pint.
Token: machinePurple, hex #5C2F86, use: casino machine body, with arcade.
Token: tellyFrame, hex #2B2536, use: telly surround.
Token: skyBlue, hex #7CC8EE, use: evening sky through the window, top.
Token: skyGold, hex #FFD58A, use: evening sky, horizon.
Token: skyline, hex #6FA7A0, use: rooftops through the window.
Token: keyLight, hex #FFF0D2, use: key light. Never a surface colour.
Token: fillSky, hex #FFF4E0, use: hemisphere light, upper. Never a surface colour.
Token: fillGround, hex #C98A6A, use: hemisphere light, lower. Never a surface colour.
Token: lampGlow, hex #FFB65C, use: pendant light. Never a surface colour.

Teal means live match information. It never colours wood or walls, beyond a faint spill directly under the telly. Club colours are the twelve in the league spec, on kit, scarves, crests, bunting, confetti and scoreboards.

The older dark tokens stay in tokens.ts only until the room is rebuilt in this style, then they are deleted. Use none of them in new work.

## Shape

Everything is chunky: thick forms, rounded corners, oversized props. Nothing thin or sharp. The room is a small cutaway with thick wall tops, fuller than it is large.

## Shading and light

MeshToonMaterial with a soft four-step ramp. No image textures on the room. Nothing shiny except brass.

One warm key light casts the shadows, with a bright warm hemisphere fill and small warm pools under the pendant lamps. Shadows are soft and brown, never black. Tune values by eye against the reference renders.

Goal pulse: warm lights rise fast, over about 120ms, and settle over 1.4s.

## Outlines

Dark plum outline (ink) on characters and on things that matter: counter, telly, tables, stools, taps, pints, casino machine. Floor, walls and background props have none. Keep it even in thickness on screen, and check it at phone size.

## Characters

One rounded body, big face, two eyes with a highlight, pink cheeks, stub hands and feet, and one strong accessory each.

- Player: chosen club's scarf and a gold ring on the floor.
- Mossy: the bartender. Flat cap, moustache, green apron. He stands high enough to be seen over the counter.
- Deco: Leo United scarf, spiky hair.
- Bridie: Capricorn County scarf, grey bun, gold glasses, red wool.
- Fitz: Pisces Harps scarf, purple bobble hat.

## Interface

Flat solid fills, thick ink borders, large rounded corners. Buttons have a solid darker lower edge and press down when tapped. No gradients, glass or blurred shadows. The telly uses the same flat broadcast style on screenNavy.

## Typography

Role display, face Bevan: pub signage, headings, the bar's name. Victorian slab, the lettering you'd actually see on a Dublin shopfront. Used at large sizes only, never below 20px.
Role UI, face Karla: body copy, bet slip, buttons, NPC dialogue. Grotesque with enough character to not read as a system font.
Role data, face Barlow Condensed: scoreboards, timers, odds, league table. Broadcast condensed. Tabular figures on.

Three faces, hard limit. The display face is the risk in this palette and it only works if it stays rare.

## Composition

Camera is a fixed orthographic isometric. No rotation, no zoom in v1. The room fills the frame, and nothing crops at any supported size.

The telly is large and always lit. It is the first thing the eye lands on, and the score must be readable on a projector.

## Motion

Blobs squash and stretch. Nothing eases linearly. Celebrations are short and loud. On a goal, only the scoring club's fans jump. The player's own win is bigger: everyone turns to them. UI transitions are 120 to 200ms. Respect prefers-reduced-motion by cutting particles and light pulses, not by cutting the game.

## Output

These tokens live in src/art/tokens.ts, generated from this file. Changing a value here means regenerating that file in the same commit. No colour or font enters the codebase without appearing here first.

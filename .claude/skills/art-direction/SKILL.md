---
name: art-direction
description: Palette, lighting rig, typography and material rules for SportsbookBar. Load before any change to colour, light, material, font or UI styling anywhere in the codebase.
---

# SportsbookBar art direction

Painted regulars. Weathered adults in a pub that has been used for a century, painted in lamplight. Approved by the owner on 28 December 2026. It replaces the toy style (too childish for a betting product) and the architect's model (no soul).

Reference: https://claude.ai/artifact/PQGqmrNKn5XBfRsVkPh9AU, and the portraits and their source in docs/style-test/.

Qualities borrowed, never copied: Beryl Cook's warmth, Team Fortress 2's silhouettes, Disco Elysium's worn paint, The Triplets of Belleville's caricature, the humour of Thank Goodness You're Here!.

## The test for everything

Ask of every screen, prop and person: who is this for? If the answer could be a child, change it. Soul comes from age, wear and attitude, never from cuteness.

- Faces: lines, bags, big noses, uneven brows. Everyone looks over 40, except the player, who is clearly an adult. Never big shiny eyes, button noses, blushing smooth cheeks.
- People you would meet in a real pub. Never animals, mascots or superheroes.
- Movement has weight: slouch, lean, reluctance. Never hopping, squashing or dancing.
- Winning is two raised arms and a nod from Mossy. Never coin showers or flashing lights.
- Losing is stated once. Never "so close", never a nudge to go again.
- Lamplight, wood and stout. Never candy colours.

## Palette

Token: backdrop, hex #1D0F0A, use: everything outside the room.
Token: barWood, hex #5C2A16, use: counter, back bar, tables.
Token: barWoodDark, hex #341810, use: base, shadowed wood, chair frames.
Token: floorLight, hex #7A5136, use: floorboards.
Token: floorMid, hex #6B452D, use: floorboards.
Token: floorDark, hex #5B3925, use: floorboards.
Token: smokeWall, hex #A8835A, use: upper walls, stained by decades of smoke.
Token: smokeCap, hex #C9A878, use: cornice, wall edges.
Token: panelGreen, hex #2F6142, use: panelling, bench, Mossy apron.
Token: panelGreenDark, hex #1E4430, use: panelling behind, sign field.
Token: oxblood, hex #6A2A24, use: stools, rug.
Token: foam, hex #EFDFBD, use: linen, foam, paper, interface panels, text on dark.
Token: ink, hex #24140E, use: text and buttons. Never pure black.
Token: brassGold, hex #D9A04A, use: brass, sign lettering, wins, player base.
Token: stoutBlack, hex #1A0C08, use: pints, boots.
Token: tweed, hex #5A5148, use: caps, trousers, tape.
Token: screenNavy, hex #142028, use: scoreboard and behind data.
Token: pitch, hex #2C7650, use: the match.
Token: crt, hex #4FC9BD, use: live match information, and the spill of the telly.
Token: arcade, hex #8A63A8, use: the casino machine, and nothing else.
Token: alert, hex #D9674A, use: errors, insufficient balance.

People, small props and light.

Token: skinRuddy, hex #C07A56, use: Mossy.
Token: skinOlive, hex #A96A48, use: Deco.
Token: skinPale, hex #CF9878, use: Bridie.
Token: skinSallow, hex #C68A66, use: Fitz.
Token: skinPlayer, hex #8E583C, use: player.
Token: noseRed, hex #B8523C, use: noses, cheeks, ears.
Token: hairWhite, hex #CFC4B2, use: Mossy, Bridie.
Token: hairDark, hex #2A1710, use: Deco, player.
Token: hairSandy, hex #7A4E2C, use: Fitz brows.
Token: shirtLinen, hex #CDBE9E, use: Mossy shirt.
Token: coatSlate, hex #3A4C58, use: Deco jacket.
Token: coatCamel, hex #8A5634, use: Bridie coat.
Token: coatOlive, hex #565E3C, use: Fitz coat.
Token: coatRust, hex #7E3426, use: player jacket.
Token: hatPurple, hex #4A3880, use: Fitz hat.
Token: bottleGreen, hex #2E5A34, use: bottles.
Token: bottleAmber, hex #94561C, use: bottles.
Token: bottleRed, hex #6E2018, use: bottles.
Token: duskHigh, hex #2A3654, use: window, top.
Token: duskLow, hex #D08A52, use: window, horizon.
Token: rooftop, hex #231C24, use: window, rooftops.
Token: lampLight, hex #FFB466, use: lamp light. Never a surface colour.
Token: keyLight, hex #FFD9A8, use: key light. Never a surface colour.
Token: fillSky, hex #8C86A8, use: fill light, upper. Never a surface colour.
Token: fillGround, hex #5A3424, use: fill light, lower. Never a surface colour.

Teal means live match information. The telly may spill it on nearby surfaces. Club colours are the twelve in the league spec, on scarves, crests and scoreboards only.

## Paint

Surfaces look brushed: colour breaks up in strokes and light catches unevenly. Matte everywhere except brass, glass and the counter top. No outlines. Shadows are warm brown, never black.

## Light

Dusk outside, lamps inside. Pools of orange light under the pendants, a low warm key, a dim violet fill, and the telly's cool spill. The telly is the brightest thing in the room.

## The pub

Long bar, big telly, tables, a bench. Everything has been used: ring marks on the counter, a taped stool, a crooked frame, a yellowed team photo.

## People

Recognisable by silhouette from across the room.

- Mossy: landlord and bartender. Broad, flat cap, white moustache, rolled sleeves, long green apron.
- Deco: Leo United. Barrel chest, huge dark beard, hand on hip.
- Bridie: Capricorn County. Small, white bun, gold glasses, camel coat, mouth turned down.
- Fitz: Pisces Harps. Tall, thin, stooped, olive overcoat, purple hat, worried brows.
- Player: an adult in their chosen club's scarf, standing on a brass disc.

## Interface

Like a printed card: cream paper, ink borders, square corners, plain figures. No bouncing buttons, gradients or glass. Broadcast graphics on the telly are flat, on screenNavy.

## Typography

Role display, face Bevan: pub signage, headings, the bar's name. Victorian slab, the lettering you'd actually see on a Dublin shopfront. Used at large sizes only, never below 20px.
Role UI, face Karla: body copy, bet slip, buttons, NPC dialogue. Grotesque with enough character to not read as a system font.
Role data, face Barlow Condensed: scoreboards, timers, odds, league table. Broadcast condensed. Tabular figures on.

Three faces, hard limit. The display face is the risk in this palette and it only works if it stays rare.

## Composition

Camera is a fixed orthographic isometric. No rotation, no zoom in v1. The room fills the frame, and nothing crops at any supported size.

## Motion

Slow and heavy. UI transitions are 120 to 200ms. Respect prefers-reduced-motion by cutting particles and light pulses, not by cutting the game.

## Output

These tokens live in src/art/tokens.ts, generated from this file. Changing a value here means regenerating that file in the same commit. No colour or font enters the codebase without appearing here first.

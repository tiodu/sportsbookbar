/**
 * Design tokens: color palette and type families.
 * Generated from .claude/skills/art-direction/SKILL.md — that file is the
 * source of truth. Changing a value here means updating that skill in the
 * same commit. No colour or font enters the codebase that isn't declared
 * here first (see CLAUDE.md non-negotiable #4).
 *
 * Fonts are self-hosted via src/art/fonts.css (@fontsource packages), which
 * must be imported once at the app root alongside these constants.
 */

export const COLORS = {
  // The room and interface.
  crt: "#35E0D6", // telly glow, neon trim, live indicators, odds
  arcade: "#B44BFF", // the casino machine, and nothing else
  alert: "#E07050", // errors, insufficient balance
  honey: "#D08A4C", // counter top, tables, shelves, window frames.
  timber: "#A35A30", // counter body, rails, shelving.
  timberDark: "#7A3F24", // table legs, skirting, sign frame.
  plankLight: "#D4975A", // floor planks.
  plankMid: "#C98A4E", // floor planks.
  plankDark: "#BD7C43", // floor planks.
  plankGap: "#7D4A28", // floor base showing between planks.
  wallCream: "#F4D9A6", // upper walls, panels.
  wallCap: "#FBE9C6", // tops of the cutaway walls.
  foam: "#FFF3DA", // pint heads, scarf stripes, interface panels, text on dark.
  pubGreen: "#2F8F63", // wall panels, rug, Mossy's apron.
  pubGreenDark: "#1F6B4B", // panelling behind, lampshades, sign field.
  backdrop: "#17453A", // everything outside the room.
  stoolRed: "#D9483B", // bar stools, rug edge, plant pot.
  brassGold: "#FFC94D", // wins, the selected choice, sign lettering, player ring.
  tapBrass: "#F2B63C", // taps, foot rail, fittings.
  ink: "#3A2030", // outlines and text. Never pure black.
  screenNavy: "#142436", // scoreboard and behind data.
  pitch: "#37C872", // the pitch on the telly.

  // Characters, small props and light.
  blobCoral: "#FF7F6B", // player body
  blobPeach: "#F6CFA2", // Mossy body
  blobApricot: "#F2A55C", // Deco body
  blobSand: "#E8C8A8", // Bridie body
  blobLilac: "#B9B2F5", // Fitz body
  cheek: "#FF8F7A", // cheeks
  eyeShine: "#FFFFFF", // eye highlight only
  capGrey: "#6B6F78", // Mossy cap
  hairSilver: "#DCD6E6", // Bridie hair, Mossy moustache
  leaf: "#46A878", // plant, light rug centre
  stoutBrown: "#4A2413", // stout in a pint
  machinePurple: "#5C2F86", // casino machine body, with arcade
  tellyFrame: "#2B2536", // telly surround
  skyBlue: "#7CC8EE", // evening sky through the window, top
  skyGold: "#FFD58A", // evening sky, horizon
  skyline: "#6FA7A0", // rooftops through the window
  keyLight: "#FFF0D2", // key light. Never a surface colour
  fillSky: "#FFF4E0", // hemisphere light, upper. Never a surface colour
  fillGround: "#C98A6A", // hemisphere light, lower. Never a surface colour
  lampGlow: "#FFB65C", // pendant light. Never a surface colour
} as const;

export type ColorToken = keyof typeof COLORS;

/** Display / headline font: pub signage, headings. Large sizes only, never below 20px. */
export const FONT_DISPLAY = "'Bevan', serif";

/** Body / UI font: bet slip, buttons, NPC dialogue. */
export const FONT_BODY = "'Karla', sans-serif";

/** Data font: scoreboards, timers, odds, league table. Broadcast condensed. */
export const FONT_CONDENSED = "'Barlow Condensed', sans-serif";

export const FONTS = {
  display: FONT_DISPLAY,
  body: FONT_BODY,
  condensed: FONT_CONDENSED,
} as const;

export type FontToken = keyof typeof FONTS;

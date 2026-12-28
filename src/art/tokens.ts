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
  backdrop: "#1D0F0A", // everything outside the room
  barWood: "#5C2A16", // counter, back bar, tables
  barWoodDark: "#341810", // base, shadowed wood, chair frames
  floorLight: "#7A5136", // floorboards
  floorMid: "#6B452D", // floorboards
  floorDark: "#5B3925", // floorboards
  smokeWall: "#A8835A", // upper walls, stained by decades of smoke
  smokeCap: "#C9A878", // cornice, wall edges
  panelGreen: "#2F6142", // panelling, bench, Mossy apron
  panelGreenDark: "#1E4430", // panelling behind, sign field
  oxblood: "#6A2A24", // stools, rug
  foam: "#EFDFBD", // linen, foam, paper, interface panels, text on dark
  ink: "#24140E", // text and buttons. Never pure black
  brassGold: "#D9A04A", // brass, sign lettering, wins, player base
  stoutBlack: "#1A0C08", // pints, boots
  tweed: "#5A5148", // caps, trousers, tape
  screenNavy: "#142028", // scoreboard and behind data
  pitch: "#2C7650", // the match
  crt: "#4FC9BD", // live match information, and the spill of the telly
  arcade: "#8A63A8", // the casino machine, and nothing else
  alert: "#D9674A", // errors, insufficient balance

  // People, small props and light.
  skinRuddy: "#C07A56", // Mossy
  skinOlive: "#A96A48", // Deco
  skinPale: "#CF9878", // Bridie
  skinSallow: "#C68A66", // Fitz
  skinPlayer: "#8E583C", // player
  noseRed: "#B8523C", // noses, cheeks, ears
  hairWhite: "#CFC4B2", // Mossy, Bridie
  hairDark: "#2A1710", // Deco, player
  hairSandy: "#7A4E2C", // Fitz brows
  shirtLinen: "#CDBE9E", // Mossy shirt
  coatSlate: "#3A4C58", // Deco jacket
  coatCamel: "#8A5634", // Bridie coat
  coatOlive: "#565E3C", // Fitz coat
  coatRust: "#7E3426", // player jacket
  hatPurple: "#4A3880", // Fitz hat
  bottleGreen: "#2E5A34", // bottles
  bottleAmber: "#94561C", // bottles
  bottleRed: "#6E2018", // bottles
  duskHigh: "#2A3654", // window, top
  duskLow: "#D08A52", // window, horizon
  rooftop: "#231C24", // window, rooftops
  lampLight: "#FFB466", // lamp light. Never a surface colour
  keyLight: "#FFD9A8", // key light. Never a surface colour
  fillSky: "#8C86A8", // fill light, upper. Never a surface colour
  fillGround: "#5A3424", // fill light, lower. Never a surface colour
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

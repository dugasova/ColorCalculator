import { highLiftOverride, type Shade } from "../shades";
import type { LiftTable } from "../levels";

// Majirel High Lift / Majiblond Ultra - Majirel's own maximum-lift sub-range, sold as a
// companion product to the numbered chart below rather than a separate product line.
// Transcribed from L'Oréal Professionnel's official Majirel High Lift / Majiblond Ultra
// color chart and formulation guide: 30 vol lifts up to 4 levels, 40 vol up to a
// documented "4 to 4½" - rounded up to 5 since Level has no fractional values, matching
// how Igora Highlifts/Wella Special Blonde (igora.ts, wella.ts) already round their own
// developer ladders to whole levels and rely on visual confirmation near the ceiling.
const majiblondUltraLiftTable: LiftTable = volume => {
  switch (volume) {
    case 30:
      return 4;
    case 40:
      return 5;
    default:
      return 0;
  }
};

// Majiblond Ultra's own instructions call for a fixed 50-minute process without heat,
// regardless of gray coverage -- unlike the rest of Majirel, whose processing time is
// picked from gray percentage alone (see getRecommendedProcessingMinutes, ../formula.ts).
const MAJIBLOND_ULTRA_PROCESSING_MINUTES = 50;

// Majirel — permanent oxidation cream, L'Oréal's flagship line. Always mixes
// 1:1.5 with developer (never diff-based), and developer volume is picked by
// the shared lift-ladder logic, same as Koleston Perfect.
//
// Transcribed from L'Oréal Professionnel's official "The Majirel colour palette" (New
// Majirel, 2025 relaunch; printed A3 chart "33547 NEW Majirel Printed Shade Chart_A3_v2",
// last revised 2025-11-04, published by the UK distributor Salon Services:
// salon-services.com/.../1-PDF/brands/loreal/Majirel-Shade-Chart.pdf), every numbered
// shade it shows and nothing else. Level.reflect dot notation, e.g. "6.34"; a bare level
// with no dot, e.g. "6", is a distinct real shade too — Majirel sells both "6" and "6.0"
// as separate products at several levels. The reflect digit right after the dot maps to
// `tone`; a second digit, if present, maps to `secondaryTone` (informational only — the
// calculation engine only reads `tone`), except a second digit 0, which only intensifies
// the first reflect (4.20, 5.60) and sets no secondaryTone. Reflect digits: 0 natural,
// 1 ash, 2 iridescent, 3 gold, 4 copper, 5 mahogany, 6 red, 8 mocha (the range has no
// standalone .7 or .9 shades). ToneFamily has no 'iridescent'/'mocha' entries, so those
// are mapped onto the closest member: iridescent -> 'violet' (matches its actual
// violet-blue hue, unlike the olive-green 'matt' family), mocha -> 'chocolate' (a warm
// neutral brown, unlike the cool blue-violet 'pearl' family). The chart's "Warm Brown"
// (.31, .32, .52) and "Cool Brown" (.13, .18, .15, .23) column headings only group
// shades; the digits still decide the tones.
//
// Not transcribed: Clear (an unpigmented diluent, no level), Cool Cover (its 6.1/7.1/8.1
// would collide with the main range's codes inside line 'majirel' — needs its own line),
// and the Majirel Boosters, which live in ../correctorProducts.ts.
const majirelShades: Shade[] = [
  // Level 1
  { code: "1", level: 1, tone: "natural" },

  // Level 2
  { code: "2", level: 2, tone: "natural" },

  // Level 3
  { code: "3", level: 3, tone: "natural" },

  // Level 4
  { code: "4", level: 4, tone: "natural" },
  { code: "4.0", level: 4, tone: "natural" },
  { code: "4.20", level: 4, tone: "violet" },
  { code: "4.3", level: 4, tone: "gold" },
  { code: "4.35", level: 4, tone: "gold", secondaryTone: "mahogany" },
  { code: "4.56", level: 4, tone: "mahogany", secondaryTone: "red" },
  { code: "4.8", level: 4, tone: "chocolate" },

  // Level 5
  { code: "5", level: 5, tone: "natural" },
  { code: "5.0", level: 5, tone: "natural" },
  { code: "5.12", level: 5, tone: "ash", secondaryTone: "violet" },
  { code: "5.15", level: 5, tone: "ash", secondaryTone: "mahogany" },
  { code: "5.18", level: 5, tone: "ash", secondaryTone: "chocolate" },
  { code: "5.26", level: 5, tone: "violet", secondaryTone: "red" },
  { code: "5.3", level: 5, tone: "gold" },
  { code: "5.32", level: 5, tone: "gold", secondaryTone: "violet" },
  { code: "5.35", level: 5, tone: "gold", secondaryTone: "mahogany" },
  { code: "5.4", level: 5, tone: "copper" },
  { code: "5.52", level: 5, tone: "mahogany", secondaryTone: "violet" },
  { code: "5.60", level: 5, tone: "red" },
  { code: "5.8", level: 5, tone: "chocolate" },

  // Level 6
  { code: "6", level: 6, tone: "natural" },
  { code: "6.0", level: 6, tone: "natural" },
  { code: "6.1", level: 6, tone: "ash" },
  { code: "6.23", level: 6, tone: "violet", secondaryTone: "gold" },
  { code: "6.3", level: 6, tone: "gold" },
  { code: "6.32", level: 6, tone: "gold", secondaryTone: "violet" },
  { code: "6.34", level: 6, tone: "gold", secondaryTone: "copper" },
  { code: "6.45", level: 6, tone: "copper", secondaryTone: "mahogany" },
  { code: "6.46", level: 6, tone: "copper", secondaryTone: "red" },
  { code: "6.64", level: 6, tone: "red", secondaryTone: "copper" },
  { code: "6.66", level: 6, tone: "red", secondaryTone: "red" },
  { code: "6.8", level: 6, tone: "chocolate" },

  // Level 7
  { code: "7", level: 7, tone: "natural" },
  { code: "7.0", level: 7, tone: "natural" },
  { code: "7.1", level: 7, tone: "ash" },
  { code: "7.12", level: 7, tone: "ash", secondaryTone: "violet" },
  { code: "7.13", level: 7, tone: "ash", secondaryTone: "gold" },
  { code: "7.18", level: 7, tone: "ash", secondaryTone: "chocolate" },
  { code: "7.23", level: 7, tone: "violet", secondaryTone: "gold" },
  { code: "7.3", level: 7, tone: "gold" },
  { code: "7.31", level: 7, tone: "gold", secondaryTone: "ash" },
  { code: "7.35", level: 7, tone: "gold", secondaryTone: "mahogany" },
  { code: "7.4", level: 7, tone: "copper" },
  { code: "7.43", level: 7, tone: "copper", secondaryTone: "gold" },
  { code: "7.44", level: 7, tone: "copper", secondaryTone: "copper" },
  { code: "7.45", level: 7, tone: "copper", secondaryTone: "mahogany" },
  { code: "7.8", level: 7, tone: "chocolate" },

  // Level 8
  { code: "8", level: 8, tone: "natural" },
  { code: "8.0", level: 8, tone: "natural" },
  { code: "8.04", level: 8, tone: "natural", secondaryTone: "copper" },
  { code: "8.1", level: 8, tone: "ash" },
  { code: "8.11", level: 8, tone: "ash", secondaryTone: "ash" },
  { code: "8.13", level: 8, tone: "ash", secondaryTone: "gold" },
  { code: "8.21", level: 8, tone: "violet", secondaryTone: "ash" },
  { code: "8.3", level: 8, tone: "gold" },
  { code: "8.31", level: 8, tone: "gold", secondaryTone: "ash" },
  { code: "8.34", level: 8, tone: "gold", secondaryTone: "copper" },
  { code: "8.43", level: 8, tone: "copper", secondaryTone: "gold" },

  // Level 9
  { code: "9", level: 9, tone: "natural" },
  { code: "9.03", level: 9, tone: "natural", secondaryTone: "gold" },
  { code: "9.1", level: 9, tone: "ash" },
  { code: "9.11", level: 9, tone: "ash", secondaryTone: "ash" },
  { code: "9.12", level: 9, tone: "ash", secondaryTone: "violet" },
  { code: "9.13", level: 9, tone: "ash", secondaryTone: "gold" },
  { code: "9.22", level: 9, tone: "violet", secondaryTone: "violet" },
  { code: "9.3", level: 9, tone: "gold" },

  // Level 10
  { code: "10", level: 10, tone: "natural" },
  { code: "10.1", level: 10, tone: "ash" },
  { code: "10.12", level: 10, tone: "ash", secondaryTone: "violet" },
  { code: "10.21", level: 10, tone: "violet", secondaryTone: "ash" },
  { code: "10.31", level: 10, tone: "gold", secondaryTone: "ash" },

  // High Lift / Majiblond Ultra -- 1:2 ratio, lift table, min start level, and fixed
  // processing time encoded once below via LOREAL_MAJIREL_CHART's own post-processing
  // map, not repeated per shade here. Real tube codes have no leading depth digit --
  // `name` carries the chart's own descriptor instead of a marketing name. The chart
  // names Ash Violet without a code; ".12" (ash, then iridescent) is inferred from
  // Majirel's reflect numbering, not printed on the chart.
  { code: ".0", level: 12, tone: "natural", name: "Neutral" },
  { code: ".11", level: 12, tone: "ash", secondaryTone: "ash", name: "Ash+" },
  { code: ".12", level: 12, tone: "ash", secondaryTone: "violet", name: "Ash Violet" },
  { code: ".13", level: 12, tone: "ash", secondaryTone: "gold", name: "Beige" },
  { code: ".2", level: 12, tone: "violet", name: "Violet" },
];

export const LOREAL_MAJIREL_CHART: Shade[] = majirelShades.map(shade => ({
  ...shade,
  line: "majirel",
  // High Lift / Majiblond Ultra (level 12) overrides Majirel's own default 1:1.5 ratio
  // with its own 1:2 and -- like Igora Highlifts/Wella Special Blonde (igora.ts,
  // wella.ts) -- is routinely chosen purely to lift as far as a single process safely
  // allows rather than to guarantee its own nominal level, so it alone gets
  // acceptsPartialLift (see Shade.acceptsPartialLift, ../shades.ts) instead.
  ...(shade.level === 12
    ? highLiftOverride({
        developerLiftTable: majiblondUltraLiftTable,
        minStartLevel: 5,
        fixedProcessingMinutes: MAJIBLOND_ULTRA_PROCESSING_MINUTES,
      })
    : { fixedMixingRatio: { colorParts: 1, developerParts: 1.5 } }),
}));

// Majirel Cool Cover — Majirel's cool, gray-covering sub-range, from the "Cool Cover" block
// of the same official 2025 palette as majirelShades above (11 shades). Its own line, not
// part of 'majirel': its 6.1/7.1/8.1 share their codes with the main range, and a shade,
// its stock record and its discontinued flag are all keyed by (line, code).
//
// Same mixing as Majirel (1:1.5, 50 g tubes, Oxydant Crème), but a fixed 35-minute process
// whatever the gray percentage, and 20 vol rather than the engine's gentlest 10 vol for
// same-depth-or-darker work (Cool Cover is mixed with 20 or 30 vol). No lift table: it is
// a coverage range, not a lightener; lifting falls back to the shared ladder.
//
// "CC" is the range's cool fundamental and carries no reflect digit on the chart, so
// natural/ash is an assumption: the engine calculates on `tone` alone (natural), and the
// ash secondary only cools the swatch. .17 is ash then matte (L'Oréal's .7 is the
// green-based matte reflect, as in INOA below). On hair Cool Cover reads about half a
// level darker than the same classic Majirel number; levels stay as printed, and the
// brand cheat sheet says so instead.
const majirelCoolCoverShades: Shade[] = [
  { code: "5CC", level: 5, tone: "natural", secondaryTone: "ash" },
  { code: "6CC", level: 6, tone: "natural", secondaryTone: "ash" },
  { code: "7CC", level: 7, tone: "natural", secondaryTone: "ash" },
  { code: "8CC", level: 8, tone: "natural", secondaryTone: "ash" },
  { code: "9CC", level: 9, tone: "natural", secondaryTone: "ash" },
  { code: "5.1", level: 5, tone: "ash" },
  { code: "6.1", level: 6, tone: "ash" },
  { code: "7.1", level: 7, tone: "ash" },
  { code: "8.1", level: 8, tone: "ash" },
  { code: "5.17", level: 5, tone: "ash", secondaryTone: "matt" },
  { code: "6.17", level: 6, tone: "ash", secondaryTone: "matt" },
];

const MAJIREL_COOL_COVER_PROCESSING_MINUTES = 35;

export const LOREAL_MAJIREL_COOL_COVER_CHART: Shade[] = majirelCoolCoverShades.map(shade => ({
  ...shade,
  line: "majirel-cool-cover",
  fixedMixingRatio: { colorParts: 1, developerParts: 1.5 },
  fixedProcessingMinutes: MAJIREL_COOL_COVER_PROCESSING_MINUTES,
  noLiftDeveloperVolume: 20,
}));

// INOA — ammonia-free permanent, oil-delivery system (ODS). Its defining trait
// vs Majirel is an exact 1:1 mix ratio; developer volume is auto-picked the
// same way as Majirel.
//
// Transcribed from L'Oréal Professionnel's official "The iNOA Colour Palette" chart (UK,
// capitalhairandbeauty.co.uk/Downloads/INOA-Color-Chart-2.pdf), every shade it shows and
// nothing else. Reflect digits, from the chart's columns and the iNOA formulation guide's
// "Dual coding system" (.1/B, .2/V, .3/G, .4/C, .5/Rv, .6/R, .7/Gr, .8/M): 0 natural,
// 1 ash, 2 iridescent -> 'violet', 3 gold, 4 copper, 5 mahogany (red-violet), 6 red,
// 7 matte (green) -> 'matt', 8 mocha -> 'chocolate' (a cool brown: the guide says mocha
// "contains violet, blue and gold"). A second digit maps to `secondaryTone`; a 0 there
// (.40, .60) only intensifies the first. ".3F" is a gold fundamental -- the chart's warm
// counterpart of the .0 fundamentals for covering white hair -- so it is 'natural' with a
// gold secondary tone. 6.40 (Rubilane), 5.60 (DM5), 5.62, 6.66 and 4.62 (Carmilane)
// carry chromatic dyes the chart says must be used alone.
const inoaShades: Shade[] = [
  // Level 1
  { code: "1", level: 1, tone: "natural" },
  // Level 2
  { code: "2", level: 2, tone: "natural" },
  // Level 3
  { code: "3", level: 3, tone: "natural" },
  // Level 4
  { code: "4", level: 4, tone: "natural" },
  { code: "4.0", level: 4, tone: "natural" },
  { code: "4.20", level: 4, tone: "violet" },
  { code: "4.3", level: 4, tone: "gold" },
  { code: "4.35", level: 4, tone: "gold", secondaryTone: "mahogany" },
  { code: "4.45", level: 4, tone: "copper", secondaryTone: "mahogany" },
  { code: "4.56", level: 4, tone: "mahogany", secondaryTone: "red" },
  { code: "4.62", level: 4, tone: "red", secondaryTone: "violet" }, // Carmilane
  { code: "4.8", level: 4, tone: "chocolate" },
  { code: "4.15", level: 4, tone: "ash", secondaryTone: "mahogany" },
  // Level 5
  { code: "5", level: 5, tone: "natural" },
  { code: "5.0", level: 5, tone: "natural" },
  { code: "5.3F", level: 5, tone: "natural", secondaryTone: "gold" },
  { code: "5.1", level: 5, tone: "ash" },
  { code: "5.12", level: 5, tone: "ash", secondaryTone: "violet" },
  { code: "5.17", level: 5, tone: "ash", secondaryTone: "matt" },
  { code: "5.3", level: 5, tone: "gold" },
  { code: "5.35", level: 5, tone: "gold", secondaryTone: "mahogany" },
  { code: "5.4", level: 5, tone: "copper" },
  { code: "5.5", level: 5, tone: "mahogany" },
  { code: "5.60", level: 5, tone: "red" }, // DM5
  { code: "5.62", level: 5, tone: "red", secondaryTone: "violet" }, // Carmilane
  { code: "5.8", level: 5, tone: "chocolate" },
  { code: "5.15", level: 5, tone: "ash", secondaryTone: "mahogany" },
  { code: "5.18", level: 5, tone: "ash", secondaryTone: "chocolate" },
  { code: "5.25", level: 5, tone: "violet", secondaryTone: "mahogany" },
  { code: "5.32", level: 5, tone: "gold", secondaryTone: "violet" },
  // Level 6
  { code: "6", level: 6, tone: "natural" },
  { code: "6.0", level: 6, tone: "natural" },
  { code: "6.3F", level: 6, tone: "natural", secondaryTone: "gold" },
  { code: "6.1", level: 6, tone: "ash" },
  { code: "6.3", level: 6, tone: "gold" },
  { code: "6.34", level: 6, tone: "gold", secondaryTone: "copper" },
  { code: "6.35", level: 6, tone: "gold", secondaryTone: "mahogany" },
  { code: "6.40", level: 6, tone: "copper" }, // Rubilane
  { code: "6.45", level: 6, tone: "copper", secondaryTone: "mahogany" },
  { code: "6.46", level: 6, tone: "copper", secondaryTone: "red" },
  { code: "6.66", level: 6, tone: "red", secondaryTone: "red" }, // Carmilane
  { code: "6.8", level: 6, tone: "chocolate" },
  { code: "6.13", level: 6, tone: "ash", secondaryTone: "gold" },
  { code: "6.23", level: 6, tone: "violet", secondaryTone: "gold" },
  { code: "6.32", level: 6, tone: "gold", secondaryTone: "violet" },
  // Level 7
  { code: "7", level: 7, tone: "natural" },
  { code: "7.0", level: 7, tone: "natural" },
  { code: "7.3F", level: 7, tone: "natural", secondaryTone: "gold" },
  { code: "7.1", level: 7, tone: "ash" },
  { code: "7.11", level: 7, tone: "ash", secondaryTone: "ash" },
  { code: "7.3", level: 7, tone: "gold" },
  { code: "7.34", level: 7, tone: "gold", secondaryTone: "copper" },
  { code: "7.35", level: 7, tone: "gold", secondaryTone: "mahogany" },
  { code: "7.4", level: 7, tone: "copper" },
  { code: "7.43", level: 7, tone: "copper", secondaryTone: "gold" },
  { code: "7.44", level: 7, tone: "copper", secondaryTone: "copper" },
  { code: "7.8", level: 7, tone: "chocolate" },
  { code: "7.13", level: 7, tone: "ash", secondaryTone: "gold" },
  { code: "7.18", level: 7, tone: "ash", secondaryTone: "chocolate" },
  { code: "7.23", level: 7, tone: "violet", secondaryTone: "gold" },
  { code: "7.31", level: 7, tone: "gold", secondaryTone: "ash" },
  // Level 8
  { code: "8", level: 8, tone: "natural" },
  { code: "8.0", level: 8, tone: "natural" },
  { code: "8.3F", level: 8, tone: "natural", secondaryTone: "gold" },
  { code: "8.1", level: 8, tone: "ash" },
  { code: "8.11", level: 8, tone: "ash", secondaryTone: "ash" },
  { code: "8.12", level: 8, tone: "ash", secondaryTone: "violet" },
  { code: "8.21", level: 8, tone: "violet", secondaryTone: "ash" },
  { code: "8.3", level: 8, tone: "gold" },
  { code: "8.34", level: 8, tone: "gold", secondaryTone: "copper" },
  { code: "8.13", level: 8, tone: "ash", secondaryTone: "gold" },
  { code: "8.23", level: 8, tone: "violet", secondaryTone: "gold" },
  { code: "8.31", level: 8, tone: "gold", secondaryTone: "ash" },
  // Level 9
  { code: "9", level: 9, tone: "natural" },
  { code: "9.0", level: 9, tone: "natural" },
  { code: "9.3F", level: 9, tone: "natural", secondaryTone: "gold" },
  { code: "9.1", level: 9, tone: "ash" },
  { code: "9.11", level: 9, tone: "ash", secondaryTone: "ash" },
  { code: "9.12", level: 9, tone: "ash", secondaryTone: "violet" },
  { code: "9.2", level: 9, tone: "violet" },
  { code: "9.3", level: 9, tone: "gold" },
  { code: "9.13", level: 9, tone: "ash", secondaryTone: "gold" },
  { code: "9.31", level: 9, tone: "gold", secondaryTone: "ash" },
  // Level 10
  { code: "10", level: 10, tone: "natural" },
  { code: "10.1", level: 10, tone: "ash" },
  { code: "10.11", level: 10, tone: "ash", secondaryTone: "ash" },
  { code: "10.12", level: 10, tone: "ash", secondaryTone: "violet" },
  { code: "10.21", level: 10, tone: "violet", secondaryTone: "ash" },
];

export const LOREAL_INOA_CHART: Shade[] = inoaShades.map(shade => ({
  ...shade,
  line: "inoa",
  fixedMixingRatio: { colorParts: 1, developerParts: 1 },
}));

// Dia Light below is still approximated from publicly documented L'Oréal Professionnel
// shade-numbering conventions, not transcribed from an official chart. Digit->name
// reading it uses: 0 natural, 1 cendré, 2 irisé, 3 doré, 4 cuivré, 5 acajou, 6
// rouge/violine, 7 marron, 8 beige/perle, approximated onto ToneFamily as cendré ->
// 'ash', irisé -> 'matt' (or 'violet' as a secondary digit), doré -> 'gold', cuivré ->
// 'copper', acajou -> 'mahogany', rouge/violine -> 'red', marron -> 'chocolate',
// beige/perle -> 'pearl'. (INOA above used the same reading until it was re-transcribed
// from the official chart, which reads .2 as violet, .7 as matte and .8 as mocha.)
//
// Dia Light — ammonia-free demi-permanent gloss, deposit-only (tone-on-tone,
// at most very slight lift/grey blending), so it skips the darkest levels.
// Mixes 1:1.5 by default, with a manual option for 1:2 (both real Dia Light
// dilutions, colorist's choice for a thinner/more fluid mix), and independently
// a developer choice of 6 vol (standard tone-on-tone gloss) or 10 vol
// (grey-blending option) — mirrors Color Touch's [6, 13] choice in wella.ts.
const diaLightShades: Shade[] = [
  // Level 4
  { code: "4", level: 4, tone: "natural" },

  // Level 5
  { code: "5.1", level: 5, tone: "ash" },
  { code: "5.07", level: 5, tone: "natural", secondaryTone: "ash" },
  { code: "5.31", level: 5, tone: "ash", secondaryTone: "gold" },
  { code: "5.66`", level: 5, tone: "ash", secondaryTone: "gold" },

  // Level 6
  { code: "6", level: 6, tone: "natural" },
  { code: "6.3", level: 6, tone: "gold" },
  { code: "6.34", level: 6, tone: "gold", secondaryTone: "copper" },
  { code: "6.45", level: 6, tone: "copper", secondaryTone: "mahogany" },
  { code: "6.46", level: 6, tone: "copper", secondaryTone: "red" },

  { code: "6.1", level: 6, tone: "ash" },
  { code: "6.11", level: 6, tone: "ash", secondaryTone: "ash" },
  { code: "6.13", level: 6, tone: "ash", secondaryTone: "gold" },
  { code: "6.23", level: 6, tone: "pearl", secondaryTone: "gold" },

  // Level 7
  { code: "7", level: 7, tone: "natural" },
  { code: "7.3", level: 7, tone: "gold" },
  { code: "7.43", level: 7, tone: "copper", secondaryTone: "gold" },
  { code: "7.40", level: 7, tone: "copper", secondaryTone: "copper" },
  { code: "7.01", level: 7, tone: "natural", secondaryTone: "ash" },
  { code: "7.12", level: 7, tone: "ash", secondaryTone: "pearl" },
  { code: "7.2", level: 7, tone: "matt" },
  { code: "7.13", level: 7, tone: "gold" },
  { code: "7.8", level: 7, tone: "chocolate" },
  { code: "7.31", level: 7, tone: "gold", secondaryTone: "ash" },

  // Level 8
  { code: "8", level: 8, tone: "natural" },
  { code: "8.3", level: 8, tone: "gold" },
  { code: "8.43", level: 8, tone: "copper", secondaryTone: "gold" },
  { code: "8.34", level: 8, tone: "gold", secondaryTone: "copper" },
  { code: "8.18", level: 8, tone: "ash", secondaryTone: "chocolate" },
  { code: "8.21", level: 8, tone: "pearl", secondaryTone: "ash" },
  { code: "8.23", level: 8, tone: "gold" },

  // Level 9
  { code: "9", level: 9, tone: "natural" },
  { code: "9.03", level: 9, tone: "natural", secondaryTone: "gold" },
  { code: "9.3", level: 9, tone: "gold" },
  { code: "9.1", level: 9, tone: "ash" },
  { code: "9.11", level: 9, tone: "ash" },
  { code: "9.01", level: 9, tone: "natural", secondaryTone: "ash" },
  { code: "9.18", level: 9, tone: "ash", secondaryTone: "chocolate" },
  { code: "9.2", level: 9, tone: "pearl" },
  { code: "9.21", level: 9, tone: "pearl", secondaryTone: "ash" },
  { code: "9.02", level: 9, tone: "natural", secondaryTone: "pearl" },
  { code: "9.12", level: 9, tone: "ash", secondaryTone: "pearl" },
  { code: "9.13", level: 9, tone: "ash", secondaryTone: "gold" },
  { code: "9.82", level: 9, tone: "chocolate", secondaryTone: "pearl" },
  { code: "9.31", level: 9, tone: "ash", secondaryTone: "gold" },

  // Level 10
  { code: "10.01", level: 10, tone: "natural", secondaryTone: "ash" },
  { code: "10.18", level: 10, tone: "ash", secondaryTone: "chocolate" },
  { code: "10.21", level: 10, tone: "pearl", secondaryTone: "ash" },
  { code: "10.22", level: 10, tone: "pearl", secondaryTone: "pearl" },
  { code: "10.2", level: 10, tone: "pearl" },
  { code: "10.02", level: 10, tone: "natural", secondaryTone: "pearl" },
  { code: "10.12", level: 10, tone: "pearl" },
  { code: "10.13", level: 10, tone: "pearl", secondaryTone: "gold" },
  { code: "10.23", level: 10, tone: "pearl" },
  { code: "10.82", level: 10, tone: "chocolate", secondaryTone: "pearl" },
  { code: "10.32", level: 10, tone: "gold", secondaryTone: "pearl" },
];

export const LOREAL_DIA_LIGHT_CHART: Shade[] = diaLightShades.map(shade => ({
  ...shade,
  line: "dia-light",
  fixedMixingRatio: { colorParts: 1, developerParts: 1.5 },
  mixingRatioChoices: [
    { colorParts: 1, developerParts: 1.5 },
    { colorParts: 1, developerParts: 2 },
  ],
  developerVolumeChoices: [6, 10],
}));

// Dia Color — L'Oréal's alkaline (MEA), ammonia-free demi-permanent successor to Dia
// Richesse. Mixes fixed 1:1.5 with Diactivateur (no 1:2 option, unlike Dia Light/Dia
// Richesse before it). Diactivateur comes in 6, 9, or 15 vol; mapped onto the
// existing DeveloperVolume members 6/10/13 (9 vol ~2.7% rounds to 10 vol's 3%, 15
// vol's 4.5% rounds up to 13 vol — the strongest demi-range member, the same
// nearest-member convention Igora Vibrance/Redken Shades EQ use for their own
// developer strengths, not a literal percentage match). Sold in 60 ml tubes (vs.
// Dia Light/Dia Richesse's 50 g). Shade list transcribed from a search-indexed copy
// of cmhairandbeauty.co.uk's Dia Color 60ml listing (the live page itself returned
// HTTP 500 at transcription time). Its digits follow Majirel's English-named
// convention: 1 ash, 2 iridescent -> 'violet', 3 golden -> 'gold', 4 copper, 5
// mahogany, 6 red, 7 mat -> 'matt', 8 mocha -> 'chocolate', 0 or no second digit natural.
const diaColorShades: Shade[] = [
  // Level 1
  { code: "1", level: 1, tone: "natural" },

  // Level 3
  { code: "3", level: 3, tone: "natural" },

  // Level 4
  { code: "4", level: 4, tone: "natural" },
  { code: "4.15", level: 4, tone: "ash", secondaryTone: "mahogany" },
  { code: "4.20", level: 4, tone: "violet", secondaryTone: "natural" },
  { code: "4.62", level: 4, tone: "red", secondaryTone: "violet" },

  // Level 5
  { code: "5", level: 5, tone: "natural" },
  { code: "5.1", level: 5, tone: "ash" },
  { code: "5.18", level: 5, tone: "ash", secondaryTone: "chocolate" },
  { code: "5.35", level: 5, tone: "gold", secondaryTone: "mahogany" },
  { code: "5.4", level: 5, tone: "copper" },
  { code: "5.5", level: 5, tone: "mahogany" },
  { code: "5.71", level: 5, tone: "matt", secondaryTone: "ash" },
  { code: "5.8", level: 5, tone: "chocolate" },

  // Level 6
  { code: "6", level: 6, tone: "natural" },
  { code: "6.1", level: 6, tone: "ash" },
  { code: "6.12", level: 6, tone: "ash", secondaryTone: "violet" },
  { code: "6.23", level: 6, tone: "violet", secondaryTone: "gold" },
  { code: "6.3", level: 6, tone: "gold" },
  { code: "6.60", level: 6, tone: "red", secondaryTone: "natural" },
  { code: "6.8", level: 6, tone: "chocolate" },
  { code: "6.84", level: 6, tone: "chocolate", secondaryTone: "copper" },

  // Level 7
  { code: "7.18", level: 7, tone: "ash", secondaryTone: "chocolate" },
  { code: "7.32", level: 7, tone: "gold", secondaryTone: "violet" },
  { code: "7.44", level: 7, tone: "copper" },
  { code: "7.8", level: 7, tone: "chocolate" },

  // Level 8
  { code: "8", level: 8, tone: "natural" },
  { code: "8.1", level: 8, tone: "ash" },
  { code: "8.13", level: 8, tone: "ash", secondaryTone: "gold" },
  { code: "8.2", level: 8, tone: "violet" },
  { code: "8.23", level: 8, tone: "violet", secondaryTone: "gold" },
  { code: "8.3", level: 8, tone: "gold" },
  { code: "8.31", level: 8, tone: "gold", secondaryTone: "ash" },
  { code: "8.34", level: 8, tone: "gold", secondaryTone: "copper" },
  { code: "8.43", level: 8, tone: "copper", secondaryTone: "gold" },
];

export const LOREAL_DIA_COLOR_CHART: Shade[] = diaColorShades.map(shade => ({
  ...shade,
  line: "dia-color",
  fixedMixingRatio: { colorParts: 1, developerParts: 1.5 },
  developerVolumeChoices: [6, 10, 13],
}));

import { describe, it, expect } from "vitest";
import { calculateFullFormula } from "./formula";
import { IGORA_VIBRANCE_CHART, IGORA_ROYAL_CHART } from "./brands/igora";
import { REDKEN_COLOR_GELS_OILS_CHART } from "./brands/redken";
import { WELLA_SHADE_CHART, WELLA_COLOR_TOUCH_CHART } from "./brands/wella";
import { LOREAL_INOA_CHART, LOREAL_MAJIREL_CHART, LOREAL_MAJIREL_COOL_COVER_CHART } from "./brands/loreal";
import { shadeKey } from "./paletteOverrides";
import { getCorrectorProduct, refusesWarmCorrectors } from "./correctorProducts";
import { MATRIX_SOCOLOR_CHART, MATRIX_SUPER_SYNC_CHART } from "./brands/matrix";
import { BRANDS } from "./brands";
import type { Level } from "./levels";

describe("BRANDS.matrix", () => {
  it("has the 95-shade European SoColor Pre-Bonded range, every shade tagged with the socolor line", () => {
    expect(MATRIX_SOCOLOR_CHART.length).toBe(95);
    for (const shade of MATRIX_SOCOLOR_CHART) {
      expect(shade.line).toBe("socolor");
    }
  });

  it("has the full 66-shade Super Sync range, every shade tagged with the super-sync line and a fixed 1:1 single-developer-choice ratio", () => {
    expect(MATRIX_SUPER_SYNC_CHART.length).toBe(66);
    for (const shade of MATRIX_SUPER_SYNC_CHART) {
      expect(shade.line).toBe("super-sync");
      expect(shade.fixedMixingRatio).toEqual({ colorParts: 1, developerParts: 1 });
      expect(shade.developerVolumeChoices).toEqual([10]);
    }
  });

  it("decodes a two-letter reflect code into primary/secondary tone on both lines", () => {
    const socolorShade = MATRIX_SOCOLOR_CHART.find(s => s.code === "6MA");
    expect(socolorShade).toMatchObject({ level: 6, tone: "chocolate", secondaryTone: "ash" });

    const superSyncShade = MATRIX_SUPER_SYNC_CHART.find(s => s.code === "6WN");
    expect(superSyncShade).toMatchObject({ level: 6, tone: "gold", secondaryTone: "natural" });
  });

  it("matches the current cards: SoColor by the European guide, Super Sync with the 2026 shades", () => {
    const socolor = MATRIX_SOCOLOR_CHART.map(s => s.code);
    // European range: mocha-ash, warm naturals, jade; none of the US-only shades
    for (const code of ["1A", "4MA", "6MV", "8VM", "10NW", "4NJ", "7NJ", "6AJ", "8SP", "10P"]) {
      expect(socolor).toContain(code);
    }
    for (const code of ["1N", "8A", "9P", "11P", "6NJ", "3AA", "8V", "9NA"]) expect(socolor).not.toContain(code);
    // no "+" HD shade; UL-N+ and UL-A+ are Ultra Blondes
    expect(socolor.filter(code => code.endsWith("+"))).toEqual(["UL-N+", "UL-NV+", "UL-A+", "UL-V+"]);
    expect(MATRIX_SOCOLOR_CHART.find(s => s.code === "8SP")).toMatchObject({ tone: "pearl" });
    expect(MATRIX_SUPER_SYNC_CHART.find(s => s.code === "6NNA")).toMatchObject({
      level: 6,
      tone: "natural",
      secondaryTone: "ash",
    });
    expect(MATRIX_SUPER_SYNC_CHART.find(s => s.code === "10NNG")).toMatchObject({
      level: 10,
      tone: "natural",
      secondaryTone: "gold",
    });
    expect(MATRIX_SUPER_SYNC_CHART.find(s => s.code === "8AG")).toMatchObject({ tone: "ash", secondaryTone: "gold" });
    expect(MATRIX_SUPER_SYNC_CHART.find(s => s.code === "11VG")).toMatchObject({
      tone: "violet",
      secondaryTone: "gold",
    });
    // "+" HD-red shades stay out: they mix with nothing but Clear.
    expect(MATRIX_SUPER_SYNC_CHART.some(s => s.code.endsWith("+"))).toBe(false);
  });

  it("lifts SoColor's High Lift row 1:1 on any developer and its Ultra Blondes 1:2 on 9% or 12%", () => {
    const shade = (code: string) => MATRIX_SOCOLOR_CHART.find(s => s.code === code)!;
    const run = (code: string, startLevel: Level) =>
      calculateFullFormula({
        startLevel,
        targetShade: shade(code),
        grayPercent: 0,
        totalGrams: 60,
        mixingRatioStrategy: BRANDS.matrix.mixingRatio,
      });

    // 11A: the developer follows the base, as the colorist's table gives it
    expect(run("11A", 7)).toMatchObject({
      developerVolume: 40,
      achievedLevel: 11,
      mixingRatio: { colorParts: 1, developerParts: 1 },
      recommendedProcessingMinutes: 45,
      eligibilityWarning: null,
    });
    expect(run("11A", 8)).toMatchObject({ developerVolume: 30, recommendedProcessingMinutes: 40 });
    expect(run("11A", 9)).toMatchObject({ developerVolume: 20, recommendedProcessingMinutes: 40 });
    // a toner on a bleached 11
    expect(run("11N", 11)).toMatchObject({ developerVolume: 10, recommendedProcessingMinutes: 25 });
    // from 6 it under-lifts and warns that it needs a natural 7
    const fromSix = run("11N", 6);
    expect(fromSix.achievedLevel).toBe(10);
    expect(fromSix.eligibilityWarning).toEqual({ code: "11N", minLevel: 7, startLevel: 6 });

    // Ultra Blonde: 9% lifts a natural 7–8 up to 4 levels, 12% (5 levels) is for a 6; 1:2
    expect(run("UL-N", 6)).toMatchObject({
      developerVolume: 40,
      achievedLevel: 11,
      mixingRatio: { colorParts: 1, developerParts: 2 },
      recommendedProcessingMinutes: 50,
      eligibilityWarning: null,
    });
    expect(run("UL-AA", 8)).toMatchObject({ developerVolume: 30, achievedLevel: 12 });
    // from 7 the 12th level takes 5 levels: 12%
    expect(run("UL-AA", 7)).toMatchObject({ developerVolume: 40, achievedLevel: 12 });
    expect(run("UL-M", 11).developerVolume).toBe(30);
    // high porosity never takes Ultra Blonde below 9%, but may soften 12% to 9%
    const porous = (code: string, startLevel: Level) =>
      calculateFullFormula({
        startLevel,
        targetShade: shade(code),
        grayPercent: 0,
        totalGrams: 60,
        mixingRatioStrategy: BRANDS.matrix.mixingRatio,
        porosity: "high",
      });
    expect(porous("UL-AA", 8).developerVolume).toBe(30);
    expect(porous("UL-N", 6).developerVolume).toBe(30);
    // never a toner after powder
    expect(shade("11A").highLift).toBe(true);
    expect(shade("UL-N").highLift).toBe(true);
  });

  it("lets Super Sync lift one level and asks for a base one level below the shade past that", () => {
    const shade = MATRIX_SUPER_SYNC_CHART.find(s => s.code === "11V")!;
    const run = (startLevel: Level) =>
      calculateFullFormula({
        startLevel,
        targetShade: shade,
        grayPercent: 0,
        totalGrams: 60,
        mixingRatioStrategy: BRANDS.matrix.mixingRatio,
        manualDeveloperVolume: 10,
      });
    expect(run(10)).toMatchObject({ liftUnsupportedWarning: null, achievedLevel: 11 });
    const fromNine = run(9);
    expect(fromNine.liftUnsupportedWarning).toEqual({ code: "11V", level: 11, startLevel: 9, minLevel: 10 });
    expect(fromNine.achievedLevel).toBe(10);
  });

  it("lists only the Ultra Blondes on the European guide", () => {
    const ultra = MATRIX_SOCOLOR_CHART.filter(s => s.code.startsWith("UL-")).map(s => s.code);
    expect(ultra).toEqual([
      "UL-N",
      "UL-N+",
      "UL-NV+",
      "UL-A+",
      "UL-AA",
      "UL-V+",
      "UL-VV",
      "UL-Violet",
      "UL-Silver",
      "UL-M",
      "UL-Clear",
    ]);
  });

  it("mixes 1:1 with developer regardless of level, on both lines combined in the catalog", () => {
    expect(BRANDS.matrix.shades.length).toBe(161);
    expect(BRANDS.matrix.mixingRatio(6, 7)).toEqual({ colorParts: 1, developerParts: 1 });
  });
});

describe("IGORA_VIBRANCE_CHART", () => {
  it("mixes every shade -- including the Level 10 Toners sub-range -- 1:1 with Vibrance Activator", () => {
    expect(IGORA_VIBRANCE_CHART.length).toBeGreaterThan(0);
    for (const shade of IGORA_VIBRANCE_CHART) {
      expect(shade.fixedMixingRatio).toEqual({ colorParts: 1, developerParts: 1 });
    }
  });
});

describe("REDKEN_COLOR_GELS_OILS_CHART", () => {
  const shade = (code: string) => REDKEN_COLOR_GELS_OILS_CHART.find(s => s.code === code)!;
  const formula = (code: string, startLevel: number, grayPercent = 0) =>
    calculateFullFormula({
      startLevel: startLevel as Level,
      targetShade: shade(code),
      grayPercent,
      totalGrams: 60,
    });

  it("has the 73-shade European range, mixing 1:1 on every level, Chromatics gone", () => {
    expect(REDKEN_COLOR_GELS_OILS_CHART.length).toBe(73);
    expect(BRANDS.redken.shades.some(s => s.line === "chromatics")).toBe(false);
    expect(BRANDS.redken.mixingRatio(4, 10)).toEqual({ colorParts: 1, developerParts: 1 });
    expect(shade("6GI")).toMatchObject({ tone: "gold", secondaryTone: "pearl", name: "Tenerife" });
    expect(shade("7NW")).toMatchObject({ tone: "natural", secondaryTone: "gold" });
  });

  it("has the 2026 card's mocha shades", () => {
    expect(shade("6MO")).toMatchObject({ level: 6, tone: "chocolate", name: "Iced Coffee" });
    expect(shade("8MO")).toMatchObject({ level: 8, tone: "chocolate", name: "Frosted Latte" });
  });

  it("follows the European range: AB, CR, WG shades in, US-only shades out", () => {
    expect(shade("6AB")).toMatchObject({ level: 6, tone: "ash" });
    expect(shade("8CR")).toMatchObject({ tone: "copper", secondaryTone: "red" });
    expect(shade("6WG")).toMatchObject({ tone: "gold", secondaryTone: "gold" });
    const codes = REDKEN_COLOR_GELS_OILS_CHART.map(s => s.code);
    for (const gone of ["1N", "3N", "9P", "9AV", "10N", "2NA"]) expect(codes).not.toContain(gone);
    // confirmed by the colorist
    for (const kept of ["2ABn", "6BR", "8P", "9NW", "10NW", "4AB", "5NA", "7NCh", "5GCh", "7GCh"]) {
      expect(codes).toContain(kept);
    }
    // Gold Chocolate, from L'Oréal Partner Shop UK
    expect(shade("5GCh")).toMatchObject({ level: 5, tone: "gold", secondaryTone: "chocolate" });
    expect(shade("7GCh")).toMatchObject({ level: 7, tone: "gold", secondaryTone: "chocolate" });
  });

  it("follows the European Shades EQ chart: 63 shades, level 10 included, no US-only shades", () => {
    const shadesEq = BRANDS.redken.shades.filter(s => s.line === "shades-eq");
    const codes = shadesEq.map(s => s.code);
    expect(shadesEq.length).toBe(63);
    for (const code of ["01B", "04M", "05V", "08VB", "09V", "09P", "010VV", "010T", "010P"])
      expect(codes).toContain(code);
    for (const code of ["02M", "03V", "07V", "08V", "06GG", "07CC"]) expect(codes).not.toContain(code);
    expect(shadesEq.find(s => s.code === "010VV")).toMatchObject({ level: 10, tone: "violet", name: "Lavender Ice" });
    expect(shadesEq.find(s => s.code === "010T")).toMatchObject({ tone: "slate-grey", name: "Platinum" });
    expect(shadesEq.find(s => s.code === "010GI")).toMatchObject({ name: "Tahitian Sand" });
    expect(shadesEq.filter(s => s.level === 10).every(s => s.name !== undefined)).toBe(true);
  });

  it("lifts 1/2/3/4 levels at 10/20/30/40 vol, processing 20/30/40/45 min", () => {
    expect(formula("6N", 5)).toMatchObject({ developerVolume: 10, recommendedProcessingMinutes: 20 });
    expect(formula("7N", 5)).toMatchObject({ developerVolume: 20, recommendedProcessingMinutes: 30 });
    expect(formula("8N", 5)).toMatchObject({ developerVolume: 30, recommendedProcessingMinutes: 40 });
    expect(formula("9N", 5)).toMatchObject({ developerVolume: 40, recommendedProcessingMinutes: 45 });
    expect(formula("10NN", 5).developerVolume).toBeNull();
  });

  it("covers gray at 20 vol in 30 min, without the 45-minute extension", () => {
    expect(formula("6N", 6, 80)).toMatchObject({
      developerVolume: 20,
      recommendedProcessingMinutes: 30,
      grayLiftWarning: null,
    });
  });

  it("takes no corrector and no tone warning: its shades are balanced against the background", () => {
    const result = formula("10P", 7);
    expect(result.underlyingPigment).not.toBeNull();
    expect(result.recommendedCorrectiveTone).toBeNull();
    expect(result.toneWarning).toBeNull();
  });

  it("warns when gray is lifted more than 2 levels", () => {
    expect(formula("7N", 5, 50).grayLiftWarning).toBeNull();
    expect(formula("8N", 5, 50).grayLiftWarning).toEqual({ code: "8N", maxLift: 2, lift: 3 });
    expect(formula("8N", 5, 0).grayLiftWarning).toBeNull();
  });
});

describe("IGORA_ROYAL_CHART range", () => {
  it("matches the current shade card: 133 shades, pastel 9,5- toners counted as level 10, discontinued shades gone", () => {
    expect(IGORA_ROYAL_CHART.length).toBe(133);
    expect(IGORA_ROYAL_CHART.find(s => s.code === "9,5-29")).toMatchObject({
      level: 10,
      tone: "ash",
      secondaryTone: "violet",
    });
    expect(IGORA_ROYAL_CHART.find(s => s.code === "8-46")).toMatchObject({ tone: "beige", secondaryTone: "chocolate" });
    for (const gone of ["2-0", "5-13", "5-16", "5-57", "8-88"]) {
      expect(IGORA_ROYAL_CHART.find(s => s.code === gone)).toBeUndefined();
    }
  });
});

describe("IGORA_ROYAL_CHART pastel 9,5- toners", () => {
  const pastel = IGORA_ROYAL_CHART.find(s => s.code === "9,5-1")!;

  it("mixes 1:1 with 3%, offering 1.9% for porous ends", () => {
    expect(pastel.fixedMixingRatio).toEqual({ colorParts: 1, developerParts: 1 });
    expect(pastel.developerVolumeChoices).toEqual([10, 6]);
  });

  it("tones a level-9 yellow blonde without a can't-lift warning", () => {
    const result = calculateFullFormula({
      startLevel: 9,
      targetShade: pastel,
      grayPercent: 0,
      totalGrams: 60,
      manualDeveloperVolume: 10,
    });
    expect(result.liftUnsupportedWarning).toBeNull();
    expect(result.eligibilityWarning).toBeNull();
    expect(result.developerVolume).toBe(10);
    expect(result.grams).toMatchObject({ colorGrams: 30, developerGrams: 30 });
  });

  it("warns below a level-9 pre-lightened base", () => {
    const result = calculateFullFormula({
      startLevel: 8,
      targetShade: pastel,
      grayPercent: 0,
      totalGrams: 60,
      manualDeveloperVolume: 10,
    });
    expect(result.eligibilityWarning).toEqual({ code: "9,5-1", minLevel: 9, startLevel: 8 });
    expect(result.liftUnsupportedWarning).not.toBeNull();
  });
});

describe("IGORA_ROYAL_CHART Highlifts 12-series overrides", () => {
  it("recommends 45 min for every Highlifts 12-series shade", () => {
    const highlifts12Shades = IGORA_ROYAL_CHART.filter(s => s.level === 12);
    expect(highlifts12Shades.length).toBeGreaterThan(0);
    for (const shade of highlifts12Shades) {
      expect(shade.fixedProcessingMinutes).toBe(45);
    }
  });

  it("leaves the rest of the Igora Royal chart on the gray-percent-based default", () => {
    const standardShades = IGORA_ROYAL_CHART.filter(s => s.level !== 12);
    expect(standardShades.length).toBeGreaterThan(0);
    for (const shade of standardShades) {
      expect(shade.fixedProcessingMinutes).toBeUndefined();
    }
  });

  it("marks every Highlifts 12-series shade acceptsPartialLift", () => {
    const highlifts12Shades = IGORA_ROYAL_CHART.filter(s => s.level === 12);
    for (const shade of highlifts12Shades) {
      expect(shade.acceptsPartialLift).toBe(true);
    }
  });

  it("end-to-end: a real Highlifts 12-series shade lifts as far as 12% developer allows and reports that level", () => {
    const shade = IGORA_ROYAL_CHART.find(s => s.code === "12-1");
    // Starting from level 6, should lift up to 5 levels with 40 vol
    const result = calculateFullFormula({ startLevel: 6, targetShade: shade!, grayPercent: 0, totalGrams: 60 });

    expect(result.developerVolume).toBe(40);
    expect(result.achievedLevel).toBe(11); // 6 + 5 levels of lift
    expect(result.grams).not.toBeNull();
  });
});

describe("WELLA_SHADE_CHART processing-time and no-lift-developer overrides", () => {
  it("recommends 55 min (midpoint of the documented 50-60 min without heat) for every Special Blonde shade", () => {
    const specialBlondeShades = WELLA_SHADE_CHART.filter(s => s.level === 12);
    expect(specialBlondeShades.length).toBeGreaterThan(0);
    for (const shade of specialBlondeShades) {
      expect(shade.fixedProcessingMinutes).toBe(55);
    }
  });

  it("leaves the rest of the Koleston Perfect chart on the gray-percent-based default", () => {
    const nonSpecialBlondeShades = WELLA_SHADE_CHART.filter(s => s.level !== 12);
    expect(nonSpecialBlondeShades.length).toBeGreaterThan(0);
    for (const shade of nonSpecialBlondeShades) {
      expect(shade.fixedProcessingMinutes).toBeUndefined();
    }
  });

  it("defaults the rest of the Koleston Perfect chart to 4% (13 vol) instead of 3% for same-depth/darker work", () => {
    const nonSpecialBlondeShades = WELLA_SHADE_CHART.filter(s => s.level !== 12);
    expect(nonSpecialBlondeShades.length).toBeGreaterThan(0);
    for (const shade of nonSpecialBlondeShades) {
      expect(shade.noLiftDeveloperVolume).toBe(13);
    }
  });

  it("leaves Special Blonde without a no-lift override -- its own instructions don't cover that case", () => {
    const specialBlondeShades = WELLA_SHADE_CHART.filter(s => s.level === 12);
    for (const shade of specialBlondeShades) {
      expect(shade.noLiftDeveloperVolume).toBeUndefined();
    }
  });

  it("marks every Special Blonde shade acceptsPartialLift -- routinely used as a maximum-lift tool, not a fixed target tone", () => {
    const specialBlondeShades = WELLA_SHADE_CHART.filter(s => s.level === 12);
    for (const shade of specialBlondeShades) {
      expect(shade.acceptsPartialLift).toBe(true);
    }
  });

  it("leaves the rest of the Koleston Perfect chart without acceptsPartialLift", () => {
    const nonSpecialBlondeShades = WELLA_SHADE_CHART.filter(s => s.level !== 12);
    for (const shade of nonSpecialBlondeShades) {
      expect(shade.acceptsPartialLift).toBeUndefined();
    }
  });

  it("end-to-end: a real Special Blonde shade lifts as far as 12% Welloxon allows and reports that level, not its own nominal 12", () => {
    const shade = WELLA_SHADE_CHART.find(s => s.code === "12/1");
    const result = calculateFullFormula({ startLevel: 4, targetShade: shade!, grayPercent: 0, totalGrams: 60 });

    expect(result.developerVolume).toBe(40);
    expect(result.achievedLevel).toBe(9); // 4 + the documented 4-5 levels of lift at 12%
    expect(result.grams).not.toBeNull();
  });
});

describe("LOREAL_MAJIREL_CHART High Lift / Majiblond Ultra overrides", () => {
  it("recommends 50 min for every High Lift shade", () => {
    const highLiftShades = LOREAL_MAJIREL_CHART.filter(s => s.level === 12);
    expect(highLiftShades.length).toBeGreaterThan(0);
    for (const shade of highLiftShades) {
      expect(shade.fixedProcessingMinutes).toBe(50);
    }
  });

  it("leaves the rest of the Majirel chart on the gray-percent-based default", () => {
    const standardShades = LOREAL_MAJIREL_CHART.filter(s => s.level !== 12);
    expect(standardShades.length).toBeGreaterThan(0);
    for (const shade of standardShades) {
      expect(shade.fixedProcessingMinutes).toBeUndefined();
    }
  });

  it("mixes High Lift 1:2, overriding the rest of Majirel's own 1:1.5", () => {
    const highLiftShades = LOREAL_MAJIREL_CHART.filter(s => s.level === 12);
    for (const shade of highLiftShades) {
      expect(shade.fixedMixingRatio).toEqual({ colorParts: 1, developerParts: 2 });
    }
    const standardShades = LOREAL_MAJIREL_CHART.filter(s => s.level !== 12);
    expect(standardShades.length).toBeGreaterThan(0);
    for (const shade of standardShades) {
      expect(shade.fixedMixingRatio).toEqual({ colorParts: 1, developerParts: 1.5 });
    }
  });

  it("marks every High Lift shade acceptsPartialLift, unlike the rest of the chart", () => {
    const highLiftShades = LOREAL_MAJIREL_CHART.filter(s => s.level === 12);
    for (const shade of highLiftShades) {
      expect(shade.acceptsPartialLift).toBe(true);
    }
    const standardShades = LOREAL_MAJIREL_CHART.filter(s => s.level !== 12);
    for (const shade of standardShades) {
      expect(shade.acceptsPartialLift).toBeUndefined();
    }
  });

  it("end-to-end: a real High Lift shade lifts as far as 40vol allows and reports that level", () => {
    const shade = LOREAL_MAJIREL_CHART.find(s => s.code === ".12");
    // Starting from level 6, should lift up to 5 levels with 40 vol
    const result = calculateFullFormula({ startLevel: 6, targetShade: shade!, grayPercent: 0, totalGrams: 60 });

    expect(result.developerVolume).toBe(40);
    expect(result.achievedLevel).toBe(11); // 6 + 5 levels of lift
    expect(result.grams).not.toBeNull();
  });
});

describe("Wella Color Touch mixing ratio choices", () => {
  it("offers the standard 1:2 first (the default) and 1:1.5 on every Color Touch shade", () => {
    const colorTouchShades = WELLA_COLOR_TOUCH_CHART;

    expect(colorTouchShades.length).toBeGreaterThan(0);
    for (const shade of colorTouchShades) {
      expect(shade.mixingRatioChoices).toEqual([
        { colorParts: 1, developerParts: 2 },
        { colorParts: 1, developerParts: 1.5 },
      ]);
      expect(shade.mixingRatioChoices![0]).toEqual(shade.fixedMixingRatio);
    }
  });
});

describe("LOREAL_INOA_CHART", () => {
  const shade = (code: string) => LOREAL_INOA_CHART.find(s => s.code === code);
  const tones = (code: string) => [shade(code)?.tone, shade(code)?.secondaryTone];

  it("holds exactly the official iNOA Colour Palette's 88 shades", () => {
    expect(LOREAL_INOA_CHART).toHaveLength(88);
    expect(new Set(LOREAL_INOA_CHART.map(s => s.code)).size).toBe(88);
    for (const code of ["8.8", "7.2", "8.2", "10.2", "7.7", "8.7", "8.9", "10.8", "8.23`"]) {
      expect(shade(code)).toBeUndefined();
    }
  });

  it("reads .2 as iridescent violet, .7 as matte and .8 as mocha (a cool brown)", () => {
    expect(tones("9.2")).toEqual(["violet", undefined]);
    expect(tones("7.23")).toEqual(["violet", "gold"]);
    expect(tones("5.17")).toEqual(["ash", "matt"]);
    expect(tones("7.8")).toEqual(["chocolate", undefined]);
    expect(tones("5.18")).toEqual(["ash", "chocolate"]);
    expect(tones("4.15")).toEqual(["ash", "mahogany"]);
    expect(tones("7.43")).toEqual(["copper", "gold"]);
  });

  it("treats a 0 second digit as an intensifier and .3F as a gold fundamental", () => {
    expect(tones("6.40")).toEqual(["copper", undefined]);
    expect(tones("5.60")).toEqual(["red", undefined]);
    expect(tones("9.3F")).toEqual(["natural", "gold"]);
  });

  it("mixes every shade 1:1", () => {
    expect(
      LOREAL_INOA_CHART.every(s => s.fixedMixingRatio?.colorParts === 1 && s.fixedMixingRatio.developerParts === 1),
    ).toBe(true);
  });
});

describe("LOREAL_MAJIREL_CHART official palette", () => {
  const shade = (code: string) => LOREAL_MAJIREL_CHART.find(s => s.code === code);
  const tones = (code: string) => [shade(code)?.tone, shade(code)?.secondaryTone];

  it("holds exactly the New Majirel chart's 74 numbered shades plus 5 High Lift", () => {
    expect(LOREAL_MAJIREL_CHART).toHaveLength(79);
    expect(new Set(LOREAL_MAJIREL_CHART.map(s => s.code)).size).toBe(79);
    expect(LOREAL_MAJIREL_CHART.filter(s => s.level === 12)).toHaveLength(5);
  });

  it("drops the shades the 2025 chart no longer shows", () => {
    const removed = [
      "2.10",
      "4.15",
      "4.45",
      "5.1",
      "5.5",
      "6.11",
      "6.13",
      "6.35",
      "6.4",
      "6.5",
      "7.03",
      "7.11",
      "8.03",
      "8.8",
      "9.0",
      "9.31",
      ".1",
    ];
    for (const code of removed) {
      expect(shade(code)).toBeUndefined();
    }
  });

  it("reads a 0 second digit as an intensifier and maps the new reflects", () => {
    expect(tones("4.20")).toEqual(["violet", undefined]);
    expect(tones("5.60")).toEqual(["red", undefined]);
    expect(tones("6.66")).toEqual(["red", "red"]);
    expect(tones("7.18")).toEqual(["ash", "chocolate"]);
    expect(tones("9.03")).toEqual(["natural", "gold"]);
    expect(tones(".12")).toEqual(["ash", "violet"]);
    expect(shade(".12")?.name).toBe("Ash Violet");
  });
});

describe("LOREAL_MAJIREL_COOL_COVER_CHART", () => {
  const shade = (code: string) => LOREAL_MAJIREL_COOL_COVER_CHART.find(s => s.code === code)!;

  it("holds the official palette's 11 Cool Cover shades as their own line, mixed 1:1.5", () => {
    expect(LOREAL_MAJIREL_COOL_COVER_CHART).toHaveLength(11);
    expect(new Set(LOREAL_MAJIREL_COOL_COVER_CHART.map(s => s.code)).size).toBe(11);
    for (const s of LOREAL_MAJIREL_COOL_COVER_CHART) {
      expect(s.line).toBe("majirel-cool-cover");
      expect(s.fixedMixingRatio).toEqual({ colorParts: 1, developerParts: 1.5 });
    }
    expect([shade("6CC").tone, shade("6CC").secondaryTone]).toEqual(["natural", "ash"]);
    expect([shade("5.17").tone, shade("5.17").secondaryTone]).toEqual(["ash", "matt"]);
  });

  it("keeps Cool Cover's 7.1 apart from Majirel's own 7.1 in the L'Oréal palette", () => {
    const sevenOnes = BRANDS.loreal.shades.filter(s => s.code === "7.1" && s.line?.startsWith("majirel"));
    expect(sevenOnes.map(s => s.line).sort()).toEqual(["majirel", "majirel-cool-cover"]);
    expect(new Set(sevenOnes.map(shadeKey)).size).toBe(2);
  });

  it("processes 35 minutes whatever the gray, with 20 vol for same-depth work", () => {
    for (const grayPercent of [0, 80]) {
      const result = calculateFullFormula({ startLevel: 6, targetShade: shade("6CC"), grayPercent, totalGrams: 50 });
      expect(result.recommendedProcessingMinutes).toBe(35);
      expect(result.developerVolume).toBe(20);
    }
  });
});

describe("Majirel Cool Cover correctors", () => {
  it("names only the cool Majirel Boosters, never a warm one", () => {
    expect(getCorrectorProduct("loreal", "majirel-cool-cover", "ash")?.mixtone).toBe("Booster Blue");
    expect(getCorrectorProduct("loreal", "majirel-cool-cover", "matt")?.mixtone).toBe("Booster Green");
    for (const tone of ["red", "copper", "gold"] as const) {
      expect(getCorrectorProduct("loreal", "majirel-cool-cover", tone, 6)).toBeNull();
      expect(getCorrectorProduct("loreal", "majirel-cool-cover", tone, 9)).toBeNull();
    }
    expect(refusesWarmCorrectors("loreal", "majirel-cool-cover")).toBe(true);
    expect(refusesWarmCorrectors("loreal", "majirel")).toBe(false);
  });
});

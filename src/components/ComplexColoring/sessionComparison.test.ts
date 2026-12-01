import { describe, it, expect } from "vitest";
import "../../i18n";
import { BRANDS } from "../../engine/brands";
import { calculateBleachFormula } from "../../engine/bleach";
import { makeBleachStep, makeColorStep, makeEntry } from "../../testFixtures";
import {
  compareSessions,
  comparedSessionFromHistory,
  isSameSession,
  sessionSummary,
  type ComparedSession,
} from "./sessionComparison";

function session(overrides: Partial<ComparedSession> = {}): ComparedSession {
  const steps = overrides.steps ?? [makeBleachStep(), makeColorStep()];
  return {
    steps,
    totalProcessingMinutes: steps.reduce((sum, step) => sum + (step?.processingMinutes ?? 0), 0),
    productCost: 12,
    servicePrice: 48,
    ...overrides,
  };
}

const rowOf = (comparison: ReturnType<typeof compareSessions>, id: string) =>
  comparison.rows.find(row => row.id === id);

describe("compareSessions", () => {
  it("matches the steps by order and closes with the totals", () => {
    const comparison = compareSessions(session(), session());
    expect(comparison.rows.map(row => row.id)).toEqual([
      "step1",
      "step1.start",
      "step1.target",
      "step1.developer",
      "step1.mix",
      "step1.time",
      "step2",
      "step2.start",
      "step2.target",
      "step2.developer",
      "step2.mix",
      "step2.time",
      "totalTime",
      "productCost",
      "servicePrice",
    ]);
    expect(rowOf(comparison, "step1")?.a).toBe("Lightening");
    expect(rowOf(comparison, "step1.target")?.label).toBe("Step 1 · Target");
    expect(isSameSession(session(), session())).toBe(true);
  });

  it("flags what differs, and shows a step only one side has against —", () => {
    const a = session();
    const b = session({
      steps: [makeBleachStep({ targetLevel: 8 }), makeColorStep(), makeColorStep()],
      servicePrice: 60,
    });
    const comparison = compareSessions(a, b);

    expect(rowOf(comparison, "step1.target")).toMatchObject({ a: "9", b: "8", differs: true });
    expect(rowOf(comparison, "step2.target")?.differs).toBe(false);
    expect(rowOf(comparison, "step3")).toMatchObject({ a: "—", b: "Coloring", differs: true });
    expect(rowOf(comparison, "servicePrice")).toMatchObject({ a: "48.00", b: "60.00", differs: true });
  });

  it("names how far a lift planned over sessions goes today", () => {
    const planned = makeBleachStep({ startLevel: 4, targetLevel: 10, result: calculateBleachFormula(4, 10, 60) });
    const comparison = compareSessions(session({ steps: [planned] }), session({ steps: [planned] }));
    expect(rowOf(comparison, "step1.target")?.a).toBe("10 (today to 7)");
  });
});

describe("review fixes", () => {
  it("reads a color step saved before blend and the extra shade existed as a plain mix", () => {
    const legacy = makeColorStep();
    delete (legacy as { blend?: unknown }).blend;
    delete (legacy as { additionalShade?: unknown }).additionalShade;
    const old = session({ steps: [makeBleachStep(), legacy] });

    const mix = rowOf(compareSessions(old, old), "step2.mix")?.a;
    expect(mix).toBe(rowOf(compareSessions(session(), session()), "step2.mix")?.a);
  });

  it("keeps money out of whether B is still the visit, but not the steps", () => {
    expect(isSameSession(session(), session({ productCost: 99, servicePrice: 300 }))).toBe(true);
    expect(isSameSession(session(), session({ steps: [makeBleachStep({ targetLevel: 8 }), makeColorStep()] }))).toBe(
      false,
    );
  });

  it("keeps the steps after an unfinished card on their own numbers", () => {
    const a = session({ steps: [makeBleachStep(), makeColorStep(), makeColorStep()] });
    const b = session({ steps: [makeBleachStep(), null, makeColorStep()] });
    const comparison = compareSessions(a, b);

    expect(rowOf(comparison, "step2")).toMatchObject({ a: "Coloring", b: "—" });
    expect(rowOf(comparison, "step3")?.differs).toBe(false);
    expect(sessionSummary(b)).toBe("Lightening + Coloring");
  });
});

describe("sessionSummary", () => {
  it("names the steps in order", () => {
    expect(sessionSummary(session())).toBe("Lightening + Coloring");
  });
});

describe("comparedSessionFromHistory", () => {
  it("takes a multi-step visit with its totals, and leaves a single formula to the calculator", () => {
    const visit = makeEntry({
      clientName: "Anna K.",
      steps: [makeBleachStep(), makeColorStep()],
      productCost: 10,
      servicePrice: 40,
    });
    const compared = comparedSessionFromHistory(visit, BRANDS);
    expect(compared).toMatchObject({ productCost: 10, servicePrice: 40 });
    expect(compared?.steps).toHaveLength(2);

    expect(comparedSessionFromHistory(makeEntry({ clientName: "Anna K." }), BRANDS)).toBeNull();
  });

  it("finds the brand of a step saved before brandId by its name", () => {
    const legacy = makeColorStep({ brandName: "L'Oréal" });
    delete (legacy as { brandId?: unknown }).brandId;
    const visit = makeEntry({ clientName: "Anna K.", steps: [makeBleachStep(), legacy] });

    const step = comparedSessionFromHistory(visit, BRANDS)?.steps[1];
    expect(step?.kind === "color" && step.brandId).toBe("loreal");
  });
});

import i18n from "../../i18n";
import { formatBrandLineLabel } from "../../engine/formatLineLabel";
import type { Brand, BrandId } from "../../engine/brands";
import { formatDeveloperVolume, formatDeveloperVolumeLine } from "../../format/formatDeveloperVolume";
import { formatStepZoneLabel } from "../../format/formatStepZone";
import {
  buildRepeatFormulaRequest,
  buildRepeatSessionRequest,
  resolveStepBrand,
  type FormulaHistoryEntry,
  type HistoryStep,
} from "../../history";
import type { Comparison, ComparisonRow } from "../common/ComparisonPanel";
import { formatMixLine } from "../FormulaCalculator/formulaComparison";

// One Complex Coloring session as the comparison sees it: its steps in order and its
// totals, frozen when it was pinned. Session A is kept above the screen (AuthenticatedApp)
// so it survives leaving it; session B is the page's live state in the same shape.
export interface ComparedSession {
  // Set when the session is a saved visit: the day it was applied, null if History has no
  // date. Unset for a session taken from the page.
  visitDate?: string | null;
  // In on-screen order; null for a step card that has no result yet, so the steps after it
  // keep their numbers.
  steps: (HistoryStep | null)[];
  totalProcessingMinutes: number;
  productCost: number | null;
  servicePrice: number | null;
}

const NONE = "—";

function stepKindLabel(step: HistoryStep): string {
  return i18n.t(step.kind === "bleach" ? "comparison.stepBleach" : "comparison.stepColor");
}

// What the step is and where it goes: "Lightening · Full head · Strands 1 (in foil), ~30%".
function stepWhat(step: HistoryStep): string {
  const zone = formatStepZoneLabel(step);
  return zone !== null ? `${stepKindLabel(step)} · ${zone}` : stepKindLabel(step);
}

function stepTarget(step: HistoryStep): string {
  if (step.kind === "bleach") {
    // A lift planned over sessions reaches only its first session's level at this visit.
    const today = step.result.multiStepRequired ? step.result.sessions?.[0]?.targetLevel : undefined;
    return today !== undefined
      ? i18n.t("comparison.bleachTargetToday", { target: step.targetLevel, today })
      : String(step.targetLevel);
  }
  const { code, name } = step.targetShade;
  const label = `${formatBrandLineLabel(step.brandName, step.line)} ${code}`;
  return name !== undefined ? `${label} ${name}` : label;
}

function stepDeveloper(step: HistoryStep): string {
  if (step.kind === "bleach") return formatDeveloperVolumeLine(step.result.developerVolume);
  return step.result.developerVolume !== null
    ? formatDeveloperVolume(step.result.developerVolume, step.targetShade.developerPercentOverride)
    : NONE;
}

function stepMix(step: HistoryStep): string {
  if (step.kind === "bleach") {
    return step.result.grams !== null
      ? i18n.t("bleach.mixValue", {
          powder: step.result.grams.powderGrams.toFixed(1),
          developer: step.result.grams.developerGrams.toFixed(1),
        })
      : NONE;
  }
  return (
    formatMixLine(
      { brandId: step.brandId ?? "generic", brandName: step.brandName, line: step.line },
      {
        targetShade: step.targetShade,
        result: step.result,
        // Steps saved before these fields existed read them as undefined, not null: a
        // non-null `blend` would take the blend branch (see repeatFormula's reconstructColorMix).
        additionalShade: step.additionalShade ?? null,
        additionalShadeGrams: step.additionalShadeGrams ?? 0,
        additionalShade2: step.additionalShade2 ?? null,
        additionalShade2Grams: step.additionalShade2Grams ?? 0,
        blend: step.blend ?? null,
        naturalBase: step.naturalBase ?? null,
        correctorSelection: step.correctorSelection,
      },
      step.neutralizationApplied,
    ) ?? NONE
  );
}

const minutes = (value: number) => i18n.t("comparison.minutes", { minutes: value });
const money = (value: number | null) => (value !== null ? value.toFixed(2) : NONE);

type StepValue = (step: HistoryStep) => string;

// Each step's rows, after the step's own "Step N" row naming what it is and where.
const STEP_ROWS: [string, string, StepValue][] = [
  ["start", "fields.startLevel", step => String(step.startLevel)],
  ["target", "comparison.target", stepTarget],
  ["developer", "results.developer", stepDeveloper],
  ["mix", "results.mix", stepMix],
  ["time", "comparison.processingTime", step => minutes(step.processingMinutes)],
];

function row(id: string, label: string, a: string, b: string): ComparisonRow {
  return { id, label, a, b, differs: a !== b };
}

// The two sessions step by step, matched by order (step 1 with step 1...): a step only one
// side has shows "—" on the other. The totals close the table. Compared as the colorist
// reads them, as compareFormulas does.
export function compareSessions(a: ComparedSession, b: ComparedSession): Comparison {
  const rows: ComparisonRow[] = [];
  const count = Math.max(a.steps.length, b.steps.length);
  for (let index = 0; index < count; index++) {
    const stepA = a.steps.at(index) ?? null;
    const stepB = b.steps.at(index) ?? null;
    const stepLabel = i18n.t("comparison.stepLabel", { number: index + 1 });
    rows.push(row(`step${index + 1}`, stepLabel, stepA ? stepWhat(stepA) : NONE, stepB ? stepWhat(stepB) : NONE));
    for (const [id, labelKey, value] of STEP_ROWS) {
      rows.push(
        row(
          `step${index + 1}.${id}`,
          `${stepLabel} · ${i18n.t(labelKey)}`,
          stepA ? value(stepA) : NONE,
          stepB ? value(stepB) : NONE,
        ),
      );
    }
  }
  rows.push(
    row(
      "totalTime",
      i18n.t("comparison.totalTime"),
      minutes(a.totalProcessingMinutes),
      minutes(b.totalProcessingMinutes),
    ),
    row("productCost", i18n.t("results.productCost"), money(a.productCost), money(b.productCost)),
    row("servicePrice", i18n.t("results.servicePrice"), money(a.servicePrice), money(b.servicePrice)),
  );
  return { shared: [], rows };
}

// Money is recalculated live with today's prices per gram, so it can differ from a saved
// visit nobody has edited: it doesn't count when deciding whether B is still that visit.
const LIVE_PRICED_ROWS = new Set(["productCost", "servicePrice"]);

// Whether the live session is still exactly the saved visit it was repeated from.
export function isSameSession(a: ComparedSession, b: ComparedSession): boolean {
  return compareSessions(a, b).rows.every(
    comparisonRow => LIVE_PRICED_ROWS.has(comparisonRow.id) || !comparisonRow.differs,
  );
}

// The bar's short name for a session: its steps, "Lightening + Coloring".
export function sessionSummary(session: ComparedSession): string {
  return session.steps
    .filter((step): step is HistoryStep => step !== null)
    .map(stepKindLabel)
    .join(" + ");
}

// A saved multi-step visit as session A: what was done then, exactly as History recorded
// it. Only a visit Complex Coloring can repeat has one (a single-formula visit compares in
// the calculator instead), since B is that visit repeated into the page.
export function comparedSessionFromHistory(
  entry: FormulaHistoryEntry,
  brands: Record<BrandId, Brand>,
): ComparedSession | null {
  if (buildRepeatFormulaRequest(entry, brands) !== null) return null;
  if (buildRepeatSessionRequest(entry, brands) === null) return null;
  return {
    visitDate: entry.appliedAt?.toDate().toLocaleDateString() ?? null,
    // A step saved before stock tracking has no brandId: found by name, as Repeat does, so
    // its corrector reads the same as in the repeated B.
    steps: entry.steps.map(step =>
      step.kind === "color" && step.brandId === undefined
        ? { ...step, brandId: resolveStepBrand(step, brands)?.id }
        : step,
    ),
    totalProcessingMinutes: entry.steps.reduce((sum, step) => sum + step.processingMinutes, 0),
    productCost: entry.productCost,
    servicePrice: entry.servicePrice,
  };
}

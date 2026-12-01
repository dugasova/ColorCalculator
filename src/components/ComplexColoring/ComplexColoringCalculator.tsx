import { useRef, useState } from "react";
import { MissingShadesNotice } from "../common/MissingShadesNotice";
import { useTranslation } from "react-i18next";
import { calculateRecommendedServicePrice } from "../../engine/pricing";
import {
  saveFormulaToHistory,
  type HistoryStep,
  type RepeatSessionRequest,
  type ColorStepSeed,
  type BleachStepSeed,
} from "../../history";
import { trackEvent } from "../../productAnalytics";
import { useSalonMarkupMultiplier, useStock } from "../../palette";
import { calculateSessionProductCost } from "../../sessionCost";
import { formatSessionText } from "../../formatSession";
import { SessionDetailsPanel, type SessionDetails } from "../FormulaCalculator/SessionDetailsPanel";
import { ColorStepCard } from "./ColorStepCard";
import { BleachStepCard } from "./BleachStepCard";
import { ZoneProgressPreview } from "../common/ZoneProgressPreview";
import { StockShortageWarnings } from "../common/StockShortageWarnings";
import { findStockShortages } from "../../stock";
import "../Bleach/BleachCalculator.css";
import "./ComplexColoringCalculator.css";
import { NumberInput } from "../common/NumberInput";
import { SessionComparisonPanel } from "./SessionComparisonPanel";
import type { ComparedSession } from "./sessionComparison";

export interface ComplexColoringCalculatorProps {
  appliedBy: string;
  // Bubbled up to the caller once a save's "Saved!" confirmation has finished showing --
  // App.tsx uses it to remount this whole calculator with a fresh key, resetting every
  // step and the client-details panel for the next client.
  onSaved?: () => void;
  // Reconstructed input from a History "Repeat" of a saved multi-step session (see
  // buildRepeatSessionRequest) -- read only at mount to seed the step scaffold, markup,
  // service price, and (via SessionDetailsPanel) the client link below. AuthenticatedApp
  // guarantees a fresh mount per repeat: this view is unmounted while History is open,
  // and remounts with a fresh `key` on every "Repeat" click and after every save.
  repeatRequest?: RepeatSessionRequest | null;
  // Session A of the side-by-side comparison, owned by the caller so it outlives this
  // screen; without these props the comparison isn't offered.
  pinnedSession?: ComparedSession | null;
  onPinnedSessionChange?: (session: ComparedSession | null) => void;
  // The saved visit the current session was repeated from for a comparison (History).
  comparedVisit?: ComparedSession | null;
}

type StepScaffold =
  { id: string; kind: "color"; seed?: ColorStepSeed } | { id: string; kind: "bleach"; seed?: BleachStepSeed };

// A saved multi-step session for complex color work — one or more bleach (lift) steps
// combined with one or more color/tone steps, e.g. balayage: bleach powder on sections,
// then a permanent color to tone the rest. Each step is calculated independently by its own
// card; this page only aggregates their totals (time, cost) and hands the combined recipe
// off to the shared save/copy/share panel.
export default function ComplexColoringCalculator({
  appliedBy,
  onSaved,
  repeatRequest,
  pinnedSession = null,
  onPinnedSessionChange,
  comparedVisit = null,
}: ComplexColoringCalculatorProps) {
  const { t } = useTranslation();
  // Continues id assignment for any step added after a seeded repeat, so a newly added
  // step's id never collides with one of the seeded step-<index> ids below.
  const nextIdRef = useRef(repeatRequest?.steps.length ?? 0);
  const [scaffold, setScaffold] = useState<StepScaffold[]>(() =>
    (repeatRequest?.steps ?? []).map((seed, index): StepScaffold =>
      seed.kind === "color"
        ? { id: `step-${index}`, kind: "color", seed }
        : { id: `step-${index}`, kind: "bleach", seed },
    ),
  );
  const [computedSteps, setComputedSteps] = useState<Record<string, HistoryStep>>({});
  const salonMarkupMultiplier = useSalonMarkupMultiplier();
  const [manualMarkupMultiplier, setManualMarkupMultiplier] = useState<number | undefined>(
    repeatRequest?.markupMultiplier,
  );
  const markupMultiplier = manualMarkupMultiplier ?? salonMarkupMultiplier;
  const [manualServicePrice, setManualServicePrice] = useState<number | undefined>(repeatRequest?.servicePrice);

  const handleAddColorStep = () => {
    const id = `step-${nextIdRef.current++}`;
    setScaffold(prev => [...prev, { id, kind: "color" }]);
  };

  const handleAddBleachStep = () => {
    const id = `step-${nextIdRef.current++}`;
    setScaffold(prev => [...prev, { id, kind: "bleach" }]);
  };

  const handleRemoveStep = (id: string) => {
    setScaffold(prev => prev.filter(s => s.id !== id));
    setComputedSteps(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleStepChange = (id: string, step: HistoryStep) => {
    setComputedSteps(prev => ({ ...prev, [id]: step }));
  };

  const orderedSteps = scaffold.map(s => computedSteps[s.id]).filter((step): step is HistoryStep => step !== undefined);

  const totalProcessingMinutes = orderedSteps.reduce((sum, step) => sum + step.processingMinutes, 0);
  const totalProductCost = calculateSessionProductCost(orderedSteps);
  const recommendedServicePrice =
    totalProductCost !== null ? calculateRecommendedServicePrice(totalProductCost, markupMultiplier) : null;
  const servicePrice = manualServicePrice ?? recommendedServicePrice;
  const formulaText = orderedSteps.length > 0 ? formatSessionText(orderedSteps) : "";
  // Every step describes the same client's hair, so any one step's recorded canvas
  // (porosity/thickness/chemical history) represents the whole session -- picks the
  // first one that has it set, same as formatSessionText's per-step canvas is optional.
  const sessionCanvas = orderedSteps.find(step => step.canvas !== undefined)?.canvas;
  const shortages = findStockShortages(orderedSteps, useStock());

  const handleSave = (details: SessionDetails) => {
    return saveFormulaToHistory({
      clientName: details.clientName,
      clientId: details.clientId,
      note: details.note,
      appliedBy,
      steps: orderedSteps,
      markupMultiplier,
      productCost: totalProductCost,
      servicePrice,
      patchTestDate: details.patchTestDate,
      allergyNotes: details.allergyNotes,
      patchTestOverride: details.patchTestOverride,
      beforePhotoFile: details.beforePhotoFile,
      afterPhotoFile: details.afterPhotoFile,
    }).then(outcome => {
      trackEvent("formula_saved", {
        kind: "session",
        step_count: orderedSteps.length,
        offline: outcome === "queued" ? 1 : 0,
      });
      return outcome;
    });
  };

  return (
    <div className="calculator calculator--complex">
      <h1 className="calculator__title">
        {t("complexColoring.titlePrefix")}{" "}
        <span className="calculator__title-accent">{t("complexColoring.titleAccent")}</span>
      </h1>
      <p className="complex-coloring__subtitle">{t("complexColoring.subtitle")}</p>
      <MissingShadesNotice codes={repeatRequest?.missingShadeCodes} />

      {scaffold.length === 0 && <p className="complex-coloring__empty">{t("complexColoring.empty")}</p>}

      <div className="complex-coloring__steps">
        {scaffold.map((s, index) => {
          // Every already-computed step before this one in the session, in order --
          // lets each card default its own hair-state fields (starting base, canvas)
          // from an earlier step that targeted the same strandZone (see
          // stepInheritance.ts), without waiting for this card's own onChange effect
          // (which only fires after mount).
          const previousSteps = scaffold
            .slice(0, index)
            .map(prev => computedSteps[prev.id])
            .filter((step): step is HistoryStep => step !== undefined);
          return s.kind === "color" ? (
            <ColorStepCard
              key={s.id}
              stepId={s.id}
              previousSteps={previousSteps}
              seed={s.seed}
              onChange={step => handleStepChange(s.id, step)}
              onRemove={() => handleRemoveStep(s.id)}
            />
          ) : (
            <BleachStepCard
              key={s.id}
              stepId={s.id}
              previousSteps={previousSteps}
              seed={s.seed}
              onChange={step => handleStepChange(s.id, step)}
              onRemove={() => handleRemoveStep(s.id)}
            />
          );
        })}
      </div>

      <div className="complex-coloring__add-actions">
        <button type="button" className="button button--secondary" onClick={handleAddBleachStep}>
          {t("complexColoring.addBleachStep")}
        </button>
        <button type="button" className="button button--secondary" onClick={handleAddColorStep}>
          {t("complexColoring.addColorStep")}
        </button>
      </div>

      {orderedSteps.length > 0 && (
        <div className="results">
          <div className="results__row">
            <span className="results__row-label">{t("complexColoring.totalProcessingTime")}</span>
            <span>{totalProcessingMinutes}</span>
          </div>

          <StockShortageWarnings shortages={shortages} />

          <ZoneProgressPreview steps={orderedSteps} />
          <h2 className="results__section-heading">{t("results.timingPricingSectionTitle")}</h2>

          <div className="results__control-grid">
            <div className="field">
              <label htmlFor="complexMarkupMultiplier">{t("results.markupMultiplier")}</label>
              <NumberInput
                id="complexMarkupMultiplier"
                min={1}
                value={markupMultiplier}
                onValueChange={setManualMarkupMultiplier}
                decimals={1}
              />
            </div>
            <div className="field">
              <label htmlFor="complexServicePrice">{t("results.servicePrice")}</label>
              <NumberInput
                id="complexServicePrice"
                min={0}
                value={servicePrice ?? null}
                onValueChange={setManualServicePrice}
                decimals={2}
              />
              {recommendedServicePrice !== null && (
                <span className="processing-time-hint">
                  {t("results.servicePriceHint", { price: recommendedServicePrice.toFixed(2) })}
                  {servicePrice !== recommendedServicePrice && (
                    <button type="button" onClick={() => setManualServicePrice(recommendedServicePrice)}>
                      {t("results.useRecommended")}
                    </button>
                  )}
                </span>
              )}
            </div>
          </div>

          {totalProductCost !== null && (
            <div className="results__row">
              <span className="results__row-label">{t("results.productCost")}</span>
              <span>{totalProductCost.toFixed(2)}</span>
            </div>
          )}

          <SessionDetailsPanel
            formulaText={formulaText}
            processingMinutes={totalProcessingMinutes}
            onSave={handleSave}
            onSaved={onSaved}
            appliedBy={appliedBy}
            canvas={sessionCanvas}
            repeatRequest={repeatRequest}
          />
        </div>
      )}

      {onPinnedSessionChange !== undefined && (orderedSteps.length > 0 || pinnedSession !== null) && (
        <SessionComparisonPanel
          pinned={pinnedSession}
          current={{
            steps: scaffold.map(s => computedSteps[s.id] ?? null),
            totalProcessingMinutes,
            productCost: totalProductCost,
            servicePrice: servicePrice ?? null,
          }}
          visit={comparedVisit}
          onPin={session => {
            // A new comparison only: "Make the current version A" re-pins the same one.
            if (pinnedSession === null) trackEvent("formula_compared", { source: "complex" });
            onPinnedSessionChange(session);
          }}
          onClear={() => onPinnedSessionChange(null)}
        />
      )}
    </div>
  );
}

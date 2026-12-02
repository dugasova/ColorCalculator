import { useTranslation } from "react-i18next";
import clsx from "clsx";
import "./FormulaCalculator.css";
import { usePalette } from "../../palette";
import type { RepeatFormulaRequest } from "../../history";
import type { FavoriteFormulaRecipe } from "../../favoriteFormulas";
import { GRAY_LIGHT_THRESHOLD, GRAY_MEDIUM_THRESHOLD, GRAY_COVERAGE_MIN_DEVELOPER_VOLUME } from "../../engine/formula";
import { formatDeveloperVolume } from "../../format/formatDeveloperVolume";
import { useFormulaCalculatorState } from "./useFormulaCalculatorState";
import { CollapsibleSection } from "../common/CollapsibleSection";
import { BrandField } from "./fields/BrandField";
import { LineField } from "./fields/LineField";
import { StartLevelField } from "./fields/StartLevelField";
import { GrayPercentField } from "./fields/GrayPercentField";
import { ShadeField } from "./fields/ShadeField";
import { CanvasSummary } from "./fields/CanvasSummary";
import { AdditionalShadeField } from "./fields/AdditionalShadeField";
import { PrePigmentationField } from "./fields/PrePigmentationField";
import { GrayNaturalField } from "./fields/GrayNaturalField";
import { BlendModeField } from "./fields/BlendModeField";
import { BlendComponentField } from "./fields/BlendComponentField";
import { BlendRatioField } from "./fields/BlendRatioField";
import { AshVioletRatioField } from "./fields/AshVioletRatioField";
import { MissingShadesNotice } from "../common/MissingShadesNotice";
import { DeveloperVolumeField } from "./fields/DeveloperVolumeField";
import { MixingRatioField } from "./fields/MixingRatioField";
import { ApplicationZoneField } from "./fields/ApplicationZoneField";
import { GramsInputField } from "./fields/GramsInputField";
import { CrossBrandMatchField } from "./fields/CrossBrandMatchField";
import { FormulaResults } from "./FormulaResults";
import { SaveFavoriteButton } from "./SaveFavoriteButton";
import { FormulaComparisonPanel } from "./FormulaComparisonPanel";
import { FormulaBar } from "./FormulaBar";
import type { ComparedFormula } from "./formulaComparison";
import type { FormulaHair, FormulaMix, FormulaProduct } from "./formulaResultsModel";

export interface FormulaCalculatorProps {
  appliedBy: string;
  repeatRequest?: RepeatFormulaRequest | null;
  favoriteRequest?: FavoriteFormulaRecipe | null;
  // Bubbled up to the caller once a save's "Saved!" confirmation has finished showing --
  // App.tsx uses it to remount this whole calculator with a fresh key, resetting every
  // field (brand/shade/level down through the client-details panel) for the next client.
  onSaved?: () => void;
  // Formula A of the side-by-side comparison, owned by the caller so it outlives this
  // screen; without these props the comparison isn't offered.
  pinnedFormula?: ComparedFormula | null;
  onPinnedFormulaChange?: (formula: ComparedFormula | null) => void;
  // The saved visit the current formula was repeated from for a comparison (History).
  comparedVisit?: ComparedFormula | null;
}
export default function FormulaCalculator({
  appliedBy,
  repeatRequest,
  favoriteRequest,
  onSaved,
  pinnedFormula = null,
  onPinnedFormulaChange,
  comparedVisit = null,
}: FormulaCalculatorProps) {
  const { t } = useTranslation();
  const brands = usePalette();
  const {
    startLevel,
    setStartLevel,
    grayPercent,
    setGrayPercent,
    porosity,
    setPorosity,
    thickness,
    setThickness,
    chemicalHistory,
    setChemicalHistory,
    targetShadeCode,
    applicationZone,
    totalGrams,
    setTotalGrams,
    gramsInputMode,
    setGramsInputMode,
    colorGrams,
    setColorGrams,
    brandId,
    line,
    manualDeveloperVolume,
    setManualDeveloperVolume,
    manualMixingRatio,
    setManualMixingRatio,
    setAshVioletRatio,
    setManualPricePerGram,
    markupMultiplier,
    setMarkupMultiplier,
    setManualServicePrice,
    additionalShadeCode,
    additionalShade2Code,
    setAdditionalShade2Code,
    additionalShade2Grams,
    setAdditionalShade2Grams,
    additionalShadeGrams,
    setAdditionalShadeGrams,
    blendModeEnabled,
    setBlendShadeACode,
    setBlendShadeBCode,
    blendPrimaryPercent,
    setBlendPrimaryPercent,
    neutralizationApplied,
    setNeutralizationApplied,
    correctorSelection,
    setCorrectorSelection,
    grayNaturalApplied,
    setGrayNaturalApplied,
    naturalBaseShadeCode,
    setNaturalBaseShadeCode,
    prePigmentationNeed,
    prePigmentationEnabled,
    setPrePigmentationEnabled,
    setManualProcessingMinutes,

    availableLines,
    lineShades,
    targetShade,
    result,
    additionalShade,
    additionalShade2,
    effectiveResult,
    blendCandidates,
    blendShadeACodeEffective,
    blendShadeBCodeEffective,
    blendShadeA,
    blendShadeB,
    blend,
    blendColorGrams,
    naturalBaseCandidates,
    naturalBase,
    favoriteRecipe,
    processingMinutes,
    pricePerGram,
    productCost,
    recommendedServicePrice,
    servicePrice,
    prePigmentationResult,

    handleBrandIdChange,
    handleLineChange,
    handleTargetShadeCodeChange,
    handleCrossBrandMatchSelect,
    handleAdditionalShadeCodeChange,
    handleBlendModeChange,
    handleApplicationZoneChange,
  } = useFormulaCalculatorState(brands, repeatRequest, favoriteRequest);

  const product: FormulaProduct = { brandId, brandName: brands[brandId].name, line };
  const hair: FormulaHair = { startLevel, grayPercent, canvas: { porosity, thickness, chemicalHistory } };
  const mix: FormulaMix = {
    targetShade,
    result: effectiveResult,
    additionalShade,
    additionalShadeGrams,
    additionalShade2,
    additionalShade2Grams,
    blend,
    naturalBase,
    correctorSelection,
  };
  const currentFormula: ComparedFormula = {
    product,
    hair,
    mix,
    applicationZone,
    neutralizationApplied,
    processingMinutes,
    productCost,
  };

  return (
    <div className="calculator calculator--wide calculator--formula">
      <h1 className="calculator__title">
        {t("app.titlePrefix")} <span className="calculator__title-accent">{t("app.titleAccent")}</span>
      </h1>
      <p className="calculator__intro">{t("calculator.intro")}</p>
      <MissingShadesNotice codes={repeatRequest?.missingShadeCodes} />
      <FormulaBar product={product} mix={mix} neutralizationApplied={neutralizationApplied} />
      <div className="calculator__steps">
        <section className="calculator__step" aria-labelledby="calculatorStepHair">
          <h2 id="calculatorStepHair" className="calculator__step-title">
            <span className="calculator__step-number" aria-hidden="true">
              1
            </span>
            {t("calculator.stepHairTitle")}
          </h2>
          <div className="calculator__form">
            <StartLevelField
              startLevel={startLevel}
              onStartLevelChange={setStartLevel}
              hint={t("fields.startLevelHint")}
              variant="scale"
            />
            <GrayPercentField
              presets
              grayPercent={grayPercent}
              onGrayPercentChange={setGrayPercent}
              hint={t("fields.grayPercentHint", {
                light: GRAY_LIGHT_THRESHOLD,
                medium: GRAY_MEDIUM_THRESHOLD,
                developer: formatDeveloperVolume(GRAY_COVERAGE_MIN_DEVELOPER_VOLUME),
              })}
            />
            <CanvasSummary
              porosity={porosity}
              onPorosityChange={setPorosity}
              thickness={thickness}
              onThicknessChange={setThickness}
              chemicalHistory={chemicalHistory}
              onChemicalHistoryChange={setChemicalHistory}
              porosityHint={t("canvas.porosity.hint")}
            />
          </div>
        </section>
        <section className="calculator__step" aria-labelledby="calculatorStepColor">
          <h2 id="calculatorStepColor" className="calculator__step-title">
            <span className="calculator__step-number" aria-hidden="true">
              2
            </span>
            {t("calculator.stepColorTitle")}
          </h2>
          <div className="calculator__form">
            <BrandField brandId={brandId} onBrandIdChange={handleBrandIdChange} />
            <LineField availableLines={availableLines} line={line} onLineChange={handleLineChange} />
            <ShadeField
              brandId={brandId}
              lineShades={lineShades}
              targetShadeCode={targetShadeCode}
              targetShade={targetShade}
              onTargetShadeCodeChange={handleTargetShadeCodeChange}
            />
            <GrayNaturalField
              naturalRatio={result.grayCoverage.naturalRatio}
              targetShade={targetShade}
              candidates={naturalBaseCandidates}
              enabled={grayNaturalApplied}
              onEnabledChange={setGrayNaturalApplied}
              shadeCode={naturalBaseShadeCode}
              onShadeCodeChange={setNaturalBaseShadeCode}
            />
            <PrePigmentationField
              need={prePigmentationNeed}
              enabled={prePigmentationEnabled}
              onEnabledChange={setPrePigmentationEnabled}
            />
            <DeveloperVolumeField
              targetShade={targetShade}
              manualDeveloperVolume={manualDeveloperVolume}
              onManualDeveloperVolumeChange={setManualDeveloperVolume}
            />
            <MixingRatioField
              targetShade={targetShade}
              manualMixingRatio={manualMixingRatio}
              onManualMixingRatioChange={setManualMixingRatio}
            />
            <AshVioletRatioField mix={result.ashVioletMix} onRatioChange={setAshVioletRatio} />
          </div>
        </section>
        <section className="calculator__step" aria-labelledby="calculatorStepAmount">
          <h2 id="calculatorStepAmount" className="calculator__step-title">
            <span className="calculator__step-number" aria-hidden="true">
              3
            </span>
            {t("calculator.stepAmountTitle")}
          </h2>
          <div className="calculator__form">
            <ApplicationZoneField
              applicationZone={applicationZone}
              onApplicationZoneChange={handleApplicationZoneChange}
              variant="segmented"
            />
            <GramsInputField
              gramsInputMode={gramsInputMode}
              onGramsInputModeChange={setGramsInputMode}
              totalGrams={totalGrams}
              onTotalGramsChange={setTotalGrams}
              colorGrams={colorGrams}
              onColorGramsChange={setColorGrams}
            />
          </div>
        </section>

        <CollapsibleSection
          id="calculatorAdvanced"
          title={
            <>
              <svg className="calculator__advanced-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"
                  fill="currentColor"
                />
              </svg>
              {t("calculator.advanced")}
            </>
          }
          subtitle={
            <span className="calculator__advanced-chips">
              <span className="calculator__advanced-chip">{t("calculator.advancedCrossBrand")}</span>
              <span className={clsx("calculator__advanced-chip", blendModeEnabled && "calculator__advanced-chip--on")}>
                {blendModeEnabled && "✓ "}
                {t("calculator.advancedBlend")}
              </span>
              <span
                className={clsx(
                  "calculator__advanced-chip",
                  additionalShadeCode !== null && "calculator__advanced-chip--on",
                )}
              >
                {additionalShadeCode !== null && "✓ "}
                {t("calculator.advancedExtraShade")}
              </span>
            </span>
          }
          defaultOpen={false}
          forceOpen={blendModeEnabled || additionalShadeCode !== null}
          className="calculator__advanced"
        >
          <div className="calculator__form">
            <CrossBrandMatchField
              targetShade={targetShade}
              currentBrandId={brandId}
              brands={brands}
              onSelectMatch={handleCrossBrandMatchSelect}
            />
            <BlendModeField
              substituteBlend={blendModeEnabled}
              onSubstituteBlendChange={handleBlendModeChange}
              hint={t("fields.substituteBlendHint")}
            />
            <AdditionalShadeField
              lineShades={lineShades}
              additionalShadeCode={additionalShadeCode}
              onAdditionalShadeCodeChange={handleAdditionalShadeCodeChange}
              additionalShadeGrams={additionalShadeGrams}
              onAdditionalShadeGramsChange={setAdditionalShadeGrams}
              hint={t("fields.additionalShadeHint")}
            />
            {additionalShadeCode !== null && (
              <AdditionalShadeField
                lineShades={lineShades}
                additionalShadeCode={additionalShade2Code}
                onAdditionalShadeCodeChange={setAdditionalShade2Code}
                additionalShadeGrams={additionalShade2Grams}
                onAdditionalShadeGramsChange={setAdditionalShade2Grams}
                idSuffix="_2"
                label={t("fields.additionalShade2")}
              />
            )}
            {blendModeEnabled && (
              <div className="blend-group">
                <div className="blend-group__fields">
                  <BlendComponentField
                    id="blendShadeA"
                    label={t("fields.blendShadeA")}
                    placeholder={t("fields.blendShadeNone")}
                    candidates={blendCandidates}
                    shadeCode={blendShadeACodeEffective}
                    onShadeCodeChange={setBlendShadeACode}
                  />
                  <BlendComponentField
                    id="blendShadeB"
                    label={t("fields.blendShadeB")}
                    placeholder={t("fields.blendShadeNone")}
                    candidates={blendCandidates}
                    shadeCode={blendShadeBCodeEffective}
                    onShadeCodeChange={setBlendShadeBCode}
                  />
                </div>
                {blendShadeA !== null && blendShadeB !== null && blendColorGrams !== null && (
                  <BlendRatioField
                    shadeA={blendShadeA}
                    shadeB={blendShadeB}
                    colorGrams={blendColorGrams}
                    primaryPercent={blendPrimaryPercent}
                    onPrimaryPercentChange={setBlendPrimaryPercent}
                  />
                )}
              </div>
            )}
          </div>
        </CollapsibleSection>
      </div>
      <FormulaResults
        product={product}
        hair={hair}
        mix={mix}
        applicationZone={applicationZone}
        prePigmentationResult={prePigmentationResult}
        neutralizationApplied={neutralizationApplied}
        onNeutralizationAppliedChange={setNeutralizationApplied}
        onCorrectorSelectionChange={setCorrectorSelection}
        appliedBy={appliedBy}
        processingMinutes={processingMinutes}
        onProcessingMinutesChange={setManualProcessingMinutes}
        pricing={{ pricePerGram, markupMultiplier, productCost, recommendedServicePrice, servicePrice }}
        pricingHandlers={{
          onPricePerGramChange: setManualPricePerGram,
          onMarkupMultiplierChange: setMarkupMultiplier,
          onServicePriceChange: setManualServicePrice,
        }}
        onSaved={onSaved}
        repeatRequest={repeatRequest}
      />
      <SaveFavoriteButton appliedBy={appliedBy} brands={brands} currentRecipe={favoriteRecipe} />
      {onPinnedFormulaChange !== undefined && (
        <FormulaComparisonPanel
          pinned={pinnedFormula}
          current={currentFormula}
          visit={comparedVisit}
          onPin={onPinnedFormulaChange}
          onClear={() => onPinnedFormulaChange(null)}
        />
      )}
    </div>
  );
}

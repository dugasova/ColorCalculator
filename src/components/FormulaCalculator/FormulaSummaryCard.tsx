import { useTranslation } from "react-i18next";
import { shadeToHexColor } from "../../engine/color";
import { formatBrandLineLabel } from "../../engine/formatLineLabel";
import { shadeLabel } from "../../engine/shades";
import { formatDeveloperVolume } from "../../format/formatDeveloperVolume";
import { formatMixLine } from "./formulaComparison";
import type { FormulaHair, FormulaMix, FormulaProduct } from "./formulaResultsModel";

export interface FormulaSummaryCardProps {
  product: FormulaProduct;
  hair: FormulaHair;
  mix: FormulaMix;
  neutralizationApplied: boolean;
  processingMinutes: number;
}

// The formula at a glance, on top of the results: the shade with its colour, the levels
// it goes between, the whole mix to weigh out, and developer, ratio and time as chips.
// The rows below it carry the details and the warnings.
export function FormulaSummaryCard({
  product,
  hair,
  mix,
  neutralizationApplied,
  processingMinutes,
}: FormulaSummaryCardProps) {
  const { t } = useTranslation();
  const { targetShade, result } = mix;
  const mixLine = formatMixLine(product, mix, neutralizationApplied);
  const levels =
    result.achievedLevel !== null ? `${hair.startLevel} → ${result.achievedLevel}` : String(hair.startLevel);

  return (
    <section className="formula-summary" aria-label={t("results.summaryTitle")}>
      <div className="formula-summary__top">
        <span className="formula-summary__eyebrow">{t("results.summaryTitle")}</span>
        <span className="formula-summary__brand">{formatBrandLineLabel(product.brandName, product.line)}</span>
      </div>
      <div className="formula-summary__shade">
        <span
          className="formula-summary__swatch"
          style={{ backgroundColor: shadeToHexColor(targetShade) }}
          aria-hidden="true"
        />
        <span className="formula-summary__shade-text">
          <span className="formula-summary__code">{shadeLabel(targetShade)}</span>
          <span className="formula-summary__levels">{t("results.summaryLevels", { levels })}</span>
        </span>
      </div>
      <p className="formula-summary__mix results__mix-value">{mixLine ?? t("results.notAchievable")}</p>
      <div className="formula-summary__chips">
        <span className="formula-summary__chip">
          {result.developerVolume !== null
            ? formatDeveloperVolume(result.developerVolume, targetShade.developerPercentOverride)
            : "—"}
        </span>
        <span className="formula-summary__chip">
          {result.mixingRatio.colorParts} : {result.mixingRatio.developerParts}
        </span>
        <span className="formula-summary__chip">{t("comparison.minutes", { minutes: processingMinutes })}</span>
      </div>
    </section>
  );
}

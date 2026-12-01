import { useTranslation } from "react-i18next";
import { shadeToHexColor } from "../../engine/color";
import { formatDeveloperVolume } from "../../format/formatDeveloperVolume";
import type { FormulaMix } from "./formulaResultsModel";

export interface FormulaBarProps {
  mix: FormulaMix;
  processingMinutes: number;
}

// The formula in one line, pinned under the top bar on a phone or tablet while the form
// scrolls (hidden on a desktop, where the results column sticks instead). A tap scrolls to
// the full results.
export function FormulaBar({ mix, processingMinutes }: FormulaBarProps) {
  const { t } = useTranslation();
  const { targetShade, result } = mix;
  // Short on purpose: the target shade and the two totals. The card below spells out every
  // shade of the mix.
  const mixLine =
    result.grams !== null
      ? t("results.summaryBarMix", {
          code: targetShade.code,
          color: Math.round(result.grams.colorGrams),
          developer: Math.round(result.grams.developerGrams),
        })
      : t("results.notAchievable");
  const developer =
    result.developerVolume !== null
      ? formatDeveloperVolume(result.developerVolume, targetShade.developerPercentOverride)
      : "—";

  return (
    <button
      type="button"
      className="formula-bar"
      aria-label={t("results.summaryOpen", { mix: mixLine })}
      onClick={() => document.getElementById("formulaResults")?.scrollIntoView({ behavior: "smooth" })}
    >
      <span
        className="formula-bar__swatch"
        style={{ backgroundColor: shadeToHexColor(targetShade) }}
        aria-hidden="true"
      />
      <span className="formula-bar__text">
        <span className="formula-bar__mix">{mixLine}</span>
        <span className="formula-bar__meta">
          {developer} · {result.mixingRatio.colorParts} : {result.mixingRatio.developerParts} ·{" "}
          {t("comparison.minutes", { minutes: processingMinutes })}
        </span>
      </span>
    </button>
  );
}

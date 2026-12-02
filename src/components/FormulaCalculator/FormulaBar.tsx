import { useTranslation } from "react-i18next";
import { formatCompactMixLine } from "./formulaComparison";
import type { FormulaMix, FormulaProduct } from "./formulaResultsModel";

export interface FormulaBarProps {
  product: FormulaProduct;
  mix: FormulaMix;
  neutralizationApplied: boolean;
}

// The formula as the colorist weighs it out, pinned under the top bar on a phone or tablet
// while the form scrolls (hidden on a desktop, where the results column sticks instead):
// every product with its grams and the developer, nothing else ("6AB-20g 6NN-10g
// 6%(20vol) 40g"). A tap scrolls to the full results.
export function FormulaBar({ product, mix, neutralizationApplied }: FormulaBarProps) {
  const { t } = useTranslation();
  const mixLine = formatCompactMixLine(product, mix, neutralizationApplied) ?? t("results.notAchievable");

  return (
    <button
      type="button"
      className="formula-bar"
      aria-label={t("results.summaryOpen", { mix: mixLine })}
      onClick={() => document.getElementById("formulaResults")?.scrollIntoView({ behavior: "smooth" })}
    >
      <span className="formula-bar__mix">{mixLine}</span>
    </button>
  );
}

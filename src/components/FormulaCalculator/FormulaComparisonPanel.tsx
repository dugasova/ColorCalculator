import { useTranslation } from "react-i18next";
import { ComparisonPanel } from "../common/ComparisonPanel";
import { compareFormulas, comparisonColumnLabel, isSameFormula, type ComparedFormula } from "./formulaComparison";

export interface FormulaComparisonPanelProps {
  // Formula A, pinned earlier; null until the colorist starts a comparison.
  pinned: ComparedFormula | null;
  // The calculator's live result: formula B once A is pinned.
  current: ComparedFormula;
  // The saved visit B was repeated from (History's Compare), if any: B carries its date
  // for as long as the live formula still is that visit.
  visit?: ComparedFormula | null;
  onPin: (formula: ComparedFormula) => void;
  onClear: () => void;
}

// Two formulas side by side (simple calculator): see ComparisonPanel for the bar and sheet.
export function FormulaComparisonPanel({ pinned, current, visit = null, onPin, onClear }: FormulaComparisonPanelProps) {
  const { t } = useTranslation();
  // B as the colorist knows it: the visit itself while nothing has been changed, so it
  // keeps the visit's date in the headers and when made A.
  const formulaB = pinned !== null && visit !== null && isSameFormula(visit, current) ? visit : current;
  const comparison = pinned !== null ? compareFormulas(pinned, formulaB) : null;
  const barA =
    pinned !== null
      ? t("comparison.barFormulaA", {
          shade: pinned.visitDate ?? comparison?.rows.find(row => row.id === "shade")?.a ?? "",
        })
      : "";
  const barText =
    typeof formulaB.visitDate === "string"
      ? `${barA} · ${t("comparison.barFormulaB", { date: formulaB.visitDate })}`
      : barA;

  return (
    <ComparisonPanel
      comparison={comparison}
      startLabel={t("comparison.start")}
      startHint={t("comparison.startHint")}
      onStart={() => onPin(current)}
      barText={barText}
      labelA={pinned !== null ? comparisonColumnLabel("A", pinned) : ""}
      labelB={comparisonColumnLabel("B", formulaB)}
      title={t("comparison.title")}
      sameText={t("comparison.sameFormulas")}
      repinLabel={t("comparison.repin")}
      onRepin={() => onPin(formulaB)}
      onClear={onClear}
    />
  );
}

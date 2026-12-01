import { useTranslation } from "react-i18next";
import { ComparisonPanel } from "../common/ComparisonPanel";
import { comparisonColumnLabel } from "../FormulaCalculator/formulaComparison";
import { compareSessions, isSameSession, sessionSummary, type ComparedSession } from "./sessionComparison";

export interface SessionComparisonPanelProps {
  // Session A, pinned earlier; null until the colorist starts a comparison.
  pinned: ComparedSession | null;
  // The page's live session: B once A is pinned.
  current: ComparedSession;
  // The saved visit B was repeated from (History's Compare), if any: B carries its date
  // for as long as the live session still is that visit.
  visit?: ComparedSession | null;
  onPin: (session: ComparedSession) => void;
  onClear: () => void;
}

// Two Complex Coloring sessions side by side: see ComparisonPanel for the bar and sheet.
export function SessionComparisonPanel({ pinned, current, visit = null, onPin, onClear }: SessionComparisonPanelProps) {
  const { t } = useTranslation();
  const sessionB = pinned !== null && visit !== null && isSameSession(visit, current) ? visit : current;
  const comparison = pinned !== null ? compareSessions(pinned, sessionB) : null;
  const barA =
    pinned !== null ? t("comparison.barSessionA", { summary: pinned.visitDate ?? sessionSummary(pinned) }) : "";
  const barText =
    typeof sessionB.visitDate === "string"
      ? `${barA} · ${t("comparison.barFormulaB", { date: sessionB.visitDate })}`
      : barA;

  return (
    <ComparisonPanel
      comparison={comparison}
      startLabel={t("comparison.startSession")}
      startHint={t("comparison.startSessionHint")}
      onStart={() => onPin(current)}
      barText={barText}
      labelA={pinned !== null ? comparisonColumnLabel("A", pinned) : ""}
      labelB={comparisonColumnLabel("B", sessionB)}
      title={t("comparison.titleSession")}
      sameText={t("comparison.sameSessions")}
      repinLabel={t("comparison.repinSession")}
      onRepin={() => onPin(sessionB)}
      onClear={onClear}
    />
  );
}

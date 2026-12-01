import { useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { Modal } from "./Modal";
import "./ComparisonPanel.css";

export interface ComparisonRow {
  // Stable id, used as the row's data-row attribute.
  id: string;
  label: string;
  a: string;
  b: string;
  differs: boolean;
}

export interface Comparison {
  // Rows that are the same for both sides and read better once, above the table.
  shared: ComparisonRow[];
  // Every other row, side by side.
  rows: ComparisonRow[];
}

export interface ComparisonPanelProps {
  // Null until the colorist starts a comparison: only the start button shows.
  comparison: Comparison | null;
  startLabel: string;
  startHint: string;
  onStart: () => void;
  // What the bottom bar names (A, and B when it is a saved visit).
  barText: string;
  labelA: string;
  labelB: string;
  title: string;
  // Shown when "differences only" leaves no row.
  sameText: string;
  repinLabel: string;
  onRepin: () => void;
  onClear: () => void;
}

// Two things side by side: formulas in the calculator, sessions in Complex Coloring. Until
// a comparison starts, only a button. Once A is pinned, a bar fixed to the bottom of the
// screen names A and counts what differs from the live B; it opens the full table in a
// sheet, so the form and its results stay where they are while the colorist changes B.
export function ComparisonPanel({
  comparison,
  startLabel,
  startHint,
  onStart,
  barText,
  labelA,
  labelB,
  title,
  sameText,
  repinLabel,
  onRepin,
  onClear,
}: ComparisonPanelProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [differencesOnly, setDifferencesOnly] = useState(true);

  if (comparison === null) {
    return (
      <div className="comparison comparison--idle">
        <button type="button" className="button button--secondary" onClick={onStart}>
          {startLabel}
        </button>
        <p className="comparison__hint">{startHint}</p>
      </div>
    );
  }

  const differenceCount = comparison.rows.filter(row => row.differs).length;

  return (
    <>
      {/* Keeps the end of the page clear of the fixed bar. */}
      <div className="comparison-bar__spacer" aria-hidden="true" />
      {/* Portaled to <body>: the screen's entry animation leaves a transform on .app-main's
          children, and inside a transformed ancestor position: fixed stops being fixed. */}
      {createPortal(
        <div className="comparison-bar" role="region" aria-label={title}>
          <button
            type="button"
            className="comparison-bar__open"
            aria-haspopup="dialog"
            title={t("comparison.barAriaLabel")}
            onClick={() => setIsOpen(true)}
          >
            <span className="comparison-bar__a">{barText}</span>
            <span
              className={
                differenceCount > 0 ? "comparison-bar__count comparison-bar__count--differs" : "comparison-bar__count"
              }
            >
              {differenceCount > 0
                ? t("comparison.differenceCount", { count: differenceCount })
                : t("comparison.noDifferences")}
            </span>
            <svg className="comparison-bar__chevron" viewBox="0 0 12 8" fill="none" aria-hidden="true">
              <path
                d="M1 6.5L6 1.5L11 6.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>,
        document.body,
      )}
      {isOpen && (
        <Modal title={title} onClose={() => setIsOpen(false)} size="large">
          <ComparisonTable
            comparison={comparison}
            labelA={labelA}
            labelB={labelB}
            sameText={sameText}
            differencesOnly={differencesOnly}
            onDifferencesOnlyChange={setDifferencesOnly}
          />
          <div className="comparison__actions">
            <button type="button" className="button button--secondary" onClick={onRepin}>
              {repinLabel}
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => {
                setIsOpen(false);
                onClear();
              }}
            >
              {t("comparison.clear")}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

interface ComparisonTableProps {
  comparison: Comparison;
  labelA: string;
  labelB: string;
  sameText: string;
  differencesOnly: boolean;
  onDifferencesOnlyChange: (value: boolean) => void;
}

function ComparisonTable({
  comparison,
  labelA,
  labelB,
  sameText,
  differencesOnly,
  onDifferencesOnlyChange,
}: ComparisonTableProps) {
  const { t } = useTranslation();
  const { shared, rows } = comparison;
  const shownRows = differencesOnly ? rows.filter(row => row.differs) : rows;

  return (
    <div className={differencesOnly ? "comparison comparison--differences-only" : "comparison"}>
      {shared.length > 0 && (
        <p className="comparison__shared">{shared.map(row => `${row.label}: ${row.a}`).join(" · ")}</p>
      )}
      <label className="comparison__filter">
        <input type="checkbox" checked={differencesOnly} onChange={e => onDifferencesOnlyChange(e.target.checked)} />
        {t("comparison.differencesOnly")}
      </label>
      {shownRows.length === 0 ? (
        <p className="comparison__hint">{sameText}</p>
      ) : (
        <div className="comparison__scroll">
          <table className="comparison__table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">{t("comparison.row")}</span>
                </th>
                <th scope="col">{labelA}</th>
                <th scope="col">{labelB}</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.map(row => (
                <tr
                  key={row.id}
                  data-row={row.id}
                  className={row.differs ? "comparison__row comparison__row--differs" : "comparison__row"}
                >
                  <th scope="row">{row.label}</th>
                  <td>{row.a}</td>
                  <td>{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!differencesOnly && <p className="comparison__hint">{t("comparison.legend")}</p>}
    </div>
  );
}

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CanvasFields, type CanvasFieldsProps } from "./CanvasFields";

// The hair's state (porosity, thickness, chemical history) in one line of chips: it rarely
// changes from client to client, so its three fields stay folded behind "Change" until the
// colorist needs them.
export function CanvasSummary(props: CanvasFieldsProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { porosity, thickness, chemicalHistory, idSuffix = "" } = props;
  const labelId = `canvasSummary${idSuffix}-label`;

  if (isOpen) {
    return (
      <>
        <CanvasFields {...props} />
        <div className="field field--wide">
          <button type="button" className="link-button" aria-expanded="true" onClick={() => setIsOpen(false)}>
            {t("canvas.collapse")}
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="field field--wide">
      <span id={labelId} className="field__label">
        {t("canvas.summaryLabel")}
      </span>
      <div className="canvas-summary" aria-labelledby={labelId} role="group">
        <span className="canvas-summary__chip">
          {t("canvas.porosity.label")}: {t(`canvas.porosity.${porosity}`)}
        </span>
        <span className="canvas-summary__chip">
          {t("canvas.thickness.label")}: {t(`canvas.thickness.${thickness}`)}
        </span>
        {chemicalHistory.map(item => (
          <span key={item} className="canvas-summary__chip">
            {t(`canvas.chemicalHistory.${item}`)}
          </span>
        ))}
        <button type="button" className="link-button" aria-expanded="false" onClick={() => setIsOpen(true)}>
          {t("canvas.change")}
        </button>
      </div>
    </div>
  );
}

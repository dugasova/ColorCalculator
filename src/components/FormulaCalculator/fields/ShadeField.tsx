import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { BrandId } from "../../../engine/brands";
import { shadeLabel, type Shade } from "../../../engine/shades";
import { shadeToHexColor } from "../../../engine/color";
import { Select } from "../../common/Select";
import { PhotoEstimate } from "../../PhotoAnalysis/PhotoEstimate";
import { ShadePalette } from "./ShadePalette";
import "./fields.css";

type ShadePickerMode = "list" | "palette";

const hasLocalStorage = typeof localStorage !== "undefined";
const SHADE_PICKER_MODE_KEY = "formulist.shadePickerMode";

// The colorist's last choice of list or palette, kept per device like the side panel.
function readShadePickerMode(): ShadePickerMode {
  return hasLocalStorage && localStorage.getItem(SHADE_PICKER_MODE_KEY) === "palette" ? "palette" : "list";
}

export interface ShadeFieldProps {
  brandId: BrandId;
  lineShades: Shade[];
  targetShadeCode: string;
  targetShade: Shade;
  onTargetShadeCodeChange: (code: string) => void;
  idSuffix?: string;
}

export function ShadeField({
  brandId,
  lineShades,
  targetShadeCode,
  targetShade,
  onTargetShadeCodeChange,
  idSuffix = "",
}: ShadeFieldProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<ShadePickerMode>(readShadePickerMode);
  const chooseMode = (next: ShadePickerMode) => {
    setMode(next);
    if (hasLocalStorage) localStorage.setItem(SHADE_PICKER_MODE_KEY, next);
  };
  return (
    // The full form width: a shade label ("8/81 pearl ash") needs it, and so does the palette.
    <div className="field field--wide">
      <div className="shade-field__header">
        <label htmlFor={`targetShadeCode${idSuffix}`}>{t("fields.shade")}</label>
        <div className="shade-field__modes" role="group" aria-label={t("fields.shadePickerLabel")}>
          <button
            type="button"
            className="shade-field__mode"
            aria-pressed={mode === "list"}
            onClick={() => chooseMode("list")}
          >
            {t("fields.shadePickerList")}
          </button>
          <button
            type="button"
            className="shade-field__mode"
            aria-pressed={mode === "palette"}
            onClick={() => chooseMode("palette")}
          >
            {t("fields.shadePickerPalette")}
          </button>
        </div>
      </div>
      <div className="shade-field">
        <Select
          id={`targetShadeCode${idSuffix}`}
          value={targetShadeCode}
          onChange={onTargetShadeCodeChange}
          searchable
          options={lineShades.map(shade => ({
            value: shade.code,
            label: shadeLabel(shade),
            searchText: shade.code,
            swatchColor: shadeToHexColor(shade),
          }))}
        />
        <span
          className="shade-swatch"
          style={{ backgroundColor: shadeToHexColor(targetShade) }}
          title={shadeLabel(targetShade)}
        />
      </div>
      {mode === "palette" && (
        <ShadePalette
          lineShades={lineShades}
          targetShadeCode={targetShadeCode}
          onTargetShadeCodeChange={onTargetShadeCodeChange}
        />
      )}
      <PhotoEstimate
        mode="targetShade"
        brandId={brandId}
        lineShades={lineShades}
        onApplyShade={onTargetShadeCodeChange}
        idSuffix={idSuffix}
      />
    </div>
  );
}

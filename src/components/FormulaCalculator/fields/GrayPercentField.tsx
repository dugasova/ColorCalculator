import { useTranslation } from "react-i18next";
import { useClampedNumberText } from "../../common/useClampedNumberText";
import { ChoiceButtons } from "./ChoiceButtons";

const GRAY_PRESETS = [0, 25, 50, 75, 100];

export interface GrayPercentFieldProps {
  grayPercent: number;
  onGrayPercentChange: (percent: number) => void;
  idSuffix?: string;
  hint?: string;
  // One-tap 0 / 25 / 50 / 75 / 100 % beside the exact field (the calculator).
  presets?: boolean;
}

export function GrayPercentField({
  grayPercent,
  onGrayPercentChange,
  idSuffix = "",
  hint,
  presets = false,
}: GrayPercentFieldProps) {
  const { t } = useTranslation();
  const { inputProps } = useClampedNumberText(grayPercent, onGrayPercentChange, { min: 0, max: 100 });

  if (presets) {
    return (
      <div className="field field--wide">
        <span className="field__label" aria-hidden="true">
          {t("fields.grayPercent")}
        </span>
        <div className="gray-presets">
          <ChoiceButtons
            label={t("fields.grayPercentPresets")}
            variant="scale"
            options={GRAY_PRESETS.map(percent => ({ value: String(percent), label: `${percent}\u00a0%` }))}
            value={String(grayPercent)}
            onChange={value => onGrayPercentChange(Number(value))}
          />
          <label className="gray-presets__exact">
            {t("fields.grayPercentExact")}
            <input id={`grayPercent${idSuffix}`} {...inputProps} aria-label={t("fields.grayPercent")} />
          </label>
        </div>
        {hint !== undefined && <p className="field__hint">{hint}</p>}
      </div>
    );
  }

  return (
    <div className="field">
      <label htmlFor={`grayPercent${idSuffix}`}>{t("fields.grayPercent")}</label>
      <input id={`grayPercent${idSuffix}`} {...inputProps} />
      {hint !== undefined && <p className="field__hint">{hint}</p>}
    </div>
  );
}

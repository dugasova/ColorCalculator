import { useTranslation } from "react-i18next";
import type { Level } from "../../../engine/levels";
import { LevelField } from "../../common/LevelField";
import { PhotoEstimate } from "../../PhotoAnalysis/PhotoEstimate";
import { ChoiceButtons } from "./ChoiceButtons";

// The scale's buttons: natural depths 1-10. A start level of 11 or 12 (a repeated visit on
// pre-lightened hair) gets its own button after them, so the current value always shows.
const SCALE_LEVELS: Level[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export interface StartLevelFieldProps {
  startLevel: Level;
  onStartLevelChange: (level: Level) => void;
  idSuffix?: string;
  hint?: string;
  // "scale": every level as a button, one tap (the calculator); a dropdown otherwise.
  variant?: "select" | "scale";
}

export function StartLevelField({
  startLevel,
  onStartLevelChange,
  idSuffix = "",
  hint,
  variant = "select",
}: StartLevelFieldProps) {
  const { t } = useTranslation();
  const photo = <PhotoEstimate mode="startLevel" onApplyLevel={onStartLevelChange} idSuffix={idSuffix} />;
  if (variant === "scale") {
    const labelId = `startLevel${idSuffix}-label`;
    return (
      <div className="field field--wide">
        <span id={labelId} className="field__label">
          {t("fields.startLevel")}
        </span>
        <ChoiceButtons
          labelledBy={labelId}
          variant="scale"
          options={(SCALE_LEVELS.includes(startLevel) ? SCALE_LEVELS : [...SCALE_LEVELS, startLevel]).map(level => ({
            value: String(level),
            label: String(level),
          }))}
          value={String(startLevel)}
          onChange={value => onStartLevelChange(Number(value) as Level)}
        />
        {photo}
        {hint !== undefined && <p className="field__hint">{hint}</p>}
      </div>
    );
  }
  return (
    <LevelField
      id={`startLevel${idSuffix}`}
      label={t("fields.startLevel")}
      value={startLevel}
      onChange={onStartLevelChange}
      hint={hint}
      action={photo}
    />
  );
}

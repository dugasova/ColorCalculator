import { useTranslation } from "react-i18next";
import { ALL_LEVELS, type Level } from "../../../engine/levels";
import { LevelField } from "../../common/LevelField";
import { PhotoEstimate } from "../../PhotoAnalysis/PhotoEstimate";
import { ChoiceButtons } from "./ChoiceButtons";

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
          options={ALL_LEVELS.map(level => ({ value: String(level), label: String(level) }))}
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

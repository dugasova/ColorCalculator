import { useTranslation } from "react-i18next";
import type { ApplicationZone } from "../../../engine/applicationZone";
import { Select } from "../../common/Select";
import { ChoiceButtons } from "./ChoiceButtons";

export interface ApplicationZoneFieldProps {
  applicationZone: ApplicationZone;
  onApplicationZoneChange: (zone: ApplicationZone) => void;
  idSuffix?: string;
  // "segmented": a two-way switch (the calculator); a dropdown otherwise.
  variant?: "select" | "segmented";
}

export function ApplicationZoneField({
  applicationZone,
  onApplicationZoneChange,
  idSuffix = "",
  variant = "select",
}: ApplicationZoneFieldProps) {
  const { t } = useTranslation();
  const options = [
    { value: "full-head", label: t("fields.applicationZoneFullHead") },
    { value: "root-touch-up", label: t("fields.applicationZoneRootTouchUp") },
  ];
  // The switch has room for one short word: "Коріння" rather than "Прикореневе фарбування".
  const shortOptions = [options[0], { value: "root-touch-up", label: t("fields.applicationZoneRootsShort") }];
  if (variant === "segmented") {
    const labelId = `applicationZone${idSuffix}-label`;
    return (
      <div className="field field--wide">
        <span id={labelId} className="field__label">
          {t("fields.applicationZone")}
        </span>
        <ChoiceButtons
          labelledBy={labelId}
          variant="segmented"
          options={shortOptions}
          value={applicationZone}
          onChange={value => onApplicationZoneChange(value as ApplicationZone)}
        />
      </div>
    );
  }
  return (
    <div className="field">
      <label htmlFor={`applicationZone${idSuffix}`}>{t("fields.applicationZone")}</label>
      <Select
        id={`applicationZone${idSuffix}`}
        value={applicationZone}
        onChange={value => onApplicationZoneChange(value as ApplicationZone)}
        options={options}
      />
    </div>
  );
}

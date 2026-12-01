export interface ChoiceButtonsOption {
  value: string;
  label: string;
}

export interface ChoiceButtonsProps {
  // Names the group for assistive tech: the id of the visible label element, or a label
  // of its own where the visible caption names another control too.
  labelledBy?: string;
  label?: string;
  options: ChoiceButtonsOption[];
  value: string | null;
  onChange: (value: string) => void;
  // "scale": equal cells in a grid (levels); "segmented": a pill switch (zone).
  variant: "scale" | "segmented";
}

// A one-tap choice among a few values, drawn as buttons instead of a dropdown: the level
// scale, the gray presets, full head / roots. A radio group for assistive tech; a value
// matching no option (e.g. 30 % gray typed by hand) leaves every button off.
export function ChoiceButtons({ labelledBy, label, options, value, onChange, variant }: ChoiceButtonsProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-label={label}
      className={`choice-buttons choice-buttons--${variant}`}
    >
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          data-value={option.value}
          className="choice-buttons__option"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

import { useTranslation } from "react-i18next";
import { shadeToHexColor } from "../../../engine/color";
import { shadeLabel, TONE_FAMILIES, type Shade } from "../../../engine/shades";

export interface ShadePaletteProps {
  lineShades: Shade[];
  targetShadeCode: string;
  onTargetShadeCodeChange: (code: string) => void;
}

// The line's shades laid out like a printed shade chart: one row per level (lightest on
// top), one column per tone family the line has, each shade by its approximate colour and
// code. A cell holds every shade of that level and tone (e.g. 8/1 and 8/11); an empty
// cell means the line has no such shade.
export function ShadePalette({ lineShades, targetShadeCode, onTargetShadeCodeChange }: ShadePaletteProps) {
  const { t } = useTranslation();
  const tones = TONE_FAMILIES.filter(tone => lineShades.some(shade => shade.tone === tone));
  const levels = Array.from(new Set(lineShades.map(shade => shade.level))).sort((a, b) => b - a);

  return (
    <div className="shade-palette">
      <div className="shade-palette__scroll">
        <table className="shade-palette__table">
          <thead>
            <tr>
              <th scope="col" className="shade-palette__corner">
                {t("fields.shadePaletteLevel")}
              </th>
              {tones.map(tone => (
                <th key={tone} scope="col" className="shade-palette__tone">
                  {t(`palette.toneFamily.${tone}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {levels.map(level => (
              <tr key={level}>
                <th scope="row" className="shade-palette__level">
                  {level}
                </th>
                {tones.map(tone => {
                  const cellShades = lineShades.filter(shade => shade.level === level && shade.tone === tone);
                  return (
                    <td key={tone} className="shade-palette__cell">
                      {cellShades.length === 0 ? (
                        <span className="shade-palette__empty" aria-hidden="true" />
                      ) : (
                        <div
                          className="shade-palette__cell-shades"
                          // Up to three across: a table column otherwise shrinks to one
                          // shade's width and stacks every variant down the page.
                          style={{ gridTemplateColumns: `repeat(${Math.min(3, cellShades.length)}, 52px)` }}
                        >
                          {cellShades.map(shade => {
                            const selected = shade.code === targetShadeCode;
                            return (
                              <button
                                key={shade.code}
                                type="button"
                                className={
                                  selected
                                    ? "shade-palette__shade shade-palette__shade--selected"
                                    : "shade-palette__shade"
                                }
                                aria-pressed={selected}
                                title={shadeLabel(shade)}
                                aria-label={shadeLabel(shade)}
                                onClick={() => onTargetShadeCodeChange(shade.code)}
                              >
                                <span
                                  className="shade-palette__swatch"
                                  style={{ backgroundColor: shadeToHexColor(shade) }}
                                  aria-hidden="true"
                                />
                                <span className="shade-palette__code">{shade.code}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="shade-palette__hint">{t("fields.shadePaletteHint")}</p>
    </div>
  );
}

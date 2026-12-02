import type { Level } from "./levels";
import type { MixingRatio, Shade } from "./shades";
import { GENERIC_SHADE_CHART } from "./brands/generic";
import { WELLA_SHADE_CHART, WELLA_COLOR_TOUCH_CHART } from "./brands/wella";
import {
  LOREAL_MAJIREL_CHART,
  LOREAL_MAJIREL_COOL_COVER_CHART,
  LOREAL_INOA_CHART,
  LOREAL_DIA_LIGHT_CHART,
  LOREAL_DIA_COLOR_CHART,
} from "./brands/loreal";
import { IGORA_ROYAL_CHART, IGORA_VIBRANCE_CHART } from "./brands/igora";
import { REDKEN_COLOR_GELS_OILS_CHART, REDKEN_SHADES_EQ_CHART } from "./brands/redken";
import { MATRIX_SOCOLOR_CHART, MATRIX_SUPER_SYNC_CHART } from "./brands/matrix";
import { getMixingRatio } from "./formula";

// A plain string, not a closed union: built-in ids ('generic' | 'wella' | 'loreal' | 'igora')
// plus whatever id an admin assigns a custom dye line (see `CustomBrandRecord`, ./paletteOverrides).
export type BrandId = string;

export interface Brand {
  id: BrandId;
  name: string;
  shades: Shade[];
  mixingRatio: (startLevel: Level, targetLevel: Level) => MixingRatio;
  // Rough estimated product cost per gram of mixed color, in whatever currency the
  // salon uses — a starting point for the service-pricing calculator, not a real
  // supplier price. Fully editable in the results panel.
  pricePerGram: number;
}

// Koleston Perfect mixes 1:1 with developer across the whole range. The "12"
// (Special Blonde) series is the one exception, mixing 1:2 — that override
// lives on the shade itself (see `fixedMixingRatio` in WELLA_SHADE_CHART),
// not here, since it applies to a subset of shades rather than the whole brand.
function wellaMixingRatio(): MixingRatio {
  return { colorParts: 1, developerParts: 1 };
}

// Igora Royal mixes 1:1 with developer standard (including the "10-" Ultra Blonde
// Highlifts series). The "12-" Special Blonde Highlifts series is the one exception,
// mixing 1:2 — like Koleston Perfect above, that override lives on the shade itself
// (see `fixedMixingRatio` in IGORA_ROYAL_CHART), not here.
function igoraMixingRatio(): MixingRatio {
  return { colorParts: 1, developerParts: 1 };
}

// Shades EQ Gloss mixes 1:1 with Shades EQ Processing Solution across the whole line,
// and Color Gels Oils 1:1 with Pro-Oxide Cream Developer on every level -- neither has a
// Highlift-style sub-range that mixes differently (see brands/redken.ts).
function redkenMixingRatio(): MixingRatio {
  return { colorParts: 1, developerParts: 1 };
}

// SoColor Pre-Bonded mixes 1:1 across the whole Blended Natural range; so does Super
// Sync's own single 10 vol developer strength -- both Matrix lines share the same 1:1
// ratio, unlike Redken above where the demi/permanent split also carries a real ratio
// difference.
function matrixMixingRatio(): MixingRatio {
  return { colorParts: 1, developerParts: 1 };
}

// The built-in brand catalog. Runtime admin edits (custom brands, added/discontinued
// shades) merge on top of this into the calculator-facing catalog -- see
// `buildBrandCatalog` in ./paletteOverrides.
export const BRANDS: Record<BrandId, Brand> = {
  generic: {
    id: "generic",
    name: "Generic",
    shades: GENERIC_SHADE_CHART,
    mixingRatio: getMixingRatio,
    pricePerGram: 0.1,
  },
  wella: {
    id: "wella",
    name: "Wella",
    shades: [...WELLA_SHADE_CHART, ...WELLA_COLOR_TOUCH_CHART],
    mixingRatio: wellaMixingRatio,
    pricePerGram: 0.18,
  },
  loreal: {
    id: "loreal",
    name: "L'Oréal",
    shades: [
      ...LOREAL_MAJIREL_CHART,
      ...LOREAL_MAJIREL_COOL_COVER_CHART,
      ...LOREAL_INOA_CHART,
      ...LOREAL_DIA_LIGHT_CHART,
      ...LOREAL_DIA_COLOR_CHART,
    ],
    mixingRatio: getMixingRatio,
    pricePerGram: 0.2,
  },
  igora: {
    id: "igora",
    name: "Igora",
    shades: [...IGORA_ROYAL_CHART, ...IGORA_VIBRANCE_CHART],
    mixingRatio: igoraMixingRatio,
    pricePerGram: 0.2,
  },
  redken: {
    id: "redken",
    name: "Redken",
    shades: [...REDKEN_SHADES_EQ_CHART, ...REDKEN_COLOR_GELS_OILS_CHART],
    mixingRatio: redkenMixingRatio,
    pricePerGram: 0.2,
  },
  matrix: {
    id: "matrix",
    name: "Matrix",
    shades: [...MATRIX_SOCOLOR_CHART, ...MATRIX_SUPER_SYNC_CHART],
    mixingRatio: matrixMixingRatio,
    pricePerGram: 0.18,
  },
};

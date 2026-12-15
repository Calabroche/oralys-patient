/**
 * Codage des zones dentaires stockées dans `teeth: Int[]`
 * (QuotationItem, AppointmentCodingItem, etc.).
 *
 * ── ISO 3950 — dent individuelle ─────────────────────────────────────
 * Le 1er chiffre = quadrant permanent (1–4) ou temporaire (5–8).
 * Le 2e chiffre = position depuis la ligne médiane (1 = incisive centrale).
 *
 * | Code(s)              | Norme    | Signification              |
 * |----------------------|----------|----------------------------|
 * | 11–18                | ISO 3950 | Quadrant 1 (max. droite)   |
 * | 21–28                | ISO 3950 | Quadrant 2 (max. gauche)   |
 * | 31–38                | ISO 3950 | Quadrant 3 (mand. gauche)  |
 * | 41–48                | ISO 3950 | Quadrant 4 (mand. droite)  |
 * | 51–55, 61–65         | ISO 3950 | Dents temporaires max.     |
 * | 71–75, 81–85         | ISO 3950 | Dents temporaires mand.    |
 *
 *
 *
 * ── Convention Oralys — zones agrégées ───────────────────────
 *
 * | Code | UI                      | Dents après expandTeeth                  |
 * |------|-------------------------|------------------------------------------|
 * | 0    | Cavité buccale          | 0                                        |
 * | 1    | Maxillaire              | 1                                        |
 * | 2    | Mandibulaire            | 2                                        |
 * | 3    | Sextant 01              | 14, 15, 16, 17, 18                       |
 * | 4    | Sextant 02              | 11, 12, 13, 21, 22, 23                   |
 * | 5    | Sextant 03              | 24, 25, 26, 27, 28                       |
 * | 6    | Sextant 04              | 34, 35, 36, 37, 38                       |
 * | 7    | Sextant 05              | 31, 32, 33, 41, 42, 43                   |
 * | 8    | Sextant 06              | 44, 45, 46, 47, 48                       |
 * | 10   | Quadrant 01             | 11, 12, 13, 14, 15, 16, 17, 18           |
 * | 20   | Quadrant 02             | 21, 22, 23, 24, 25, 26, 27, 28           |
 * | 30   | Quadrant 03             | 31, 32, 33, 34, 35, 36, 37, 38           |
 * | 40   | Quadrant 04             | 41, 42, 43, 44, 45, 46, 47, 48           |
 */

const QUADRANT_TO_TEETH: Record<number, number[]> = {
  10: [11, 12, 13, 14, 15, 16, 17, 18],
  20: [21, 22, 23, 24, 25, 26, 27, 28],
  30: [31, 32, 33, 34, 35, 36, 37, 38],
  40: [41, 42, 43, 44, 45, 46, 47, 48],
};

const SEXTANT_TO_TEETH: Record<number, number[]> = {
  3: [14, 15, 16, 17, 18],
  4: [11, 12, 13, 21, 22, 23],
  5: [24, 25, 26, 27, 28],
  6: [34, 35, 36, 37, 38],
  7: [31, 32, 33, 41, 42, 43],
  8: [44, 45, 46, 47, 48],
};

export const PRIMARY_UPPER_ROW_LEFT = [55, 54, 53, 52, 51];
export const PRIMARY_UPPER_ROW_RIGHT = [61, 62, 63, 64, 65];
export const PRIMARY_LOWER_ROW_LEFT = [85, 84, 83, 82, 81];
export const PRIMARY_LOWER_ROW_RIGHT = [71, 72, 73, 74, 75];
export const PRIMARY_ALL = [
  ...PRIMARY_UPPER_ROW_LEFT,
  ...PRIMARY_UPPER_ROW_RIGHT,
  ...PRIMARY_LOWER_ROW_LEFT,
  ...PRIMARY_LOWER_ROW_RIGHT,
];

export const PERMANENT_UPPER_ROW_LEFT = [18, 17, 16, 15, 14, 13, 12, 11];
export const PERMANENT_UPPER_ROW_RIGHT = [21, 22, 23, 24, 25, 26, 27, 28];
export const PERMANENT_LOWER_ROW_LEFT = [48, 47, 46, 45, 44, 43, 42, 41];
export const PERMANENT_LOWER_ROW_RIGHT = [31, 32, 33, 34, 35, 36, 37, 38];
export const PERMANENT_ALL = [
  ...PERMANENT_UPPER_ROW_LEFT,
  ...PERMANENT_UPPER_ROW_RIGHT,
  ...PERMANENT_LOWER_ROW_LEFT,
  ...PERMANENT_LOWER_ROW_RIGHT,
];

export const ALL_TEETH = [...PRIMARY_ALL, ...PERMANENT_ALL];
export const ALL_SECTORS = [
  ...ALL_TEETH,
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  10,
  20,
  30,
  40,
];

const ALL_UPPER_TEETH = [
  ...PRIMARY_UPPER_ROW_LEFT,
  ...PRIMARY_UPPER_ROW_RIGHT,
  ...PERMANENT_UPPER_ROW_LEFT,
  ...PERMANENT_UPPER_ROW_RIGHT,
];

const ALL_LOWER_TEETH = [
  ...PRIMARY_LOWER_ROW_LEFT,
  ...PRIMARY_LOWER_ROW_RIGHT,
  ...PERMANENT_LOWER_ROW_LEFT,
  ...PERMANENT_LOWER_ROW_RIGHT,
];

/** arcade order, the midline crossed */
export const PERMANENT_UPPER_ROW = [
  ...PERMANENT_UPPER_ROW_LEFT,
  ...PERMANENT_UPPER_ROW_RIGHT,
];
export const PERMANENT_LOWER_ROW = [
  ...PERMANENT_LOWER_ROW_LEFT,
  ...PERMANENT_LOWER_ROW_RIGHT,
];

export const TEETH_ROWS = [
  [...PRIMARY_UPPER_ROW_LEFT, ...PRIMARY_UPPER_ROW_RIGHT],
  [...PRIMARY_LOWER_ROW_LEFT, ...PRIMARY_LOWER_ROW_RIGHT],
  PERMANENT_UPPER_ROW,
  PERMANENT_LOWER_ROW,
];

export const PERMANENT_ALL_EXCEPT_WISDOM = [
  ...[17, 16, 15, 14, 13, 12, 11],
  ...[21, 22, 23, 24, 25, 26, 27],
  ...[31, 32, 33, 34, 35, 36, 37],
  ...[41, 42, 43, 44, 45, 46, 47],
];

export const FIRST_PERMANENT_MOLAR = [16, 26, 36, 46];

/** Mixed dentition (6 to 12 years): permanent incisors and first molars, primary canines and molars. */
export const MIXED_UPPER_ROW_LEFT = [16, 55, 54, 53, 12, 11];
export const MIXED_UPPER_ROW_RIGHT = [21, 22, 63, 64, 65, 26];
export const MIXED_LOWER_ROW_LEFT = [46, 85, 84, 83, 42, 41];
export const MIXED_LOWER_ROW_RIGHT = [31, 32, 73, 74, 75, 36];
export const MIXED_ALL = [
  ...MIXED_UPPER_ROW_LEFT,
  ...MIXED_UPPER_ROW_RIGHT,
  ...MIXED_LOWER_ROW_LEFT,
  ...MIXED_LOWER_ROW_RIGHT,
];
export const MOLARS = [16, 17, 18, 26, 27, 28, 36, 37, 38, 46, 47, 48];
export const PRE_MOLARS = [
  14, 15, 24, 25, 34, 35, 44, 45, 54, 55, 64, 65, 74, 75, 84, 85,
];
export const MOLARS_AND_PRE_MOLARS = [...MOLARS, ...PRE_MOLARS];

export const RIGHT_SIDE_TEETH = [
  ...PERMANENT_UPPER_ROW_LEFT,
  ...PERMANENT_LOWER_ROW_LEFT,
  ...PRIMARY_UPPER_ROW_LEFT,
  ...PRIMARY_LOWER_ROW_LEFT,
];

export const LEFT_SIDE_TEETH = [
  ...PERMANENT_UPPER_ROW_RIGHT,
  ...PERMANENT_LOWER_ROW_RIGHT,
  ...PRIMARY_UPPER_ROW_RIGHT,
  ...PRIMARY_LOWER_ROW_RIGHT,
];

export const TOOTH_ISO_LABELS: Record<number, string> = {
  0: 'Bouche',
  1: 'Max',
  2: 'Mand',
  3: 'S1',
  4: 'S2',
  5: 'S3',
  6: 'S4',
  7: 'S5',
  8: 'S6',
  10: 'Q1',
  20: 'Q2',
  30: 'Q3',
  40: 'Q4',
};

export const isUpperTooth = (tooth: number): boolean =>
  ALL_UPPER_TEETH.includes(tooth);

export const isLowerTooth = (tooth: number): boolean =>
  ALL_LOWER_TEETH.includes(tooth);

export const isSameTeethRow = (a: number, b: number): boolean =>
  TEETH_ROWS.find((row) => row.includes(a))?.includes(b) ?? false;

export const isRightSideTooth = (tooth: number): boolean =>
  RIGHT_SIDE_TEETH.includes(tooth);

export const CENTER_ZONE_ISO_CODES: number[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 20, 30, 40,
] as const;

export const isCenterZoneIso = (iso: number): boolean =>
  (CENTER_ZONE_ISO_CODES as readonly number[]).includes(iso);

/** zones of a `teeth` array: the six sextants, the two arches (1 maxillary, 2 mandible), the whole mouth */
export const SEXTANT_CODES: number[] = [3, 4, 5, 6, 7, 8];

export const ARCH_CODES: number[] = [1, 2];

export const WHOLE_MOUTH_CODE = 0;

/** quadrant digit of a permanent or primary tooth: 5 to 8 are the primary quadrants 1 to 4 */
const getQuadrant = (tooth: number) => {
  const digit = Math.floor(tooth / 10);

  return digit > 4 ? digit - 4 : digit;
};

/** incisors and canines are anterior, premolars and molars posterior */
const isAnteriorTooth = (tooth: number) => tooth % 10 <= 3;

/** sextant code (3 to 8) of a permanent or primary tooth */
export const getSextantOfTooth = (tooth: number) => {
  switch (getQuadrant(tooth)) {
    case 1:
      return isAnteriorTooth(tooth) ? 4 : 3;
    case 2:
      return isAnteriorTooth(tooth) ? 4 : 5;
    case 3:
      return isAnteriorTooth(tooth) ? 7 : 6;
    default:
      return isAnteriorTooth(tooth) ? 7 : 8;
  }
};

/** arch code (1 maxillary, 2 mandible) of a permanent or primary tooth */
export const getArchOfTooth = (tooth: number) =>
  getQuadrant(tooth) <= 2 ? 1 : 2;

/**
 * Compact label for a `teeth` array, e.g. `36`, `36, 46`, `14–16`, `33–43`, `S1, S2`, `Q1`.
 * Teeth adjacent on the same arch are merged into a range (which may cross the midline).
 * The oral cavity (0) carries no location and is omitted.
 */
export const formatTeethLabel = (teeth: readonly number[]): string => {
  const codes = new Set(teeth);

  const zones = [...codes]
    .filter((code) => code !== 0 && isCenterZoneIso(code))
    .sort((a, b) => a - b)
    .map((code) => TOOTH_ISO_LABELS[code]);

  const ranges: [number, number][] = [];
  for (const row of TEETH_ROWS) {
    let run: number[] = [];
    for (const tooth of [...row, undefined]) {
      if (tooth !== undefined && codes.has(tooth)) {
        run.push(tooth);
        continue;
      }
      if (run.length > 0) {
        const first = run[0];
        const last = run[run.length - 1];
        ranges.push([Math.min(first, last), Math.max(first, last)]);
      }
      run = [];
    }
  }

  const unknown = [...codes].filter(
    (code) => !isCenterZoneIso(code) && !ALL_TEETH.includes(code),
  );

  return [
    ...zones,
    ...ranges
      .sort((a, b) => a[0] - b[0])
      .map(([start, end]) => (start === end ? `${start}` : `${start}–${end}`)),
    ...unknown.sort((a, b) => a - b).map(String),
  ].join(', ');
};

export interface ActTeeth {
  tooth: number;
  fromSextant?: number;
  fromQuadrant?: number;
}

/** Expands a `teeth` array (mix of zones, quadrants, sextants and ISO codes) to a list of individual tooth ISO codes. */
export const expandTeeth = (teeth: number[]): ActTeeth[] => {
  const out = new Set<ActTeeth>();

  const SEXTANT_KEYS = Object.keys(SEXTANT_TO_TEETH).map(Number);
  const QUADRANT_KEYS = Object.keys(QUADRANT_TO_TEETH).map(Number);

  for (const t of teeth) {
    if (SEXTANT_TO_TEETH[t]) {
      const sextantIndex = SEXTANT_KEYS.indexOf(t) + 1;
      SEXTANT_TO_TEETH[t].forEach((n) => {
        out.add({ tooth: n, fromSextant: sextantIndex });
      });
    } else if (QUADRANT_TO_TEETH[t]) {
      const quadrantIndex = QUADRANT_KEYS.indexOf(t) + 1;
      QUADRANT_TO_TEETH[t].forEach((n) => {
        out.add({ tooth: n, fromQuadrant: quadrantIndex });
      });
    } else {
      out.add({ tooth: t });
    }
  }
  return [...out];
};

export const ORAL_CAVITY = 0;
export const MAXILLARY_ARCH = 1;
export const MANDIBULAR_ARCH = 2;

/** Arch of a tooth, arch, sextant or quadrant code (not the oral cavity) */
export const getArch = (code: number): number =>
  code === MAXILLARY_ARCH ||
  (code !== MANDIBULAR_ARCH && isUpperTooth(expandTeeth([code])[0].tooth))
    ? MAXILLARY_ARCH
    : MANDIBULAR_ARCH;

export const isMolarTooth = (tooth: number): boolean => {
  return MOLARS.includes(tooth);
};

export const isMolarOrPreMolarTooth = (tooth: number): boolean => {
  return MOLARS_AND_PRE_MOLARS.includes(tooth);
};

export function visibleToothIsoForAge(ageYears: number): Set<number> {
  if (ageYears < 6) return new Set(PRIMARY_ALL);
  if (ageYears < 13) return new Set(MIXED_ALL);
  if (ageYears < 18) return new Set(PERMANENT_ALL_EXCEPT_WISDOM);
  return new Set(PERMANENT_ALL);
}

/** Tooth paired (permanent <-> primary) of the same position, or null (ex molar). */
export const pairedDentitionIso = (toothIso: number): number | null => {
  if (PRIMARY_ALL.includes(toothIso) && PERMANENT_ALL.includes(toothIso - 40)) {
    return toothIso - 40;
  }
  if (PERMANENT_ALL.includes(toothIso) && PRIMARY_ALL.includes(toothIso + 40)) {
    return toothIso + 40;
  }
  return null;
};

export function parseSectorsInput(value: string): number[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n) && ALL_SECTORS.includes(n));
}

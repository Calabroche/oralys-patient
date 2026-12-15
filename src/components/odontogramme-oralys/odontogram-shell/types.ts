import { ToothFace } from '@/components/odontogramme-oralys/data-types';

export const ODONTOGRAM_SVG_URL = '/images/odontogram/oralys_odontogram.svg';

export const ROOT_ID = 'root';
export const CROWN_ID = 'crown';
export const TOOTH_ID = 'tooth';
export const BUTTON_ID = 'b';
export const MAXILLARY_ID = 'maxillary';
export const MANDIBULAR_ID = 'mandibular';
export const MOUTH_ID = 'mouth';
export const CENTER_ID = 'center';
export const OBSERVATION_ID = 'obs';
export const STATE_ID = 'state';
export const REMOVED_ID = 'state_removed';
export const IMPLANT_ID = 'state_implanted';
export const PROTHESIS_ID = 'state_prothese';
export const ROOT_CANAL_ID = 'state_endo';

export const TOOTH_SELECTOR = `g[id^="${TOOTH_ID}_"]`;
export const BUTTON_SELECTOR = `g[id^="${BUTTON_ID}"]`;
export const MAXILLARY_SELECTOR = `g[id^="${MAXILLARY_ID}"]`;
export const MANDIBULAR_SELECTOR = `g[id^="${MANDIBULAR_ID}"]`;
export const MOUTH_SELECTOR = `g[id^="${MOUTH_ID}"]`;
export const FACE_SELECTOR = `[id^="face_"]`;
export const CENTER_SELECTOR = `[id^="${CENTER_ID}"]`;
export const OBSERVATION_SELECTOR = `g[id^="${OBSERVATION_ID}"]`;
export const STATE_SELECTOR = `[id^="${STATE_ID}"]`;
export const REMOVED_SELECTOR = `[id^="${REMOVED_ID}"]`;
export const IMPLANT_SELECTOR = `[id^="${IMPLANT_ID}"]`;
export const PROTHESIS_SELECTOR = `[id^="${PROTHESIS_ID}"]`;
export const ROOT_CANAL_SELECTOR = `[id^="${ROOT_CANAL_ID}"]`;

export const ROOT_SELECTOR = `[id^="${ROOT_ID}"]`;
export const CROWN_SELECTOR = `[id^="${CROWN_ID}"]`;

export const MAXILLARY_GRADIENT_ID = 'paint0_linear_679_13860';
export const MANDIBULAR_GRADIENT_ID = 'paint1_linear_679_13860';

export const NEUTRAL_ULTRA_LIGHT_COLOR = '#EFF3F8';
export const NEUTRAL_LIGHT_COLOR = '#93A0A8';
export const NEUTRAL_MEDIUM_COLOR = '#5C6D84';
export const NEUTRAL_DARK_COLOR = '#172A3A';

/** state of an act on the odontogram, also used as the `data-act-highlight` value targeted by the styles */
export type OdontogramActStatus = 'realized' | 'planned';

export const REALIZED_LIGHT_COLOR = '#B7DCF5';
export const REALIZED_DARK_COLOR = '#1D83B7';
export const REALIZED_HOVER_COLOR = '#88ccee';

export const PLANNED_LIGHT_COLOR = '#F7C3D4';
export const PLANNED_MEDIUM_COLOR = '#EB4479';
export const PLANNED_DARK_COLOR = '#AF1244';
export const PLANNED_HOVER_COLOR = '#FA93B2';

export const OBSERVATION_LIGHT_COLOR = '#FFDD44';
export const OBSERVATION_MEDIUM_COLOR = '#EBC105';
export const OBSERVATION_DARK_COLOR = '#CA8A04';

export const OVERRIDE_LIGHT_COLOR = '#F6F6F9';
export const OVERRIDE_MEDIUM_COLOR = '#E2E8F0';
export const OVERRIDE_DARK_COLOR = '#93A0A8';

export const FACE_PREFIX: Record<ToothFace, string> = {
  [ToothFace.Mesiale]: 'face_m',
  [ToothFace.Distale]: 'face_d',
  [ToothFace.Vestibulaire]: 'face_v',
  /** we have the same svg node for palatin and lingual */
  [ToothFace.Linguale]: 'face_l',
  [ToothFace.Palatin]: 'face_l',
  /** we have the same svg node for occlusale and incisal */
  [ToothFace.Occlusale]: 'face_o',
  [ToothFace.Incisal]: 'face_o',
};

export type OdontogramZone =
  | 'tooth'
  | 'toothFace'
  | 'sextant1'
  | 'sextant2'
  | 'sextant3'
  | 'sextant4'
  | 'sextant5'
  | 'sextant6'
  | 'quadrant1'
  | 'quadrant2'
  | 'quadrant3'
  | 'quadrant4'
  | 'maxillary'
  | 'mandibular'
  | 'oralCavity';

export const ODONTOGRAM_CENTER_ZONES: OdontogramZone[] = [
  'sextant1',
  'sextant2',
  'sextant3',
  'sextant4',
  'sextant5',
  'sextant6',
  'quadrant1',
  'quadrant2',
  'quadrant3',
  'quadrant4',
  'maxillary',
  'mandibular',
  'oralCavity',
];

export const ODONTOGRAM_TOOTH_ZONES: OdontogramZone[] = ['tooth', 'toothFace'];

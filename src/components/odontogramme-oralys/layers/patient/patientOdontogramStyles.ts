import {
  PLANNED_FACE_HATCH_HOVER_PATTERN_ID,
  PLANNED_IMPLANT_HATCH_HOVER_PATTERN_ID,
  REALIZED_FACE_HATCH_HOVER_PATTERN_ID,
  REALIZED_IMPLANT_HATCH_HOVER_PATTERN_ID,
} from '@/components/odontogramme-oralys/common/pipeline/markup/createOdontogramHatchPatterns';
import {
  EMPHASIZED_ACT_ATTRIBUTE,
  EMPHASIZED_ZONE_ATTRIBUTE,
  HAS_EMPHASIS_ATTRIBUTE,
} from '@/components/odontogramme-oralys/layers/patient/pipeline/markup/applyAppointmentActsEmphasis';
import {
  BUTTON_SELECTOR,
  MANDIBULAR_SELECTOR,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  NEUTRAL_MEDIUM_COLOR,
  NEUTRAL_ULTRA_LIGHT_COLOR,
  OBSERVATION_MEDIUM_COLOR,
  OVERRIDE_MEDIUM_COLOR,
  PLANNED_DARK_COLOR,
  PLANNED_HOVER_COLOR,
  PLANNED_LIGHT_COLOR,
  PLANNED_MEDIUM_COLOR,
  REALIZED_DARK_COLOR,
  REALIZED_HOVER_COLOR,
  REALIZED_LIGHT_COLOR,
  TOOTH_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';

export const PATIENT_ODONTOGRAM_CUSTOM_CSS = `
  /* dim everything not concerned by the emphasized appointment */
  .odontogram-svg svg[${HAS_EMPHASIS_ATTRIBUTE}="true"] :is(${TOOTH_SELECTOR}, ${BUTTON_SELECTOR}, ${MAXILLARY_SELECTOR}, ${MANDIBULAR_SELECTOR}, ${MOUTH_SELECTOR}):not([${EMPHASIZED_ZONE_ATTRIBUTE}="true"]),
  .odontogram-svg ${TOOTH_SELECTOR}[${EMPHASIZED_ZONE_ATTRIBUTE}="true"] [data-act-highlight]:not([${EMPHASIZED_ACT_ATTRIBUTE}="true"]) {
    opacity: 0.4;
  }

  /* button hover */
  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] > rect:nth-of-type(1) {
    stroke: ${REALIZED_DARK_COLOR} !important;
    fill: ${REALIZED_DARK_COLOR} !important;
  }

  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] > rect:nth-of-type(1) {
    fill: ${PLANNED_MEDIUM_COLOR} !important;
  }

  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] > rect:nth-of-type(1) {
    fill: ${OBSERVATION_MEDIUM_COLOR} !important;
  }

  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="override"] > rect:nth-of-type(1) {
    fill: ${OVERRIDE_MEDIUM_COLOR} !important;
  }

  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"]:not([data-act-highlight]) > rect:nth-of-type(1) {
    fill: ${NEUTRAL_MEDIUM_COLOR} !important;
  }

  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"]:not([data-act-highlight]) text,
  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] text,
  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] text,
  .odontogram-svg ${BUTTON_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] text {
    fill: white !important;
    fill-opacity: 1 !important;
  }

  /* tooth hover */
  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path[data-act-highlight="realized"]:not([hidden]):not([data-hatch]) {
    fill: ${REALIZED_HOVER_COLOR} !important;
  }
  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path[data-act-highlight="planned"]:not([hidden]):not([data-hatch]) {
    fill: ${PLANNED_HOVER_COLOR} !important;
  }

  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path[data-act-highlight="realized"][data-hatch="face"]:not([hidden]) {
    fill: url(#${REALIZED_FACE_HATCH_HOVER_PATTERN_ID}) !important;
  }
  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path[data-act-highlight="planned"][data-hatch="face"]:not([hidden]) {
    fill: url(#${PLANNED_FACE_HATCH_HOVER_PATTERN_ID}) !important;
  }

  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path[data-act-highlight="realized"][data-hatch="implant"]:not([hidden]) {
    fill: url(#${REALIZED_IMPLANT_HATCH_HOVER_PATTERN_ID}) !important;
  }
  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path[data-act-highlight="planned"][data-hatch="implant"]:not([hidden]) {
    fill: url(#${PLANNED_IMPLANT_HATCH_HOVER_PATTERN_ID}) !important;
  }

  .odontogram-svg ${TOOTH_SELECTOR}[data-hovered="true"] path:not([data-act-highlight]):not([hidden]):not([data-image-indicator-part]) {
    stroke: black !important;
    vector-effect: non-scaling-stroke;
  }

  /* mouth hover */
  .odontogram-svg ${MOUTH_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] {
    fill: ${REALIZED_DARK_COLOR} !important;
  }
  .odontogram-svg ${MOUTH_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] {
    fill: ${PLANNED_MEDIUM_COLOR} !important;
  }
  .odontogram-svg ${MOUTH_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] {
    fill: ${OBSERVATION_MEDIUM_COLOR} !important;
  }
  .odontogram-svg ${MOUTH_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] text,
  .odontogram-svg ${MOUTH_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] text,
  .odontogram-svg ${MOUTH_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] text {
    fill: white !important;
    fill-opacity: 1 !important;
  }

  /* maxillary / mandibular hover */
  .odontogram-svg ${MAXILLARY_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] > path#fill,
  .odontogram-svg ${MANDIBULAR_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] > path#fill_2 {
    fill: ${REALIZED_LIGHT_COLOR} !important;
  }
  .odontogram-svg ${MAXILLARY_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] > path#line,
  .odontogram-svg ${MANDIBULAR_SELECTOR}[data-hovered="true"][data-act-highlight="realized"] > path#line_2 {
    stroke: ${REALIZED_DARK_COLOR} !important;
  }

  .odontogram-svg ${MAXILLARY_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] > path#fill,
  .odontogram-svg ${MANDIBULAR_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] > path#fill_2 {
    fill: ${PLANNED_LIGHT_COLOR} !important;
  }
  .odontogram-svg ${MAXILLARY_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] > path#line,
  .odontogram-svg ${MANDIBULAR_SELECTOR}[data-hovered="true"][data-act-highlight="planned"] > path#line_2 {
    stroke: ${PLANNED_DARK_COLOR} !important;
  }

  .odontogram-svg ${MAXILLARY_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] > path#fill,
  .odontogram-svg ${MANDIBULAR_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] > path#fill_2 {
    fill: ${NEUTRAL_ULTRA_LIGHT_COLOR} !important;
  }
  .odontogram-svg ${MAXILLARY_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] > path#line,
  .odontogram-svg ${MANDIBULAR_SELECTOR}[data-hovered="true"][data-act-highlight="observation"] > path#line_2 {
    stroke: ${NEUTRAL_MEDIUM_COLOR} !important;
  }
`;

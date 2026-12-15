import {
  OVERRIDE_FACE_HATCH_PATTERN_ID,
  OVERRIDE_IMPLANT_HATCH_PATTERN_ID,
} from '@/components/odontogramme-oralys/common/pipeline/markup/createOdontogramHatchPatterns';
import {
  CROWN_SELECTOR,
  FACE_PREFIX,
  IMPLANT_ID,
  OVERRIDE_DARK_COLOR,
  OVERRIDE_LIGHT_COLOR,
  OVERRIDE_MEDIUM_COLOR,
  PROTHESIS_ID,
  REMOVED_ID,
  ROOT_CANAL_ID,
  ROOT_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { shouldFaceHatch } from '@/components/odontogramme-oralys/tooth-face-labels';
import {
  PatientOdontogramOverrideOutput,
  PatientOdontogramOverrideType,
  ToothFace,
} from '@/components/odontogramme-oralys/data-types';
import {
  applyCrownRepresentation,
  applyExtractedRepresentation,
  applyImplantRepresentation,
  applyRootCanalRepresentation,
} from '../../custom-acts/CustomActsRepresentations';
import { SvgMarkupTransform } from '../runner';

export const TOOTH_STATE_ID = {
  removed: REMOVED_ID,
  implanted: IMPLANT_ID,
  prothesis: PROTHESIS_ID,
  rootCanal: ROOT_CANAL_ID,
} as const;

export type ToothStateId = (typeof TOOTH_STATE_ID)[keyof typeof TOOTH_STATE_ID];

export const ODONTOGRAM_OVERRIDE_TYPE_ATTR = 'data-odontogram-override-type';

function setToothHidden(tooth: SVGGElement, hidden: boolean) {
  if (hidden) {
    tooth.setAttribute('hidden', 'true');
  } else {
    tooth.removeAttribute('hidden');
  }
}

function setButtonNumberOnly(button: SVGGElement) {
  button.removeAttribute('hidden');

  const rects = button.querySelectorAll<SVGRectElement>(':scope > rect');
  rects[0]?.setAttribute('fill', 'none');
  rects[0]?.setAttribute('stroke', 'none');
  if (rects[1]) {
    rects[1].setAttribute('stroke', 'none');
    rects[1].setAttribute('fill', 'none');
  }
}

function setToothOverrideType(
  tooth: SVGGElement,
  overrideType?: PatientOdontogramOverrideType,
) {
  if (overrideType) {
    tooth.setAttribute(ODONTOGRAM_OVERRIDE_TYPE_ATTR, overrideType);
  } else {
    tooth.removeAttribute(ODONTOGRAM_OVERRIDE_TYPE_ATTR);
  }
}

function setButtonOverrideType(
  button: SVGGElement,
  overrideType?: PatientOdontogramOverrideType,
) {
  if (overrideType) {
    button.setAttribute(ODONTOGRAM_OVERRIDE_TYPE_ATTR, overrideType);
  } else {
    button.removeAttribute(ODONTOGRAM_OVERRIDE_TYPE_ATTR);
  }
}

function fillCrowns(tooth: SVGGElement, color: string) {
  const crowns = Array.from(
    tooth.querySelectorAll<SVGGElement>(CROWN_SELECTOR),
  );
  for (const crown of crowns) {
    crown.setAttribute('fill', color);
  }
}

function fillRoots(tooth: SVGGElement, color: string) {
  const roots = Array.from(tooth.querySelectorAll<SVGElement>(ROOT_SELECTOR));
  for (const root of roots) {
    root.setAttribute('fill', color);
  }
}

function applyExtractedOverride(tooth: SVGGElement, button: SVGGElement) {
  applyExtractedRepresentation(tooth, button);

  setToothOverrideType(tooth, PatientOdontogramOverrideType.Extracted);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Extracted);
}

function applyAgenesisOverride(tooth: SVGGElement, button: SVGGElement) {
  setToothHidden(tooth, true);
  setToothOverrideType(tooth, PatientOdontogramOverrideType.Agenesis);
  setButtonNumberOnly(button);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Agenesis);
}

function applyUneruptedOverride(tooth: SVGGElement, button: SVGGElement) {
  setToothHidden(tooth, true);
  setToothOverrideType(tooth, PatientOdontogramOverrideType.Unerupted);
  setButtonNumberOnly(button);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Unerupted);
}

function applyFillingOverride(
  tooth: SVGGElement,
  button: SVGGElement,
  faces: ToothFace[],
) {
  fillCrowns(tooth, OVERRIDE_MEDIUM_COLOR);

  setToothOverrideType(tooth, PatientOdontogramOverrideType.Filling);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Filling);

  for (const face of faces) {
    const faceEl = tooth.querySelector<SVGElement>(
      `[id^="${FACE_PREFIX[face]}"]`,
    );

    if (!faceEl) continue;

    faceEl.removeAttribute('hidden');
    faceEl.setAttribute('stroke', OVERRIDE_DARK_COLOR);

    if (shouldFaceHatch(face)) {
      faceEl.setAttribute('fill', `url(#${OVERRIDE_FACE_HATCH_PATTERN_ID})`);
      faceEl.setAttribute('data-hatch', 'face');
    } else {
      faceEl.setAttribute('fill', OVERRIDE_MEDIUM_COLOR);
      faceEl.removeAttribute('data-hatch');
    }
  }
}

function applyInlayOnlayOverride(
  tooth: SVGGElement,
  button: SVGGElement,
  faces: ToothFace[],
) {
  setToothOverrideType(tooth, PatientOdontogramOverrideType.InlayOnlay);
  setButtonOverrideType(button, PatientOdontogramOverrideType.InlayOnlay);

  fillCrowns(tooth, OVERRIDE_MEDIUM_COLOR);
  fillRoots(tooth, OVERRIDE_MEDIUM_COLOR);

  for (const face of faces) {
    const faceEl = tooth.querySelector<SVGElement>(
      `[id^="${FACE_PREFIX[face]}"]`,
    );

    if (!faceEl) continue;

    faceEl.removeAttribute('hidden');
    faceEl.setAttribute('stroke', OVERRIDE_DARK_COLOR);

    if (shouldFaceHatch(face)) {
      faceEl.setAttribute('fill', `url(#${OVERRIDE_FACE_HATCH_PATTERN_ID})`);
      faceEl.setAttribute('data-hatch', 'face');
    } else {
      faceEl.setAttribute('fill', OVERRIDE_MEDIUM_COLOR);
      faceEl.removeAttribute('data-hatch');
    }
  }
}

function applyRootCanalOverride(tooth: SVGGElement, button: SVGGElement) {
  applyRootCanalRepresentation(tooth, button, {
    fill: OVERRIDE_LIGHT_COLOR,
    stroke: OVERRIDE_DARK_COLOR,
  });

  setToothOverrideType(tooth, PatientOdontogramOverrideType.RootCanal);
  setButtonOverrideType(button, PatientOdontogramOverrideType.RootCanal);
}

function applyCrownOverride(tooth: SVGGElement, button: SVGGElement) {
  applyCrownRepresentation(tooth, button, {
    fill: 'white',
    stroke: OVERRIDE_DARK_COLOR,
    hatchPatternId: OVERRIDE_IMPLANT_HATCH_PATTERN_ID,
  });
  applyImplantRepresentation(tooth, button, {
    stroke: OVERRIDE_DARK_COLOR,
    hatchPatternId: OVERRIDE_IMPLANT_HATCH_PATTERN_ID,
  });

  setToothOverrideType(tooth, PatientOdontogramOverrideType.Crown);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Crown);
}

function applyFixedCrownOverride(
  tooth: SVGGElement,
  button: SVGGElement,
  faces: ToothFace[],
) {
  fillCrowns(tooth, OVERRIDE_MEDIUM_COLOR);

  setToothOverrideType(tooth, PatientOdontogramOverrideType.FixedCrown);
  setButtonOverrideType(button, PatientOdontogramOverrideType.FixedCrown);

  for (const face of faces) {
    const faceEl = tooth.querySelector<SVGElement>(
      `[id^="${FACE_PREFIX[face]}"]`,
    );

    if (!faceEl) continue;

    faceEl.removeAttribute('hidden');
    faceEl.setAttribute('stroke', OVERRIDE_DARK_COLOR);

    if (shouldFaceHatch(face)) {
      faceEl.setAttribute('fill', `url(#${OVERRIDE_FACE_HATCH_PATTERN_ID})`);
      faceEl.setAttribute('data-hatch', 'face');
    } else {
      faceEl.setAttribute('fill', OVERRIDE_MEDIUM_COLOR);
      faceEl.removeAttribute('data-hatch');
    }
  }
}

function applyImplantOverride(tooth: SVGGElement, button: SVGGElement) {
  applyImplantRepresentation(tooth, button, {
    stroke: OVERRIDE_DARK_COLOR,
    hatchPatternId: OVERRIDE_IMPLANT_HATCH_PATTERN_ID,
  });

  setToothOverrideType(tooth, PatientOdontogramOverrideType.Implant);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Implant);
}

function applyBridgeOverride(tooth: SVGGElement, button: SVGGElement) {
  setToothOverrideType(tooth, PatientOdontogramOverrideType.Bridge);
  setButtonOverrideType(button, PatientOdontogramOverrideType.Bridge);

  fillCrowns(tooth, OVERRIDE_MEDIUM_COLOR);
  fillRoots(tooth, OVERRIDE_MEDIUM_COLOR);
}

function applyRemovableDentureOverride(
  tooth: SVGGElement,
  button: SVGGElement,
) {
  setToothOverrideType(tooth, PatientOdontogramOverrideType.RemovableDenture);
  setButtonOverrideType(button, PatientOdontogramOverrideType.RemovableDenture);

  fillCrowns(tooth, OVERRIDE_MEDIUM_COLOR);
  fillRoots(tooth, OVERRIDE_MEDIUM_COLOR);
}

function applyOverride(
  svg: SVGSVGElement,
  override: PatientOdontogramOverrideOutput,
): void {
  const toothIso = override.toothIso;
  const tooth = svg.querySelector<SVGGElement>(`#tooth_${toothIso}`);
  const button = svg.querySelector<SVGGElement>(`#b${toothIso}`);
  if (!tooth || !button) return;

  const faces = override.faces || [];
  switch (override.type) {
    case PatientOdontogramOverrideType.Extracted:
      applyExtractedOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.Agenesis:
      applyAgenesisOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.Unerupted:
      applyUneruptedOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.Filling:
      applyFillingOverride(tooth, button, faces);
      break;
    case PatientOdontogramOverrideType.InlayOnlay:
      applyInlayOnlayOverride(tooth, button, faces);
      break;
    case PatientOdontogramOverrideType.RootCanal:
      applyRootCanalOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.Crown:
      applyCrownOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.FixedCrown:
      applyFixedCrownOverride(tooth, button, faces);
      break;
    case PatientOdontogramOverrideType.Implant:
      applyImplantOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.Bridge:
      applyBridgeOverride(tooth, button);
      break;
    case PatientOdontogramOverrideType.RemovableDenture:
      applyRemovableDentureOverride(tooth, button);
      break;
    default:
      break;
  }

  button.setAttribute('data-act-highlight', 'override');
  tooth.setAttribute('data-highlighted', 'true');
  button.setAttribute('data-highlighted', 'true');
}

/** we received here the latest overrides for each tooth */
export function applyPatientOdontogramOverrides(
  overrides: PatientOdontogramOverrideOutput[],
): SvgMarkupTransform {
  return {
    name: `applyPatientOdontogramOverrides`,
    apply: (svg) => {
      for (const o of overrides) {
        applyOverride(svg, o);
      }
    },
  };
}

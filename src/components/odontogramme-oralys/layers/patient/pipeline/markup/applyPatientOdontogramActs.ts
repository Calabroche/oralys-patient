import { CustomActRepresentation } from '@/components/odontogramme-oralys/common/custom-acts/types';
import {
  PLANNED_FACE_HATCH_PATTERN_ID,
  PLANNED_IMPLANT_HATCH_PATTERN_ID,
  REALIZED_FACE_HATCH_PATTERN_ID,
  REALIZED_IMPLANT_HATCH_PATTERN_ID,
} from '@/components/odontogramme-oralys/common/pipeline/markup/createOdontogramHatchPatterns';
import {
  buildOdontogramActsHighlights,
  getHighlightColors,
  HighlightColors,
} from '@/components/odontogramme-oralys/layers/patient/PatientOdontogramUtils';
import {
  CROWN_SELECTOR,
  FACE_PREFIX,
  MANDIBULAR_GRADIENT_ID,
  MANDIBULAR_SELECTOR,
  MAXILLARY_GRADIENT_ID,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  OdontogramActStatus,
  ROOT_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { shouldFaceHatch } from '@/components/odontogramme-oralys/tooth-face-labels';
import { PatientOdontogramToothItemsOutput } from '@/components/odontogramme-oralys/data-types';
import {
  applyCrownRepresentation,
  applyExtractedRepresentation,
  applyImplantRepresentation,
  applyRootCanalRepresentation,
  getRepresentationSelectorsRefusingExtraToothAndFaces,
} from '../../../../common/custom-acts/CustomActsRepresentations';
import { SvgMarkupTransform } from '../../../../common/pipeline/runner';

export const ORAL_CAVITY_CODE = 0;
export const MAXILLARY_CODE = 1;
export const MANDIBULAR_CODE = 2;

export const hideCustomsRepresentationsRefusingExtraToothAndFaces = (
  tooth: SVGGElement,
) => {
  const selectors = getRepresentationSelectorsRefusingExtraToothAndFaces();
  for (const selector of selectors) {
    const elements = Array.from(tooth.querySelectorAll<SVGElement>(selector));
    for (const element of elements) {
      element.setAttribute('hidden', 'true');
    }
  }
  const roots = tooth.querySelectorAll<SVGGElement>(ROOT_SELECTOR);
  for (const root of Array.from(roots)) {
    if (root) {
      root.removeAttribute('hidden');
    }
  }
  const crowns = tooth.querySelectorAll<SVGGElement>(CROWN_SELECTOR);
  for (const crown of Array.from(crowns)) {
    if (crown) {
      crown.removeAttribute('hidden');
    }
  }
};

export const applyCustomActRepresentation = (
  tooth: SVGGElement,
  button: SVGGElement,
  representation: CustomActRepresentation,
  highlightAttribute: string,
  implantHatchPatternId: string,
  highlightColors: HighlightColors,
) => {
  switch (representation) {
    case CustomActRepresentation.Extracted: {
      const extractedState = applyExtractedRepresentation(tooth, button, {
        fill: highlightColors.toothFill,
        stroke: highlightColors.toothStroke,
      });
      if (extractedState) {
        extractedState.setAttribute('data-act-highlight', highlightAttribute);
      }
      break;
    }
    case CustomActRepresentation.RootCanal: {
      const rootCanalState = applyRootCanalRepresentation(tooth, button, {
        fill: highlightColors.toothFill,
        stroke: highlightColors.toothStroke,
      });
      if (rootCanalState) {
        rootCanalState.setAttribute('data-act-highlight', highlightAttribute);
      }
      const roots = Array.from(
        tooth.querySelectorAll<SVGGElement>(ROOT_SELECTOR),
      );
      for (const root of roots) {
        if (root) {
          root.setAttribute('data-act-highlight', highlightAttribute);
        }
      }
      break;
    }
    case CustomActRepresentation.Crown: {
      const prothesisState = applyCrownRepresentation(tooth, button, {
        fill: highlightColors.toothFill,
        stroke: highlightColors.toothStroke,
        hatchPatternId: implantHatchPatternId,
      });
      if (prothesisState) {
        prothesisState.setAttribute('data-act-highlight', highlightAttribute);
      }
      break;
    }
    case CustomActRepresentation.Implant: {
      const implantedState = applyImplantRepresentation(tooth, button, {
        stroke: highlightColors.toothStroke,
        hatchPatternId: implantHatchPatternId,
      });
      if (implantedState) {
        implantedState.setAttribute('data-act-highlight', highlightAttribute);
        implantedState.setAttribute('data-hatch', 'implant');
      }
      break;
    }
  }
  tooth.setAttribute('data-act-highlight', highlightAttribute);
};

export function applyPatientOdontogramActs(
  acts: PatientOdontogramToothItemsOutput[] | undefined,
  actStatus: OdontogramActStatus,
): SvgMarkupTransform {
  const highlights = buildOdontogramActsHighlights(acts ?? []);
  const highlightColors = getHighlightColors(actStatus);

  const lingualFaceHatchPatternId =
    actStatus === 'realized'
      ? REALIZED_FACE_HATCH_PATTERN_ID
      : PLANNED_FACE_HATCH_PATTERN_ID;

  const implantHatchPatternId =
    actStatus === 'realized'
      ? REALIZED_IMPLANT_HATCH_PATTERN_ID
      : PLANNED_IMPLANT_HATCH_PATTERN_ID;

  return {
    name: `applyPatientOdontogramActs`,
    apply: (svg) => {
      for (const [toothIso, h] of highlights) {
        const tooth = svg.querySelector<SVGGElement>(`#tooth_${toothIso}`);
        const button = svg.querySelector<SVGGElement>(`#b${toothIso}`);
        if (!tooth || !button) continue;

        if (h.representations.length > 0) {
          for (const representation of h.representations) {
            applyCustomActRepresentation(
              tooth,
              button,
              representation,
              actStatus,
              implantHatchPatternId,
              highlightColors,
            );
          }
        } else {
          hideCustomsRepresentationsRefusingExtraToothAndFaces(tooth);
        }

        if (h.fullTooth) {
          const crowns = Array.from(
            tooth.querySelectorAll<SVGElement>(CROWN_SELECTOR),
          );
          for (const crown of crowns) {
            crown.removeAttribute('hidden');
            crown.setAttribute('fill', highlightColors.toothFill);
            crown.setAttribute('stroke', highlightColors.toothStroke);
            crown.setAttribute('data-act-highlight', actStatus);
          }

          const roots = Array.from(
            tooth.querySelectorAll<SVGElement>(ROOT_SELECTOR),
          );
          for (const root of roots) {
            root.removeAttribute('hidden');
            root.setAttribute('fill', highlightColors.toothFill);
            root.setAttribute('stroke', highlightColors.toothStroke);
            root.setAttribute('data-act-highlight', actStatus);
          }
        }

        for (const face of h.faces) {
          const faceEl = tooth.querySelector<SVGElement>(
            `[id^="${FACE_PREFIX[face]}"]`,
          );

          if (!faceEl) continue;

          faceEl.removeAttribute('hidden');
          faceEl.setAttribute('stroke', highlightColors.toothStroke);

          if (shouldFaceHatch(face)) {
            faceEl.setAttribute('fill', `url(#${lingualFaceHatchPatternId})`);
            faceEl.setAttribute('data-hatch', 'face');
          } else {
            faceEl.setAttribute('fill', highlightColors.toothFill);
            faceEl.removeAttribute('data-hatch');
          }

          faceEl.setAttribute('data-act-highlight', actStatus);
        }

        if (button) {
          const rects =
            button.querySelectorAll<SVGRectElement>(':scope > rect');
          rects[1]?.setAttribute('stroke', highlightColors.buttonStroke);

          const text = button.querySelector<SVGTextElement>('text');
          if (text) {
            text.setAttribute('fill', highlightColors.toothStroke);
            text.removeAttribute('fill-opacity');
          }

          button.setAttribute('data-highlighted', 'true');
          button.setAttribute('data-act-highlight', actStatus);
        }

        tooth.setAttribute('data-highlighted', 'true');
      }

      if (highlights.get(MAXILLARY_CODE)) {
        const maxillary = svg.querySelector<SVGGElement>(MAXILLARY_SELECTOR);

        if (maxillary) {
          const gradient = svg.querySelector(`#${MAXILLARY_GRADIENT_ID}`);
          const stops = gradient?.querySelectorAll('stop');
          stops?.[0]?.setAttribute('stop-color', highlightColors.toothFill);
          stops?.[0]?.setAttribute('stop-opacity', '0.2');
          stops?.[1]?.setAttribute('stop-color', highlightColors.toothFill);
          stops?.[1]?.removeAttribute('stop-opacity');

          const line = svg.querySelector<SVGPathElement>('#maxillary #line');
          line?.setAttribute('stroke', highlightColors.toothStroke);
          line?.removeAttribute('stroke-opacity');

          maxillary.setAttribute('data-highlighted', 'true');

          maxillary.setAttribute('data-act-highlight', actStatus);
        }
      }

      if (highlights.get(MANDIBULAR_CODE)) {
        const mandibular = svg.querySelector<SVGGElement>(MANDIBULAR_SELECTOR);

        if (mandibular) {
          const gradient = svg.querySelector(`#${MANDIBULAR_GRADIENT_ID}`);
          const stops = gradient?.querySelectorAll('stop');
          stops?.[0]?.setAttribute('stop-color', highlightColors.toothFill);
          stops?.[0]?.setAttribute('stop-opacity', '0.2');
          stops?.[1]?.setAttribute('stop-color', highlightColors.toothFill);
          stops?.[1]?.removeAttribute('stop-opacity');

          const line = svg.querySelector<SVGPathElement>('#mandibular #line_2');
          line?.setAttribute('stroke', highlightColors.toothStroke);
          line?.removeAttribute('stroke-opacity');

          mandibular.setAttribute('data-highlighted', 'true');

          mandibular.setAttribute('data-act-highlight', actStatus);
        }
      }

      if (highlights.get(ORAL_CAVITY_CODE)) {
        const mouth = svg.querySelector<SVGGElement>(MOUTH_SELECTOR);
        if (mouth) {
          mouth.removeAttribute('hidden');
          mouth.setAttribute('data-highlighted', 'true');

          const rects = mouth.querySelectorAll<SVGRectElement>(':scope > rect');
          for (const rect of Array.from(rects)) {
            rect.setAttribute('stroke', highlightColors.buttonStroke);
          }

          const text = mouth.querySelector<SVGTextElement>('text');
          if (text) {
            text.setAttribute('fill', highlightColors.toothStroke);
            text.removeAttribute('fill-opacity');
          }

          mouth.setAttribute('data-act-highlight', actStatus);
        }
      }
    },
  };
}

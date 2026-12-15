import { OBSERVATION_FACE_HATCH_PATTERN_ID } from '@/components/odontogramme-oralys/common/pipeline/markup/createOdontogramHatchPatterns';
import { buildOdontogramObservationsHighlights } from '@/components/odontogramme-oralys/layers/patient/PatientOdontogramUtils';
import {
  MANDIBULAR_CODE,
  MAXILLARY_CODE,
  ORAL_CAVITY_CODE,
} from '@/components/odontogramme-oralys/layers/patient/pipeline/markup/applyPatientOdontogramActs';
import {
  MANDIBULAR_SELECTOR,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  OBSERVATION_DARK_COLOR,
  OBSERVATION_MEDIUM_COLOR,
  OBSERVATION_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import {
  FACE_OBS_SUFFIX,
  shouldFaceHatch,
} from '@/components/odontogramme-oralys/tooth-face-labels';
import { PatientOdontogramToothItemsOutput } from '@/components/odontogramme-oralys/data-types';
import { SvgMarkupTransform } from '../../../../common/pipeline/runner';

const OBS_HIGHLIGHT = 'observation';

function revealObsNode(
  tooth: SVGGElement,
  suffix: string,
  options?: { hatch?: boolean },
): boolean {
  const node = tooth.querySelector<SVGGElement>(`g[id^="obs_${suffix}"]`);
  if (!node) return false;

  node.removeAttribute('hidden');

  if (options?.hatch) {
    const shape = node.querySelector<SVGCircleElement | SVGEllipseElement>(
      'circle, ellipse',
    );
    if (shape) {
      shape.setAttribute('fill', `url(#${OBSERVATION_FACE_HATCH_PATTERN_ID})`);
    }
  }

  return true;
}

export function applyPatientOdontogramObservations(
  observations: PatientOdontogramToothItemsOutput[] | undefined,
): SvgMarkupTransform {
  const highlights = buildOdontogramObservationsHighlights(observations ?? []);

  return {
    name: 'applyPatientOdontogramObservations',
    apply: (svg) => {
      for (const [toothIso, h] of highlights) {
        if (toothIso === ORAL_CAVITY_CODE) {
          const mouth = svg.querySelector<SVGGElement>(MOUTH_SELECTOR);
          if (mouth) {
            mouth.setAttribute('data-act-highlight', OBS_HIGHLIGHT);

            mouth.removeAttribute('hidden');
            mouth.setAttribute('data-highlighted', 'true');

            const rects =
              mouth.querySelectorAll<SVGRectElement>(':scope > rect');
            for (const rect of Array.from(rects)) {
              rect.setAttribute('stroke', OBSERVATION_MEDIUM_COLOR);
            }

            const text = mouth.querySelector<SVGTextElement>('text');
            if (text) {
              text.setAttribute('fill', OBSERVATION_DARK_COLOR);
              text.removeAttribute('fill-opacity');
            }
          }
          continue;
        }

        if (toothIso === MAXILLARY_CODE) {
          const maxillary = svg.querySelector<SVGGElement>(MAXILLARY_SELECTOR);
          if (maxillary) {
            const observation =
              maxillary.querySelector<SVGGElement>(OBSERVATION_SELECTOR);
            if (observation) {
              observation.removeAttribute('hidden');
              maxillary.setAttribute('data-act-highlight', OBS_HIGHLIGHT);
              maxillary.setAttribute('data-highlighted', 'true');
            }
          }
        }

        if (toothIso === MANDIBULAR_CODE) {
          const mandibular =
            svg.querySelector<SVGGElement>(MANDIBULAR_SELECTOR);
          if (mandibular) {
            const observation =
              mandibular.querySelector<SVGGElement>(OBSERVATION_SELECTOR);
            if (observation) {
              observation.removeAttribute('hidden');
              mandibular.setAttribute('data-act-highlight', OBS_HIGHLIGHT);
              mandibular.setAttribute('data-highlighted', 'true');
            }
          }
        }

        const tooth = svg.querySelector<SVGGElement>(`#tooth_${toothIso}`);
        if (!tooth) continue;

        let obsRevealed = false;

        if (h.fullTooth) {
          obsRevealed = true;
        }

        for (const face of h.faces) {
          const suffix = FACE_OBS_SUFFIX[face];
          if (!suffix) continue;

          obsRevealed =
            revealObsNode(tooth, suffix, { hatch: shouldFaceHatch(face) }) ||
            obsRevealed;
        }

        if (obsRevealed) {
          const button = svg.querySelector<SVGGElement>(`#b${toothIso}`);
          if (button) {
            button.setAttribute('data-act-highlight', OBS_HIGHLIGHT);
            const rects =
              button.querySelectorAll<SVGRectElement>(':scope > rect');
            rects[1]?.setAttribute('stroke', OBSERVATION_MEDIUM_COLOR);

            const text = button.querySelector<SVGTextElement>('text');
            if (text) {
              text.setAttribute('fill', OBSERVATION_DARK_COLOR);
              text.removeAttribute('fill-opacity');
            }

            button.setAttribute('data-highlighted', 'true');
            const tooth = svg.querySelector<SVGGElement>(`#tooth_${toothIso}`);
            tooth?.setAttribute('data-highlighted', 'true');
          }
        }
      }
    },
  };
}

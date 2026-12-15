import { CUSTOM_REPRESENTATION_CONFIG } from '@/components/odontogramme-oralys/common/custom-acts/custom-acts';
import { CustomActRepresentation } from '@/components/odontogramme-oralys/common/custom-acts/types';
import {
  buildOdontogramActsHighlights,
  ToothActHighlight,
} from '@/components/odontogramme-oralys/layers/patient/PatientOdontogramUtils';
import {
  BUTTON_ID,
  CROWN_SELECTOR,
  FACE_PREFIX,
  MANDIBULAR_SELECTOR,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  ROOT_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { PatientOdontogramToothItemsOutput } from '@/components/odontogramme-oralys/data-types';
import { SvgMarkupTransform } from '../../../../common/pipeline/runner';
import {
  MANDIBULAR_CODE,
  MAXILLARY_CODE,
  ORAL_CAVITY_CODE,
} from './applyPatientOdontogramActs';

export const EMPHASIZED_ACT_ATTRIBUTE = 'data-emphasized-act';
export const EMPHASIZED_ZONE_ATTRIBUTE = 'data-emphasized-zone';
export const HAS_EMPHASIS_ATTRIBUTE = 'data-appointment-emphasis';

const keepAppointmentItems = (
  items: PatientOdontogramToothItemsOutput[],
  appointmentId: string,
): PatientOdontogramToothItemsOutput[] =>
  items
    .map(({ toothIso, appointmentItems }) => ({
      toothIso,
      appointmentItems: appointmentItems.filter(
        (group) => group.appointmentId === appointmentId,
      ),
    }))
    .filter(({ appointmentItems }) => appointmentItems.length > 0);

/** only the parts of the tooth drawn by the representation: the root for a root canal, the crown for a crown... */
const getRepresentationElements = (
  tooth: SVGGElement,
  representation: CustomActRepresentation,
): Element[] => {
  const selectors = [...CUSTOM_REPRESENTATION_CONFIG[representation].selectors];

  /** because for root canals, we need to highlight the ROOT_SELECTOR AND the ROOT_CANAL_SELECTOR */
  if (representation === CustomActRepresentation.RootCanal) {
    selectors.push(ROOT_SELECTOR);
  }

  return selectors.flatMap((selector) =>
    Array.from(tooth.querySelectorAll(selector)),
  );
};

/** marks the zones (teeth, maxillary, mandibular, mouth) and the shapes holding the acts of the given appointment, so everything else can be dimmed */
export function applyAppointmentActsEmphasis(
  items: PatientOdontogramToothItemsOutput[],
  appointmentId: string | null,
): SvgMarkupTransform {
  const highlights = appointmentId
    ? buildOdontogramActsHighlights(keepAppointmentItems(items, appointmentId))
    : new Map<number, ToothActHighlight>();

  return {
    name: 'applyAppointmentActsEmphasis',
    apply: (svg) => {
      for (const [toothIso, highlight] of highlights) {
        const emphasized: Element[] = [];
        const zones: (Element | null)[] = [];

        if (toothIso === MAXILLARY_CODE) {
          zones.push(svg.querySelector(MAXILLARY_SELECTOR));
        } else if (toothIso === MANDIBULAR_CODE) {
          zones.push(svg.querySelector(MANDIBULAR_SELECTOR));
        } else if (toothIso === ORAL_CAVITY_CODE) {
          zones.push(svg.querySelector(MOUTH_SELECTOR));
        }

        const tooth = svg.querySelector<SVGGElement>(`#tooth_${toothIso}`);

        if (tooth) {
          zones.push(tooth, svg.querySelector(`#${BUTTON_ID}${toothIso}`));

          for (const representation of highlight.representations) {
            emphasized.push(
              ...getRepresentationElements(tooth, representation),
            );
          }

          if (highlight.fullTooth) {
            emphasized.push(
              ...Array.from(
                tooth.querySelectorAll(`${CROWN_SELECTOR}, ${ROOT_SELECTOR}`),
              ),
            );
          }

          for (const face of highlight.faces) {
            const faceEl = tooth.querySelector(`[id^="${FACE_PREFIX[face]}"]`);
            if (faceEl) emphasized.push(faceEl);
          }
        }

        for (const element of emphasized) {
          element.setAttribute(EMPHASIZED_ACT_ATTRIBUTE, 'true');
        }

        for (const zone of zones) {
          if (!zone) continue;
          zone.setAttribute(EMPHASIZED_ZONE_ATTRIBUTE, 'true');
          svg.setAttribute(HAS_EMPHASIS_ATTRIBUTE, 'true');
        }
      }
    },
  };
}

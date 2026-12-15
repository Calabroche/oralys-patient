import {
  parseToothIsoFromButton,
  parseToothIsoFromTooth,
} from '@/components/odontogramme-oralys/odontogram-shell/OdontogramUtils';
import {
  BUTTON_SELECTOR,
  NEUTRAL_LIGHT_COLOR,
  TOOTH_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { MOLARS } from '@/components/odontogramme-oralys/teeth-utils';
import { SvgMarkupTransform } from '../runner';

function applyVisibility(svg: SVGSVGElement, structure: Set<number>) {
  for (const g of Array.from(
    svg.querySelectorAll<SVGGElement>(TOOTH_SELECTOR),
  )) {
    const toothIso = parseToothIsoFromTooth(g);
    if (toothIso === null) {
      continue;
    }

    if (structure.has(toothIso)) {
      g.removeAttribute('hidden');
    } else {
      g.setAttribute('hidden', 'true');
    }
  }
}

function applyButtonVisibility(svg: SVGSVGElement, structure: Set<number>) {
  for (const button of Array.from(
    svg.querySelectorAll<SVGGElement>(BUTTON_SELECTOR),
  )) {
    const toothIso = parseToothIsoFromButton(button);
    if (toothIso === null) {
      continue;
    }

    const rects = Array.from(
      button.querySelectorAll<SVGRectElement>(':scope > rect'),
    );

    const strokeRect = rects[1];

    if (structure.has(toothIso)) {
      strokeRect?.setAttribute('stroke', NEUTRAL_LIGHT_COLOR);
    } else if (MOLARS.includes(toothIso)) {
      strokeRect?.setAttribute('stroke', 'none');
    } else {
      button.setAttribute('hidden', 'true');
    }
  }
}

export function applyPatientOdontogramStructure(
  structure: number[],
): SvgMarkupTransform {
  return {
    name: `applyPatientOdontogramStructure(structure=${structure})`,
    apply: (svg) => {
      const teeth = new Set(structure);

      applyVisibility(svg, teeth);
      applyButtonVisibility(svg, teeth);
    },
  };
}

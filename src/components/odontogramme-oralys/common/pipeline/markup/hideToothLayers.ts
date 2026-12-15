import {
  CROWN_ID,
  MANDIBULAR_SELECTOR,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  OBSERVATION_SELECTOR,
  ROOT_ID,
  TOOTH_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { SvgMarkupTransform } from '../runner';

const isKeptDirectChild = (el: Element, index: number): boolean => {
  const tag = el.tagName.toLowerCase();
  const id = el.getAttribute('id') ?? '';

  if (index === 0 && tag === 'rect') {
    return true;
  }

  if (tag === 'path' || tag === 'g') {
    return id.startsWith(CROWN_ID) || id.startsWith(ROOT_ID);
  }

  return false;
};

/**
 * Hide every tooth layers excepted the crown and the root.
 */
export const hideToothLayers: SvgMarkupTransform = {
  name: 'hideToothLayers',
  apply: (svg) => {
    const mouth = svg.querySelector<SVGGElement>(MOUTH_SELECTOR);
    if (mouth) {
      mouth.setAttribute('hidden', 'true');
    }

    const maxillary = svg.querySelector<SVGGElement>(MAXILLARY_SELECTOR);
    const mandibular = svg.querySelector<SVGGElement>(MANDIBULAR_SELECTOR);
    for (const arch of [maxillary, mandibular]) {
      if (arch) {
        const observation =
          arch.querySelector<SVGGElement>(OBSERVATION_SELECTOR);
        if (observation) {
          observation.setAttribute('hidden', 'true');
        }
      }
    }

    const toothGroups = svg.querySelectorAll<SVGGElement>(TOOTH_SELECTOR);

    for (const g of Array.from(toothGroups)) {
      const children = Array.from(g.children);
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i];
        if (isKeptDirectChild(child, i)) {
          continue;
        }
        child.setAttribute('hidden', 'true');
      }
    }
  },
};

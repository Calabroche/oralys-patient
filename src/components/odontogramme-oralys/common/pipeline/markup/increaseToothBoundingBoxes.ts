import { TOOTH_SELECTOR } from '@/components/odontogramme-oralys/odontogram-shell/types';
import { SvgMarkupTransform } from '../runner';

const BOUNDING_BOX_SUPPLEMENTARY_PADDING = 9;

/**
 * Increase the bounding box of every tooth by a supplementary padding to prevent flickering.
 */
export const increaseToothBoundingBoxes: SvgMarkupTransform = {
  name: `increaseToothBoundingBoxes`,
  apply: (svg) => {
    const toothGroups = svg.querySelectorAll(TOOTH_SELECTOR);

    for (const g of Array.from(toothGroups)) {
      const rect = g.querySelector(':scope > rect') as SVGRectElement | null;
      if (!rect) continue;

      const w = parseFloat(rect.getAttribute('width') ?? '0');
      if (!w) continue;

      const x = parseFloat(rect.getAttribute('x') ?? '0');

      rect.setAttribute('x', String(x - BOUNDING_BOX_SUPPLEMENTARY_PADDING));
      rect.setAttribute(
        'width',
        String(w + 2 * BOUNDING_BOX_SUPPLEMENTARY_PADDING),
      );
    }
  },
};

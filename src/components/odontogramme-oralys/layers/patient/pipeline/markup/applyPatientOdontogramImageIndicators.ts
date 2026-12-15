import { SvgMarkupTransform } from '@/components/odontogramme-oralys/common/pipeline/runner';
import { OBSERVATION_MEDIUM_COLOR } from '@/components/odontogramme-oralys/odontogram-shell/types';
import { ALL_TEETH } from '@/components/odontogramme-oralys/teeth-utils';
import { ImageIcon } from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const SVG_NS = 'http://www.w3.org/2000/svg';

const INDICATOR_SIZE = 13;
const INDICATOR_OFFSET = INDICATOR_SIZE / 2;

let lucideImageIconTemplate: SVGSVGElement | null = null;
const getLucideImageIconTemplate = (): SVGSVGElement => {
  if (!lucideImageIconTemplate) {
    const markup = renderToStaticMarkup(
      createElement(ImageIcon, {
        size: INDICATOR_SIZE,
        color: OBSERVATION_MEDIUM_COLOR,
        strokeWidth: 2.5,
      }),
    );
    lucideImageIconTemplate = new DOMParser().parseFromString(
      markup,
      'image/svg+xml',
    ).documentElement as unknown as SVGSVGElement;

    for (const path of Array.from(
      lucideImageIconTemplate.querySelectorAll('path'),
    )) {
      path.setAttribute('data-image-indicator-part', 'true');
    }
  }
  return lucideImageIconTemplate;
};

const createImageIcon = (doc: Document, x: number, y: number): SVGGElement => {
  const g = doc.createElementNS(SVG_NS, 'g') as SVGGElement;
  g.setAttribute('data-image-indicator', 'true');
  g.setAttribute('transform', `translate(${x} ${y})`);
  g.setAttribute('pointer-events', 'none');

  const background = doc.createElementNS(SVG_NS, 'rect');
  background.setAttribute('width', String(INDICATOR_SIZE));
  background.setAttribute('height', String(INDICATOR_SIZE));
  background.setAttribute('rx', '3');
  background.setAttribute('fill', 'white');

  const icon = doc.importNode(getLucideImageIconTemplate(), true);

  g.append(background, icon);

  return g;
};

export const applyPatientOdontogramImageIndicators = (
  teethWithImages: number[],
): SvgMarkupTransform => ({
  name: 'applyPatientOdontogramImageIndicators',
  apply: (svg) => {
    const doc = svg.ownerDocument;

    for (const toothIso of teethWithImages) {
      if (!ALL_TEETH.includes(toothIso)) continue;

      const button = svg.querySelector<SVGGElement>(`#b${toothIso}`);
      if (!button || button.hasAttribute('hidden')) continue;

      const rect = button.querySelector<SVGRectElement>(':scope > rect');
      if (!rect) continue;

      const x = parseFloat(rect.getAttribute('x') ?? '0');
      const y = parseFloat(rect.getAttribute('y') ?? '0');
      const width = parseFloat(rect.getAttribute('width') ?? '0');

      const iconX = x + width - INDICATOR_OFFSET;
      const iconY = y - INDICATOR_OFFSET;

      button.appendChild(createImageIcon(doc, iconX, iconY));

      // Clicking the tooth opens its popover listing the images: show a pointer
      button.setAttribute('data-highlighted', 'true');
      svg
        .querySelector<SVGGElement>(`#tooth_${toothIso}`)
        ?.setAttribute('data-highlighted', 'true');
    }
  },
});

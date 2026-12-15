import {
  BUTTON_SELECTOR,
  CROWN_ID,
  MANDIBULAR_SELECTOR,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  ROOT_ID,
  TOOTH_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { MOLARS } from '@/components/odontogramme-oralys/teeth-utils';

export const CLICKABLE_SELECTOR = [
  TOOTH_SELECTOR,
  BUTTON_SELECTOR,
  MAXILLARY_SELECTOR,
  MANDIBULAR_SELECTOR,
  MOUTH_SELECTOR,
].join(', ');

export const parseToothIsoFromElement = (el: Element): number | null => {
  const button = el.closest(BUTTON_SELECTOR);
  if (button) {
    return parseToothIsoFromButton(button);
  }

  const tooth = el.closest(TOOTH_SELECTOR);
  if (tooth) {
    return parseToothIsoFromTooth(tooth);
  }

  if (el.closest(MOUTH_SELECTOR)) return 0;
  if (el.closest(MAXILLARY_SELECTOR)) return 1;
  if (el.closest(MANDIBULAR_SELECTOR)) return 2;

  return null;
};

export const parseToothIsoFromButton = (button: Element): number | null => {
  const m = /^b(\d{2})$/.exec(button.id);
  return m ? parseInt(m[1], 10) : null;
};

export const parseToothIsoFromTooth = (tooth: Element): number | null => {
  const m = /^tooth_(\d+)$/.exec(tooth.id);
  return m ? parseInt(m[1], 10) : null;
};

export const isMolarButton = (button: SVGGElement): boolean => {
  const toothIso = parseToothIsoFromButton(button);
  if (toothIso === null || !MOLARS.includes(toothIso)) return false;

  if (button.hasAttribute('hidden')) return false;

  const strokeRect =
    button.querySelectorAll<SVGRectElement>(':scope > rect')[1];
  return strokeRect?.getAttribute('stroke') === 'none';
};

export const hideRootAndCrown = (tooth: SVGGElement) => {
  for (const layer of Array.from(
    tooth.querySelectorAll<SVGGraphicsElement>(
      `[id^="${CROWN_ID}"], [id^="${ROOT_ID}"]`,
    ),
  )) {
    layer.setAttribute('hidden', 'true');
  }
};

export const setButtonFull = (button: SVGGElement) => {
  button.removeAttribute('hidden');

  const rects = button.querySelectorAll<SVGRectElement>(':scope > rect');
  rects[0]?.setAttribute('fill', 'none');
  rects[0]?.removeAttribute('stroke');

  const strokeRect = rects[1];
  if (strokeRect) {
    strokeRect.setAttribute('fill', 'none');
    strokeRect.removeAttribute('stroke-dasharray');
    strokeRect.removeAttribute('stroke-dashoffset');
  }
};

export const setButtonDashed = (button: SVGGElement) => {
  button.removeAttribute('hidden');

  const rects = button.querySelectorAll<SVGRectElement>(':scope > rect');
  rects[0]?.setAttribute('fill', 'none');

  const strokeRect = rects[1];
  if (strokeRect) {
    strokeRect.setAttribute('fill', 'none');
    strokeRect.setAttribute('stroke-dasharray', '4 2');
    strokeRect.removeAttribute('stroke-dashoffset');
  }
};

export const paintButton = (
  button: SVGGElement,
  fillColor: string,
  strokeColor: string,
) => {
  button.removeAttribute('hidden');

  const rects = button.querySelectorAll<SVGRectElement>(':scope > rect');
  rects[0]?.setAttribute('fill', fillColor);
  rects[1]?.setAttribute('stroke', strokeColor);
  rects[1]?.removeAttribute('stroke-dasharray');
  rects[1]?.removeAttribute('stroke-dashoffset');
};

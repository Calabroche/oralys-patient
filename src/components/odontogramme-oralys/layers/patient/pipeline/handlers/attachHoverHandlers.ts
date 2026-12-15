import {
  BUTTON_SELECTOR,
  MANDIBULAR_SELECTOR,
  MAXILLARY_SELECTOR,
  MOUTH_SELECTOR,
  TOOTH_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { SvgHandler } from '../../../../common/pipeline/runner';

export function coupledHoverTargets(
  svg: SVGSVGElement,
  el: SVGGElement,
): SVGGElement[] {
  const btn = /^b(\d+)$/.exec(el.id);
  if (btn) {
    const iso = parseInt(btn[1], 10);
    const tooth = svg.querySelector<SVGGElement>(`#tooth_${iso}`);
    return tooth ? [el, tooth] : [el];
  }

  const toothMatch = /^tooth_(\d+)$/.exec(el.id);
  if (toothMatch) {
    const iso = parseInt(toothMatch[1], 10);
    const button = svg.querySelector<SVGGElement>(`#b${iso}`);
    return button ? [el, button] : [el];
  }

  return [el];
}

export const attachHoverHandlers: SvgHandler = {
  name: 'attachHoverHandlers',
  apply: (svg) => {
    const targets = Array.from(
      svg.querySelectorAll<SVGGElement>(
        `${TOOTH_SELECTOR}, ${BUTTON_SELECTOR}, ${MAXILLARY_SELECTOR}, ${MANDIBULAR_SELECTOR}, ${MOUTH_SELECTOR}`,
      ),
    );

    const cleanups: Array<() => void> = [];

    for (const el of targets) {
      const onEnter = () => {
        for (const t of coupledHoverTargets(svg, el)) {
          t.setAttribute('data-hovered', 'true');
        }
      };

      const onLeave = () => {
        for (const t of coupledHoverTargets(svg, el)) {
          t.removeAttribute('data-hovered');
        }
      };

      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
        for (const t of coupledHoverTargets(svg, el)) {
          t.removeAttribute('data-hovered');
        }
      });
    }

    return () => cleanups.forEach((fn) => fn());
  },
};

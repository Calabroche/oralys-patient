import { SvgMarkupTransform } from '../runner';

export const normalizeRootSvg: SvgMarkupTransform = {
  name: 'normalizeRootSvg',
  apply: (svg) => {
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  },
};

import {
  PLANNED_DARK_COLOR,
  PLANNED_HOVER_COLOR,
  PLANNED_LIGHT_COLOR,
  NEUTRAL_DARK_COLOR,
  NEUTRAL_LIGHT_COLOR,
  OBSERVATION_DARK_COLOR,
  OBSERVATION_LIGHT_COLOR,
  OVERRIDE_DARK_COLOR,
  OVERRIDE_LIGHT_COLOR,
  OVERRIDE_MEDIUM_COLOR,
  REALIZED_DARK_COLOR,
  REALIZED_HOVER_COLOR,
  REALIZED_LIGHT_COLOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import { SvgMarkupTransform } from '../runner';

export const NEUTRAL_FACE_HATCH_PATTERN_ID = 'neutral-odontogram-face-hatch';
export const NEUTRAL_IMPLANT_HATCH_PATTERN_ID =
  'neutral-odontogram-implant-hatch';

export const REALIZED_FACE_HATCH_PATTERN_ID = 'realized-odontogram-face-hatch';
export const REALIZED_FACE_HATCH_HOVER_PATTERN_ID =
  'realized-odontogram-face-hatch-hover';
export const REALIZED_IMPLANT_HATCH_PATTERN_ID =
  'realized-odontogram-implant-hatch';
export const REALIZED_IMPLANT_HATCH_HOVER_PATTERN_ID =
  'realized-odontogram-implant-hatch-hover';

export const PLANNED_FACE_HATCH_PATTERN_ID = 'planned-odontogram-face-hatch';
export const PLANNED_FACE_HATCH_HOVER_PATTERN_ID =
  'planned-odontogram-face-hatch-hover';
export const PLANNED_IMPLANT_HATCH_PATTERN_ID =
  'planned-odontogram-implant-hatch';
export const PLANNED_IMPLANT_HATCH_HOVER_PATTERN_ID =
  'planned-odontogram-implant-hatch-hover';

export const OBSERVATION_FACE_HATCH_PATTERN_ID =
  'observation-odontogram-face-hatch';

export const OVERRIDE_FACE_HATCH_PATTERN_ID = 'override-odontogram-face-hatch';
export const OVERRIDE_IMPLANT_HATCH_PATTERN_ID =
  'override-odontogram-implant-hatch';

const SVG_NS = 'http://www.w3.org/2000/svg';

const createHatchPattern = (
  svg: SVGSVGElement,
  patternId: string,
  fillColor: string,
  strokeColor: string,
  options?: {
    density?: 'default' | 'medium' | 'tight';
    rotate?: number;
  },
): void => {
  if (svg.querySelector(`#${patternId}`)) return;

  let defs = svg.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'defs');
    svg.insertBefore(defs, svg.firstChild);
  }

  const density = options?.density ?? 'default';
  const { size, strokeWidth } =
    density === 'tight'
      ? { size: 2.5, strokeWidth: 0.8 }
      : density === 'medium'
        ? { size: 3.5, strokeWidth: 1 }
        : { size: 6, strokeWidth: 1.2 };

  const pattern = document.createElementNS(SVG_NS, 'pattern');
  pattern.setAttribute('id', patternId);
  pattern.setAttribute('width', size.toString());
  pattern.setAttribute('height', size.toString());
  pattern.setAttribute('patternUnits', 'userSpaceOnUse');
  pattern.setAttribute('patternTransform', `rotate(${options?.rotate ?? 45})`);

  const bg = document.createElementNS(SVG_NS, 'rect');
  bg.setAttribute('width', size.toString());
  bg.setAttribute('height', size.toString());
  bg.setAttribute('fill', fillColor);

  const line = document.createElementNS(SVG_NS, 'line');
  line.setAttribute('x1', '0');
  line.setAttribute('y1', '0');
  line.setAttribute('x2', '0');
  line.setAttribute('y2', '6');
  line.setAttribute('stroke', strokeColor);
  line.setAttribute('stroke-width', strokeWidth.toString());

  pattern.append(bg, line);
  defs.append(pattern);
};

export const createOdontogramHatchPatterns: SvgMarkupTransform = {
  name: 'createOdontogramHatchPatterns',
  apply: (svg) => {
    // Neutral acts
    createHatchPattern(
      svg,
      NEUTRAL_FACE_HATCH_PATTERN_ID,
      NEUTRAL_LIGHT_COLOR,
      NEUTRAL_DARK_COLOR,
    );
    createHatchPattern(
      svg,
      NEUTRAL_IMPLANT_HATCH_PATTERN_ID,
      NEUTRAL_LIGHT_COLOR,
      NEUTRAL_DARK_COLOR,
      { density: 'medium' as const, rotate: 95 },
    );

    // Prior acts
    createHatchPattern(
      svg,
      REALIZED_FACE_HATCH_PATTERN_ID,
      REALIZED_LIGHT_COLOR,
      REALIZED_DARK_COLOR,
    );
    createHatchPattern(
      svg,
      REALIZED_FACE_HATCH_HOVER_PATTERN_ID,
      REALIZED_HOVER_COLOR,
      REALIZED_DARK_COLOR,
    );
    createHatchPattern(
      svg,
      REALIZED_IMPLANT_HATCH_PATTERN_ID,
      REALIZED_LIGHT_COLOR,
      REALIZED_DARK_COLOR,
      { density: 'medium' as const, rotate: 95 },
    );
    createHatchPattern(
      svg,
      REALIZED_IMPLANT_HATCH_HOVER_PATTERN_ID,
      REALIZED_HOVER_COLOR,
      REALIZED_DARK_COLOR,
      { density: 'medium' as const, rotate: 95 },
    );

    // Current acts
    createHatchPattern(
      svg,
      PLANNED_FACE_HATCH_PATTERN_ID,
      PLANNED_LIGHT_COLOR,
      PLANNED_DARK_COLOR,
    );
    createHatchPattern(
      svg,
      PLANNED_FACE_HATCH_HOVER_PATTERN_ID,
      PLANNED_HOVER_COLOR,
      PLANNED_DARK_COLOR,
    );
    createHatchPattern(
      svg,
      PLANNED_IMPLANT_HATCH_PATTERN_ID,
      PLANNED_LIGHT_COLOR,
      PLANNED_DARK_COLOR,
      { density: 'medium' as const, rotate: 95 },
    );
    createHatchPattern(
      svg,
      PLANNED_IMPLANT_HATCH_HOVER_PATTERN_ID,
      PLANNED_HOVER_COLOR,
      PLANNED_DARK_COLOR,
      { density: 'medium' as const, rotate: 95 },
    );

    // Observations
    createHatchPattern(
      svg,
      OBSERVATION_FACE_HATCH_PATTERN_ID,
      OBSERVATION_LIGHT_COLOR,
      OBSERVATION_DARK_COLOR,
      { density: 'tight' },
    );

    // Overrides
    createHatchPattern(
      svg,
      OVERRIDE_FACE_HATCH_PATTERN_ID,
      OVERRIDE_MEDIUM_COLOR,
      OVERRIDE_DARK_COLOR,
    );
    createHatchPattern(
      svg,
      OVERRIDE_IMPLANT_HATCH_PATTERN_ID,
      OVERRIDE_LIGHT_COLOR,
      OVERRIDE_DARK_COLOR,
      { density: 'medium' as const, rotate: 95 },
    );
  },
};

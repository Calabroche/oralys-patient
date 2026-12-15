import { createOdontogramHatchPatterns } from '@/components/odontogramme-oralys/common/pipeline/markup/createOdontogramHatchPatterns';
import { increaseToothBoundingBoxes } from '@/components/odontogramme-oralys/common/pipeline/markup/increaseToothBoundingBoxes';
import { hideToothLayers } from '../common/pipeline/markup/hideToothLayers';
import { normalizeRootSvg } from '../common/pipeline/markup/normalizeRootSvg';
import type { SvgMarkupTransform } from '../common/pipeline/runner';

export function getBaseMarkupTransforms(): SvgMarkupTransform[] {
  return [
    normalizeRootSvg,
    increaseToothBoundingBoxes,
    hideToothLayers,
    createOdontogramHatchPatterns,
  ];
}

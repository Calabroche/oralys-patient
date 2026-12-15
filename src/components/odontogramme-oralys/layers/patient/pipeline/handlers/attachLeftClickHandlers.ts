import {
  CLICKABLE_SELECTOR,
  parseToothIsoFromElement,
} from '@/components/odontogramme-oralys/odontogram-shell/OdontogramUtils';
import { SvgHandler } from '../../../../common/pipeline/runner';

export type AttachLeftClickHandlersDeps = {
  setItemsPopover: (toothIso: number, event: MouseEvent) => void;
};

export function attachLeftClickHandlers(
  deps: AttachLeftClickHandlersDeps,
): SvgHandler {
  return {
    name: 'attachLeftClickHandlers',
    apply: (svg) => {
      const onClick = async (e: MouseEvent) => {
        if (!(e.target instanceof Element)) return;
        if (e.button !== 0) return;

        e.preventDefault();
        e.stopPropagation();

        const target = e.target.closest(CLICKABLE_SELECTOR);
        if (!target || !svg.contains(target)) return;
        if (target.hasAttribute('hidden')) return;

        const toothIso = parseToothIsoFromElement(target);
        if (toothIso === null) return;

        deps.setItemsPopover(toothIso, e);
      };

      svg.addEventListener('click', onClick);
      return () => svg.removeEventListener('click', onClick);
    },
  };
}

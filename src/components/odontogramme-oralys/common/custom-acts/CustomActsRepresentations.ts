import { CUSTOM_REPRESENTATION_CONFIG } from '@/components/odontogramme-oralys/common/custom-acts/custom-acts';
import {
  CustomActRepresentation,
  CustomActRepresentationConfig,
} from '@/components/odontogramme-oralys/common/custom-acts/types';
import { TOOTH_STATE_ID } from '@/components/odontogramme-oralys/common/pipeline/markup/applyPatientOdontogramOverrides';
import {
  setButtonDashed,
  setButtonFull,
} from '@/components/odontogramme-oralys/odontogram-shell/OdontogramUtils';
import {
  CROWN_SELECTOR,
  FACE_SELECTOR,
  ROOT_SELECTOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';

const toothSetupToDisplayRepresentation = (
  tooth: SVGGElement,
  representationConfig: CustomActRepresentationConfig,
) => {
  const naturalToothRootRule =
    representationConfig.displayRules.naturalTooth.root;
  const naturalToothCrownRule =
    representationConfig.displayRules.naturalTooth.crown;

  if (naturalToothRootRule) {
    const roots = Array.from(
      tooth.querySelectorAll<SVGGraphicsElement>(ROOT_SELECTOR),
    );
    for (const root of roots) {
      if (naturalToothRootRule === 'hidden') {
        root.setAttribute('hidden', 'true');
      } else {
        root.removeAttribute('hidden');
      }
    }
  }
  if (naturalToothCrownRule) {
    const crowns = Array.from(
      tooth.querySelectorAll<SVGGraphicsElement>(CROWN_SELECTOR),
    );
    for (const crown of crowns) {
      if (naturalToothCrownRule === 'hidden') {
        crown.setAttribute('hidden', 'true');
      } else {
        crown.removeAttribute('hidden');
      }
    }
    const faces = Array.from(
      tooth.querySelectorAll<SVGGraphicsElement>(FACE_SELECTOR),
    );
    for (const face of faces) {
      if (naturalToothCrownRule === 'hidden') {
        face.setAttribute('hidden', 'true');
      }
    }
  }

  for (const representationType of representationConfig.displayRules
    .customRepresentationTypesToHide) {
    const representations = Object.values(CUSTOM_REPRESENTATION_CONFIG).filter(
      (r) => r.type === representationType,
    );
    for (const representation of representations) {
      for (const selector of representation.selectors) {
        const element = tooth.querySelector<SVGGraphicsElement>(selector);
        if (element) {
          element.setAttribute('hidden', 'true');
        }
      }
    }
  }
};

export const applyExtractedRepresentation = (
  tooth: SVGGElement,
  button: SVGGElement,
  colors?: {
    fill: string;
    stroke: string;
  },
): SVGGElement | null => {
  const state = tooth.querySelector<SVGGraphicsElement>(
    `[id^="${TOOTH_STATE_ID.removed}"]`,
  );

  if (state) {
    toothSetupToDisplayRepresentation(
      tooth,
      CUSTOM_REPRESENTATION_CONFIG[CustomActRepresentation.Extracted],
    );
    state.removeAttribute('hidden');

    if (colors) {
      state.setAttribute('fill', colors.fill);
      state.setAttribute('stroke', colors.stroke);
    }

    setButtonDashed(button);
  }

  return state;
};

export const applyRootCanalRepresentation = (
  tooth: SVGGElement,
  button: SVGGElement,
  colors?: {
    fill: string;
    stroke: string;
  },
): SVGGElement | null => {
  const state = tooth.querySelector<SVGGraphicsElement>(
    `[id^="${TOOTH_STATE_ID.rootCanal}"]`,
  );
  if (state) {
    toothSetupToDisplayRepresentation(
      tooth,
      CUSTOM_REPRESENTATION_CONFIG[CustomActRepresentation.RootCanal],
    );
    state.removeAttribute('hidden');

    if (colors) {
      state.setAttribute('stroke', colors.stroke);

      const roots = Array.from(
        tooth.querySelectorAll<SVGGraphicsElement>(ROOT_SELECTOR),
      );
      for (const root of roots) {
        if (root) {
          root.setAttribute('fill', colors.fill);
          root.setAttribute('stroke', colors.stroke);
        }
      }
    }

    setButtonFull(button);
  }

  return state;
};

export const applyCrownRepresentation = (
  tooth: SVGGElement,
  button: SVGGElement,
  colors?: {
    fill: string;
    stroke: string;
    hatchPatternId: string;
  },
): SVGGElement | null => {
  const prothesisState = tooth.querySelector<SVGGraphicsElement>(
    `[id^="${TOOTH_STATE_ID.prothesis}"]`,
  );

  if (prothesisState) {
    toothSetupToDisplayRepresentation(
      tooth,
      CUSTOM_REPRESENTATION_CONFIG[CustomActRepresentation.Crown],
    );
    prothesisState.removeAttribute('hidden');

    if (colors) {
      prothesisState.setAttribute('fill', colors.fill);
      prothesisState.setAttribute('stroke', colors.stroke);
    }
  }

  setButtonFull(button);

  return prothesisState;
};

export const applyImplantRepresentation = (
  tooth: SVGGElement,
  button: SVGGElement,
  colors?: {
    stroke: string;
    hatchPatternId: string;
  },
): SVGGElement | null => {
  const implantedState = tooth.querySelector<SVGGraphicsElement>(
    `[id^="${TOOTH_STATE_ID.implanted}"]`,
  );

  if (implantedState) {
    toothSetupToDisplayRepresentation(
      tooth,
      CUSTOM_REPRESENTATION_CONFIG[CustomActRepresentation.Implant],
    );
    implantedState?.removeAttribute('hidden');

    if (colors) {
      implantedState.setAttribute('fill', `url(#${colors.hatchPatternId})`);
      implantedState.setAttribute('stroke', colors.stroke);
    }
  }

  setButtonFull(button);

  return implantedState;
};

export const getRepresentationSelectorsRefusingExtraToothAndFaces =
  (): string[] => {
    const selectors: string[] = [];
    for (const representation of Object.values(CustomActRepresentation)) {
      if (
        !CUSTOM_REPRESENTATION_CONFIG[representation].allowsExtraToothFacesActs
      ) {
        selectors.push(
          ...CUSTOM_REPRESENTATION_CONFIG[representation].selectors,
        );
      }
    }
    return selectors;
  };

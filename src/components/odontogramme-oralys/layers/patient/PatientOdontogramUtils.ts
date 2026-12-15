import {
  CUSTOM_ACTS_REPRESENTATION,
  CUSTOM_REPRESENTATION_CONFIG,
} from '@/components/odontogramme-oralys/common/custom-acts/custom-acts';
import { CustomActRepresentation } from '@/components/odontogramme-oralys/common/custom-acts/types';
import {
  OdontogramActStatus,
  PLANNED_DARK_COLOR,
  PLANNED_LIGHT_COLOR,
  PLANNED_MEDIUM_COLOR,
  REALIZED_DARK_COLOR,
  REALIZED_LIGHT_COLOR,
} from '@/components/odontogramme-oralys/odontogram-shell/types';
import {
  PatientOdontogramToothItemsOutput,
  ToothFace,
} from '@/components/odontogramme-oralys/data-types';

export type ToothActHighlight = {
  fullTooth: boolean;
  faces: Set<ToothFace>;
  representations: CustomActRepresentation[];
  allowHighlightToothAndFaces: boolean;
};

const createEmptyHighlight = (): ToothActHighlight => ({
  fullTooth: false,
  faces: new Set(),
  representations: [],
  allowHighlightToothAndFaces: true,
});

export type HighlightColors = {
  toothFill: string;
  toothStroke: string;
  buttonStroke: string;
};

const getOrCreateHighlight = (
  byTooth: Map<number, ToothActHighlight>,
  toothIso: number,
): ToothActHighlight => {
  const existing = byTooth.get(toothIso);
  if (existing) return existing;

  const highlight = createEmptyHighlight();
  byTooth.set(toothIso, highlight);
  return highlight;
};

const addFacesIfAllowed = (
  highlight: ToothActHighlight,
  faces: ToothFace[],
): void => {
  if (!highlight.allowHighlightToothAndFaces) {
    return;
  }

  if (faces.length === 0) {
    highlight.fullTooth = true;
    return;
  }

  for (const face of faces) {
    highlight.faces.add(face);
  }
};

const shouldReplaceSameTypeRepresentation = (
  current: CustomActRepresentation,
  next: CustomActRepresentation,
): boolean => {
  const currentConfig = CUSTOM_REPRESENTATION_CONFIG[current];
  const nextConfig = CUSTOM_REPRESENTATION_CONFIG[next];

  if (currentConfig.type !== nextConfig.type) {
    return false;
  }

  return nextConfig.priority > currentConfig.priority;
};

const addCustomRepresentation = (
  highlight: ToothActHighlight,
  representation: CustomActRepresentation,
): void => {
  const type = CUSTOM_REPRESENTATION_CONFIG[representation].type;
  const existingIndex = highlight.representations.findIndex(
    (r) => CUSTOM_REPRESENTATION_CONFIG[r].type === type,
  );

  /** add or replace (depending on priority) the custom representation for the given type */
  if (existingIndex === -1) {
    highlight.representations.push(representation);
  } else if (
    shouldReplaceSameTypeRepresentation(
      highlight.representations[existingIndex],
      representation,
    )
  ) {
    highlight.representations[existingIndex] = representation;
  }

  /** check if there is at least one representation that not allows highlighting the tooth and faces */
  highlight.allowHighlightToothAndFaces = highlight.representations.every(
    (representation) =>
      CUSTOM_REPRESENTATION_CONFIG[representation].allowsExtraToothFacesActs,
  );

  if (!highlight.allowHighlightToothAndFaces) {
    highlight.fullTooth = false;
    highlight.faces.clear();
  }
};

export const buildOdontogramActsHighlights = (
  items: PatientOdontogramToothItemsOutput[],
): Map<number, ToothActHighlight> => {
  const byTooth = new Map<number, ToothActHighlight>();

  for (const { toothIso, appointmentItems } of items) {
    for (const { items: apptItems } of appointmentItems) {
      for (const item of apptItems) {
        const highlight = getOrCreateHighlight(byTooth, toothIso);
        const custom = item.code
          ? CUSTOM_ACTS_REPRESENTATION[item.code]
          : undefined;

        if (custom) {
          addCustomRepresentation(highlight, custom);
        } else {
          addFacesIfAllowed(highlight, item.faces);
        }
      }
    }
  }

  return byTooth;
};

export const buildOdontogramObservationsHighlights = (
  items: PatientOdontogramToothItemsOutput[],
): Map<number, ToothActHighlight> => {
  const byTooth = new Map<number, ToothActHighlight>();

  for (const { toothIso, appointmentItems } of items) {
    for (const { items: apptItems } of appointmentItems) {
      for (const item of apptItems) {
        const highlight = getOrCreateHighlight(byTooth, toothIso);
        addFacesIfAllowed(highlight, item.faces);
      }
    }
  }

  return byTooth;
};

export const getHighlightColors = (
  actStatus: OdontogramActStatus,
): HighlightColors => {
  if (actStatus === 'realized') {
    return {
      toothFill: REALIZED_LIGHT_COLOR,
      toothStroke: REALIZED_DARK_COLOR,
      buttonStroke: REALIZED_DARK_COLOR,
    };
  }
  return {
    toothFill: PLANNED_LIGHT_COLOR,
    toothStroke: PLANNED_DARK_COLOR,
    buttonStroke: PLANNED_MEDIUM_COLOR,
  };
};

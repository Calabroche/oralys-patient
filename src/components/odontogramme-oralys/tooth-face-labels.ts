import { ToothAngle, ToothFace } from '@/components/odontogramme-oralys/data-types';
import { TOOTH_ISO_LABELS } from '@/components/odontogramme-oralys/teeth-utils';

export const FACE_OBS_SUFFIX: Partial<Record<ToothFace, string>> = {
  [ToothFace.Mesiale]: 'm',
  [ToothFace.Distale]: 'd',
  [ToothFace.Vestibulaire]: 'v',
  /** we have the same svg node for palatin and lingual */
  [ToothFace.Linguale]: 'l',
  [ToothFace.Palatin]: 'l',
  /** we have the same svg node for occlusale and incisal */
  [ToothFace.Occlusale]: 'o',
  [ToothFace.Incisal]: 'o',
};

export const FACE_LETTER: Partial<Record<ToothFace, string>> = {
  [ToothFace.Mesiale]: 'm',
  [ToothFace.Distale]: 'd',
  [ToothFace.Vestibulaire]: 'v',
  [ToothFace.Linguale]: 'l',
  [ToothFace.Palatin]: 'p',
  [ToothFace.Occlusale]: 'o',
  [ToothFace.Incisal]: 'i',
};

const ANGLE_LETTER: Record<ToothAngle, string> = {
  [ToothAngle.MesioIncisal]: 'mi',
  [ToothAngle.DistoIncisal]: 'di',
};

export const shouldFaceHatch = (face: ToothFace): boolean => {
  return face === ToothFace.Linguale || face === ToothFace.Palatin;
};

export const formatToothIsoLabel = (toothIso: number): string => {
  return TOOTH_ISO_LABELS[toothIso] ?? String(toothIso);
};

export function formatToothZoneLabel(
  toothIso: number,
  faces?: ToothFace[],
  angles?: ToothAngle[],
): string {
  const toothIsoLabel = formatToothIsoLabel(toothIso);
  const faceLetters =
    faces
      ?.map((face) => FACE_LETTER[face])
      .filter(Boolean)
      .join('') ?? '';
  const angleLetters =
    angles
      ?.map((angle) => ANGLE_LETTER[angle])
      .filter(Boolean)
      .join('') ?? '';
  const zoneLetters = `${faceLetters}${angleLetters}`;

  return zoneLetters ? `${toothIsoLabel}${zoneLetters}` : toothIsoLabel;
}

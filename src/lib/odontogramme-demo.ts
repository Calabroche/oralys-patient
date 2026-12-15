// Données fictives de l'odontogramme de Claire, au format renvoyé par l'API Oralys
// (PatientOdontogramToothItemsOutput) pour que le moteur copié depuis Oralys V8 tourne tel quel.
import {
  PatientOdontogramItemType,
  ToothFace,
  type PatientOdontogramToothItemsOutput,
} from "@/components/odontogramme-oralys/data-types";

// Dentition permanente complète (32 dents), comme la structure par défaut d'Oralys.
export const STRUCTURE_ADULTE = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
];

export const RDV_POSE_ID = "pose";
export const RDV_EXTRACTION_ID = "extraction-46";
export const RDV_IMPLANT_ID = "implant-46";

// Actes déjà faits (bleu dans Oralys)
export const actesRealises: PatientOdontogramToothItemsOutput[] = [
  {
    toothIso: 26,
    appointmentItems: [
      {
        appointmentId: "rdv-12-nov",
        date: "2026-11-12",
        items: [{ id: "a1", code: "HMFC004", label: "Soin de carie, face du dessus", faces: [ToothFace.Occlusale], type: PatientOdontogramItemType.Act }],
      },
    ],
  },
  {
    toothIso: 47,
    appointmentItems: [
      {
        appointmentId: "rdv-2023",
        date: "2023-03-08",
        items: [{ id: "a2", code: "HBLD015", label: "Couronne", faces: [], type: PatientOdontogramItemType.Act }],
      },
    ],
  },
  {
    toothIso: 16,
    appointmentItems: [
      {
        appointmentId: "rdv-2022",
        date: "2022-06-20",
        items: [{ id: "a3", code: "HBFD033", label: "Dévitalisation", faces: [], type: PatientOdontogramItemType.Act }],
      },
    ],
  },
];

// Actes prévus au plan de traitement (rose dans Oralys) : la couronne de la 36 du devis
export const actesPrevus: PatientOdontogramToothItemsOutput[] = [
  {
    toothIso: 36,
    appointmentItems: [
      {
        appointmentId: RDV_POSE_ID,
        date: null,
        items: [{ id: "p1", code: "HBLD350", label: "Couronne (devis du 2 déc.)", faces: [], type: PatientOdontogramItemType.Act }],
      },
    ],
  },
  // Second plan : extraction de la 46 puis implant (dessinés par Oralys : dent retirée, implant)
  {
    toothIso: 46,
    appointmentItems: [
      {
        appointmentId: RDV_EXTRACTION_ID,
        date: null,
        items: [{ id: "p2", code: "HBGD036", label: "Extraction", faces: [], type: PatientOdontogramItemType.Act }],
      },
      {
        appointmentId: RDV_IMPLANT_ID,
        date: null,
        items: [
          { id: "p3", code: "LBLD015", label: "Implant", faces: [], type: PatientOdontogramItemType.Act },
          { id: "p4", label: "Couronne sur implant", faces: [], type: PatientOdontogramItemType.Act },
        ],
      },
    ],
  },
];

// Dents qui ont une radio dans le dossier (petite icône image dans Oralys)
export const dentsAvecRadio = [36, 26, 46];

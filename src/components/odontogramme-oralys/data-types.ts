// Types repris de apps/oralys-front/src/generated/graphql.ts (Oralys V8), sans Apollo.

export enum PatientOdontogramOverrideType {
  Agenesis = 'Agenesis',
  Bridge = 'Bridge',
  Crown = 'Crown',
  Extracted = 'Extracted',
  Filling = 'Filling',
  FixedCrown = 'FixedCrown',
  Implant = 'Implant',
  InlayOnlay = 'InlayOnlay',
  RemovableDenture = 'RemovableDenture',
  RootCanal = 'RootCanal',
  Unerupted = 'Unerupted'
}

export enum PatientOdontogramItemType {
  Act = 'Act',
  Observation = 'Observation',
  Override = 'Override'
}

export enum ToothAngle {
  DistoIncisal = 'DistoIncisal',
  MesioIncisal = 'MesioIncisal'
}

export enum ToothFace {
  Distale = 'Distale',
  Incisal = 'Incisal',
  Linguale = 'Linguale',
  Mesiale = 'Mesiale',
  Occlusale = 'Occlusale',
  Palatin = 'Palatin',
  Vestibulaire = 'Vestibulaire'
}

export type PatientOdontogramItemOutput = {
  angles?: ToothAngle[] | null;
  code?: string | null;
  details?: string | null;
  faces: ToothFace[];
  id: string;
  label: string;
  quadrant?: number | null;
  sextant?: number | null;
  type: PatientOdontogramItemType;
};

export type PatientOdontogramAppointmentItemsOutput = {
  appointmentId?: string | null;
  date?: string | null;
  items: PatientOdontogramItemOutput[];
};

export type PatientOdontogramToothItemsOutput = {
  appointmentItems: PatientOdontogramAppointmentItemsOutput[];
  toothIso: number;
};

export type PatientOdontogramOverrideOutput = {
  createdAt: string;
  faces?: ToothFace[] | null;
  id: string;
  toothIso: number;
  type: PatientOdontogramOverrideType;
};

export enum CustomActRepresentation {
  Extracted = 'Extracted',
  Crown = 'Crown',
  Implant = 'Implant',
  RootCanal = 'RootCanal',
}

export type CustomActRepresentationType = 'Root' | 'Crown';

export type CustomActRepresentationConfig = {
  allowsExtraToothFacesActs: boolean;
  selectors: string[];
  type: CustomActRepresentationType;
  /** priority within the same type */
  priority: number;
  displayRules: {
    naturalTooth: {
      crown?: 'visible' | 'hidden';
      root?: 'visible' | 'hidden';
    };
    customRepresentationTypesToHide: CustomActRepresentationType[];
  };
};

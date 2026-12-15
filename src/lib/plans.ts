// Plans de traitement au format du module Devis d'Oralys Soins : un plan contient plusieurs devis
// (les alternatives du praticien), chaque devis est découpé en rendez-vous qui portent des actes
// (dent, code CCAM, honoraires, part AMO, panier). C'est ce que le cabinet saisit dans Soins.
import { devis, devisImplant, propositionsImplant } from "@/lib/data";

export type Panier = "RACO" | "Maîtrisé" | "Libre" | "Soin" | "Hors nomenclature";
export type TypeRdv = "Prothèse" | "Chirurgie" | "Implantologie";

export type ActeDevis = { dent: number; code?: string; libelle: string; honoraires: number; amo: number; panier: Panier };
export type RdvDevis = { numero: number; type: TypeRdv; duree: number; titre: string; actes: ActeDevis[]; delaiAvant?: string };
export type DevisSoins = { id: string; numero: string; libelle: string; detail?: string; panier: Panier; rdvs: RdvDevis[] };
export type PlanSoins = { id: string; nom: string; praticien: string; date: string; devis: DevisSoins[] };

const PANIER_DEVIS = { "100 % Santé": "RACO", "Tarif maîtrisé": "Maîtrisé", "Tarif libre": "Libre" } as const;
const CODE_COURONNE: Record<string, string> = { metal: "HBLD038", ceramo: "HBLD491", zircone: "HBLD403" };

export const panierLong: Record<Panier, string> = {
  RACO: "100 % Santé, reste à charge zéro",
  Maîtrisé: "Tarif maîtrisé, prix plafonné",
  Libre: "Tarif libre",
  Soin: "Soin remboursé par la Sécu",
  "Hors nomenclature": "Non remboursé par la Sécu",
};

export const planCouronne36: PlanSoins = {
  id: "couronne-36",
  nom: "Plan de traitement 1",
  praticien: "Dr Moreau",
  date: "2 déc. 2026",
  devis: devis.options.map((o, i) => ({
    id: o.id,
    numero: `Devis-LAMBERT-261202-${i + 1}`,
    libelle: o.libelle,
    panier: PANIER_DEVIS[o.panier],
    rdvs: [
      {
        numero: 1,
        type: "Prothèse",
        duree: 60,
        titre: "Préparation de la dent et empreinte",
        actes: [{ dent: 36, code: CODE_COURONNE[o.id], libelle: `Couronne ${o.libelle.toLowerCase()}`, honoraires: o.prix, amo: o.assuranceMaladie, panier: PANIER_DEVIS[o.panier] }],
      },
      {
        numero: 2,
        type: "Prothèse",
        duree: 45,
        titre: "Pose de la couronne",
        delaiAvant: "2 semaines",
        actes: [{ dent: 36, libelle: "Scellement de la couronne, compris", honoraires: 0, amo: 0, panier: PANIER_DEVIS[o.panier] }],
      },
    ],
  })),
};

export function planImplant46(): PlanSoins {
  const [extraction, implant] = devisImplant.lignes;
  return {
    id: "implant-46",
    nom: "Plan de traitement 2",
    praticien: devisImplant.praticien,
    date: "2 déc. 2026",
    devis: propositionsImplant.map((p, i) => ({
      id: p.id,
      numero: `Devis-LAMBERT-261202-${i + 4}`,
      libelle: p.libelle,
      detail: p.detail,
      panier: "Libre",
      rdvs: [
        { numero: 1, type: "Chirurgie", duree: 30, titre: "Extraction de la 46", actes: [{ dent: 46, code: extraction.code, libelle: "Extraction de la dent", honoraires: extraction.prix, amo: extraction.assuranceMaladie, panier: "Soin" }] },
        { numero: 2, type: "Implantologie", duree: 60, titre: "Pose de l'implant", delaiAvant: "2 à 3 mois", actes: [{ dent: 46, code: implant.code, libelle: "Pose de l'implant", honoraires: implant.prix, amo: 0, panier: "Hors nomenclature" }] },
        {
          numero: 3,
          type: "Prothèse",
          duree: 45,
          titre: "Pose de la couronne sur implant",
          delaiAvant: "3 mois",
          actes: [{ dent: 46, code: "HBLD724", libelle: p.id === "zircone" ? "Pilier et couronne zircone sur implant" : "Pilier et couronne céramo-métallique sur implant", honoraires: p.prixCouronne, amo: 64.5, panier: "Libre" }],
        },
      ],
    })),
  };
}


export function totaux(d: DevisSoins) {
  const actes = d.rdvs.flatMap((r) => r.actes);
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const honoraires = r2(actes.reduce((t, a) => t + a.honoraires, 0));
  const amo = r2(actes.reduce((t, a) => t + a.amo, 0));
  return { honoraires, amo, rac: r2(honoraires - amo), nbActes: actes.filter((a) => a.honoraires > 0).length };
}

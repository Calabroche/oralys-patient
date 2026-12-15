// Données fictives de la démo (aucune donnée patient réelle).

export const patient = {
  prenom: "Claire",
  nom: "Lambert",
  initiales: "CL",
  email: "claire.lambert@mail.fr",
  telephoneMasque: "06 •• •• •• 42",
};

export const proches = [
  { id: "moi", label: "Moi" },
  { id: "leo", label: "Léo, mon fils" },
] as const;

export type CabinetId = "oralpes" | "lefevre";

export const cabinets: Record<
  CabinetId,
  { id: CabinetId; nom: string; sousTitre: string; adresse: string; praticien: string; initiales: string }
> = {
  oralpes: {
    id: "oralpes",
    nom: "Oralpes",
    sousTitre: "Dr Moreau · dentiste traitant",
    adresse: "12 rue des Alpes, Grenoble",
    praticien: "Dr Moreau",
    initiales: "OR",
  },
  lefevre: {
    id: "lefevre",
    nom: "Dr Lefèvre",
    sousTitre: "Orthodontiste · adressée par Dr Moreau",
    adresse: "4 place Grenette, Grenoble",
    praticien: "Dr Lefèvre",
    initiales: "LE",
  },
};

export type OptionDevis = {
  id: string;
  panier: "100 % Santé" | "Tarif maîtrisé" | "Tarif libre";
  libelle: string;
  prix: number;
  assuranceMaladie: number;
  mutuelle: number; // montant réel, connu une fois la réponse de la mutuelle déposée
  mutuelleMin: number; // fourchette affichée tant que la mutuelle n'a pas répondu
  mutuelleMax: number;
};

export const devis = {
  id: "couronne-36",
  titre: "Couronne, dent 36",
  praticien: "Dr Moreau",
  cabinet: "oralpes" as CabinetId,
  dateConsultation: "2 déc.",
  echeance: "31 déc.",
  options: [
    { id: "metal", panier: "100 % Santé", libelle: "Couronne métallique", prix: 290, assuranceMaladie: 72, mutuelle: 218, mutuelleMin: 218, mutuelleMax: 218 },
    { id: "ceramo", panier: "Tarif maîtrisé", libelle: "Céramo-métallique", prix: 440, assuranceMaladie: 72, mutuelle: 278, mutuelleMin: 240, mutuelleMax: 300 },
    { id: "zircone", panier: "Tarif libre", libelle: "Zircone, rendu naturel", prix: 650, assuranceMaladie: 72, mutuelle: 198, mutuelleMin: 150, mutuelleMax: 260 },
  ] satisfies OptionDevis[],
};

export function resteACharge(o: OptionDevis) {
  return o.prix - o.assuranceMaladie - o.mutuelle;
}

// L'Assurance maladie est connue tout de suite (carte Vitale). La mutuelle, non :
// tant qu'elle n'a pas répondu, on affiche une fourchette de reste à charge.
export function fourchette(o: OptionDevis, mutuelleConnue: boolean) {
  if (mutuelleConnue || o.mutuelleMin === o.mutuelleMax) {
    const r = resteACharge(o);
    return { min: r, max: r, exact: true };
  }
  return { min: o.prix - o.assuranceMaladie - o.mutuelleMax, max: o.prix - o.assuranceMaladie - o.mutuelleMin, exact: false };
}

export function texteFourchette(f: { min: number; max: number; exact: boolean }) {
  return f.exact ? euros(f.min) : `${f.min} à ${euros(f.max)}`;
}

export const euros = (n: number) =>
  `${n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;

// Odontogramme (numérotation FDI) : dents concernées par le plan de traitement.
export const arcadeHaut = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
export const arcadeBas = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
export const dentsPlan: Record<number, { acte: string; etat: "a_faire" | "fait" }> = {
  36: { acte: "Couronne", etat: "a_faire" },
  26: { acte: "Soin carie, 12 nov.", etat: "fait" },
};

// Montants d'acompte qu'un cabinet peut choisir dans ses réglages.
export const choixAcompte = [0, 50, 100, 200];

export const documents = [
  { id: "devis", cabinet: "oralpes" as CabinetId, titre: "Devis couronne, dent 36", detail: "À valider avant le 31 déc.", type: "devis" },
  { id: "ordo", cabinet: "oralpes" as CabinetId, titre: "Ordonnance", detail: "2 déc. · Dr Moreau", type: "pdf" },
  { id: "pano", cabinet: "oralpes" as CabinetId, titre: "Radio panoramique", detail: "2 déc.", type: "image" },
  { id: "radio-ortho", cabinet: "lefevre" as CabinetId, titre: "Radio partagée", detail: "Partagée par Dr Moreau via Oralink", type: "image" },
];

// Créneaux pour planifier la pose après la signature (délai de réflexion : à partir du 16 déc.)
export const joursPose = [
  { id: "16", court: "mar.", num: 16, long: "mar. 16 déc." },
  { id: "17", court: "mer.", num: 17, long: "mer. 17 déc." },
  { id: "18", court: "jeu.", num: 18, long: "jeu. 18 déc." },
  { id: "19", court: "ven.", num: 19, long: "ven. 19 déc." },
];
export const heuresPose = ["9:00", "10:30", "14:00"];

// Prise de RDV nouveau patient (page publique du cabinet)
export const joursNouveau = [
  { id: "8", court: "lun.", num: 8, long: "lun. 8 déc.", complet: false },
  { id: "9", court: "mar.", num: 9, long: "mar. 9 déc.", complet: false },
  { id: "10", court: "mer.", num: 10, long: "mer. 10 déc.", complet: false },
  { id: "11", court: "jeu.", num: 11, long: "jeu. 11 déc.", complet: true },
  { id: "12", court: "ven.", num: 12, long: "ven. 12 déc.", complet: false },
];
export const heuresNouveau = [
  { h: "8:30", libre: true },
  { h: "9:15", libre: true },
  { h: "10:45", libre: true },
  { h: "11:30", libre: true },
  { h: "14:00", libre: true },
  { h: "15:30", libre: true },
  { h: "16:15", libre: false },
  { h: "17:15", libre: true },
];

export const motifsNouveauPatient = [
  { id: "urgence", titre: "J'ai mal, c'est urgent", detail: "Créneaux réservés chaque jour", duree: "20 min", urgent: true },
  { id: "premiere", titre: "Première consultation", detail: "Bilan et plan de traitement", duree: "45 min", urgent: false },
  { id: "controle", titre: "Contrôle ou détartrage", detail: "30 min", duree: "30 min", urgent: false },
];

// 4e voie : motifs et questions paramétrés par le dentiste
export const motifsEcrire = [
  { id: "mal", titre: "J'ai mal", detail: "Douleur, gonflement, dent cassée", urgent: true },
  { id: "question", titre: "Une question sur mon traitement", detail: "Couronne, ordonnance, consignes", urgent: false },
  { id: "rdv", titre: "Prendre un rendez-vous", detail: "Contrôle, détartrage", urgent: false },
  { id: "autre", titre: "Autre demande", detail: "Administratif, facture, mutuelle", urgent: false },
];

export const motifsHesitation = ["Le prix", "J'attends ma mutuelle", "Besoin de réfléchir", "Je veux un autre avis", "Autre"];

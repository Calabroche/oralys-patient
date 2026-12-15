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

// ---------- Carte Vitale et mutuelle (renseignées dans Mon profil) ----------

// Base de remboursement de la Sécurité sociale (BR) d'une couronne : 120 €.
// L'Assurance maladie rembourse 60 % de la BR en prothèse (72 €), 70 % en soins courants.
export const BR_COURONNE = 120;
export const carteVitale = {
  titulaire: "Claire Lambert",
  numero: "2 84 07 38 185 042 ••",
  regime: "Régime général",
  caisse: "CPAM de l'Isère",
  miseAJour: "lue au cabinet le 2 déc.",
  taux: [
    { acte: "Soins (carie, détartrage, dévitalisation)", taux: 70 },
    { acte: "Prothèses (couronne, bridge)", taux: 60 },
    { acte: "Radios", taux: 70 },
  ],
};

export type ContratMutuelle = { organisme: string; formule: string; niveau: number; adherent?: string };
export const organismesMutuelle = ["Harmonie Mutuelle", "MGEN", "Malakoff Humanis", "AXA", "Alan", "Autre mutuelle"];
// Niveau de garantie en prothèse dentaire, exprimé en % de la BR (Sécu comprise), comme sur les tableaux de garanties
export const formulesMutuelle = [
  { id: "essentiel", libelle: "Essentiel", niveau: 125, detail: "125 % de la BR" },
  { id: "confort", libelle: "Confort", niveau: 200, detail: "200 % de la BR" },
  { id: "renfort", libelle: "Renfort", niveau: 300, detail: "300 % de la BR" },
  { id: "premium", libelle: "Premium", niveau: 400, detail: "400 % de la BR" },
];

// Ce que la mutuelle rembourse sur une option, d'après le niveau du contrat.
// 100 % Santé : la mutuelle complète toujours jusqu'au prix (reste à charge 0 €).
export function mutuelleSelonContrat(o: OptionDevis, c: ContratMutuelle) {
  if (o.panier === "100 % Santé") return o.prix - o.assuranceMaladie;
  return Math.max(0, Math.min(o.prix - o.assuranceMaladie, Math.round((c.niveau / 100) * BR_COURONNE) - o.assuranceMaladie));
}

export function resteACharge(o: OptionDevis) {
  return o.prix - o.assuranceMaladie - o.mutuelle;
}

// L'Assurance maladie est connue tout de suite (carte Vitale). La mutuelle, non :
// tant qu'elle n'a pas répondu, on affiche une fourchette de reste à charge.
// Avec un contrat renseigné dans le profil, on calcule le montant au lieu d'afficher une fourchette.
export function fourchette(o: OptionDevis, mutuelleConnue: boolean, contrat?: ContratMutuelle | null) {
  if (mutuelleConnue || o.mutuelleMin === o.mutuelleMax) {
    const r = resteACharge(o);
    return { min: r, max: r, exact: true };
  }
  if (contrat) {
    const r = o.prix - o.assuranceMaladie - mutuelleSelonContrat(o, contrat);
    return { min: r, max: r, exact: true };
  }
  return { min: o.prix - o.assuranceMaladie - o.mutuelleMax, max: o.prix - o.assuranceMaladie - o.mutuelleMin, exact: false };
}

export function texteFourchette(f: { min: number; max: number; exact: boolean }) {
  return f.exact ? euros(f.min) : `${f.min} à ${euros(f.max)}`;
}

export const euros = (n: number) =>
  `${n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} €`;

// Montants d'acompte qu'un cabinet peut choisir dans ses réglages.
export const choixAcompte = [0, 50, 100, 200];

// Documents du patient, tous cabinets reliés confondus (du plus récent au plus ancien).
// type : affichage (devis = page dans l'app, pdf = téléchargement, image = visionneuse)
// categorie : filtre de la page Mes documents
export type CategorieDocument = "devis" | "ordonnance" | "radio" | "facture" | "compte-rendu";
export const documents: {
  id: string;
  cabinet: CabinetId;
  titre: string;
  detail: string;
  date: string;
  type: "devis" | "pdf" | "image";
  categorie: CategorieDocument;
  href?: string;
}[] = [
  { id: "devis-implant", cabinet: "oralpes", titre: "Devis extraction et implant, dent 46", detail: "À valider avant le 31 janv.", date: "2 déc. 2026", type: "devis", categorie: "devis", href: "/devis/implant-46" },
  { id: "devis", cabinet: "oralpes", titre: "Devis couronne, dent 36", detail: "À valider avant le 31 déc.", date: "2 déc. 2026", type: "devis", categorie: "devis", href: "/devis/couronne-36" },
  { id: "ordo", cabinet: "oralpes", titre: "Ordonnance", detail: "Bain de bouche, antalgique · Dr Moreau", date: "2 déc. 2026", type: "pdf", categorie: "ordonnance" },
  { id: "pano", cabinet: "oralpes", titre: "Radio panoramique", detail: "Dr Moreau", date: "2 déc. 2026", type: "image", categorie: "radio" },
  { id: "facture-consult", cabinet: "oralpes", titre: "Facture consultation", detail: "30 € · réglé, télétransmis à la Sécu", date: "2 déc. 2026", type: "pdf", categorie: "facture" },
  { id: "radio-ortho", cabinet: "lefevre", titre: "Radio partagée", detail: "Partagée par Dr Moreau via Oralink", date: "28 nov. 2026", type: "image", categorie: "radio" },
  { id: "facture-carie", cabinet: "oralpes", titre: "Facture soin de carie, dent 26", detail: "48,72 € · réglé", date: "12 nov. 2026", type: "pdf", categorie: "facture" },
  { id: "cr-carie", cabinet: "oralpes", titre: "Compte rendu de soin, dent 26", detail: "Composite 2 faces · Dr Moreau", date: "12 nov. 2026", type: "pdf", categorie: "compte-rendu" },
  { id: "ordo-2023", cabinet: "oralpes", titre: "Ordonnance", detail: "Antalgique après couronne 47", date: "8 mars 2023", type: "pdf", categorie: "ordonnance" },
  { id: "devis-2023", cabinet: "oralpes", titre: "Devis couronne, dent 47", detail: "Signé · 520 €", date: "1 févr. 2023", type: "pdf", categorie: "devis" },
];
export const categoriesDocuments: { id: CategorieDocument; label: string }[] = [
  { id: "devis", label: "Devis" },
  { id: "ordonnance", label: "Ordonnances" },
  { id: "radio", label: "Radios" },
  { id: "facture", label: "Factures" },
  { id: "compte-rendu", label: "Comptes rendus" },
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

// ---------- Second plan : extraction puis implant, dent 46 ----------
// La 46 est fracturée sous la gencive : elle ne peut pas être gardée (pas de couronne possible).
// Montants fictifs mais vraisemblables. L'implant n'est pas remboursé par l'Assurance maladie :
// seule la mutuelle peut verser un forfait, selon le contrat.
export type LigneImplant = {
  id: string;
  libelle: string;
  code?: string;
  prix: number;
  assuranceMaladie: number;
  mutuelle: (c: ContratMutuelle) => number;
  mutuelleMin: number;
  mutuelleMax: number;
};
const FORFAIT_IMPLANT: Record<number, number> = { 125: 0, 200: 300, 300: 500, 400: 800 };
const BR_COURONNE_IMPLANT = 107.5;
export const devisImplant = {
  id: "implant-46",
  titre: "Extraction et implant, dent 46",
  dent: 46,
  praticien: "Dr Moreau",
  dateConsultation: "2 déc.",
  echeance: "31 janv.",
  pourquoi:
    "La 46 est fracturée sous la gencive, elle ne peut pas être gardée. On l'enlève, la gencive cicatrise, puis un implant (une racine en titane) vient porter une nouvelle couronne.",
  lignes: [
    {
      id: "extraction",
      libelle: "Extraction de la dent",
      code: "HBGD036",
      prix: 33.44,
      assuranceMaladie: 23.41,
      mutuelle: () => 10.03,
      mutuelleMin: 10.03,
      mutuelleMax: 10.03,
    },
    {
      id: "implant",
      libelle: "Pose de l'implant",
      code: "LBLD015",
      prix: 1200,
      assuranceMaladie: 0,
      mutuelle: (c: ContratMutuelle) => FORFAIT_IMPLANT[c.niveau] ?? 0,
      mutuelleMin: 0,
      mutuelleMax: 800,
    },
    {
      id: "couronne-implant",
      libelle: "Pilier et couronne sur implant",
      prix: 900,
      assuranceMaladie: 64.5,
      mutuelle: (c: ContratMutuelle) => Math.max(0, Math.min(900 - 64.5, Math.round((c.niveau / 100) * BR_COURONNE_IMPLANT * 100) / 100 - 64.5)),
      mutuelleMin: 69.88,
      mutuelleMax: 365.5,
    },
  ] satisfies LigneImplant[],
  etapes: [
    { id: "consult", titre: "Consultation et devis", detail: "2 déc. · radio panoramique" },
    { id: "extraction", titre: "Extraction de la 46", detail: "30 min · anesthésie locale" },
    { id: "cicatrisation", titre: "Cicatrisation de la gencive", detail: "2 à 3 mois" },
    { id: "implant", titre: "Pose de l'implant", detail: "1 h · anesthésie locale" },
    { id: "osteo", titre: "L'implant se soude à l'os", detail: "3 mois" },
    { id: "couronne", titre: "Pose de la couronne sur implant", detail: "2 rendez-vous" },
  ],
};

// Un même plan de traitement peut avoir plusieurs propositions de devis (comme dans Oralys Soins).
// Pour la 46 : la couronne posée sur l'implant change (céramo-métallique ou zircone).
export const propositionsImplant = [
  { id: "standard", libelle: "Couronne céramo-métallique sur implant", panier: "Tarif libre", prixCouronne: 900, detail: "Solide, teinte proche de la dent" },
  { id: "zircone", libelle: "Couronne zircone sur implant", panier: "Tarif libre", prixCouronne: 1150, detail: "Rendu le plus naturel, sans métal" },
] as const;
export type PropositionImplantId = (typeof propositionsImplant)[number]["id"];

// Montants du devis implant : exacts avec un contrat de mutuelle, sinon fourchette (min/max)
export function calculImplant(contrat: ContratMutuelle | null, propositionId: PropositionImplantId = "standard") {
  const prop = propositionsImplant.find((p) => p.id === propositionId) ?? propositionsImplant[0];
  const lignesProposition = devisImplant.lignes.map((l) =>
    l.id === "couronne-implant"
      ? {
          ...l,
          libelle: prop.id === "zircone" ? "Pilier et couronne zircone sur implant" : l.libelle,
          prix: prop.prixCouronne,
          mutuelle: (c: ContratMutuelle) => Math.max(0, Math.min(prop.prixCouronne - 64.5, Math.round((c.niveau / 100) * BR_COURONNE_IMPLANT * 100) / 100 - 64.5)),
        }
      : l,
  );
  const lignes = lignesProposition.map((l) => {
    const mMin = contrat ? l.mutuelle(contrat) : l.mutuelleMin;
    const mMax = contrat ? l.mutuelle(contrat) : l.mutuelleMax;
    const r2 = (n: number) => Math.max(0, Math.round(n * 100) / 100);
    return { ...l, mMin, mMax, resteMin: r2(l.prix - l.assuranceMaladie - mMax), resteMax: r2(l.prix - l.assuranceMaladie - mMin) };
  });
  const somme = (k: "prix" | "assuranceMaladie" | "mMin" | "mMax" | "resteMin" | "resteMax") =>
    Math.round(lignes.reduce((t, l) => t + l[k], 0) * 100) / 100;
  return {
    lignes,
    prix: somme("prix"),
    assuranceMaladie: somme("assuranceMaladie"),
    reste: { min: somme("resteMin"), max: somme("resteMax"), exact: !!contrat },
  };
}

// ---------- Annuaire fictif pour la recherche de praticien (accueil) ----------
export const annuaire = [
  { id: "oralpes", nom: "Dr Moreau", specialite: "Chirurgien-dentiste", soins: "couronne implant détartrage soin carie urgence", lieu: "Grenoble", adresse: "12 rue des Alpes, Grenoble", dispo: "jeu. 18 déc.", cabinet: "oralpes" as CabinetId | null },
  { id: "lefevre", nom: "Dr Lefèvre", specialite: "Orthodontiste", soins: "orthodontie appareil aligneurs enfant", lieu: "Grenoble", adresse: "4 place Grenette, Grenoble", dispo: "lun. 22 déc.", cabinet: "lefevre" as CabinetId | null },
  { id: "garnier", nom: "Dr Garnier", specialite: "Parodontiste", soins: "gencive déchaussement surfaçage implant", lieu: "Meylan", adresse: "8 av. du Granier, Meylan", dispo: "mar. 16 déc.", cabinet: null },
  { id: "benali", nom: "Dr Benali", specialite: "Chirurgien oral", soins: "extraction dent de sagesse implant chirurgie", lieu: "Grenoble", adresse: "21 cours Jean Jaurès, Grenoble", dispo: "ven. 19 déc.", cabinet: null },
  { id: "rossi", nom: "Dr Rossi", specialite: "Chirurgien-dentiste pédiatrique", soins: "enfant carie scellement contrôle", lieu: "Échirolles", adresse: "3 rue Mozart, Échirolles", dispo: "mer. 17 déc.", cabinet: null },
  { id: "grenette", nom: "Centre dentaire Grenette", specialite: "Centre dentaire", soins: "urgence détartrage couronne blanchiment", lieu: "Grenoble", adresse: "15 place Grenette, Grenoble", dispo: "aujourd'hui 17:30", cabinet: null },
];
export const suggestionsRecherche = ["Chirurgien-dentiste", "Urgence dentaire", "Orthodontiste", "Implant", "Détartrage"];

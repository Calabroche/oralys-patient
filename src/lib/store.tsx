"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { devis, fourchette, type CabinetId, type ContratMutuelle, type PropositionImplantId } from "./data";

export type DevisStatut = "a_valider" | "en_discussion" | "signe" | "refuse";

export type Message = {
  id: string;
  // Conversation à laquelle appartient le message (voir lib/echanges.ts). Absent = devis couronne 36.
  fil?: string;
  de: "patient" | "cabinet";
  texte: string;
  heure: string;
  proposition?: {
    titre: string;
    detail: string;
    statut: "proposee" | "acceptee" | "autre";
    rdv?: { titre: string; date: string; heure: string; praticien: string; duree: string };
  };
};

export type Demande = {
  id: string;
  motifId: string;
  motif: string;
  resume: { label: string; valeur: string }[];
  envoyeeLe: string;
  cabinet?: CabinetId; // cabinet choisi (« Chez qui ? »), Oralpes par défaut
};

export type Rdv = {
  id: string;
  cabinet: CabinetId;
  titre: string;
  date: string;
  heure: string;
  praticien: string;
  duree: string;
  aConfirmer?: boolean; // en attente du versement de l'acompte
};

export type QuestionDevis = {
  id: string;
  texte: string;
  heure: string;
  reponse?: { texte: string; heure: string };
};

export type DemoState = {
  active: boolean;
  profil: string;
  devisStatut: DevisStatut;
  optionId: string;
  mutuelleDeposee: boolean;
  // Contrat de mutuelle renseigné dans Mon profil (null = pas encore renseigné)
  mutuelle: ContratMutuelle | null;
  // Second devis : extraction + implant de la 46
  devisImplantStatut: DevisStatut;
  implantPropositionId: PropositionImplantId;
  // Réponse « J'hésite » sur un devis : remonte dans Soins (Administratif) et Manage (Questions)
  hesitation: { motifs: string[]; note: string; rappel: boolean; devis?: "couronne-36" | "implant-46" } | null;
  paiement: { mode: "acompte" | "3x"; montant: number } | null;
  rdvs: Rdv[];
  messages: Message[];
  demandes: Demande[];
  cabinets: CabinetId[];
  nouveauPatient: { motif: string; creneau: string; nom: string } | null;
  // Côté cabinet (Administratif d'Oralys Soins)
  traites: string[];
  liensEnvoyes: string[];
  // Réglage du cabinet : acompte demandé pour confirmer le RDV (0 = pas d'acompte)
  acompteCabinet: number;
  // Questions posées sur le devis : elles vivent dans le suivi du devis, pas dans le chat
  devisQuestions: QuestionDevis[];
  signeAuFauteuil: boolean;
  // Mon profil : proches ajoutés par le patient, préférences de notification
  prochesAjoutes: { id: string; prenom: string; lien: string; naissance: string }[];
  // Conversations déjà ouvertes (les autres avec un dernier message du cabinet sont « non lues »)
  filsLus: string[];
  notifications: Record<string, { sms: boolean; email: boolean }>;
};

const initial: DemoState = {
  active: false,
  profil: "moi",
  devisStatut: "a_valider",
  optionId: "zircone",
  mutuelleDeposee: false,
  mutuelle: null,
  devisImplantStatut: "a_valider",
  implantPropositionId: "standard",
  hesitation: null,
  paiement: null,
  rdvs: [],
  messages: [
    {
      id: "m0",
      de: "cabinet",
      texte: "Bonjour Claire, votre devis pour la dent 36 est disponible dans votre espace. N'hésitez pas si vous avez une question.",
      heure: "2 déc., 11:02",
    },
  ],
  demandes: [],
  cabinets: ["oralpes"],
  nouveauPatient: null,
  traites: [],
  liensEnvoyes: [],
  acompteCabinet: 200,
  devisQuestions: [],
  signeAuFauteuil: false,
  prochesAjoutes: [],
  filsLus: [],
  notifications: {
    rdv: { sms: true, email: true },
    messages: { sms: false, email: true },
    devis: { sms: true, email: true },
    documents: { sms: false, email: true },
    rappels: { sms: true, email: false },
  },
};

const KEY = "oralys-patient-demo-v1";

type Ctx = {
  state: DemoState;
  update: (patch: Partial<DemoState> | ((s: DemoState) => Partial<DemoState>)) => void;
  reset: () => void;
  ready: boolean;
};

const DemoContext = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique au montage
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const update = useCallback<Ctx["update"]>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);

  const reset = useCallback(() => setState(initial), []);

  return <DemoContext.Provider value={{ state, update, reset, ready }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo hors DemoProvider");
  return ctx;
}

// Acompte réellement demandé : le réglage du cabinet, plafonné au reste à charge.
export function acompteDemande(s: DemoState) {
  const o = devis.options.find((x) => x.id === s.optionId)!;
  return Math.min(s.acompteCabinet, fourchette(o, s.mutuelleDeposee, s.mutuelle).min);
}

export const maintenant = () =>
  new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

// ---------- Tri des rendez-vous par date ----------
// Les dates de la démo sont du texte (« jeu. 18 déc. », « lun. 5 janv. », « Aujourd'hui »).
// Démo datée au 15 déc. 2026 : sans année, décembre = 2026, les mois suivants = 2027.
const MOIS: Record<string, number> = {
  "janv.": 0, "févr.": 1, mars: 2, "avr.": 3, mai: 4, juin: 5, "juil.": 6, "août": 7, "sept.": 8, "oct.": 9, "nov.": 10, "déc.": 11,
};
export function cleDateRdv(r: Pick<Rdv, "date" | "heure">) {
  const [h, m] = (r.heure ?? "0:00").split(":").map(Number);
  const minutes = (h || 0) * 60 + (m || 0);
  let jour: Date;
  if (r.date === "Aujourd'hui") jour = new Date(2026, 11, 15);
  else if (r.date === "Demain") jour = new Date(2026, 11, 16);
  else {
    const p = r.date.split(" "); // ["jeu.", "18", "déc.", ("2027")]
    const mois = MOIS[p[2]] ?? 11;
    const annee = p[3] ? Number(p[3]) : mois === 11 ? 2026 : 2027;
    jour = new Date(annee, mois, Number(p[1]) || 1);
  }
  return jour.getTime() + minutes * 60_000;
}
export const trierRdvs = <T extends Pick<Rdv, "date" | "heure">>(rdvs: T[]) => [...rdvs].sort((a, b) => cleDateRdv(a) - cleDateRdv(b));

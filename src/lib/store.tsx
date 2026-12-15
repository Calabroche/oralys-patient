"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { devis, fourchette, type CabinetId, type ContratMutuelle } from "./data";

export type DevisStatut = "a_valider" | "en_discussion" | "signe" | "refuse";

export type Message = {
  id: string;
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
  devisImplantStatut: "a_valider" | "signe";
  hesitation: { motifs: string[]; note: string; rappel: boolean } | null;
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
};

const initial: DemoState = {
  active: false,
  profil: "moi",
  devisStatut: "a_valider",
  optionId: "zircone",
  mutuelleDeposee: false,
  mutuelle: null,
  devisImplantStatut: "a_valider",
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

// Conversations patient ↔ cabinets : un fil par sujet et par cabinet (comme une messagerie).
// Les messages vivent dans le store (state.messages, champ `fil`), plus deux anciens fils fictifs.
import { cabinets, devis, devisImplant, type CabinetId } from "./data";
import type { DemoState, Message } from "./store";

export type Fil = {
  id: string;
  cabinet: CabinetId;
  titre: string;
  sujet: string; // petite étiquette : Devis, Demande, Administratif…
  messages: Message[];
  lien?: { href: string; label: string };
  ferme?: boolean;
};

export const FIL_DEFAUT = "devis-36";

// Anciennes conversations (fictives) pour que l'historique ait du contenu
const archives: Omit<Fil, "messages">[] = [
  { id: "lefevre-invitation", cabinet: "lefevre", titre: "Bilan orthodontique de Léo", sujet: "Invitation", lien: { href: "/cabinet/relier", label: "Relier le cabinet" } },
  { id: "facture-carie", cabinet: "oralpes", titre: "Facture soin de carie, dent 26", sujet: "Administratif", ferme: true },
];
const messagesArchives: Message[] = [
  {
    id: "a-lef-1",
    fil: "lefevre-invitation",
    de: "cabinet",
    texte: "Bonjour Madame Lambert, le Dr Moreau nous a adressé Léo pour un bilan orthodontique. Reliez notre cabinet à votre espace pour retrouver ses rendez-vous et ses documents.",
    heure: "28 nov., 16:20",
  },
  {
    id: "a-fac-1",
    fil: "facture-carie",
    de: "patient",
    texte: "Bonjour, pourriez-vous m'envoyer la facture du 12 nov. pour ma mutuelle ?",
    heure: "13 nov., 09:14",
  },
  {
    id: "a-fac-2",
    fil: "facture-carie",
    de: "cabinet",
    texte: "Bonjour Claire, la voici. Elle est aussi dans vos documents. Bonne journée !",
    heure: "13 nov., 10:02",
  },
];

export function filsDeConversation(s: DemoState): Fil[] {
  const tous = [...messagesArchives, ...s.messages];
  // Messages enregistrés avant l'arrivée des conversations : on retrouve leur fil d'après leur id
  const filDe = (m: Message) =>
    m.fil ?? (m.id.startsWith("impl") ? "implant-46" : s.demandes.some((d) => d.id === m.id) ? `demande-${m.id}` : FIL_DEFAUT);
  const parFil = (id: string) => tous.filter((m) => filDe(m) === id);

  const actifs: Fil[] = [
    { id: FIL_DEFAUT, cabinet: "oralpes", titre: devis.titre, sujet: "Devis", messages: parFil(FIL_DEFAUT), lien: { href: "/devis/couronne-36", label: "Voir le devis" } },
  ];
  if (parFil("implant-46").length)
    actifs.push({ id: "implant-46", cabinet: "oralpes", titre: devisImplant.titre, sujet: "Devis", messages: parFil("implant-46"), lien: { href: "/devis/implant-46", label: "Voir le devis" } });
  s.demandes.forEach((d) =>
    actifs.push({ id: `demande-${d.id}`, cabinet: d.cabinet ?? "oralpes", titre: d.motif, sujet: "Demande", messages: parFil(`demande-${d.id}`) }),
  );
  const anciens: Fil[] = archives.map((a) => ({ ...a, messages: parFil(a.id) }));

  // Plus récent d'abord : position du dernier message dans le store, les archives à la fin
  const rang = (f: Fil) => Math.max(-1, ...f.messages.map((m) => s.messages.indexOf(m)));
  return [...actifs.sort((a, b) => rang(b) - rang(a)), ...anciens.sort((a, b) => rang(b) - rang(a))];
}

export const nomCabinet = (id: CabinetId) => (cabinets[id].nom === cabinets[id].praticien ? cabinets[id].nom : `${cabinets[id].nom} · ${cabinets[id].praticien}`);

export const nonLu = (f: Fil, s: DemoState) => {
  const dernier = f.messages[f.messages.length - 1];
  return !!dernier && dernier.de === "cabinet" && !s.filsLus.includes(f.id) && !f.ferme;
};

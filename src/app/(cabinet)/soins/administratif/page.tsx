"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Mail,
  Mic,
  PhoneCall,
  Smartphone,
  Send,
  ExternalLink,
} from "lucide-react";
import { CabinetShell } from "@/components/cabinet-shell";
import { cn } from "@/components/ui";
import { devis, euros, patient } from "@/lib/data";
import { maintenant, useDemo, type DemoState, type Message } from "@/lib/store";

/* ---------- Modèle d'une ligne de la boîte Administratif ---------- */

type Canal = "app" | "vocal" | "email";
type Tag = { label: string; cls: string };
type Creneau = {
  label: string;
  rdv: NonNullable<NonNullable<Message["proposition"]>["rdv"]>;
  detail: string;
};

type Item = {
  id: string;
  canal: Canal;
  nom: string;
  sousTitre: string;
  objet: string;
  extrait: string;
  tags: Tag[];
  chip?: string; // résumé des réponses au questionnaire (ajout proposé)
  recu: string;
  live: boolean; // vient de l'app de démo (Claire)
  rappel?: boolean;
  avis?: boolean;
  sansCompte?: boolean;
  reponses?: { label: string; valeur: string; alerte?: boolean }[];
  dossier?: string;
  creneaux?: Creneau[];
  reponseTexte?: boolean;
  motifId?: string;
  questionDevisId?: string; // question posée sur le devis : la réponse va dans le suivi du devis, pas dans le chat
};

const T = {
  urgence: {
    label: "Urgence",
    cls: "border border-slate-300 bg-white text-slate-900",
  },
  rdv: { label: "Rendez-vous", cls: "bg-emerald-100 text-emerald-900" },
  nouveau: { label: "Nouveau patient", cls: "bg-indigo-100 text-indigo-800" },
  devis: { label: "Devis", cls: "bg-amber-100 text-amber-900" },
  soins: { label: "Soins", cls: "bg-sky-100 text-sky-900" },
  admin: { label: "Administratif", cls: "bg-slate-100 text-slate-700" },
  avis: { label: "Avis praticien", cls: "bg-blue-100 text-blue-800" },
};

const urgence: Creneau[] = [
  {
    label: "Auj. 16:30 · Dr Moreau",
    detail: "Aujourd'hui, 16 h 30 · Dr Moreau · 20 min",
    rdv: {
      titre: "RDV d'urgence",
      date: "Aujourd'hui",
      heure: "16:30",
      praticien: "Dr Moreau",
      duree: "20 min",
    },
  },
  {
    label: "Demain 9:00",
    detail: "Demain, 9 h 00 · Dr Moreau · 20 min",
    rdv: {
      titre: "RDV d'urgence",
      date: "Demain",
      heure: "9:00",
      praticien: "Dr Moreau",
      duree: "20 min",
    },
  },
];
const controle: Creneau[] = [
  {
    label: "Jeu. 11 déc. 9:15",
    detail: "Jeu. 11 déc., 9 h 15 · Dr Moreau · 30 min",
    rdv: {
      titre: "Contrôle",
      date: "jeu. 11 déc.",
      heure: "9:15",
      praticien: "Dr Moreau",
      duree: "30 min",
    },
  },
  {
    label: "Ven. 12 déc. 14:00",
    detail: "Ven. 12 déc., 14 h 00 · Dr Moreau · 30 min",
    rdv: {
      titre: "Contrôle",
      date: "ven. 12 déc.",
      heure: "14:00",
      praticien: "Dr Moreau",
      duree: "30 min",
    },
  },
];

// Lignes fictives toujours présentes (comme dans la maquette 7).
const fixes: Item[] = [
  {
    id: "julien",
    canal: "app",
    nom: "Julien Roux",
    sousTitre: "52 ans · Dr Moreau",
    objet: "Demande via l'app · J'ai mal",
    extrait:
      "Depuis mon extraction du 12 nov., douleur et gonflement depuis 2-3 jours.",
    tags: [T.urgence, T.rdv],
    chip: "Douleur 7/10 · 2-3 j · gonflement",
    recu: "11h42",
    live: false,
    reponses: [
      { label: "Motif", valeur: "J'ai mal" },
      { label: "Douleur", valeur: "7 / 10", alerte: true },
      { label: "Depuis", valeur: "2-3 jours" },
      { label: "Gonflement / fièvre", valeur: "Oui", alerte: true },
    ],
    dossier:
      "extraction dent 48 le 12 nov. par le Dr Moreau. Soins terminés, pas de RDV prévu.",
    creneaux: urgence,
  },
  {
    id: "marc",
    canal: "app",
    nom: "Karim Benali",
    sousTitre: "45 ans · nouveau patient",
    objet: "Demande nouveau patient",
    extrait: "Dent cassée en bas à gauche, pas de douleur.",
    tags: [T.nouveau, T.rdv],
    chip: "+ 3 ans sans dentiste · recommandé",
    recu: "11h35",
    live: false,
    reponses: [
      { label: "Motif", valeur: "Première consultation" },
      { label: "Besoin", valeur: "Dent cassée, sans douleur" },
      { label: "Disponibilités", valeur: "Mar. ou jeu., matin" },
      { label: "Dernier dentiste", valeur: "Plus de 3 ans" },
    ],
    dossier:
      "nouveau patient, identité à vérifier au 1er RDV (carte Vitale + pièce d'identité).",
    creneaux: [
      {
        label: "Jeu. 11 déc. 9:15 · Dr Petit",
        detail: "Jeu. 11 déc., 9 h 15 · Dr Petit · 45 min",
        rdv: {
          titre: "Première consultation",
          date: "jeu. 11 déc.",
          heure: "9:15",
          praticien: "Dr Petit",
          duree: "45 min",
        },
      },
    ],
  },
  {
    id: "vocal",
    canal: "vocal",
    nom: "06 •• •• •• 18",
    sousTitre: "Numéro inconnu",
    objet: "Message vocal",
    extrait:
      "Bonjour, je voudrais un rendez-vous pour un implant, on m'a recommandé le cabinet…",
    tags: [T.rdv],
    recu: "11h20",
    live: false,
    sansCompte: true,
  },
  {
    id: "sophie",
    canal: "email",
    nom: "Sophie Renard",
    sousTitre: "41 ans · Dr Moreau",
    objet: "Devis bridge : questions sur le reste à charge",
    extrait: "Ma mutuelle me demande le détail des codes des actes…",
    tags: [T.devis],
    recu: "11h02",
    live: false,
    reponseTexte: true,
  },
  {
    id: "nathalie",
    canal: "email",
    nom: "Nathalie Petit",
    sousTitre: "63 ans · Dr Moreau",
    objet: "Photo de la gencive après l'implant",
    extrait:
      "Bonjour docteur, est-ce normal que ce soit encore un peu rouge ? Photo jointe.",
    tags: [T.avis, T.soins],
    recu: "10h48",
    live: false,
    avis: true,
    reponseTexte: true,
  },
];

const tagsParMotif: Record<string, Tag[]> = {
  mal: [T.urgence, T.rdv],
  rdv: [T.rdv],
  question: [T.soins],
  autre: [T.admin],
};

const statutDevis = {
  a_valider: "envoyé, pas encore signé",
  en_discussion: "en discussion",
  signe: "signé",
  refuse: "refusé",
};

function lignesDemo(s: DemoState): Item[] {
  const o = devis.options.find((x) => x.id === s.optionId)!;
  const dossier = `devis couronne dent 36 ${statutDevis[s.devisStatut]} (${o.libelle}, ${euros(o.prix)}).`;
  const items: Item[] = s.demandes.map((d) => ({
    id: d.id,
    canal: "app",
    nom: `${patient.prenom} ${patient.nom}`,
    sousTitre: "38 ans · Dr Moreau",
    objet: `Demande via l'app · ${d.motif}`,
    extrait: d.resume
      .filter((r) => r.label !== "Motif")
      .map((r) => `${r.label} : ${r.valeur}`)
      .join(" · "),
    tags: tagsParMotif[d.motifId] ?? [T.admin],
    chip: d.resume
      .filter((r) => r.label !== "Motif")
      .map((r) => r.valeur)
      .join(" · "),
    recu: d.envoyeeLe.replace(":", "h"),
    live: true,
    motifId: d.motifId,
    reponses: d.resume.map((r) => ({
      ...r,
      alerte: r.label.startsWith("Gonflement") && r.valeur === "Oui",
    })),
    dossier,
    creneaux:
      d.motifId === "mal"
        ? urgence
        : d.motifId === "rdv"
          ? controle
          : undefined,
    reponseTexte: d.motifId === "question" || d.motifId === "autre",
  }));
  if (s.hesitation) {
    items.push({
      id: "hesitation",
      canal: "app",
      nom: `${patient.prenom} ${patient.nom}`,
      sousTitre: "38 ans · Dr Moreau",
      objet: (() => {
        const implant = s.hesitation.devis === "implant-46";
        const titre = implant ? "Devis implant 46" : "Devis couronne 36";
        const refus = implant ? s.devisImplantStatut === "refuse" : s.devisStatut === "refuse";
        return refus ? `${titre} refusé` : `${titre} : j'hésite`;
      })(),
      extrait:
        [
          s.hesitation.motifs.join(", "),
          s.hesitation.note && `« ${s.hesitation.note} »`,
        ]
          .filter(Boolean)
          .join(" · ") || "Sans motif précisé",
      tags: [T.devis],
      chip: s.hesitation.rappel
        ? "Souhaite être rappelée sous 48 h"
        : undefined,
      recu: "auj.",
      live: true,
      rappel: s.hesitation.rappel,
      reponses: [
        {
          label: "Réponse",
          valeur: (s.hesitation.devis === "implant-46" ? s.devisImplantStatut : s.devisStatut) === "refuse" ? "Refus" : "Hésitation",
        },
        { label: "Motifs", valeur: s.hesitation.motifs.join(", ") || "—" },
        { label: "Être rappelée", valeur: s.hesitation.rappel ? "Oui" : "Non" },
      ],
      dossier,
      reponseTexte: true,
    });
  }
  for (const q of s.devisQuestions) {
    items.push({
      id: `q-${q.id}`,
      canal: "app",
      nom: `${patient.prenom} ${patient.nom}`,
      sousTitre: "38 ans · Dr Moreau",
      objet: "Question sur le devis couronne 36",
      extrait: q.texte,
      tags: [T.devis],
      chip: "Dans le suivi du devis, pas dans le chat",
      recu: q.heure.replace(":", "h"),
      live: true,
      reponses: [
        { label: "Question", valeur: q.texte },
        { label: "Option regardée", valeur: o.libelle },
      ],
      dossier,
      reponseTexte: true,
      questionDevisId: q.id,
    });
  }
  if (s.nouveauPatient) {
    items.push({
      id: "nouveau-patient",
      canal: "app",
      nom: s.nouveauPatient.nom,
      sousTitre: "nouveau patient",
      objet: s.nouveauPatient.creneau.startsWith("Demande")
        ? "Demande nouveau patient"
        : "RDV réservé en ligne",
      extrait: `${s.nouveauPatient.motif} · ${s.nouveauPatient.creneau}`,
      tags: [T.nouveau, T.rdv],
      recu: "auj.",
      live: true,
      reponses: [
        { label: "Motif", valeur: s.nouveauPatient.motif },
        { label: "Créneau", valeur: s.nouveauPatient.creneau },
      ],
      dossier: "dossier patient créé, identité à vérifier au 1er RDV.",
    });
  }
  return items.reverse();
}

const filtres = [
  { id: "nouveau", label: "Nouveau", dot: "#ef4444" },
  { id: "avis", label: "Avis praticien", dot: "#3b82f6" },
  { id: "rappel", label: "À rappeler", dot: "#3b82f6" },
  { id: "app", label: "À répondre via l'app", dot: "#0078cd" },
  { id: "email", label: "À répondre par email", dot: "#3b82f6" },
  { id: "traites", label: "Traités", dot: "#22c55e" },
] as const;
type Filtre = (typeof filtres)[number]["id"];

function CanalIcon({ canal }: { canal: Canal }) {
  const map = {
    app: { Icon: Smartphone, cls: "bg-bleu-glacier-100 text-bleu-glacier-700" },
    vocal: { Icon: Mic, cls: "bg-purple-100 text-purple-700" },
    email: { Icon: Mail, cls: "bg-sky-100 text-blue-600" },
  }[canal];
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg",
        map.cls,
      )}
      title={canal === "app" ? "Oralys Patient" : canal}
    >
      <map.Icon className="size-4" />
    </span>
  );
}

export default function AdministratifPage() {
  const { state, update } = useDemo();
  const [filtre, setFiltre] = useState<Filtre>("nouveau");
  const [selId, setSelId] = useState<string | null>(null);
  const [creneau, setCreneau] = useState(0);
  const [texte, setTexte] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  const items = useMemo(() => [...lignesDemo(state), ...fixes], [state]);
  const traite = (i: Item) => state.traites.includes(i.id);
  const match = (i: Item, f: Filtre) =>
    f === "nouveau"
      ? !traite(i)
      : f === "traites"
        ? traite(i)
        : f === "avis"
          ? !!i.avis && !traite(i)
          : f === "rappel"
            ? !!i.rappel && !traite(i)
            : f === "app"
              ? i.canal === "app" && !traite(i)
              : i.canal === "email" && !traite(i);
  const visibles = items.filter((i) => match(i, filtre));
  const sel = items.find((i) => i.id === selId) ?? visibles[0] ?? null;

  function choisir(id: string) {
    setSelId(id);
    setCreneau(0);
    setTexte("");
    setFlash(null);
    if (window.innerWidth < 1280) {
      requestAnimationFrame(() =>
        document
          .getElementById("detail-demande")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }

  function marquerTraite(id: string, message?: Message, note?: string) {
    update((s) => ({
      traites: s.traites.includes(id) ? s.traites : [...s.traites, id],
      messages: message ? [...s.messages, message] : s.messages,
    }));
    setFlash(note ?? "Demande traitée.");
  }

  function envoyerProposition(i: Item) {
    const c = i.creneaux![creneau];
    const msg: Message | undefined = i.live
      ? {
          id: `c${Date.now()}`,
          fil: state.demandes.some((d) => d.id === i.id) ? `demande-${i.id}` : undefined,
          de: "cabinet",
          texte:
            i.motifId === "mal"
              ? `Bonjour ${patient.prenom}, au vu de votre dossier, le Dr Moreau souhaite vous voir rapidement.`
              : `Bonjour ${patient.prenom}, nous pouvons vous recevoir sur ce créneau.`,
          heure: maintenant(),
          proposition: {
            titre:
              i.motifId === "mal" ? "RDV d'urgence proposé" : "Créneau proposé",
            detail: c.detail,
            statut: "proposee",
            rdv: c.rdv,
          },
        }
      : undefined;
    marquerTraite(
      i.id,
      msg,
      i.live
        ? "Proposition envoyée : elle apparaît dans les Échanges de l'app patient."
        : "Proposition envoyée au patient (fictif).",
    );
  }

  function envoyerTexte(i: Item) {
    if (i.questionDevisId && texte.trim()) {
      const rep = { texte: texte.trim(), heure: maintenant() };
      update((s) => ({
        devisQuestions: s.devisQuestions.map((q) => (q.id === i.questionDevisId ? { ...q, reponse: rep } : q)),
        traites: s.traites.includes(i.id) ? s.traites : [...s.traites, i.id],
      }));
      setFlash("Réponse ajoutée au suivi du devis dans l'app patient.");
      return;
    }
    const msg: Message | undefined =
      i.live && texte.trim()
        ? {
            id: `c${Date.now()}`,
            fil: state.demandes.some((d) => d.id === i.id) ? `demande-${i.id}` : undefined,
            de: "cabinet",
            texte: texte.trim(),
            heure: maintenant(),
          }
        : undefined;
    marquerTraite(
      i.id,
      msg,
      i.canal === "email"
        ? "Réponse envoyée par email."
        : "Réponse envoyée dans l'app patient.",
    );
  }

  return (
    <CabinetShell planete="soins">
      <div className="flex flex-col gap-4 xl:flex-row">
        <div className="min-w-0 flex-1">
          {/* Filtres en pastilles, comme l'Administratif de Soins */}
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl bg-slate-100 px-2 py-1">
            {filtres.map((f) => {
              const n = items.filter((i) => match(i, f.id)).length;
              return (
                <button
                  key={f.id}
                  onClick={() => setFiltre(f.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs text-slate-900 transition-colors",
                    filtre === f.id
                      ? f.id === "nouveau"
                        ? "bg-rose-poudre-100"
                        : "bg-white shadow-sm"
                      : "hover:bg-white/60",
                  )}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ background: f.dot }}
                  />
                  {f.label}
                  <span className="rounded-full border border-slate-200 bg-white px-1.5 text-[10px] font-semibold">
                    {n}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
            <div className="hidden bg-slate-50 px-4 py-2 text-[11px] text-slate-500 sm:flex">
              <span className="w-11" />
              <span className="w-44">Nom</span>
              <span className="flex-1">Objet</span>
              <span>Reçu</span>
            </div>
            {visibles.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-slate-500">
                Rien ici pour le moment.
              </div>
            )}
            {visibles.map((i) => (
              <button
                key={i.id}
                onClick={() => choisir(i.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-t border-slate-100 px-4 py-3 text-left transition-colors first:border-t-0 sm:items-center",
                  sel?.id === i.id ? "bg-bleu-glacier-50" : "hover:bg-slate-50",
                )}
              >
                <CanalIcon canal={i.canal} />
                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-3">
                  <div className="shrink-0 sm:w-44">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
                      {i.nom}
                      {i.live && (
                        <span className="rounded bg-vert-citron-200 px-1 text-[9px] font-bold uppercase text-primary">
                          démo
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {i.sousTitre}
                    </div>
                  </div>
                  <div className="mt-1.5 min-w-0 flex-1 sm:mt-0">
                    <div className="text-[12.5px] font-semibold text-slate-900">
                      {i.objet}
                    </div>
                    <div className="truncate text-xs text-orange-700">
                      {i.extrait}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {i.tags.map((t) => (
                        <span
                          key={t.label}
                          className={cn(
                            "whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold",
                            t.cls,
                          )}
                        >
                          {t.label}
                        </span>
                      ))}
                      {i.chip && (
                        <span className="rounded-md bg-bleu-glacier-100 px-2 py-0.5 text-[11px] font-semibold text-bleu-glacier-800">
                          {i.chip}
                        </span>
                      )}
                      {i.sansCompte && !state.liensEnvoyes.includes(i.id) && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                          pas de compte
                        </span>
                      )}
                      {traite(i) && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">
                          <Check className="size-3" /> Traité
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-xs text-slate-600">{i.recu}</div>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Les demandes de l&apos;app patient arrivent dans la même boîte que
            les vocaux et les mails. Les lignes « démo » viennent de ce que vous
            avez fait dans l&apos;app.{" "}
            <Link
              href="/"
              className="font-medium text-bleu-profond-600 hover:underline"
            >
              Ouvrir l&apos;app patient{" "}
              <ExternalLink className="inline size-3" />
            </Link>
          </p>
        </div>

        {/* Panneau de détail (ajout proposé) */}
        {sel && (
          <aside
            id="detail-demande"
            className="w-full shrink-0 scroll-mt-4 rounded-xl border border-slate-200 p-5 xl:w-[400px]"
          >
            <div className="flex items-center gap-2.5">
              <CanalIcon canal={sel.canal} />
              <div>
                <div className="text-[15px] font-semibold">{sel.nom}</div>
                <div className="text-[11px] text-slate-500">
                  {sel.sousTitre} ·{" "}
                  {sel.canal === "app"
                    ? "via Oralys Patient"
                    : sel.canal === "vocal"
                      ? "messagerie vocale"
                      : "par email"}
                </div>
              </div>
            </div>

            {sel.reponses && (
              <>
                <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Réponses aux questions du cabinet
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  {sel.reponses.map((r) => (
                    <div key={r.label} className="rounded-lg bg-slate-50 p-2.5">
                      <div className="text-[11px] text-slate-500">
                        {r.label}
                      </div>
                      <b className={r.alerte ? "text-orange-700" : ""}>
                        {r.valeur}
                      </b>
                    </div>
                  ))}
                </div>
              </>
            )}
            {!sel.reponses && (
              <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {sel.extrait}
              </p>
            )}

            {sel.dossier && (
              <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3 text-xs text-orange-900">
                <b>Dossier :</b> {sel.dossier}
              </div>
            )}

            {flash && sel && traite(sel) ? (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-900">
                <Check className="mt-0.5 size-4 shrink-0" />
                <span>
                  {flash}
                  {sel.live && (
                    <Link
                      href={sel.questionDevisId ? "/devis/couronne-36" : "/echanges"}
                      className="mt-1 block font-semibold underline"
                    >
                      Voir côté patient
                    </Link>
                  )}
                </span>
              </div>
            ) : traite(sel) ? (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-900">
                <Check className="size-4" /> Demande traitée, tracée dans le
                dossier patient.
              </div>
            ) : (
              <>
                {sel.creneaux && (
                  <>
                    <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {sel.motifId === "mal" || sel.id === "julien"
                        ? "Proposer un créneau d'urgence"
                        : "Proposer un créneau"}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      {sel.creneaux.map((c, k) => (
                        <button
                          key={c.label}
                          onClick={() => setCreneau(k)}
                          className={cn(
                            "rounded-lg border px-3 py-1.5",
                            creneau === k
                              ? "border-primary bg-primary text-white"
                              : "border-slate-200 hover:bg-slate-50",
                          )}
                        >
                          {c.label}
                        </button>
                      ))}
                      <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-400">
                        Autre…
                      </span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => envoyerProposition(sel)}
                        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-white hover:bg-primary/90"
                      >
                        <Send className="size-4" /> Envoyer la proposition
                      </button>
                      <button
                        onClick={() =>
                          marquerTraite(
                            sel.id,
                            undefined,
                            "Patient rappelé, noté dans le dossier.",
                          )
                        }
                        className="flex h-10 items-center gap-1.5 rounded-md border border-slate-200 px-3 text-sm font-semibold hover:bg-slate-50"
                      >
                        <PhoneCall className="size-4" /> Rappeler
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-500">
                      Le patient reçoit la proposition dans l&apos;app
                      (Échanges) et accepte en un clic.
                    </p>
                  </>
                )}

                {sel.sansCompte && (
                  <div className="mt-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Ce patient n&apos;a pas de compte
                    </div>
                    <button
                      onClick={() => {
                        update((s) => ({
                          liensEnvoyes: [...s.liensEnvoyes, sel.id],
                        }));
                        marquerTraite(
                          sel.id,
                          undefined,
                          "Lien Oralys Patient envoyé par SMS. Le patient crée son compte et répond aux questions du cabinet.",
                        );
                      }}
                      className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-white"
                    >
                      <Smartphone className="size-4" /> Envoyer le lien Oralys
                      Patient
                    </button>
                    <Link
                      href="/sms"
                      className="mt-2 block text-center text-xs font-medium text-bleu-profond-600 hover:underline"
                    >
                      Voir le SMS reçu par le patient
                    </Link>
                  </div>
                )}

                {(sel.reponseTexte || (!sel.creneaux && !sel.sansCompte)) && (
                  <div className="mt-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {sel.canal === "email"
                        ? "Répondre par email"
                        : "Répondre dans l'app"}
                    </div>
                    <textarea
                      value={texte}
                      onChange={(e) => setTexte(e.target.value)}
                      placeholder={
                        sel.rappel
                          ? "Note d'appel ou message au patient…"
                          : "Votre réponse…"
                      }
                      className="mt-2 h-24 w-full resize-none rounded-md border border-slate-200 p-3 text-sm outline-none focus:border-bleu-profond-400 focus:ring-2 focus:ring-bleu-profond-100"
                    />
                    <div className="mt-2 flex gap-2">
                      <button
                        disabled={!texte.trim()}
                        onClick={() => envoyerTexte(sel)}
                        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-white disabled:opacity-40"
                      >
                        <Send className="size-4" /> Envoyer
                      </button>
                      <button
                        onClick={() =>
                          marquerTraite(
                            sel.id,
                            undefined,
                            sel.rappel
                              ? "Patient rappelé, noté dans le dossier."
                              : "Marqué comme traité.",
                          )
                        }
                        className="flex h-10 items-center rounded-md border border-slate-200 px-3 text-sm font-semibold hover:bg-slate-50"
                      >
                        {sel.rappel ? "Rappelé" : "Traité"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
              Délai cible du cabinet : 4 h ouvrées. Le patient voit « réponse
              sous 24 h ouvrées ». Réponses et décisions tracées dans le
              dossier.
            </p>
          </aside>
        )}
      </div>
    </CabinetShell>
  );
}

"use client";

import { CabinetShell } from "@/components/cabinet-shell";
import { cn } from "@/components/ui";
import { choixAcompte } from "@/lib/data";
import { useDemo, type DemoState } from "@/lib/store";

/*
 * Indicateurs de succès d'Oralys Patient (maquette 8).
 * Base fictive = les chiffres du Miro sur 30 jours ; on y ajoute en direct ce qui se passe dans l'app de démo,
 * pour que les chiffres bougent quand on joue le parcours patient (rien n'est écrit en dur dans les graphiques).
 */

const BASE = {
  invitations: 180,
  comptes: 128,
  envoyes: 180,
  ouverts: 152,
  signes: 104,
  acomptes: 90,
  motifs: { "Le prix": 41, "J'attends ma mutuelle": 27, "Besoin de réfléchir": 18, "Je veux un autre avis": 9, Autre: 5 } as Record<string, number>,
  rappels: 23,
  canaux: { app: 34, vocal: 46, mail: 20 },
  proposes: 46,
  acceptes: 36,
  liensVocal: 19,
  horsDelai: 3,
};

function calculer(s: DemoState) {
  const motifs = { ...BASE.motifs };
  for (const m of s.hesitation?.motifs ?? []) motifs[m] = (motifs[m] ?? 0) + 1;
  const propositions = s.messages.filter((m) => m.proposition);
  return {
    invitations: BASE.invitations + 1,
    comptes: BASE.comptes + (s.active ? 1 : 0),
    envoyes: BASE.envoyes + 1,
    ouverts: BASE.ouverts + (s.active ? 1 : 0),
    signes: BASE.signes + (s.devisStatut === "signe" ? 1 : 0),
    acomptes: BASE.acomptes + (s.paiement ? 1 : 0),
    motifs,
    rappels: BASE.rappels + (s.hesitation?.rappel ? 1 : 0),
    canaux: {
      app: BASE.canaux.app + s.demandes.length + (s.hesitation ? 1 : 0) + (s.nouveauPatient ? 1 : 0),
      vocal: BASE.canaux.vocal,
      mail: BASE.canaux.mail,
    },
    proposes: BASE.proposes + propositions.length,
    acceptes: BASE.acceptes + propositions.filter((m) => m.proposition!.statut === "acceptee").length,
    liensVocal: BASE.liensVocal + s.liensEnvoyes.length,
    horsDelai: BASE.horsDelai,
    live:
      (s.active ? 1 : 0) + (s.devisStatut === "signe" ? 1 : 0) + (s.paiement ? 1 : 0) + (s.hesitation ? 1 : 0) + s.demandes.length + propositions.length + s.liensEnvoyes.length + (s.nouveauPatient ? 1 : 0) + s.devisQuestions.length,
  };
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/* ---------- Pièces de graphique (barres fines, bouts arrondis, survol) ---------- */

function Tip({ children, text }: { children: React.ReactNode; text: string }) {
  return (
    <div className="group relative">
      {children}
      <div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-white shadow-lg group-hover:block">
        {text}
      </div>
    </div>
  );
}

function Barre({ label, valeur, max, color, suffixe, tip }: { label: string; valeur: number; max: number; color: string; suffixe?: string; tip: string }) {
  return (
    <Tip text={tip}>
      <div className="flex items-center gap-3 py-1.5">
        <div className="w-40 shrink-0 text-xs text-slate-700">{label}</div>
        <div className="h-5 flex-1 rounded-r bg-slate-100">
          <div className="h-5 rounded-r transition-[width] duration-500" style={{ width: `${Math.max(pct(valeur, max), 1)}%`, background: color }} />
        </div>
        <div className="w-12 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-900">
          {valeur}
          {suffixe}
        </div>
      </div>
    </Tip>
  );
}

function Tuile({ titre, valeur, detail, hero, garde }: { titre: string; valeur: string; detail: string; hero?: boolean; garde?: boolean }) {
  return (
    <div className={cn("rounded-xl border p-4", hero ? "border-primary bg-primary text-white" : "border-slate-200 bg-white")}>
      <div className={cn("text-xs font-semibold", hero ? "text-bleu-profond-200" : "text-slate-500")}>{titre}</div>
      <div className="mt-1 font-heading text-[34px] font-semibold leading-tight tracking-tight tabular-nums">{valeur}</div>
      <div className={cn("mt-1 text-xs", hero ? "text-bleu-profond-200" : "text-slate-500")}>
        {garde && <span className="mr-1 inline-block size-2 rounded-full bg-green-500 align-middle" />}
        {detail}
      </div>
    </div>
  );
}

function Carte({ titre, sous, children, className }: { titre: string; sous?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-slate-200 bg-white p-4", className)}>
      <h2 className="text-heading-md">{titre}</h2>
      {sous && <p className="text-xs text-slate-500">{sous}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

// Couleurs des canaux : palette validée (bleu glacier 600, vert citron 600, mauve 500), toujours dans cet ordre.
const CANAUX = [
  { id: "app", label: "App", color: "#0078cd" },
  { id: "vocal", label: "Vocal", color: "#79ad03" },
  { id: "mail", label: "Mail", color: "#c545f0" },
] as const;

export default function PilotagePage() {
  const { state, reset, update } = useDemo();
  const k = calculer(state);
  const totalMotifs = Object.values(k.motifs).reduce((a, b) => a + b, 0);
  const totalCanaux = k.canaux.app + k.canaux.vocal + k.canaux.mail;
  const BLEU = "#275a7d";
  const ROSE = "#f06143";

  return (
    <CabinetShell planete="manage">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-heading-xl">Pilotage Oralys Patient</h1>
          <p className="mt-1 text-sm text-slate-500">Indicateurs de succès calculés à partir des événements de l&apos;app · Oralpes · 30 derniers jours</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-md bg-rose-poudre-100 px-2.5 py-1 text-rose-poudre-800">Exemple · données fictives</span>
          <span className={cn("rounded-md px-2.5 py-1", k.live ? "bg-vert-citron-200 text-primary" : "bg-slate-100 text-slate-500")}>
            {k.live ? `+ ${k.live} événement${k.live > 1 ? "s" : ""} de votre démo` : "Jouez le parcours patient : les chiffres bougent"}
          </span>
          {k.live > 0 && (
            <button onClick={reset} className="rounded-md border border-slate-200 px-2.5 py-1 text-slate-600 hover:bg-slate-50">
              Remettre à zéro
            </button>
          )}
        </div>
      </div>

      {/* Réglage cabinet : chaque cabinet choisit l'acompte demandé pour confirmer un RDV de soins */}
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-900">Réglage · acompte pour confirmer un rendez-vous de soins</div>
          <div className="mt-0.5 text-xs text-slate-500">
            Le patient signe, choisit son créneau, puis verse l&apos;acompte pour le confirmer. 0 € = pas d&apos;acompte.
          </div>
        </div>
        <div className="flex shrink-0 gap-1 rounded-lg bg-slate-100 p-1">
          {choixAcompte.map((m) => (
            <button
              key={m}
              onClick={() => update({ acompteCabinet: m })}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-semibold tabular-nums",
                state.acompteCabinet === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800",
              )}
            >
              {m} €
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tuile hero titre="Indicateur principal · devis signés en ligne" valeur={`${pct(k.signes, k.envoyes)} %`} detail={`${k.signes} / ${k.envoyes} envoyés · délai médian 3,5 j`} />
        <Tuile titre="Taux d'activation des comptes" valeur={`${pct(k.comptes, k.invitations)} %`} detail={`${k.comptes} comptes / ${k.invitations} invitations`} />
        <Tuile titre="Délai médian de 1re réponse" valeur="2 h 40" detail="92 % sous 24 h ouvrées (délai affiché)" />
        <Tuile garde titre="Erreurs de rattachement d'identité" valeur="0" detail="Garde-fou : doit rester à 0" />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-3">
        <Carte titre="Parcours du devis (V1)" sous="Du devis envoyé à l'acompte payé">
          <Barre label="Devis envoyés via l'app" valeur={k.envoyes} max={k.envoyes} color={BLEU} tip={`${k.envoyes} devis envoyés`} />
          <Barre label="Devis ouverts" valeur={k.ouverts} max={k.envoyes} color={BLEU} tip={`${k.ouverts} ouverts · ${pct(k.ouverts, k.envoyes)} %`} />
          <Barre label="Devis signés en ligne" valeur={k.signes} max={k.envoyes} color={BLEU} tip={`${k.signes} signés · ${pct(k.signes, k.envoyes)} %`} />
          <Barre label="Acompte payé" valeur={k.acomptes} max={k.envoyes} color={BLEU} tip={`${k.acomptes} acomptes · ${pct(k.acomptes, k.envoyes)} %`} />
          <p className="mt-3 text-[11px] text-slate-500">Vidéo Clinicall vue : 68 % des devis signés vs 31 % des refusés.</p>
        </Carte>

        <Carte titre="Motifs de refus et d'hésitation" sous="Part des réponses « j'hésite » et « je refuse »">
          {Object.entries(k.motifs).map(([m, n]) => (
            <Barre key={m} label={m} valeur={pct(n, totalMotifs)} max={50} color={ROSE} suffixe=" %" tip={`${n} réponse${n > 1 ? "s" : ""} · ${pct(n, totalMotifs)} %`} />
          ))}
          <p className="mt-3 text-[11px] text-slate-500">{k.rappels} demandes « être rappelé ».</p>
        </Carte>

        <Carte titre="Échanges et RDV (V2)" sous="Demandes reçues dans Administratif, par canal">
          <div className="flex h-7 gap-0.5 overflow-hidden rounded-md">
            {CANAUX.map((c) => {
              const n = k.canaux[c.id];
              return (
                <div key={c.id} className="group relative h-full" style={{ width: `${pct(n, totalCanaux)}%`, background: c.color }}>
                  <div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-white group-hover:block">
                    {c.label} : {n} demandes · {pct(n, totalCanaux)} %
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
            {CANAUX.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm" style={{ background: c.color }} />
                {c.label} <b className="tabular-nums">{pct(k.canaux[c.id], totalCanaux)} %</b>
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-[11px] text-slate-500">Créneaux proposés acceptés</div>
              <b className="text-base tabular-nums">{pct(k.acceptes, k.proposes)} %</b>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-[11px] text-slate-500">Liens envoyés après un vocal</div>
              <b className="text-base tabular-nums">{k.liensVocal}</b>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-[11px] text-slate-500">Absences au RDV</div>
              <b className="text-base">4 %</b> <span className="text-[11px] text-slate-500">vs 9 % sans rappel</span>
            </div>
            <div className="rounded-lg bg-red-50 p-2.5">
              <div className="text-[11px] text-slate-500">Demandes hors délai</div>
              <b className="text-base text-red-700">{k.horsDelai}</b>
            </div>
          </div>
        </Carte>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Règle de découpe : on n&apos;ouvre une nouvelle porte d&apos;entrée (V2, V3) que si la précédente est mesurée ici.
      </p>
    </CabinetShell>
  );
}

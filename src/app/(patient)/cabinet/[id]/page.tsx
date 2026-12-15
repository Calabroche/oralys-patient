"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crosshair,
  Download,
  Eye,
  FileText,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  Route,
  X,
} from "lucide-react";
import { Avatar, Badge, Body, Button, Screen, TopBar, cn } from "@/components/ui";
import { OdontogrammePatient } from "@/components/odontogramme-oralys/OdontogrammePatient";
import { FriseImplant } from "@/components/plan-implant";
import { useVue } from "@/components/vue-patient";
import {
  RDV_EXTRACTION_ID,
  RDV_IMPLANT_ID,
  RDV_POSE_ID,
  STRUCTURE_ADULTE,
  actesPrevus,
  actesRealises,
  dentsAvecRadio,
} from "@/lib/odontogramme-demo";
import { cabinets, devis, devisImplant, documents, euros, fourchette, texteFourchette, type CabinetId } from "@/lib/data";
import { acompteDemande, cleDateRdv, useDemo } from "@/lib/store";

/*
 * Page praticien : un seul écran pour le téléphone et l'ordinateur (même contenu, même logique).
 * Seule la mise en page change :
 *  - ordinateur : disposition de la fiche patient d'Oralys Soins (colonne de 400 px à gauche,
 *    odontogramme en grand à droite et détail du rendez-vous sélectionné dessous) ;
 *  - téléphone : une colonne, le détail s'ouvre sous la carte du rendez-vous touché.
 * Sélectionner un rendez-vous met ses dents en avant sur l'odontogramme, comme dans Soins.
 */

type Motif = { nom: string; couleur: string };
const MOTIFS = {
  prothese: { nom: "Prothèse", couleur: "#A855F7" },
  soin: { nom: "Soin", couleur: "#3B82F6" },
  consultation: { nom: "Consultation", couleur: "#14B8A6" },
  endo: { nom: "Endodontie", couleur: "#F59E0B" },
  chirurgie: { nom: "Chirurgie", couleur: "#EF4444" },
  implanto: { nom: "Implantologie", couleur: "#0EA5E9" },
} satisfies Record<string, Motif>;

type RdvListe = {
  id: string;
  titre: string;
  date: string | null; // null = à planifier (carte en pointillés, comme dans Soins)
  heure?: string;
  duree: number;
  motif: Motif;
  passe: boolean;
  dents: number[];
  emphase: string | null; // appointmentId mis en avant sur l'odontogramme
  aConfirmer?: boolean;
  devis?: "couronne" | "implant";
};

type Onglet = "rdv" | "plans" | "paiement" | "chat" | "docs";
const ONGLETS: [Onglet, string, typeof CalendarDays][] = [
  ["rdv", "Rendez-vous", CalendarDays],
  ["plans", "Plans de traitement", Route],
  ["paiement", "Paiement", CreditCard],
  ["chat", "Échanges", MessageSquare],
  ["docs", "Documents", FileText],
];

export default function PraticienPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const cabinet = cabinets[(id as CabinetId) in cabinets ? (id as CabinetId) : "oralpes"];
  const traitant = cabinet.id === "oralpes";
  const { state } = useDemo();
  const { vue: vueApp } = useVue();
  const ordi = vueApp === "ordi";

  const signe = state.devisStatut === "signe";
  const implantSigne = state.devisImplantStatut === "signe";
  const pose = state.rdvs.find((r) => r.id === "pose");
  const rdvExtraction = state.rdvs.find((r) => r.titre === "Extraction de la 46");
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
  const verse = state.paiement?.montant ?? 0;
  const acompte = acompteDemande(state);
  const dernier = state.messages[state.messages.length - 1];
  const docs = documents.filter((d) => d.cabinet === cabinet.id);

  // Rendez-vous du cabinet : ceux de la démo (store) + l'historique du dossier
  const aVenir: RdvListe[] = traitant
    ? [
        {
          id: "pose",
          titre: "Préparation de la dent 36",
          date: pose?.date ?? null,
          heure: pose?.heure,
          duree: 60,
          motif: MOTIFS.prothese,
          passe: false,
          dents: [36],
          emphase: RDV_POSE_ID,
          aConfirmer: pose?.aConfirmer,
          devis: "couronne",
        },
        { id: "pose-couronne", titre: "Pose de la couronne", date: null, duree: 45, motif: MOTIFS.prothese, passe: false, dents: [36], emphase: RDV_POSE_ID, devis: "couronne" },
        {
          id: "extraction",
          titre: "Extraction de la 46",
          date: rdvExtraction?.date ?? null,
          heure: rdvExtraction?.heure,
          duree: 30,
          motif: MOTIFS.chirurgie,
          passe: false,
          dents: [46],
          emphase: RDV_EXTRACTION_ID,
          devis: "implant",
        },
        { id: "implant", titre: "Pose de l'implant", date: null, duree: 60, motif: MOTIFS.implanto, passe: false, dents: [46], emphase: RDV_IMPLANT_ID, devis: "implant" },
      ]
    : [];
  // Autres RDV du store pour ce cabinet (ex. créneau accepté dans les échanges)
  state.rdvs
    .filter((r) => r.cabinet === cabinet.id && r.id !== "pose" && r.titre !== "Extraction de la 46")
    .forEach((r) =>
      aVenir.push({ id: r.id, titre: r.titre, date: r.date, heure: r.heure, duree: parseInt(r.duree) || 30, motif: MOTIFS.consultation, passe: false, dents: [], emphase: null, aConfirmer: r.aConfirmer }),
    );
  // Datés d'abord (du plus proche au plus lointain), puis ceux à planifier
  aVenir.sort((a, b) => (a.date && b.date ? cleDateRdv({ date: a.date, heure: a.heure ?? "0:00" }) - cleDateRdv({ date: b.date, heure: b.heure ?? "0:00" }) : a.date ? -1 : b.date ? 1 : 0));
  const passes: RdvListe[] = traitant
    ? [
        { id: "consult", titre: "Consultation et devis", date: "mar. 2 déc.", heure: "10:30", duree: 30, motif: MOTIFS.consultation, passe: true, dents: [36, 46], emphase: RDV_POSE_ID, devis: "couronne" },
        { id: "rdv-12-nov", titre: "Soin de carie", date: "mer. 12 nov.", heure: "14:00", duree: 30, motif: MOTIFS.soin, passe: true, dents: [26], emphase: "rdv-12-nov" },
        { id: "rdv-2023", titre: "Couronne", date: "mer. 8 mars 2023", heure: "9:00", duree: 45, motif: MOTIFS.prothese, passe: true, dents: [47], emphase: "rdv-2023" },
        { id: "rdv-2022", titre: "Dévitalisation", date: "lun. 20 juin 2022", heure: "16:30", duree: 60, motif: MOTIFS.endo, passe: true, dents: [16], emphase: "rdv-2022" },
      ]
    : [];
  const liste = [...aVenir, ...passes];
  const prochainSoin = aVenir.find((r) => r.date && r.emphase) ?? aVenir.find((r) => r.emphase) ?? null;

  const [selId, setSelId] = useState<string | null>(prochainSoin?.id ?? null);
  const [onglet, setOnglet] = useState<Onglet>("rdv");
  const [vue, setVue] = useState<"odonto" | "radio">("odonto");
  const [agrandi, setAgrandi] = useState(false);
  const sel = liste.find((r) => r.id === selId) ?? null;

  const actesDuRdv = (r: RdvListe) =>
    [...actesPrevus.map((t) => ({ t, statut: "prevu" as const })), ...actesRealises.map((t) => ({ t, statut: "fait" as const }))].flatMap(({ t, statut }) =>
      t.appointmentItems.filter((a) => a.appointmentId === r.emphase && r.emphase).flatMap((a) => a.items.map((i) => ({ ...i, dent: t.toothIso, statut }))),
    );

  const odontoProps = {
    structure: STRUCTURE_ADULTE,
    realises: traitant ? actesRealises : [],
    prevus: traitant ? actesPrevus : [],
    dentsAvecRadio: traitant ? dentsAvecRadio : [],
    rdvMisEnAvant: sel?.emphase ?? null,
    dentInitiale: sel?.dents[0] ?? null,
    lienActePrevu: sel?.devis === "implant" ? "/devis/implant-46?depuis=oralpes" : "/devis/couronne-36?depuis=oralpes",
  };

  /* ---------- Blocs communs aux deux vues ---------- */

  const identite = (
    <div className="flex items-center gap-3">
      {ordi && (
        <button
          aria-label="Retour"
          onClick={() => router.push("/accueil")}
          className="flex size-8 shrink-0 items-center justify-center rounded-md border border-slate-200 text-primary hover:bg-slate-50"
        >
          <ChevronLeft className="size-4" />
        </button>
      )}
      <Avatar className={ordi ? "size-10 text-xs" : "size-12 text-sm"}>{cabinet.initiales}</Avatar>
      <div className="min-w-0 flex-1">
        <div className={cn("truncate font-heading font-semibold", ordi ? "text-base" : "text-heading-lg")}>{cabinet.praticien}</div>
        <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin className="size-3 shrink-0" /> {cabinet.nom} · {cabinet.adresse}
        </div>
      </div>
      {ordi && (
        <>
          <button title="Appeler" aria-label="Appeler" className="flex size-8 items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">
            <Phone className="size-3.5" />
          </button>
          <button title="Itinéraire" aria-label="Itinéraire" className="flex size-8 items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">
            <MapPin className="size-3.5" />
          </button>
        </>
      )}
    </div>
  );

  const boutonFocus =
    vue === "odonto" && traitant ? (
      <button
        onClick={() => setSelId(sel ? null : (prochainSoin?.id ?? null))}
        aria-pressed={!!sel}
        className={cn(
          "inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-colors",
          sel ? "text-muted-foreground hover:bg-slate-100" : "bg-vert-citron-200 text-primary",
        )}
      >
        {sel ? (
          <>
            <X className="size-3.5" /> Tout afficher
          </>
        ) : (
          <>
            <Crosshair className="size-3.5" /> Prochain soin
          </>
        )}
      </button>
    ) : null;

  const odontogramme = (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-2.5", ordi && "rounded-md border-0 p-3")}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <div className="flex shrink-0 rounded-md bg-slate-100 p-0.5 text-[11px] font-semibold">
          {(["odonto", "radio"] as const).map((v) => (
            <button key={v} onClick={() => setVue(v)} className={cn("rounded px-2.5 py-1", vue === v ? "bg-white text-primary shadow-sm" : "text-muted-foreground")}>
              {v === "odonto" ? "Odontogramme" : "Radio"}
            </button>
          ))}
        </div>
        <span className="min-w-0 flex-1 truncate text-[11px] text-muted-foreground">{ordi && sel && vue === "odonto" ? sel.titre : ""}</span>
        {boutonFocus}
        {vue === "odonto" && (
          <button onClick={() => setAgrandi(true)} aria-label="Agrandir l'odontogramme" title="Agrandir" className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-slate-100">
            <Maximize2 className="size-3.5" />
          </button>
        )}
      </div>
      {vue === "odonto" ? (
        <div className={cn(ordi && "px-6")}>
          <OdontogrammePatient key={sel?.dents[0] ?? "tout"} {...odontoProps} />
        </div>
      ) : (
        <div className={cn("relative flex items-end overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_center,#5c6d84_0%,#172a3a_70%)] p-3", ordi ? "aspect-[2.6/1]" : "aspect-[2.2/1]")}>
          <div className="absolute inset-x-6 top-1/2 h-8 -translate-y-1/2 rounded-[50%] border-2 border-white/25" />
          <span className="relative text-[11px] font-medium text-white/80">{traitant ? "Radio panoramique · 2 déc." : "Radio partagée par Dr Moreau via Oralink"}</span>
        </div>
      )}
    </div>
  );

  const lienDevis = (type: "couronne" | "implant") =>
    type === "couronne" ? (
      <Link href="/devis/couronne-36?depuis=oralpes" className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm hover:bg-slate-50">
        <span>
          <b>Devis {devis.titre.toLowerCase()}</b>
          <span className="block text-xs text-muted-foreground">{signe ? `${o.libelle} · ${euros(o.prix)}` : `3 options · à valider avant le ${devis.echeance}`}</span>
        </span>
        <span className="flex items-center gap-2">
          {signe ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À signer</Badge>}
          <ChevronRight className="size-4 text-slate-400" />
        </span>
      </Link>
    ) : (
      <Link href="/devis/implant-46?depuis=oralpes" className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm hover:bg-slate-50">
        <span>
          <b>Devis {devisImplant.titre.toLowerCase()}</b>
          <span className="block text-xs text-muted-foreground">{implantSigne ? "Signé" : `3 étapes · à valider avant le ${devisImplant.echeance}`}</span>
        </span>
        <span className="flex items-center gap-2">
          {implantSigne ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À signer</Badge>}
          <ChevronRight className="size-4 text-slate-400" />
        </span>
      </Link>
    );

  // Détail d'un rendez-vous : actes, devis, acompte (sous l'odontogramme sur ordi, sous la carte sur téléphone)
  const detail = (r: RdvListe) => {
    const actes = actesDuRdv(r);
    return (
      <div className="space-y-3">
        {ordi && (
          <div>
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: r.motif.couleur }} />
              <span className="text-xs font-semibold text-muted-foreground">{r.motif.nom}</span>
            </div>
            <h2 className="mt-1 text-heading-lg">{r.titre}</h2>
            <p className="text-sm text-muted-foreground">
              {r.date ? `${r.date}${r.heure ? ` · ${r.heure}` : ""}` : "À planifier"} · {r.duree} min · {cabinet.praticien}
            </p>
          </div>
        )}
        {r.aConfirmer && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm">
            <span>Créneau réservé. Versez l&apos;acompte pour le confirmer.</span>
            <Button href="/devis/acompte" className="h-9 w-auto px-4 text-sm">
              Verser {euros(acompte)}
            </Button>
          </div>
        )}
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Actes</div>
          <ul className="mt-1.5 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
            {actes.length === 0 && <li className="px-3 py-2.5 text-sm text-muted-foreground">Examen et explications, pas d&apos;acte sur les dents.</li>}
            {actes.map((a) => (
              <li key={a.id} className="flex items-center gap-2.5 px-3 py-2.5 text-sm">
                <span className="rounded border border-slate-200 px-1.5 py-0.5 text-xs font-semibold">{a.dent}</span>
                <span className="min-w-0 flex-1">{a.label}</span>
                {a.code && <span className="text-xs text-muted-foreground">{a.code}</span>}
                {a.statut === "prevu" ? <Badge tone="rose">Prévu</Badge> : <Badge tone="glacier">Fait</Badge>}
              </li>
            ))}
          </ul>
        </div>
        {r.devis && lienDevis(r.devis)}
      </div>
    );
  };

  const etapesCouronne = [
    { titre: "Consultation et devis", detail: signe ? "2 déc. · devis signé" : "2 déc. · devis à valider", etat: signe ? "fait" : "encours" },
    {
      titre: "Préparation de la dent 36",
      detail: pose ? `${pose.date} · ${pose.heure}${pose.aConfirmer ? " · à confirmer" : ""}` : "à planifier après signature",
      etat: signe ? "encours" : "avenir",
    },
    { titre: "Pose de la couronne", detail: "janvier", etat: "avenir" },
    { titre: "Contrôle", detail: "rappel automatique à 6 mois", etat: "avenir" },
  ] as const;

  const contenuOnglet = (
    <div className="space-y-2.5">
      {onglet === "rdv" && (
        <>
          <Button variant="outline" href={`/ecrire?cabinet=${cabinet.id}&motif=rdv`} className="h-10 text-sm">
            <CalendarPlus /> Demander un rendez-vous
          </Button>
          {liste.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">Pas de rendez-vous chez {cabinet.praticien}.</p>
          )}
          {liste.map((r, i) => (
            <div key={r.id}>
              {r.passe && (i === 0 || !liste[i - 1].passe) && <div className="mb-2.5 mt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Passés</div>}
              <CarteRdv
                r={r}
                selectionne={selId === r.id}
                onClick={() => setSelId(selId === r.id ? null : r.id)}
                badgeDevis={r.devis === "implant" && !implantSigne && !r.date ? "Devis à signer" : r.id === "consult" ? (signe ? "Devis signé" : "Devis à signer") : null}
              />
              {/* Téléphone : le détail s'ouvre sous la carte */}
              {!ordi && selId === r.id && <div className="mt-2 rounded-lg bg-slate-50 p-3">{detail(r)}</div>}
            </div>
          ))}
        </>
      )}

      {onglet === "plans" &&
        (traitant ? (
          <>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Plan de traitement · dent 36</div>
              <div className="relative">
                <div className="absolute bottom-3 left-[11px] top-3 w-0.5 bg-slate-200" />
                {etapesCouronne.map((e) => (
                  <div key={e.titre} className="relative flex items-start gap-3 pb-3 last:pb-0">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full",
                        e.etat === "fait" && "bg-primary text-vert-citron-200",
                        e.etat === "encours" && "bg-vert-citron-200 ring-4 ring-vert-citron-100",
                        e.etat === "avenir" && "border-2 border-slate-200 bg-white",
                      )}
                    >
                      {e.etat === "fait" && <Check className="size-3" strokeWidth={3} />}
                    </span>
                    <div>
                      <div className={cn("text-sm font-semibold", e.etat === "avenir" && "text-muted-foreground")}>{e.titre}</div>
                      <div className="text-xs text-muted-foreground">{e.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3">{lienDevis("couronne")}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Plan de traitement · dent 46</div>
              <FriseImplant signe={implantSigne} compact />
              <div className="mt-3">{lienDevis("implant")}</div>
            </div>
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">Pas de plan de traitement en cours chez {cabinet.praticien}.</p>
        ))}

      {onglet === "paiement" &&
        (traitant ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs text-muted-foreground">Déjà versé</div>
                <div className="font-heading text-2xl font-semibold">{euros(verse)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs text-muted-foreground">Reste couronne</div>
                <div className="font-heading text-2xl font-semibold">
                  {f.exact ? euros(Math.max(f.min - verse, 0)) : `${Math.max(f.min - verse, 0)}-${euros(Math.max(f.max - verse, 0))}`}
                </div>
              </div>
            </div>
            {!f.exact && <p className="text-xs text-muted-foreground">Fourchette tant que votre mutuelle n&apos;est pas renseignée.</p>}
            {pose?.aConfirmer && acompte > 0 && <Button href="/devis/acompte">Verser l&apos;acompte de {euros(acompte)}</Button>}
            {!signe && (
              <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-muted-foreground">
                Reste à charge estimé : {texteFourchette(f)}. Rien à régler avant la signature du devis.
              </p>
            )}
            {state.paiement && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm">
                <span>
                  <b>Acompte</b>
                  <span className="block text-xs text-muted-foreground">Payé dans l&apos;app{state.signeAuFauteuil ? " · au cabinet" : ""}</span>
                </span>
                <b>{euros(state.paiement.montant)}</b>
              </div>
            )}
          </>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">Aucun paiement.</p>
        ))}

      {onglet === "chat" && (
        <Link href="/echanges" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
            <MessageSquare className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Discussion avec {cabinet.nom}</span>
            <span className="block truncate text-xs text-muted-foreground">{traitant && dernier ? dernier.texte : "Aucun message"}</span>
          </span>
          <ChevronRight className="size-4 text-slate-400" />
        </Link>
      )}

      {onglet === "docs" &&
        docs.map((d) => (
          <Link
            key={d.id}
            href={d.href ? `${d.href}?depuis=oralpes` : "/documents"}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50"
          >
            <span>
              <span className="block text-sm font-semibold">{d.titre}</span>
              <span className="block text-xs text-muted-foreground">{d.type === "devis" && signe ? "Signé" : d.detail}</span>
            </span>
            {d.type === "devis" ? (
              <ChevronRight className="size-4 text-slate-400" />
            ) : (
              <Badge tone="glacier">
                {d.type === "pdf" ? <Download className="size-3" /> : <Eye className="size-3" />} {d.type === "pdf" ? "PDF" : "Voir"}
              </Badge>
            )}
          </Link>
        ))}
    </div>
  );

  const onglets = (
    <div className={cn("no-scrollbar flex gap-1.5 overflow-x-auto", ordi ? "flex-wrap" : "-mx-4 px-4")}>
      {ONGLETS.map(([k, label, Icon]) => (
        <button
          key={k}
          onClick={() => setOnglet(k)}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
            onglet === k ? "border-primary bg-primary text-white" : "border-slate-200 bg-white text-primary hover:bg-slate-50",
          )}
        >
          <Icon className="size-3.5" /> {label}
        </button>
      ))}
    </div>
  );

  const pleinEcran = agrandi && (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">Odontogramme · {cabinet.praticien}</div>
          <div className="truncate text-[11px] text-muted-foreground">{sel ? sel.titre : "Tout le dossier"} · touchez une dent pour le détail</div>
        </div>
        {boutonFocus}
        <button onClick={() => setAgrandi(false)} aria-label="Fermer" className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-primary hover:bg-slate-50">
          <X className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col justify-center overflow-y-auto p-4">
        <div className="mx-auto w-full max-w-5xl">
          <OdontogrammePatient key={`plein-${sel?.dents[0] ?? "tout"}`} {...odontoProps} zoom={ordi ? 1 : 2.2} />
        </div>
      </div>
    </div>
  );

  /* ---------- Mise en page ---------- */

  if (ordi)
    return (
      <div className="grid h-dvh min-h-0 grid-cols-[minmax(0,400px)_1fr]">
        <div className="flex min-h-0 flex-col overflow-y-auto border-r border-slate-200 bg-white">
          <div className="sticky top-0 z-20 space-y-3 border-b border-slate-200 bg-white p-4">
            {identite}
            {onglets}
          </div>
          <div className="flex-1 p-4">{contenuOnglet}</div>
        </div>
        <div className="flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto bg-slate-100 p-4">
          <div className="shrink-0">{odontogramme}</div>
          {sel && (
            <div className="rounded-md bg-white p-5">
              <div className="max-w-2xl">{detail(sel)}</div>
            </div>
          )}
        </div>
        {pleinEcran}
      </div>
    );

  return (
    <Screen>
      <TopBar back="/accueil" title={cabinet.praticien} />
      <Body>
        {identite}
        <div className="mt-3 flex gap-2">
          <Button variant="outline" className="h-9 flex-1 text-sm">
            <Phone /> Appeler
          </Button>
          <Button variant="outline" className="h-9 flex-1 text-sm">
            <MapPin /> Itinéraire
          </Button>
        </div>
        <div className="-mx-2 mt-4">{odontogramme}</div>
        <div className="mt-4">{onglets}</div>
        <div className="mt-3 pb-6">{contenuOnglet}</div>
      </Body>
      {pleinEcran}
    </Screen>
  );
}

// Carte de rendez-vous reprise d'AppointmentListCard (Soins) : barre de couleur du motif à gauche,
// date · heure en gras, badge du motif · durée, pointillés si à planifier, grisée si passée.
function CarteRdv({ r, selectionne, onClick, badgeDevis }: { r: RdvListe; selectionne: boolean; onClick: () => void; badgeDevis: string | null }) {
  const muted = r.passe ? "text-muted-foreground" : "text-foreground";
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex w-full flex-col gap-1.5 overflow-hidden rounded-md border border-l-0 border-slate-200 p-3 pl-5 text-left text-sm transition-all",
        !r.date && "border-dashed",
        r.passe && !selectionne && "bg-slate-50",
        selectionne ? "shadow-lg" : "bg-white hover:shadow-sm",
      )}
      style={selectionne ? { background: `${r.motif.couleur}0F` } : undefined}
    >
      <span aria-hidden className="pointer-events-none absolute -inset-y-px left-0 w-2" style={{ background: r.motif.couleur, opacity: selectionne ? 1 : r.passe ? 0.35 : 0.6 }} />
      <div className="flex items-center gap-1.5">
        {r.date ? (
          <>
            <span className={cn("font-semibold", muted)}>{r.date}</span>
            {r.heure && (
              <>
                <span className="size-0.5 rounded-full bg-current" />
                <span className={cn("font-semibold", muted)}>{r.heure}</span>
              </>
            )}
          </>
        ) : (
          <span className="rounded bg-primary px-2 py-0.5 text-xs font-semibold text-white">À planifier</span>
        )}
        <span className="flex-1" />
        {r.aConfirmer && <Badge tone="rose">À confirmer</Badge>}
        {badgeDevis && <Badge tone={badgeDevis === "Devis signé" ? "citron" : "rose"}>{badgeDevis}</Badge>}
      </div>
      <div className={cn("flex items-center gap-1.5", muted)}>
        <span className="rounded px-1.5 py-0.5 text-xs font-semibold" style={{ background: `${r.motif.couleur}1F`, color: r.motif.couleur }}>
          {r.motif.nom}
        </span>
        <span className="size-0.5 rounded-full bg-current" />
        <span className="opacity-50">{r.duree}min</span>
      </div>
      <div className={cn("flex items-center gap-2", muted)}>
        <span className="truncate">{r.titre}</span>
        {r.dents.map((d) => (
          <span key={d} className="rounded border border-slate-200 px-1 text-[11px] font-semibold">
            {d}
          </span>
        ))}
      </div>
    </button>
  );
}

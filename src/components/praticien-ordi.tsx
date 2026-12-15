"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  Eye,
  FileText,
  MapPin,
  MessageSquare,
  Phone,
  CalendarDays,
} from "lucide-react";
import { Avatar, Badge, Button, cn } from "@/components/ui";
import { OdontogrammePatient } from "@/components/odontogramme-oralys/OdontogrammePatient";
import { RDV_EXTRACTION_ID, RDV_IMPLANT_ID, RDV_POSE_ID, STRUCTURE_ADULTE, actesPrevus, actesRealises, dentsAvecRadio } from "@/lib/odontogramme-demo";
import { cabinets, devis, devisImplant, documents, euros, fourchette, texteFourchette } from "@/lib/data";
import { acompteDemande, useDemo } from "@/lib/store";

/*
 * Vue ordinateur de la page praticien, calquée sur la fiche patient d'Oralys Soins
 * (PatientPageContent) : colonne de gauche de 400 px avec le bloc d'identité et la liste
 * des rendez-vous, colonne de droite avec l'odontogramme en grand et, dessous, le détail
 * du rendez-vous sélectionné avec le hub (Paiement, Échanges, Documents) en haut à droite.
 * Comme dans Soins, sélectionner un rendez-vous met ses dents en avant sur l'odontogramme.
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
  devis?: boolean;
  devisImplant?: boolean;
};

type Panneau = "rdv" | "paiement" | "chat" | "docs";

export function PraticienOrdi({ cabinetId }: { cabinetId: keyof typeof cabinets }) {
  const router = useRouter();
  const cabinet = cabinets[cabinetId];
  const traitant = cabinet.id === "oralpes";
  const { state } = useDemo();
  const signe = state.devisStatut === "signe";
  const pose = state.rdvs.find((r) => r.id === "pose");
  const rdvExtraction = state.rdvs.find((r) => r.titre === "Extraction de la 46");
  const implantSigne = state.devisImplantStatut === "signe";
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
  const verse = state.paiement?.montant ?? 0;
  const acompte = acompteDemande(state);
  const dernier = state.messages[state.messages.length - 1];
  const docs = documents.filter((d) => d.cabinet === cabinet.id);

  const liste: RdvListe[] = traitant
    ? [
        { id: "implant", titre: "Pose de l'implant", date: null, duree: 60, motif: MOTIFS.implanto, passe: false, dents: [46], emphase: RDV_IMPLANT_ID, devisImplant: true },
        {
          id: "extraction",
          titre: "Extraction de la 46",
          date: rdvExtraction ? rdvExtraction.date : null,
          heure: rdvExtraction?.heure,
          duree: 30,
          motif: MOTIFS.chirurgie,
          passe: false,
          dents: [46],
          emphase: RDV_EXTRACTION_ID,
          devisImplant: true,
        },
        { id: "pose-couronne", titre: "Pose de la couronne", date: null, duree: 45, motif: MOTIFS.prothese, passe: false, dents: [36], emphase: RDV_POSE_ID },
        {
          id: "pose",
          titre: "Préparation de la dent 36",
          date: pose ? pose.date : null,
          heure: pose?.heure,
          duree: 60,
          motif: MOTIFS.prothese,
          passe: false,
          dents: [36],
          emphase: RDV_POSE_ID,
          aConfirmer: pose?.aConfirmer,
        },
        { id: "consult", titre: "Consultation et devis", date: "mar. 2 déc.", heure: "10:30", duree: 30, motif: MOTIFS.consultation, passe: true, dents: [36], emphase: RDV_POSE_ID, devis: true },
        { id: "rdv-12-nov", titre: "Soin de carie", date: "mer. 12 nov.", heure: "14:00", duree: 30, motif: MOTIFS.soin, passe: true, dents: [26], emphase: "rdv-12-nov" },
        { id: "rdv-2023", titre: "Couronne", date: "mer. 8 mars 2023", heure: "9:00", duree: 45, motif: MOTIFS.prothese, passe: true, dents: [47], emphase: "rdv-2023" },
        { id: "rdv-2022", titre: "Dévitalisation", date: "lun. 20 juin 2022", heure: "16:30", duree: 60, motif: MOTIFS.endo, passe: true, dents: [16], emphase: "rdv-2022" },
      ]
    : [];

  const [selId, setSelId] = useState<string | null>(traitant ? "pose" : null);
  const [panneau, setPanneau] = useState<Panneau>("rdv");
  const [vue, setVue] = useState<"odonto" | "radio">("odonto");
  const sel = liste.find((r) => r.id === selId) ?? null;

  const actesDuRdv = sel
    ? [
        ...actesPrevus.map((t) => ({ t, statut: "prevu" as const })),
        ...actesRealises.map((t) => ({ t, statut: "fait" as const })),
      ].flatMap(({ t, statut }) =>
        t.appointmentItems
          .filter((a) => a.appointmentId === sel.emphase)
          .flatMap((a) => a.items.map((i) => ({ ...i, dent: t.toothIso, statut }))),
      )
    : [];

  return (
    <div className="grid h-dvh min-h-0 grid-cols-[minmax(0,400px)_1fr]">
      {/* Colonne de gauche : identité + liste des rendez-vous */}
      <div className="flex min-h-0 flex-col overflow-y-auto border-r border-slate-200 bg-white">
        <div className="sticky top-0 z-20 border-b border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <button
              aria-label="Retour"
              onClick={() => router.push("/accueil")}
              className="flex size-8 shrink-0 items-center justify-center rounded-md border border-slate-200 text-primary hover:bg-slate-50"
            >
              <ChevronLeft className="size-4" />
            </button>
            <Avatar className="size-10 text-xs">{cabinet.initiales}</Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate font-heading text-base font-semibold">{cabinet.praticien}</div>
              <div className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                <MapPin className="size-3 shrink-0" /> {cabinet.nom} · {cabinet.adresse}
              </div>
            </div>
            <button title="Appeler" aria-label="Appeler" className="flex size-8 items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">
              <Phone className="size-3.5" />
            </button>
            <button title="Itinéraire" aria-label="Itinéraire" className="flex size-8 items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">
              <MapPin className="size-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 p-4">
          <Button variant="outline" href="/ecrire" className="h-9 text-sm">
            <CalendarPlus /> Demander un rendez-vous
          </Button>
          {liste.length === 0 && (
            <p className="rounded-md border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">
              Pas de rendez-vous chez {cabinet.praticien}.
            </p>
          )}
          {liste.map((r, i) => (
            <div key={r.id}>
              {i > 0 && r.passe && !liste[i - 1].passe && (
                <div className="mb-3 mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Passés</div>
              )}
              <CarteRdv
                r={r}
                selectionne={selId === r.id}
                onClick={() => {
                  setSelId(selId === r.id ? null : r.id);
                  setPanneau("rdv");
                }}
                signe={signe}
                implantSigneCarte={implantSigne}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Colonne de droite : odontogramme puis détail */}
      <div className="flex min-h-0 min-w-0 flex-col gap-4 overflow-y-auto bg-slate-100 p-4">
        <div className="relative shrink-0 rounded-md bg-white p-2">
          <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
            <div className="flex rounded-md bg-slate-100 p-0.5 text-xs font-semibold">
              {(["odonto", "radio"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setVue(v)}
                  className={cn("rounded px-2.5 py-1", vue === v ? "bg-white text-primary shadow-sm" : "text-muted-foreground")}
                >
                  {v === "odonto" ? "Odontogramme" : "Radio"}
                </button>
              ))}
            </div>
            {sel && vue === "odonto" && (
              <button onClick={() => setSelId(null)} className="rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-slate-100">
                Tout afficher
              </button>
            )}
          </div>
          {vue === "odonto" ? (
            <div className="px-6 pt-8">
              <OdontogrammePatient
                key={sel?.dents[0] ?? "tout"}
                structure={STRUCTURE_ADULTE}
                realises={traitant ? actesRealises : []}
                prevus={traitant ? actesPrevus : []}
                dentsAvecRadio={traitant ? dentsAvecRadio : []}
                rdvMisEnAvant={sel?.emphase ?? null}
                dentInitiale={sel?.dents[0] ?? null}
                lienActePrevu="/devis/couronne-36"
              />
            </div>
          ) : (
            <div className="relative mt-10 flex aspect-[2.6/1] items-end overflow-hidden rounded-md bg-[radial-gradient(ellipse_at_center,#5c6d84_0%,#172a3a_70%)] p-4">
              <div className="absolute inset-x-16 top-1/2 h-16 -translate-y-1/2 rounded-[50%] border-2 border-white/25" />
              <span className="relative text-xs font-medium text-white/80">
                {traitant ? "Radio panoramique · 2 déc." : "Radio partagée par Dr Moreau via Oralink"}
              </span>
            </div>
          )}
        </div>

        <div className="relative min-h-64 rounded-md bg-white p-5">
          {/* Hub, comme PatientClinicHub en haut à droite dans Soins */}
          <div className="float-right ml-4 flex gap-1 rounded-md bg-slate-100 p-0.5">
            {(
              [
                ["rdv", CalendarDays, "Rendez-vous"],
                ["paiement", CreditCard, "Paiement"],
                ["chat", MessageSquare, "Échanges"],
                ["docs", FileText, "Documents"],
              ] as const
            ).map(([p, Icon, label]) => (
              <button
                key={p}
                onClick={() => setPanneau(p)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold",
                  panneau === p ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-primary",
                )}
              >
                <Icon className="size-3.5" /> {label}
              </button>
            ))}
          </div>

          {panneau === "rdv" &&
            (sel ? (
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: sel.motif.couleur }} />
                  <span className="text-xs font-semibold text-muted-foreground">{sel.motif.nom}</span>
                </div>
                <h2 className="mt-1 text-heading-lg">{sel.titre}</h2>
                <p className="text-sm text-muted-foreground">
                  {sel.date ? `${sel.date}${sel.heure ? ` · ${sel.heure}` : ""}` : "À planifier"} · {sel.duree} min · {cabinet.praticien}
                </p>
                {sel.aConfirmer && (
                  <div className="mt-4 flex items-center justify-between rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm">
                    <span>Créneau réservé. Versez l&apos;acompte pour le confirmer.</span>
                    <Button href="/devis/acompte" className="h-9 w-auto px-4 text-sm">
                      Verser {euros(acompte)}
                    </Button>
                  </div>
                )}
                <div className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actes</div>
                <ul className="mt-2 divide-y divide-slate-100 rounded-md border border-slate-200">
                  {actesDuRdv.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">Examen et explications, pas d&apos;acte sur les dents.</li>}
                  {actesDuRdv.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                      <span className="rounded border border-slate-200 px-1.5 py-0.5 text-xs font-semibold">{a.dent}</span>
                      <span className="flex-1">{a.label}</span>
                      {a.code && <span className="text-xs text-muted-foreground">{a.code}</span>}
                      {a.statut === "prevu" ? <Badge tone="rose">Prévu</Badge> : <Badge tone="glacier">Fait</Badge>}
                    </li>
                  ))}
                </ul>
                {sel.devisImplant && (
                  <Link href="/devis/implant-46" className="mt-4 flex items-center justify-between rounded-md border border-slate-200 px-4 py-3 text-sm hover:bg-slate-50">
                    <span>
                      <b>Devis {devisImplant.titre.toLowerCase()}</b>
                      <span className="block text-xs text-muted-foreground">{implantSigne ? "Signé" : `3 étapes · à valider avant le ${devisImplant.echeance}`}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      {implantSigne ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À signer</Badge>}
                      <ChevronRight className="size-4 text-slate-400" />
                    </span>
                  </Link>
                )}
                {(sel.devis || sel.emphase === RDV_POSE_ID) && (
                  <Link href="/devis/couronne-36" className="mt-4 flex items-center justify-between rounded-md border border-slate-200 px-4 py-3 text-sm hover:bg-slate-50">
                    <span>
                      <b>Devis {devis.titre.toLowerCase()}</b>
                      <span className="block text-xs text-muted-foreground">
                        {signe ? `${o.libelle} · ${euros(o.prix)}` : `3 options · à valider avant le ${devis.echeance}`}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      {signe ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À signer</Badge>}
                      <ChevronRight className="size-4 text-slate-400" />
                    </span>
                  </Link>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Sélectionnez un rendez-vous à gauche pour voir ses actes et ses dents sur l&apos;odontogramme.</p>
            ))}

          {panneau === "paiement" && (
            <div className="max-w-2xl">
              {traitant ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-md border border-slate-200 p-4">
                      <div className="text-xs text-muted-foreground">Déjà versé</div>
                      <div className="font-heading text-2xl font-semibold">{euros(verse)}</div>
                    </div>
                    <div className="rounded-md border border-slate-200 p-4">
                      <div className="text-xs text-muted-foreground">Reste à charge</div>
                      <div className="font-heading text-2xl font-semibold">
                        {f.exact ? euros(Math.max(f.min - verse, 0)) : `${Math.max(f.min - verse, 0)}-${euros(Math.max(f.max - verse, 0))}`}
                      </div>
                    </div>
                  </div>
                  {!f.exact && <p className="mt-2 text-xs text-muted-foreground">Fourchette tant que votre mutuelle n&apos;a pas répondu.</p>}
                  {!signe && <p className="mt-3 text-sm text-muted-foreground">Reste à charge estimé : {texteFourchette(f)}. Rien à régler avant la signature du devis.</p>}
                  {pose?.aConfirmer && acompte > 0 && (
                    <Button href="/devis/acompte" className="mt-4 w-auto px-5">
                      Verser l&apos;acompte de {euros(acompte)}
                    </Button>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Aucun paiement.</p>
              )}
            </div>
          )}

          {panneau === "chat" && (
            <div className="max-w-2xl">
              <Link href="/echanges" className="flex items-center gap-3 rounded-md border border-slate-200 p-4 hover:bg-slate-50">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-vert-citron-200 text-primary">
                  <MessageSquare className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">Discussion avec {cabinet.nom}</span>
                  <span className="block truncate text-xs text-muted-foreground">{traitant && dernier ? dernier.texte : "Aucun message"}</span>
                </span>
                <ChevronRight className="size-4 text-slate-400" />
              </Link>
            </div>
          )}

          {panneau === "docs" && (
            <ul className="max-w-2xl divide-y divide-slate-100">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    <b>{d.titre}</b>
                    <span className="block text-xs text-muted-foreground">{d.type === "devis" && signe ? "Signé" : d.detail}</span>
                  </span>
                  {d.type === "devis" ? (
                    <Link href="/devis/couronne-36" className="text-xs font-semibold underline">
                      Ouvrir
                    </Link>
                  ) : (
                    <Badge tone="glacier">
                      {d.type === "pdf" ? <Download className="size-3" /> : <Eye className="size-3" />} {d.type === "pdf" ? "PDF" : "Voir"}
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// Carte de rendez-vous reprise d'AppointmentListCard (Soins) : barre de couleur du motif à gauche,
// date · heure en gras, badge du motif · durée, pointillés si à planifier, grisée si passée.
function CarteRdv({ r, selectionne, onClick, signe, implantSigneCarte }: { r: RdvListe; selectionne: boolean; onClick: () => void; signe: boolean; implantSigneCarte: boolean }) {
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
        {r.devisImplant && !r.date && !implantSigneCarte && <Badge tone="rose">Devis à signer</Badge>}
        {r.devis && (signe ? <Badge tone="citron">Devis signé</Badge> : <Badge tone="rose">Devis à signer</Badge>)}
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

"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  ChevronRight,
  Crosshair,
  Download,
  Eye,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  X,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Body,
  Button,
  Card,
  Chip,
  Screen,
  TopBar,
  cn,
} from "@/components/ui";
import { OdontogrammePatient } from "@/components/odontogramme-oralys/OdontogrammePatient";
import {
  RDV_POSE_ID,
  STRUCTURE_ADULTE,
  actesPrevus,
  actesRealises,
  dentsAvecRadio,
} from "@/lib/odontogramme-demo";
import {
  cabinets,
  devis,
  documents,
  euros,
  fourchette,
  texteFourchette,
  type CabinetId,
} from "@/lib/data";
import { acompteDemande, useDemo, trierRdvs } from "@/lib/store";
import { useVue } from "@/components/vue-patient";
import { PraticienOrdi } from "@/components/praticien-ordi";
import { FriseImplant } from "@/components/plan-implant";

type Onglet = "rdv" | "paiement" | "chat" | "docs";

export default function PraticienPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const cabinet =
    cabinets[(id as CabinetId) in cabinets ? (id as CabinetId) : "oralpes"];
  const { state } = useDemo();
  const [vue, setVue] = useState<"odonto" | "radio">("odonto");
  const [onglet, setOnglet] = useState<Onglet>("rdv");
  const [focusSoin, setFocusSoin] = useState(true);
  const [agrandi, setAgrandi] = useState(false);
  const { vue: vueApp } = useVue();
  // Sur téléphone, la vue agrandie dessine le schéma 2,2 fois plus large que l'écran et le fait défiler.
  const pleinEcranZoom = vueApp === "ordi" ? 1 : 2.2;
  const traitant = cabinet.id === "oralpes";
  const docs = documents.filter((d) => d.cabinet === cabinet.id);
  const rdvs = trierRdvs(state.rdvs.filter((r) => r.cabinet === cabinet.id));
  const signe = state.devisStatut === "signe";
  const pose = state.rdvs.find((r) => r.id === "pose");
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
  const verse = state.paiement?.montant ?? 0;
  const acompte = acompteDemande(state);
  const dernier = state.messages[state.messages.length - 1];

  const etapes = [
    {
      titre: "Consultation et devis",
      detail: signe ? "2 déc. · devis signé" : "2 déc. · devis à valider",
      etat: signe ? "fait" : "encours",
      devis: true,
    },
    {
      titre: "Préparation de la dent 36",
      detail: pose
        ? `${pose.date} · ${pose.heure}${pose.aConfirmer ? " · à confirmer" : ""}`
        : "à planifier après signature",
      etat: signe ? "encours" : "avenir",
    },
    { titre: "Pose de la couronne", detail: "janvier", etat: "avenir" },
  ] as const;

  // Vue ordinateur : mise en page de la fiche patient d'Oralys Soins, articulée autour de l'odontogramme
  if (vueApp === "ordi") return <PraticienOrdi cabinetId={cabinet.id} />;

  return (
    <Screen>
      <TopBar back="/accueil" title={cabinet.praticien} />
      <Body>
        <div className="flex items-center gap-3">
          <Avatar className="size-12 text-sm">{cabinet.initiales}</Avatar>
          <div className="min-w-0">
            <h1 className="text-heading-lg">{cabinet.praticien}</h1>
            <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" /> {cabinet.nom} ·{" "}
              {cabinet.adresse}
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" className="h-9 flex-1 text-sm">
            <Phone /> Appeler
          </Button>
          <Button variant="outline" className="h-9 flex-1 text-sm">
            <MapPin /> Itinéraire
          </Button>
        </div>

        <div>
          {/* Odontogramme ou radio, comme dans le dossier Oralys du cabinet.
            Commandes sur une seule ligne compacte pour laisser toute la place au schéma. */}
          <Card className="-mx-2 mt-4 p-2.5">
            <div className="mb-1.5 flex items-center gap-1.5">
              <div className="flex rounded-md bg-slate-100 p-0.5 text-[11px] font-semibold">
                {(["odonto", "radio"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setVue(v)}
                    className={cn(
                      "rounded px-2.5 py-1",
                      vue === v
                        ? "bg-white text-primary shadow-sm"
                        : "text-muted-foreground",
                    )}
                  >
                    {v === "odonto" ? "Odontogramme" : "Radio"}
                  </button>
                ))}
              </div>
              <span className="flex-1" />
              {vue === "odonto" && traitant && (
                <button
                  onClick={() => setFocusSoin(!focusSoin)}
                  aria-pressed={focusSoin}
                  title={
                    focusSoin
                      ? "Afficher tout mon dossier"
                      : "Mettre en avant mon prochain soin"
                  }
                  className={cn(
                    "inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-colors",
                    focusSoin
                      ? "bg-vert-citron-200 text-primary"
                      : "text-muted-foreground hover:bg-slate-100",
                  )}
                >
                  <Crosshair className="size-3.5" /> Prochain soin
                </button>
              )}
              {vue === "odonto" && (
                <button
                  onClick={() => setAgrandi(true)}
                  aria-label="Agrandir l'odontogramme"
                  title="Agrandir"
                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-slate-100"
                >
                  <Maximize2 className="size-3.5" />
                </button>
              )}
            </div>
            {vue === "odonto" ? (
              <OdontogrammePatient
                structure={STRUCTURE_ADULTE}
                realises={traitant ? actesRealises : []}
                prevus={traitant ? actesPrevus : []}
                dentsAvecRadio={traitant ? dentsAvecRadio : []}
                rdvMisEnAvant={traitant && focusSoin ? RDV_POSE_ID : null}
                dentInitiale={traitant ? 36 : null}
                lienActePrevu="/devis/couronne-36"
              />
            ) : (
              <div className="relative flex aspect-[2.2/1] items-end overflow-hidden rounded-lg bg-[radial-gradient(ellipse_at_center,#5c6d84_0%,#172a3a_70%)] p-3">
                <div className="absolute inset-x-6 top-1/2 h-8 -translate-y-1/2 rounded-[50%] border-2 border-white/25" />
                <span className="relative text-[11px] font-medium text-white/80">
                  {traitant
                    ? "Radio panoramique · 2 déc."
                    : "Radio partagée par Dr Moreau via Oralink"}
                </span>
              </div>
            )}
          </Card>

          {agrandi && (
            <div className="fixed inset-0 z-50 flex flex-col bg-white">
              <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
                <div className="flex-1">
                  <div className="text-sm font-semibold">
                    Odontogramme · {cabinet.praticien}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Faites glisser pour parcourir, touchez une dent pour le
                    détail.
                  </div>
                </div>
                {traitant && (
                  <button
                    onClick={() => setFocusSoin(!focusSoin)}
                    aria-pressed={focusSoin}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-semibold",
                      focusSoin
                        ? "bg-vert-citron-200 text-primary"
                        : "text-muted-foreground hover:bg-slate-100",
                    )}
                  >
                    <Crosshair className="size-3.5" /> Prochain soin
                  </button>
                )}
                <button
                  onClick={() => setAgrandi(false)}
                  aria-label="Fermer"
                  className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-primary hover:bg-slate-50"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex flex-1 flex-col justify-center overflow-y-auto p-4">
                <div className="mx-auto w-full max-w-5xl">
                  <OdontogrammePatient
                    structure={STRUCTURE_ADULTE}
                    realises={traitant ? actesRealises : []}
                    prevus={traitant ? actesPrevus : []}
                    dentsAvecRadio={traitant ? dentsAvecRadio : []}
                    rdvMisEnAvant={traitant && focusSoin ? RDV_POSE_ID : null}
                    dentInitiale={traitant ? 36 : null}
                    lienActePrevu="/devis/couronne-36"
                    zoom={pleinEcranZoom}
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
              <Chip active={onglet === "rdv"} onClick={() => setOnglet("rdv")}>
                Rendez-vous
              </Chip>
              <Chip
                active={onglet === "paiement"}
                onClick={() => setOnglet("paiement")}
              >
                Paiement
              </Chip>
              <Chip
                active={onglet === "chat"}
                onClick={() => setOnglet("chat")}
              >
                Chat
              </Chip>
              <Chip
                active={onglet === "docs"}
                onClick={() => setOnglet("docs")}
              >
                Documents
              </Chip>
            </div>

            <div className="mt-4 space-y-2.5">
              {onglet === "rdv" && (
                <>
                  <Button
                    variant="outline"
                    href="/ecrire"
                    className="h-10 text-sm"
                  >
                    <CalendarPlus /> Demander un rendez-vous
                  </Button>
                  {traitant ? (
                    <Card>
                      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Plan de traitement · dent 36
                      </div>
                      <div className="relative mt-3">
                        <div className="absolute bottom-3 left-[11px] top-3 w-0.5 bg-slate-200" />
                        {etapes.map((e) => (
                          <div
                            key={e.titre}
                            className="relative flex items-start gap-3 pb-3 last:pb-0"
                          >
                            <span
                              className={cn(
                                "flex size-6 shrink-0 items-center justify-center rounded-full",
                                e.etat === "fait" &&
                                  "bg-primary text-vert-citron-200",
                                e.etat === "encours" &&
                                  "bg-vert-citron-200 ring-4 ring-vert-citron-100",
                                e.etat === "avenir" &&
                                  "border-2 border-slate-200 bg-white",
                              )}
                            >
                              {e.etat === "fait" && (
                                <Check className="size-3" strokeWidth={3} />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                className={cn(
                                  "text-sm font-semibold",
                                  e.etat === "avenir" &&
                                    "text-muted-foreground",
                                )}
                              >
                                {e.titre}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {e.detail}
                              </div>
                              {"devis" in e && (
                                <Link
                                  href="/devis/couronne-36"
                                  className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                                >
                                  <span>
                                    <b>Devis {devis.titre.toLowerCase()}</b>
                                    <span className="block text-muted-foreground">
                                      {signe
                                        ? `${o.libelle} · ${euros(o.prix)}`
                                        : `3 options · à valider avant le ${devis.echeance}`}
                                    </span>
                                  </span>
                                  {signe ? (
                                    <Badge tone="citron">Signé</Badge>
                                  ) : (
                                    <Badge tone="rose">À signer</Badge>
                                  )}
                                </Link>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ) : null}
                  {traitant && (
                    <Card>
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Plan de traitement · dent 46
                        </div>
                        <Link href="/devis/implant-46" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                          {state.devisImplantStatut === "signe" ? "Devis signé" : "Devis à valider"}
                          <ChevronRight className="size-3.5" />
                        </Link>
                      </div>
                      <FriseImplant signe={state.devisImplantStatut === "signe"} compact />
                    </Card>
                  )}
                  {!traitant && (
                    <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">
                      Pas de plan de traitement en cours chez{" "}
                      {cabinet.praticien}.
                    </p>
                  )}
                  {rdvs.map((r) => (
                    <Card
                      key={r.id}
                      href="/rdv"
                      className="flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-semibold">{r.titre}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.date} · {r.heure} · {r.praticien}
                        </div>
                      </div>
                      {r.aConfirmer ? (
                        <Badge tone="rose">À confirmer</Badge>
                      ) : (
                        <Badge tone="citron">Confirmé</Badge>
                      )}
                    </Card>
                  ))}
                </>
              )}

              {onglet === "paiement" &&
                (traitant ? (
                  <>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Card>
                        <div className="text-xs text-muted-foreground">
                          Déjà versé
                        </div>
                        <div className="font-heading text-2xl font-semibold">
                          {euros(verse)}
                        </div>
                      </Card>
                      <Card>
                        <div className="text-xs text-muted-foreground">
                          Reste à charge
                        </div>
                        <div className="font-heading text-2xl font-semibold">
                          {f.exact
                            ? euros(Math.max(f.min - verse, 0))
                            : `${Math.max(f.min - verse, 0)}-${euros(Math.max(f.max - verse, 0))}`}
                        </div>
                      </Card>
                    </div>
                    {!f.exact && (
                      <p className="text-xs text-muted-foreground">
                        Fourchette tant que votre mutuelle n&apos;a pas répondu.
                      </p>
                    )}
                    {pose?.aConfirmer && acompte > 0 && (
                      <Button href="/devis/acompte">
                        Verser l&apos;acompte de {euros(acompte)}
                      </Button>
                    )}
                    {!signe && (
                      <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-muted-foreground">
                        Reste à charge estimé : {texteFourchette(f)}. Rien à
                        régler avant la signature du devis.
                      </p>
                    )}
                    {state.paiement && (
                      <Card className="flex items-center justify-between text-sm">
                        <span>
                          <b>Acompte</b>
                          <span className="block text-xs text-muted-foreground">
                            Payé dans l&apos;app
                            {state.signeAuFauteuil ? " · au cabinet" : ""}
                          </span>
                        </span>
                        <b>{euros(state.paiement.montant)}</b>
                      </Card>
                    )}
                  </>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">
                    Aucun paiement.
                  </p>
                ))}

              {onglet === "chat" && (
                <Card href="/echanges" className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
                    <MessageSquare className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      Discussion avec {cabinet.nom}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {traitant && dernier ? dernier.texte : "Aucun message"}
                    </span>
                  </span>
                  <ChevronRight className="size-4 text-slate-400" />
                </Card>
              )}

              {onglet === "docs" &&
                docs.map((d) => (
                  <Card
                    key={d.id}
                    href={d.type === "devis" ? "/devis/couronne-36" : undefined}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold">{d.titre}</div>
                      <div className="text-xs text-muted-foreground">
                        {d.type === "devis" && signe ? "Signé" : d.detail}
                      </div>
                    </div>
                    {d.type === "devis" ? (
                      <ChevronRight className="size-4 text-slate-400" />
                    ) : (
                      <Badge tone="glacier">
                        {d.type === "pdf" ? (
                          <Download className="size-3" />
                        ) : (
                          <Eye className="size-3" />
                        )}{" "}
                        {d.type === "pdf" ? "PDF" : "Voir"}
                      </Badge>
                    )}
                  </Card>
                ))}
            </div>
          </div>
        </div>
      </Body>
    </Screen>
  );
}

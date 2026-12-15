"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  FileText,
  HeartHandshake,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Card,
  Chip,
  Logo,
  Screen,
  SectionLabel,
} from "@/components/ui";
import { useState } from "react";
import {
  cabinets,
  devis,
  devisImplant,
  euros,
  fourchette,
  patient,
  proches,
  texteFourchette,
} from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function AccueilPage() {
  const { state, update } = useDemo();
  const prochainRdv = state.rdvs[0];
  const minRac = Math.min(
    ...devis.options.map(
      (o) => fourchette(o, state.mutuelleDeposee, state.mutuelle).min,
    ),
  );
  const option = devis.options.find((o) => o.id === state.optionId)!;
  const fChoisie = fourchette(option, state.mutuelleDeposee, state.mutuelle);
  const [recherche, setRecherche] = useState("");

  return (
    <Screen withNav>
      <header className="flex items-center justify-between px-4 pt-5 ordi:hidden">
        <Logo className="h-6" />
        <Link href="/profil" aria-label="Mon profil">
          <Avatar>{patient.initiales}</Avatar>
        </Link>
      </header>

      <div className="px-4 pt-6 ordi:flex ordi:items-end ordi:justify-between ordi:px-0 ordi:pt-10">
        <h1 className="text-heading-xl ordi:text-3xl">
          Bonjour {patient.prenom}
        </h1>
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 ordi:mx-0 ordi:mt-0 ordi:px-0">
          {proches.map((p) => (
            <Chip
              key={p.id}
              active={state.profil === p.id}
              onClick={() => update({ profil: p.id })}
            >
              {p.label}
            </Chip>
          ))}
          <Chip dashed>
            <span className="inline-flex items-center gap-1">
              <Plus className="size-3.5" /> Proche
            </span>
          </Chip>
        </div>
      </div>

      {state.profil === "leo" ? (
        <div className="px-4 ordi:max-w-2xl ordi:px-0">
          <Card className="mt-5 ordi:mt-8">
            <div className="text-sm font-semibold">Léo, 9 ans</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Profil créé par Oralpes et rattaché à vos deux comptes de
              représentants légaux. Rien à valider pour le moment.
            </p>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <CalendarDays className="size-4 text-muted-foreground" /> Contrôle
              annuel · rappel en mars
            </div>
          </Card>
        </div>
      ) : (
        <div className="px-4 ordi:mt-8 ordi:grid ordi:grid-cols-[minmax(0,1fr)_380px] ordi:items-start ordi:gap-8 ordi:px-0">
          <div>
            {/* Action principale : le devis */}
            {state.devisStatut === "a_valider" ||
            state.devisStatut === "en_discussion" ? (
              <Link
                href="/devis/couronne-36"
                className="mt-5 block rounded-2xl bg-primary p-5 text-white shadow-sm transition-transform active:scale-[0.99] ordi:mt-0 ordi:p-7"
              >
                <div className="flex items-start justify-between">
                  <span className="rounded-md bg-vert-citron-200 px-2 py-0.5 text-xs font-semibold text-primary">
                    {state.devisStatut === "en_discussion"
                      ? "En discussion"
                      : "À valider"}
                  </span>
                  <span className="text-xs text-bleu-profond-200">
                    avant le {devis.echeance}
                  </span>
                </div>
                <div className="text-heading-lg mt-3">
                  Devis {devis.titre.toLowerCase()}
                </div>
                <div className="mt-1 text-sm text-bleu-profond-200">
                  3 options · dès {euros(minRac)} de reste à charge
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-vert-citron-200">
                  Voir le devis <ChevronRight className="size-4" />
                </div>
              </Link>
            ) : state.devisStatut === "signe" ? (
              <Link
                href="/traitement"
                className="mt-5 block rounded-2xl bg-primary p-5 text-white shadow-sm ordi:mt-0 ordi:p-7"
              >
                <div className="text-xs font-semibold uppercase tracking-wide text-vert-citron-200">
                  Mon traitement
                </div>
                <div className="text-heading-lg mt-2">{devis.titre}</div>
                <div className="mt-1 text-sm text-bleu-profond-200">
                  {prochainRdv
                    ? `Étape 2/4 · ${prochainRdv.date} à ${prochainRdv.heure}`
                    : "Étape 1/4 · pose à planifier"}
                </div>
                <div className="mt-4 h-2 rounded-full bg-white/15">
                  <div
                    className="h-2 rounded-full bg-vert-citron-200"
                    style={{ width: prochainRdv ? "50%" : "25%" }}
                  />
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-vert-citron-200">
                  Voir le suivi <ChevronRight className="size-4" />
                </div>
              </Link>
            ) : (
              <Card className="mt-5 ordi:mt-0" href="/devis/couronne-36">
                <Badge tone="slate">Refusé</Badge>
                <div className="mt-2 text-sm font-semibold">
                  Devis {devis.titre.toLowerCase()}
                </div>
                <div className="text-xs text-muted-foreground">
                  Le cabinet a reçu votre réponse.
                </div>
              </Card>
            )}

            {prochainRdv && (
              <Card href="/rdv" className="mt-3 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
                  <CalendarDays className="size-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">
                    {prochainRdv.titre}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {prochainRdv.date} · {prochainRdv.heure} ·{" "}
                    {prochainRdv.praticien}
                  </span>
                </span>
                {prochainRdv.aConfirmer && (
                  <Badge tone="rose">Acompte à verser</Badge>
                )}
                <ChevronRight className="size-4 text-slate-400" />
              </Card>
            )}

            {/* Second devis du cabinet : extraction + implant de la 46 */}
            <Card href="/devis/implant-46" className="mt-3 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-rose-poudre-100 text-rose-poudre-800">
                <FileText className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Devis {devisImplant.titre.toLowerCase()}</span>
                <span className="block text-xs text-muted-foreground">
                  {state.devisImplantStatut === "signe" ? "Signé · extraction à planifier" : `À valider avant le ${devisImplant.echeance}`}
                </span>
              </span>
              {state.devisImplantStatut === "signe" ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À valider</Badge>}
              <ChevronRight className="size-4 text-slate-400" />
            </Card>

            <label className="mt-5 flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Trouver un praticien"
                className="flex-1 bg-transparent outline-none placeholder:text-slate-400"
              />
            </label>

            <SectionLabel>Mes praticiens</SectionLabel>
            <div className="space-y-2.5 ordi:grid ordi:grid-cols-2 ordi:gap-3 ordi:space-y-0">
              {state.cabinets
                .filter((id) => {
                  const q = recherche.trim().toLowerCase();
                  return (
                    !q ||
                    `${cabinets[id].praticien} ${cabinets[id].nom} ${cabinets[id].sousTitre}`
                      .toLowerCase()
                      .includes(q)
                  );
                })
                .map((id) => {
                  const c = cabinets[id];
                  const rdv = state.rdvs.find((r) => r.cabinet === id);
                  return (
                    <Card
                      key={id}
                      href={`/cabinet/${id}`}
                      className="flex items-center gap-3"
                    >
                      <Avatar className="size-10 text-xs">{c.initiales}</Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-semibold">
                          {c.praticien}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {rdv
                            ? `Prochain RDV ${rdv.date} à ${rdv.heure}`
                            : id === "oralpes"
                              ? "Dentiste traitant · Oralpes"
                              : c.sousTitre}
                        </div>
                      </div>
                      {id === "oralpes" &&
                        state.devisStatut === "a_valider" && (
                          <Badge tone="rose">1 devis</Badge>
                        )}
                      {id === "oralpes" && rdv?.aConfirmer && (
                        <Badge tone="rose">À confirmer</Badge>
                      )}
                      {id === "lefevre" && (
                        <Badge tone="oralink">Nouveau</Badge>
                      )}
                      <ChevronRight className="size-4 shrink-0 text-slate-400" />
                    </Card>
                  );
                })}
              {!state.cabinets.includes("lefevre") && (
                <Link
                  href="/cabinet/relier"
                  className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 p-4 text-sm font-medium text-muted-foreground hover:bg-white"
                >
                  <Plus className="size-4" /> Dr Lefèvre vous invite à relier
                  son cabinet
                </Link>
              )}
            </div>
          </div>

          {/* Colonne de droite en vue ordi, à la suite sur téléphone */}
          <div className="mt-6 space-y-3 ordi:mt-0">
            <Card href="/profil#mutuelle" className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
                <HeartHandshake className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  Mes remboursements
                </span>
                <span className="block text-xs text-muted-foreground">
                  {state.mutuelle
                    ? `Carte Vitale et ${state.mutuelle.organisme} · reste ${texteFourchette(fChoisie)} sur le devis`
                    : "Carte Vitale à jour · ajoutez votre mutuelle"}
                </span>
              </span>
              {!state.mutuelle && <Badge tone="rose">Mutuelle</Badge>}
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
            <Card href="/ecrire" className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
                <MessageSquare className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">
                  Une question ?
                </span>
                <span className="block text-xs text-muted-foreground">
                  Le cabinet répond sous 24 h ouvrées
                </span>
              </span>
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
          </div>
        </div>
      )}
    </Screen>
  );
}

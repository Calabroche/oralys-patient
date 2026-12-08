"use client";

import Link from "next/link";
import { CalendarDays, ChevronRight, MessageSquare, Plus, FileText } from "lucide-react";
import { Avatar, Badge, Card, Chip, Logo, Screen, SectionLabel } from "@/components/ui";
import { cabinets, devis, documents, euros, patient, proches, resteACharge } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function AccueilPage() {
  const { state, update } = useDemo();
  const option = devis.options.find((o) => o.id === state.optionId)!;
  const prochainRdv = state.rdvs[0];
  const minRac = Math.min(...devis.options.map(resteACharge));

  return (
    <Screen withNav>
      <header className="flex items-center justify-between px-4 pt-5">
        <Logo className="h-6" />
        <Link href="/profil" aria-label="Mon profil">
          <Avatar>{patient.initiales}</Avatar>
        </Link>
      </header>

      <div className="px-4 pt-6">
        <h1 className="text-heading-xl">Bonjour {patient.prenom}</h1>
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
          {proches.map((p) => (
            <Chip key={p.id} active={state.profil === p.id} onClick={() => update({ profil: p.id })}>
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
        <div className="px-4">
          <Card className="mt-5">
            <div className="text-sm font-semibold">Léo, 9 ans</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Profil créé par Oralpes et rattaché à vos deux comptes de représentants légaux. Rien à valider pour le moment.
            </p>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <CalendarDays className="size-4 text-muted-foreground" /> Contrôle annuel · rappel en mars
            </div>
          </Card>
        </div>
      ) : (
        <div className="px-4">
          {/* Action principale : le devis */}
          {state.devisStatut === "a_valider" || state.devisStatut === "en_discussion" ? (
            <Link
              href="/devis/couronne-36"
              className="mt-5 block rounded-2xl bg-primary p-5 text-white shadow-sm transition-transform active:scale-[0.99]"
            >
              <div className="flex items-start justify-between">
                <span className="rounded-md bg-vert-citron-200 px-2 py-0.5 text-xs font-semibold text-primary">
                  {state.devisStatut === "en_discussion" ? "En discussion" : "À valider"}
                </span>
                <span className="text-xs text-bleu-profond-200">avant le {devis.echeance}</span>
              </div>
              <div className="text-heading-lg mt-3">Devis {devis.titre.toLowerCase()}</div>
              <div className="mt-1 text-sm text-bleu-profond-200">3 options · dès {euros(minRac)} de reste à charge</div>
              <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-vert-citron-200">
                Voir le devis <ChevronRight className="size-4" />
              </div>
            </Link>
          ) : state.devisStatut === "signe" ? (
            <Link href="/traitement" className="mt-5 block rounded-2xl bg-primary p-5 text-white shadow-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-vert-citron-200">Mon traitement</div>
              <div className="text-heading-lg mt-2">{devis.titre}</div>
              <div className="mt-1 text-sm text-bleu-profond-200">
                {prochainRdv ? `Étape 2/4 · ${prochainRdv.date} à ${prochainRdv.heure}` : "Étape 1/4 · pose à planifier"}
              </div>
              <div className="mt-4 h-2 rounded-full bg-white/15">
                <div className="h-2 rounded-full bg-vert-citron-200" style={{ width: prochainRdv ? "50%" : "25%" }} />
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-vert-citron-200">
                Voir le suivi <ChevronRight className="size-4" />
              </div>
            </Link>
          ) : (
            <Card className="mt-5" href="/devis/couronne-36">
              <Badge tone="slate">Refusé</Badge>
              <div className="mt-2 text-sm font-semibold">Devis {devis.titre.toLowerCase()}</div>
              <div className="text-xs text-muted-foreground">Le cabinet a reçu votre réponse.</div>
            </Card>
          )}

          {prochainRdv && (
            <Card href="/rdv" className="mt-3 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
                <CalendarDays className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">{prochainRdv.titre}</span>
                <span className="block text-xs text-muted-foreground">
                  {prochainRdv.date} · {prochainRdv.heure} · {prochainRdv.praticien}
                </span>
              </span>
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
          )}

          <SectionLabel>Mes cabinets</SectionLabel>
          <div className="space-y-2.5">
            {state.cabinets.map((id) => {
              const c = cabinets[id];
              const docs = documents.filter((d) => d.cabinet === id).length;
              return (
                <Card key={id} href={`/cabinet/${id}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-[15px] font-semibold">{c.nom}</div>
                      <div className="text-xs text-muted-foreground">{c.sousTitre}</div>
                    </div>
                    {id === "oralpes" && state.devisStatut === "a_valider" && <Badge tone="rose">1 devis</Badge>}
                    {id === "lefevre" && <Badge tone="oralink">Nouveau</Badge>}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge tone="slate">
                      <FileText className="size-3" /> {docs} document{docs > 1 ? "s" : ""}
                    </Badge>
                    {id === "oralpes" && prochainRdv && <Badge tone="glacier">RDV {prochainRdv.date}</Badge>}
                  </div>
                </Card>
              );
            })}
            {!state.cabinets.includes("lefevre") && (
              <Link
                href="/cabinet/relier"
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 p-4 text-sm font-medium text-muted-foreground hover:bg-white"
              >
                <Plus className="size-4" /> Dr Lefèvre vous invite à relier son cabinet
              </Link>
            )}
          </div>

          <Card href="/ecrire" className="mt-3 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
              <MessageSquare className="size-5" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold">Une question ?</span>
              <span className="block text-xs text-muted-foreground">Le cabinet répond sous 24 h ouvrées</span>
            </span>
            <ChevronRight className="size-4 text-slate-400" />
          </Card>

          {state.devisStatut === "signe" && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Option choisie : {option.libelle} · {euros(option.prix)}
            </p>
          )}
        </div>
      )}
    </Screen>
  );
}

"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { FriseImplant } from "@/components/plan-implant";

import { Check } from "lucide-react";
import {
  Body,
  Button,
  Card,
  Footer,
  Notice,
  TopBar,
  cn,
} from "@/components/ui";
import { devis, devisImplant, euros, fourchette, texteFourchette } from "@/lib/data";
import { acompteDemande, useDemo } from "@/lib/store";

export default function TraitementPage() {
  const { state } = useDemo();
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
  const rac = f.max;
  const paye = state.paiement?.montant ?? 0;
  const acompte = acompteDemande(state);
  const pose = state.rdvs.find((r) => r.id === "pose");
  const signe = state.devisStatut === "signe";

  const etapes = [
    {
      titre: "Consultation et devis",
      detail: signe ? "2 déc. · signé" : "2 déc. · à valider",
      etat: signe ? "fait" : "encours",
    },
    {
      titre: "Préparation de la dent",
      detail: pose
        ? `${pose.date} · ${pose.heure} · Dr Moreau${pose.aConfirmer ? " · à confirmer" : ""}`
        : "à planifier",
      etat: signe ? "encours" : "avenir",
    },
    { titre: "Pose de la couronne", detail: "janvier", etat: "avenir" },
    {
      titre: "Contrôle",
      detail: "rappel automatique à 6 mois",
      etat: "avenir",
    },
  ] as const;

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/accueil" title="Mon traitement" />
      <Body className="ordi:max-w-none">
        <h1 className="text-heading-xl ordi:text-3xl">{devis.titre}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {o.libelle} · Oralpes
        </p>
        {state.signeAuFauteuil && (
          <div className="mt-4">
            <Notice tone="glacier">
              Signé au cabinet le 2 déc. Votre espace a été mis à jour
              automatiquement.
            </Notice>
          </div>
        )}
        {pose?.aConfirmer && (
          <div className="mt-4">
            <Notice tone="rose">
              Créneau réservé 48 h. Versez l&apos;acompte de {euros(acompte)}{" "}
              pour le confirmer.
            </Notice>
          </div>
        )}

        <div className="ordi:mt-8 ordi:grid ordi:grid-cols-[minmax(0,1fr)_340px] ordi:items-start ordi:gap-8">
          <div>
          <div className="relative mt-6 ordi:mt-0 ordi:rounded-xl ordi:border ordi:border-slate-200 ordi:bg-white ordi:p-6">
            <div className="absolute bottom-4 left-[13px] top-4 w-0.5 bg-slate-200 ordi:bottom-10 ordi:left-[37px] ordi:top-10" />
            {etapes.map((e) => (
              <div
                key={e.titre}
                className="relative flex items-start gap-4 pb-5"
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full",
                    e.etat === "fait" && "bg-primary text-vert-citron-200",
                    e.etat === "encours" &&
                      "bg-vert-citron-200 ring-4 ring-vert-citron-100",
                    e.etat === "avenir" && "border-2 border-slate-200 bg-white",
                  )}
                >
                  {e.etat === "fait" && (
                    <Check className="size-3.5" strokeWidth={3} />
                  )}
                </span>
                <div>
                  <div
                    className={cn(
                      "text-sm font-semibold",
                      e.etat === "avenir" && "text-muted-foreground",
                    )}
                  >
                    {e.titre}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {e.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Second plan proposé par le cabinet : la 46 ne peut pas être gardée */}
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 ordi:mb-0 ordi:mt-6 ordi:p-6">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Autre plan · dent 46</div>
                <div className="text-sm font-semibold">{devisImplant.titre}</div>
              </div>
              <Link href="/devis/implant-46" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                {state.devisImplantStatut === "signe" ? "Voir le devis" : "Devis à valider"} <ChevronRight className="size-3.5" />
              </Link>
            </div>
            <FriseImplant signe={state.devisImplantStatut === "signe"} compact />
          </div>
          </div>

          <div>
            <div className="rounded-xl bg-primary p-4 text-white">
              <div className="text-xs font-semibold uppercase tracking-wide text-vert-citron-200">
                Après votre RDV
              </div>
              <p className="mt-2 text-sm leading-relaxed text-bleu-profond-100">
                Vos consignes s&apos;afficheront ici le jour même, avec un
                message de suivi le lendemain.
              </p>
            </div>

            <Card className="mt-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Paiements</div>
                <div className="text-xs text-muted-foreground">
                  {paye
                    ? `${euros(paye)} réglé · reste ${texteFourchette({ min: Math.max(f.min - paye, 0), max: Math.max(f.max - paye, 0), exact: f.exact })}`
                    : `Reste à charge estimé ${texteFourchette(f)}`}
                </div>
              </div>
              <div
                className="size-12 rounded-full"
                style={{
                  background: `conic-gradient(#172a3a 0 ${rac ? Math.round((paye / rac) * 100) : 100}%, #e2e8f0 0 100%)`,
                }}
              />
            </Card>
          </div>
        </div>
      </Body>
      {signe && (!pose || pose.aConfirmer) && (
        <Footer>
          {!pose ? (
            <Button href="/devis/confirmation">Planifier la pose</Button>
          ) : (
            <Button href="/devis/acompte">
              Verser l&apos;acompte de {euros(acompte)}
            </Button>
          )}
        </Footer>
      )}
    </main>
  );
}

"use client";

import { Check, Download, Info } from "lucide-react";
import { OdontoDevis } from "@/components/odonto-devis";
import { RDV_EXTRACTION_ID } from "@/lib/odontogramme-demo";
import { cn } from "@/components/ui";
import { useRetourDevis } from "@/components/retour-devis";
import { Badge, Body, Button, Card, Footer, Notice, TopBar } from "@/components/ui";
import { FriseImplant, TableauImplant } from "@/components/plan-implant";
import { calculImplant, devisImplant, euros, propositionsImplant, texteFourchette } from "@/lib/data";
import { maintenant, useDemo } from "@/lib/store";

export default function DevisImplantPage() {
  const { state, update } = useDemo();
  const signe = state.devisImplantStatut === "signe";
  const c = calculImplant(state.mutuelle, state.implantPropositionId);
  const retour = useRetourDevis();
  const reste = { min: Math.round(c.reste.min), max: Math.round(c.reste.max), exact: c.reste.exact };

  return (
    <main className="flex flex-1 flex-col">
      <TopBar
        back={retour.href}
        title={retour.titre}
        right={
          <button className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
            <Download className="size-4" /> PDF
          </button>
        }
      />
      <Body className="ordi:max-w-none">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Oralpes · {devisImplant.praticien}</div>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-heading-xl ordi:text-3xl">{devisImplant.titre}</h1>
          {signe ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À valider</Badge>}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground ordi:max-w-3xl">{devisImplant.pourquoi}</p>

        {signe && (
          <div className="mt-4">
            <Notice tone="citron" icon={<Check />}>
              Devis signé. Le cabinet vous propose un créneau pour l&apos;extraction dans vos échanges.
            </Notice>
          </div>
        )}

        <div className="mt-5 ordi:mt-6">
          <OdontoDevis
            dent={46}
            rdv={RDV_EXTRACTION_ID}
            lien="/devis/implant-46"
            titre="Dent 46 · extraction puis implant"
            libelles={{ p4: `${propositionsImplant.find((p) => p.id === state.implantPropositionId)?.libelle ?? "Couronne sur implant"} · ${signe ? "signée" : "proposition choisie"}` }}
          />
        </div>

        {/* Propositions du cabinet pour ce même plan de traitement */}
        <div className="mt-6">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h2 className="text-heading-md">{propositionsImplant.length} propositions du Dr Moreau</h2>
            <span className="text-xs text-muted-foreground">{signe ? "Proposition signée" : "Choisissez avant de signer"}</span>
          </div>
          <div className="grid gap-2.5 ordi:grid-cols-2">
            {propositionsImplant.map((p) => {
              const cp = calculImplant(state.mutuelle, p.id);
              const r = { min: Math.round(cp.reste.min), max: Math.round(cp.reste.max), exact: cp.reste.exact };
              const choisie = state.implantPropositionId === p.id;
              return (
                <button
                  key={p.id}
                  disabled={signe && !choisie}
                  onClick={() => !signe && update({ implantPropositionId: p.id })}
                  aria-pressed={choisie}
                  className={cn(
                    "rounded-xl border bg-white p-4 text-left transition-all",
                    choisie ? "border-primary ring-2 ring-primary" : "border-slate-200 hover:border-slate-300",
                    !choisie && "opacity-50 grayscale hover:opacity-80",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="slate">{p.panier}</Badge>
                    {choisie && <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary"><Check className="size-3.5" /> {signe ? "Signée" : "Choisie"}</span>}
                  </div>
                  <div className="mt-2 text-sm font-semibold">{p.libelle}</div>
                  <div className="text-xs text-muted-foreground">{p.detail}</div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Prix total</dt>
                      <dd className="font-medium">{euros(cp.prix)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Sécu</dt>
                      <dd className="font-medium">{euros(cp.assuranceMaladie)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Reste</dt>
                      <dd className="font-bold">{texteFourchette(r)}</dd>
                    </div>
                  </dl>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 ordi:grid ordi:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] ordi:items-start ordi:gap-8">
          <div className="space-y-4">
          <Card>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Ce que vous payez vraiment</div>
                <div className="font-heading text-3xl font-semibold tracking-tight">{texteFourchette(reste)}</div>
              </div>
              <span className="text-xs text-muted-foreground">{reste.exact ? "selon votre contrat" : "selon votre mutuelle"}</span>
            </div>
            <div className="mt-4">
              <TableauImplant contrat={state.mutuelle} proposition={state.implantPropositionId} />
            </div>
          </Card>
          </div>

          <div className="mt-4 ordi:mt-0">
            <Card>
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Les étapes · environ 6 mois</div>
              <FriseImplant signe={signe} />
            </Card>
            <div className="mt-3">
              <Notice tone="glacier" icon={<Info />}>
                Pendant la cicatrisation, la place reste vide. Elle ne se voit pas : c&apos;est une molaire du fond.
              </Notice>
            </div>
          </div>
        </div>
      </Body>
      <Footer className="ordi:max-w-none">
        {signe ? (
          <Button href="/echanges?fil=implant-46">Voir le créneau proposé</Button>
        ) : (
          <>
            <Button
              onClick={() =>
                update((s) => ({
                  devisImplantStatut: "signe",
                  messages: [
                    ...s.messages,
                    {
                      id: `impl${Date.now()}`,
                      fil: "implant-46",
                      de: "cabinet",
                      texte: "Merci Claire, devis bien reçu. Je vous propose ce créneau pour l'extraction de la 46.",
                      heure: maintenant(),
                      proposition: {
                        titre: "Extraction de la 46",
                        detail: "lun. 5 janv. · 10:30 · 30 min · Dr Moreau",
                        statut: "proposee",
                        rdv: { titre: "Extraction de la 46", date: "lun. 5 janv.", heure: "10:30", praticien: "Dr Moreau", duree: "30 min" },
                      },
                    },
                  ],
                }))
              }
            >
              Signer le devis
            </Button>
            <Button variant="outline" href="/ecrire?motif=question">
              Poser une question
            </Button>
          </>
        )}
      </Footer>
    </main>
  );
}

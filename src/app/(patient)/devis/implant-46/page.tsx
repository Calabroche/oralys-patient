"use client";

import { Check, Download, Info } from "lucide-react";
import { Badge, Body, Button, Card, Footer, Notice, TopBar } from "@/components/ui";
import { FriseImplant, TableauImplant } from "@/components/plan-implant";
import { calculImplant, devisImplant, texteFourchette } from "@/lib/data";
import { maintenant, useDemo } from "@/lib/store";

export default function DevisImplantPage() {
  const { state, update } = useDemo();
  const signe = state.devisImplantStatut === "signe";
  const c = calculImplant(state.mutuelle);
  const reste = { min: Math.round(c.reste.min), max: Math.round(c.reste.max), exact: c.reste.exact };

  return (
    <main className="flex flex-1 flex-col">
      <TopBar
        back="/devis"
        title="Devis"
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

        <div className="mt-6 ordi:grid ordi:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] ordi:items-start ordi:gap-8">
          <Card>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Ce que vous payez vraiment</div>
                <div className="font-heading text-3xl font-semibold tracking-tight">{texteFourchette(reste)}</div>
              </div>
              <span className="text-xs text-muted-foreground">{reste.exact ? "selon votre contrat" : "selon votre mutuelle"}</span>
            </div>
            <div className="mt-4">
              <TableauImplant contrat={state.mutuelle} />
            </div>
          </Card>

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
          <Button href="/echanges">Voir le créneau proposé</Button>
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
            <Button variant="outline" href="/ecrire">
              Poser une question
            </Button>
          </>
        )}
      </Footer>
    </main>
  );
}

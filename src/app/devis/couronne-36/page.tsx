"use client";

import { useState } from "react";
import { Download, Play, Check } from "lucide-react";
import { Badge, Body, Button, Card, Footer, Notice, Sheet, TopBar, cn } from "@/components/ui";
import { devis, euros, resteACharge } from "@/lib/data";
import { useDemo } from "@/lib/store";

const panierTone = { "100 % Santé": "citron", "Tarif maîtrisé": "glacier", "Tarif libre": "slate" } as const;

export default function DevisPage() {
  const { state, update } = useDemo();
  const [video, setVideo] = useState(false);
  const signe = state.devisStatut === "signe";
  const choisie = devis.options.find((o) => o.id === state.optionId)!;

  return (
    <main className="flex flex-1 flex-col">
      <TopBar
        back="/accueil"
        title="Devis"
        right={
          <button className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
            <Download className="size-4" /> PDF
          </button>
        }
      />
      <Body>
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Oralpes · Dr Moreau</div>
        <h1 className="text-heading-xl">{devis.titre}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Les 3 options soignent votre dent. Elles diffèrent par le matériau et le prix.
        </p>

        {signe && (
          <div className="mt-4">
            <Notice tone="citron" icon={<Check />}>
              Devis signé : <b>{choisie.libelle}</b>.
            </Notice>
          </div>
        )}

        <div className="mt-5 space-y-3">
          {devis.options.map((o) => {
            const rac = resteACharge(o);
            const selected = state.optionId === o.id;
            return (
              <Card key={o.id} selected={selected} onClick={signe ? undefined : () => update({ optionId: o.id })} className="relative">
                {selected && (
                  <span className="absolute -top-2.5 right-4 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-vert-citron-200">
                    Choisie
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <Badge tone={panierTone[o.panier]}>{o.panier}</Badge>
                  <span className="font-semibold">{euros(o.prix)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm font-semibold">{o.libelle}</span>
                  <span className={cn("text-sm font-semibold", rac === 0 ? "text-vert-citron-700" : rac > 300 ? "text-rose-poudre-600" : "")}>
                    Reste {rac === 0 ? "0 €" : `≈ ${euros(rac)}`}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>

        <button
          onClick={() => setVideo(true)}
          className="mt-4 flex w-full items-center gap-3 rounded-xl bg-primary p-3 text-left text-white"
        >
          <span className="flex size-12 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
            <Play className="size-5 fill-current" />
          </span>
          <span>
            <span className="block text-sm font-semibold">Comprendre la pose d&apos;une couronne</span>
            <span className="block text-xs text-bleu-profond-200">Vidéo Clinicall · 2 min</span>
          </span>
        </button>
      </Body>
      <Footer>
        {signe ? (
          <Button href="/traitement">Voir mon traitement</Button>
        ) : (
          <Button href="/devis/reste-a-charge">Continuer avec cette option</Button>
        )}
      </Footer>

      <Sheet open={video} onClose={() => setVideo(false)} title="Comprendre la pose d'une couronne">
        <div className="flex aspect-video items-center justify-center rounded-xl bg-primary text-vert-citron-200">
          <Play className="size-10 fill-current" />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Vidéo pédagogique Clinicall, choisie par le Dr Moreau. (Aperçu de démo)</p>
        <Button variant="outline" className="mt-4" onClick={() => setVideo(false)}>
          Fermer
        </Button>
      </Sheet>
    </main>
  );
}

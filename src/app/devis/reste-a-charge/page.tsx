"use client";

import { Check, Upload } from "lucide-react";
import { Body, Button, Card, Footer, TopBar } from "@/components/ui";
import { devis, euros, resteACharge } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function ResteAChargePage() {
  const { state, update } = useDemo();
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const rac = resteACharge(o);
  const pct = (n: number) => `${Math.round((n / o.prix) * 100)}%`;

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/devis/couronne-36" title={o.libelle} />
      <Body>
        <div className="text-sm font-medium text-muted-foreground">Ce que vous payez vraiment</div>
        <div className="mt-1 flex items-end gap-2">
          <span className="font-heading text-5xl font-semibold tracking-tight">{euros(rac)}</span>
          <span className="mb-1.5 text-sm text-muted-foreground">estimation</span>
        </div>

        <Card className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span>Prix de la couronne</span>
            <b>{euros(o.prix)}</b>
          </div>
          <div className="flex justify-between text-bleu-profond-600">
            <span>Assurance maladie</span>
            <b>− {euros(o.assuranceMaladie)}</b>
          </div>
          <div className="flex justify-between text-bleu-profond-600">
            <span>{state.mutuelleDeposee ? "Ma mutuelle (confirmée)" : "Ma mutuelle (estimée)"}</span>
            <b>− {euros(o.mutuelle)}</b>
          </div>
          <div className="!mt-4 flex h-3 overflow-hidden rounded-full">
            <div className="bg-bleu-profond-700" style={{ width: pct(o.assuranceMaladie) }} />
            <div className="bg-bleu-glacier-300" style={{ width: pct(o.mutuelle) }} />
            <div className="flex-1 bg-vert-citron-300" />
          </div>
          <div className="flex gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><i className="size-2 rounded-full bg-bleu-profond-700" /> Assurance maladie</span>
            <span className="inline-flex items-center gap-1"><i className="size-2 rounded-full bg-bleu-glacier-300" /> Mutuelle</span>
            <span className="inline-flex items-center gap-1"><i className="size-2 rounded-full bg-vert-citron-300" /> Vous</span>
          </div>
        </Card>

        <Card className="mt-3">
          <div className="text-sm font-semibold">Ma mutuelle</div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-vert-citron-200">
              <Check className="size-3" strokeWidth={3} />
            </span>
            Devis envoyé le 2 déc.
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm">
            {state.mutuelleDeposee ? (
              <>
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-vert-citron-200">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                Réponse déposée, transmise au cabinet
              </>
            ) : (
              <>
                <span className="size-5 rounded-full border-2 border-slate-300" />
                <span className="text-muted-foreground">En attente de sa réponse</span>
              </>
            )}
          </div>
          {!state.mutuelleDeposee && (
            <button
              onClick={() => update({ mutuelleDeposee: true })}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm font-semibold text-primary hover:bg-slate-50"
            >
              <Upload className="size-4" /> Déposer la réponse de ma mutuelle
            </button>
          )}
        </Card>
      </Body>
      <Footer>
        <Button href="/devis/signature">Je signe le devis</Button>
        <Button variant="outline" href="/devis/hesitation">
          J&apos;hésite, j&apos;aimerais en parler
        </Button>
      </Footer>
    </main>
  );
}

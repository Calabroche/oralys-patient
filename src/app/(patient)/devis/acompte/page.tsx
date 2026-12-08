"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock, CreditCard } from "lucide-react";
import { Body, Button, Card, Footer, Notice, Steps, TopBar, cn } from "@/components/ui";
import { devis, euros, resteACharge } from "@/lib/data";
import { useDemo } from "@/lib/store";

function Radio({ on }: { on: boolean }) {
  return (
    <span className={cn("flex size-5 items-center justify-center rounded-full border-2", on ? "border-primary bg-primary" : "border-slate-300")}>
      {on && <Check className="size-3 text-vert-citron-200" strokeWidth={3} />}
    </span>
  );
}

export default function AcomptePage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const rac = resteACharge(o);
  const acompte = Math.round(rac * 0.3);
  const troisFois = Math.round((rac / 3) * 100) / 100;
  const [mode, setMode] = useState<"acompte" | "3x">("acompte");
  const [paying, setPaying] = useState(false);
  const montant = mode === "acompte" ? acompte : troisFois;

  function payer() {
    setPaying(true);
    setTimeout(() => {
      update({ paiement: { mode, montant } });
      router.push("/devis/confirmation");
    }, 900);
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/accueil" right={<div className="w-28"><Steps current={2} total={3} /></div>} />
      <Body>
        <div className="flex items-center gap-1.5 text-sm font-semibold text-vert-citron-700">
          <Check className="size-4" /> Devis signé
        </div>
        <h1 className="text-heading-xl mt-1">Régler l&apos;acompte</h1>
        <p className="mt-1 text-sm text-muted-foreground">Le cabinet demande 30 % du reste à charge avant la pose.</p>

        {rac === 0 ? (
          <div className="mt-5">
            <Notice tone="citron" icon={<Check />}>
              Rien à régler : cette option est prise en charge à 100 %.
            </Notice>
          </div>
        ) : (
          <>
            <div className="mt-5 space-y-3">
              <Card selected={mode === "acompte"} onClick={() => setMode("acompte")} className="flex items-center justify-between">
                <div>
                  <div className="text-[15px] font-semibold">Acompte maintenant</div>
                  <div className="text-xs text-muted-foreground">Solde de {euros(rac - acompte)} après la pose</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-2xl font-semibold">{euros(acompte)}</span>
                  <Radio on={mode === "acompte"} />
                </div>
              </Card>
              <Card selected={mode === "3x"} onClick={() => setMode("3x")} className="flex items-center justify-between">
                <div>
                  <div className="text-[15px] font-semibold">En 3 fois sans frais</div>
                  <div className="text-xs text-muted-foreground">3 × {euros(troisFois)}</div>
                </div>
                <Radio on={mode === "3x"} />
              </Card>
            </div>

            {/* Champs factices : la démo n'encaisse rien et ne demande aucune donnée bancaire. */}
            <Card className="mt-4 space-y-2.5">
              <div className="flex h-11 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm text-slate-400">
                <CreditCard className="size-4" /> Numéro de carte
              </div>
              <div className="flex gap-2">
                <div className="flex h-11 flex-1 items-center rounded-lg bg-slate-100 px-3 text-sm text-slate-400">MM / AA</div>
                <div className="flex h-11 flex-1 items-center rounded-lg bg-slate-100 px-3 text-sm text-slate-400">CVC</div>
              </div>
              <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <Lock className="mt-0.5 size-3 shrink-0" /> Paiement par notre prestataire sécurisé. Le cabinet ne conserve pas vos données bancaires.
              </p>
            </Card>
            <p className="mt-3 text-center text-xs text-muted-foreground">Prototype : aucun paiement réel n&apos;est effectué.</p>
          </>
        )}
      </Body>
      <Footer>
        {rac === 0 ? (
          <Button href="/devis/confirmation">Continuer</Button>
        ) : (
          <Button disabled={paying} onClick={payer}>
            {paying ? "Paiement en cours…" : `Payer ${euros(montant)}`}
          </Button>
        )}
        <Button variant="ghost" href="/devis/confirmation">
          Régler au cabinet
        </Button>
      </Footer>
    </main>
  );
}

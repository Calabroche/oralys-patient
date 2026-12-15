"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Check, CreditCard, Lock } from "lucide-react";
import {
  Body,
  Button,
  Card,
  Footer,
  Notice,
  Steps,
  TopBar,
} from "@/components/ui";
import { devis, euros, fourchette, texteFourchette } from "@/lib/data";
import { acompteDemande, maintenant, useDemo } from "@/lib/store";

// L'acompte vient APRÈS la prise de rendez-vous : il sert à confirmer le créneau.
// Son montant est réglé par chaque cabinet (0, 50, 100, 200 €…).
export default function AcomptePage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
  const acompte = acompteDemande(state);
  const pose = state.rdvs.find((r) => r.id === "pose");
  const [paying, setPaying] = useState(false);

  function payer() {
    setPaying(true);
    setTimeout(() => {
      update((s) => ({
        paiement: { mode: "acompte", montant: acompte },
        rdvs: s.rdvs.map((r) =>
          r.id === "pose" ? { ...r, aConfirmer: false } : r,
        ),
        messages: [
          ...s.messages,
          {
            id: `a${Date.now()}`,
            de: "patient",
            texte: `Acompte de ${euros(acompte)} versé, rendez-vous confirmé.`,
            heure: maintenant(),
          },
        ],
      }));
      router.push("/traitement");
    }, 900);
  }

  if (!pose || acompte === 0 || state.paiement) {
    return (
      <main className="flex flex-1 flex-col">
        <TopBar back="/traitement" title="Acompte" />
        <Body>
          <Notice tone="citron" icon={<Check />}>
            {state.paiement
              ? `Acompte de ${euros(state.paiement.montant)} déjà versé.`
              : !pose
                ? "Choisissez d'abord votre créneau : l'acompte sert à le confirmer."
                : "Pas d'acompte demandé par votre cabinet : votre rendez-vous est confirmé."}
          </Notice>
        </Body>
        <Footer>
          <Button href={!pose ? "/devis/confirmation" : "/traitement"}>
            {!pose ? "Choisir un créneau" : "Voir mon traitement"}
          </Button>
        </Footer>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar
        back="/devis/confirmation"
        right={
          <div className="w-28">
            <Steps current={3} total={3} />
          </div>
        }
      />
      <Body>
        <div className="flex items-center gap-1.5 text-sm font-semibold text-vert-citron-700">
          <Check className="size-4" /> Devis signé · créneau réservé
        </div>
        <h1 className="text-heading-xl mt-1">Confirmez votre rendez-vous</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Oralpes demande un acompte de {euros(acompte)} pour confirmer le
          créneau. Il est déduit de votre reste à charge.
        </p>

        <Card className="mt-5 flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
            <CalendarDays className="size-5" />
          </span>
          <div className="flex-1 text-sm">
            <b>{pose.titre}</b>
            <div className="text-xs text-muted-foreground">
              {pose.date} · {pose.heure} · {pose.praticien}
            </div>
          </div>
        </Card>

        <Card className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span>Acompte maintenant</span>
            <span className="font-heading text-2xl font-semibold">
              {euros(acompte)}
            </span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Reste à charge estimé</span>
            <span>{texteFourchette(f)}</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Solde après la pose</span>
            <span>
              {texteFourchette({
                min: Math.max(f.min - acompte, 0),
                max: Math.max(f.max - acompte, 0),
                exact: f.exact,
              })}
            </span>
          </div>
        </Card>

        {/* Champs factices : la démo n'encaisse rien et ne demande aucune donnée bancaire. */}
        <Card className="mt-3 space-y-2.5">
          <div className="flex h-11 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm text-slate-400">
            <CreditCard className="size-4" /> Numéro de carte
          </div>
          <div className="flex gap-2">
            <div className="flex h-11 flex-1 items-center rounded-lg bg-slate-100 px-3 text-sm text-slate-400">
              MM / AA
            </div>
            <div className="flex h-11 flex-1 items-center rounded-lg bg-slate-100 px-3 text-sm text-slate-400">
              CVC
            </div>
          </div>
          <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="mt-0.5 size-3 shrink-0" /> Paiement par notre
            prestataire sécurisé. Le cabinet ne conserve pas vos données
            bancaires.
          </p>
        </Card>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Prototype : aucun paiement réel n&apos;est effectué.
        </p>
      </Body>
      <Footer>
        <Button disabled={paying} onClick={payer}>
          {paying
            ? "Paiement en cours…"
            : `Verser ${euros(acompte)} et confirmer`}
        </Button>
        <Button variant="ghost" href="/traitement">
          Plus tard, le créneau reste réservé 48 h
        </Button>
      </Footer>
    </main>
  );
}

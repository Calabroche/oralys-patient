"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Avatar, Footer, Steps, Button, cn } from "@/components/ui";
import { euros, heuresPose, joursPose, patient } from "@/lib/data";
import { acompteDemande, useDemo } from "@/lib/store";

export default function ConfirmationPage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const [jour, setJour] = useState("17");
  const [heure, setHeure] = useState("10:30");
  const j = joursPose.find((x) => x.id === jour)!;
  const acompte = acompteDemande(state);

  function confirmer() {
    update((s) => ({
      rdvs: [
        {
          id: "pose",
          cabinet: "oralpes",
          titre: "Préparation de la dent",
          date: j.long,
          heure,
          praticien: "Dr Moreau",
          duree: "1 h",
          aConfirmer: acompte > 0 && !s.paiement,
        },
        ...s.rdvs.filter((r) => r.id !== "pose"),
      ],
    }));
    router.push(
      acompte > 0 && !state.paiement ? "/devis/acompte" : "/traitement",
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-primary">
      <div className="px-4 pt-5">
        <div className="[&_.bg-primary]:bg-vert-citron-200 [&_.bg-slate-200]:bg-white/15 [&_span]:text-bleu-profond-200">
          <Steps current={2} total={acompte > 0 ? 3 : 2} />
        </div>
        <div className="mt-8 flex items-center gap-4 text-white">
          <span className="flex size-14 items-center justify-center rounded-full bg-vert-citron-200 text-primary">
            <Check className="size-7" strokeWidth={2.5} />
          </span>
          <div>
            <div className="text-heading-xl">
              C&apos;est signé, {patient.prenom}.
            </div>
            <div className="text-sm text-bleu-profond-200">
              Copie signée envoyée par mail
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7 flex flex-1 flex-col rounded-t-3xl bg-slate-50 px-4 pt-6">
        <div className="text-heading-lg">Planifiez la pose</div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          Délai de réflexion respecté : à partir du 16 déc.
          {acompte > 0 && !state.paiement && (
            <>
              {" "}
              Oralpes demande ensuite un acompte de {euros(acompte)} pour
              confirmer le rendez-vous.
            </>
          )}
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {joursPose.map((d) => (
            <button
              key={d.id}
              onClick={() => setJour(d.id)}
              className={cn(
                "rounded-lg border py-2.5 transition-colors",
                jour === d.id
                  ? "border-primary bg-primary text-white"
                  : "border-slate-200 bg-white",
              )}
            >
              <div
                className={cn(
                  "text-[11px]",
                  jour === d.id
                    ? "text-bleu-profond-200"
                    : "text-muted-foreground",
                )}
              >
                {d.court}
              </div>
              <div className="text-lg font-semibold">{d.num}</div>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm font-semibold">
          {heuresPose.map((h) => (
            <button
              key={h}
              onClick={() => setHeure(h)}
              className={cn(
                "rounded-lg border py-2.5 transition-colors",
                heure === h
                  ? "border-vert-citron-400 bg-vert-citron-200 text-primary"
                  : "border-slate-200 bg-white",
              )}
            >
              {h}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
          <Avatar className="size-9 text-xs">LM</Avatar>
          <div>
            <b>Dr Moreau</b> · pose de couronne · 1 h
          </div>
        </div>
        <div className="-mx-4 mt-auto">
          <Footer>
            <Button onClick={confirmer}>
              {acompte > 0 && !state.paiement
                ? `Réserver ${j.long} à ${heure}`
                : `Confirmer ${j.long} à ${heure}`}
            </Button>
            <Button variant="ghost" href="/accueil">
              Plus tard
            </Button>
          </Footer>
        </div>
      </div>
    </main>
  );
}

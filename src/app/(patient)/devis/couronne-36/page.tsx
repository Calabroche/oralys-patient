"use client";

import { useState } from "react";
import { Download, Play, Check, HelpCircle } from "lucide-react";
import {
  Badge,
  Body,
  Button,
  Card,
  Footer,
  Notice,
  Sheet,
  TopBar,
  cn,
} from "@/components/ui";
import { devis, euros, fourchette, texteFourchette } from "@/lib/data";
import { OdontoDevis } from "@/components/odonto-devis";
import { useRetourDevis } from "@/components/retour-devis";
import { RDV_POSE_ID } from "@/lib/odontogramme-demo";
import { maintenant, useDemo } from "@/lib/store";

const panierTone = {
  "100 % Santé": "citron",
  "Tarif maîtrisé": "glacier",
  "Tarif libre": "slate",
} as const;

export default function DevisPage() {
  const { state, update } = useDemo();
  const [video, setVideo] = useState(false);
  const [question, setQuestion] = useState(false);
  const [texte, setTexte] = useState("");

  function envoyerQuestion() {
    if (!texte.trim()) return;
    update((s) => ({
      devisQuestions: [
        ...s.devisQuestions,
        { id: `${Date.now()}`, texte: texte.trim(), heure: maintenant() },
      ],
    }));
    setTexte("");
    setQuestion(false);
  }
  const signe = state.devisStatut === "signe";
  const choisie = devis.options.find((o) => o.id === state.optionId)!;
  const retour = useRetourDevis();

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
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Oralpes · Dr Moreau
        </div>
        <h1 className="text-heading-xl ordi:text-3xl">{devis.titre}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Les 3 options soignent votre dent. Elles diffèrent par le matériau et
          le prix.
        </p>

        {signe && (
          <div className="mt-4">
            <Notice tone="citron" icon={<Check />}>
              Devis signé : <b>{choisie.libelle}</b>.
            </Notice>
          </div>
        )}

        <div className="mt-5 ordi:mt-6">
          <OdontoDevis
            dent={36}
            rdv={RDV_POSE_ID}
            lien="/devis/couronne-36"
            titre="Dent 36 · couronne"
            libelles={{ p1: `Couronne ${choisie.libelle.toLowerCase()} · ${signe ? "signée" : "proposition choisie"}` }}
          />
        </div>

        <div className="mt-6 mb-2 flex items-baseline justify-between gap-2 ordi:mt-8">
          <h2 className="text-heading-md">{devis.options.length} propositions du Dr Moreau</h2>
          <span className="text-xs text-muted-foreground">{signe ? "Proposition signée" : "Choisissez avant de signer"}</span>
        </div>
        <div className="space-y-3 ordi:grid ordi:grid-cols-3 ordi:gap-4 ordi:space-y-0">
          {devis.options.map((o) => {
            const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
            const selected = state.optionId === o.id;
            return (
              <Card
                key={o.id}
                selected={selected}
                onClick={signe ? undefined : () => update({ optionId: o.id })}
                className={cn("relative transition-opacity", !selected && "opacity-50 grayscale hover:opacity-80")}
              >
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
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      f.max === 0
                        ? "text-vert-citron-700"
                        : f.max > 300
                          ? "text-rose-poudre-600"
                          : "",
                    )}
                  >
                    Reste {texteFourchette(f)}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="ordi:mt-8 ordi:grid ordi:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] ordi:items-start ordi:gap-8">
          <div className="mt-4 space-y-3 ordi:mt-0">
          <button
            onClick={() => setVideo(true)}
            className="flex w-full items-center gap-3 rounded-xl bg-primary p-3 text-left text-white"
          >
            <span className="flex size-12 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
              <Play className="size-5 fill-current" />
            </span>
            <span>
              <span className="block text-sm font-semibold">
                Comprendre la pose d&apos;une couronne
              </span>
              <span className="block text-xs text-bleu-profond-200">
                Vidéo Clinicall · 2 min
              </span>
            </span>
          </button>
          </div>

          {/* Suivi du devis : les questions sur le devis vivent ici, séparées du chat */}
          <div>
            <div className="mt-6 flex items-center justify-between ordi:mt-0">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Suivi du devis
              </div>
              <button
                onClick={() => setQuestion(true)}
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary"
              >
                <HelpCircle className="size-4" /> Poser une question
              </button>
            </div>
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-slate-200">
                <span>Devis envoyé par Dr Moreau</span>
                <span className="text-muted-foreground">
                  {devis.dateConsultation}
                </span>
              </div>
              {state.mutuelleDeposee && (
                <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-slate-200">
                  <span>Réponse de la mutuelle déposée</span>
                  <span className="text-muted-foreground">auj.</span>
                </div>
              )}
              {state.devisQuestions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-lg bg-white p-3 text-sm ring-1 ring-slate-200"
                >
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Votre question</span>
                    <span>{q.heure}</span>
                  </div>
                  <p className="mt-0.5">{q.texte}</p>
                  {q.reponse ? (
                    <div className="mt-2 rounded-md bg-vert-citron-50 p-2.5 text-sm">
                      <div className="text-[11px] font-semibold text-vert-citron-800">
                        Dr Moreau · {q.reponse.heure}
                      </div>
                      {q.reponse.texte}
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-muted-foreground">
                      En attente de réponse · sous 24 h ouvrées
                    </div>
                  )}
                </div>
              ))}
              {signe && (
                <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-slate-200">
                  <span>
                    Devis signé
                    {state.signeAuFauteuil ? " au cabinet" : " dans l'app"}
                  </span>
                  <span className="text-muted-foreground">
                    {state.signeAuFauteuil ? devis.dateConsultation : "auj."}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Body>
      <Footer className="ordi:max-w-none">
        {signe ? (
          <Button href="/traitement">Voir mon traitement</Button>
        ) : (
          <Button href="/devis/reste-a-charge">
            Continuer avec cette option
          </Button>
        )}
      </Footer>

      <Sheet
        open={question}
        onClose={() => setQuestion(false)}
        title="Une question sur ce devis ?"
      >
        <p className="-mt-2 text-sm text-muted-foreground">
          Votre question est jointe au devis. Le cabinet répond ici, dans le
          suivi du devis, pas dans la discussion.
        </p>
        <textarea
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          rows={4}
          placeholder="Ex. : la zircone tient-elle aussi longtemps que la céramo-métallique ?"
          className="mt-4 w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-primary"
        />
        <Button
          className="mt-3"
          disabled={!texte.trim()}
          onClick={envoyerQuestion}
        >
          Envoyer au cabinet
        </Button>
      </Sheet>

      <Sheet
        open={video}
        onClose={() => setVideo(false)}
        title="Comprendre la pose d'une couronne"
      >
        <div className="flex aspect-video items-center justify-center rounded-xl bg-primary text-vert-citron-200">
          <Play className="size-10 fill-current" />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Vidéo pédagogique Clinicall, choisie par le Dr Moreau. (Aperçu de
          démo)
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => setVideo(false)}
        >
          Fermer
        </Button>
      </Sheet>
    </main>
  );
}

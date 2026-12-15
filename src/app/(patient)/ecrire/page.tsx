"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronRight,
  Clock,
  ImagePlus,
  Phone,
} from "lucide-react";
import {
  Body,
  Button,
  Card,
  Chip,
  Footer,
  Notice,
  SuccessMark,
  TopBar,
  cn,
} from "@/components/ui";
import { motifsEcrire, patient } from "@/lib/data";
import { maintenant, useDemo } from "@/lib/store";

type Reponses = {
  intensite: number;
  depuis: string;
  gonflement: string;
  texte: string;
  dispo: string;
};

export default function EcrirePage() {
  const router = useRouter();
  const { update } = useDemo();
  const [etape, setEtape] = useState<1 | 2 | 3>(1);
  const [envoyeId, setEnvoyeId] = useState<string | null>(null);
  const [motif, setMotif] = useState<(typeof motifsEcrire)[number] | null>(
    null,
  );
  const [r, setR] = useState<Reponses>({
    intensite: 5,
    depuis: "",
    gonflement: "",
    texte: "",
    dispo: "",
  });
  // Motif présélectionné depuis un lien (ex. « Une question sur mon traitement ? » de l'accueil)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("motif");
    const m = motifsEcrire.find((x) => x.id === id);
    if (m) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'URL au montage
      setMotif(m);
      setEtape(2);
    }
  }, []);
  const alerte = motif?.id === "mal" && r.gonflement === "Oui";

  const resume =
    motif?.id === "mal"
      ? [
          { label: "Motif", valeur: "J'ai mal" },
          {
            label: "Douleur",
            valeur: `${r.intensite} / 10${r.depuis ? `, ${r.depuis}` : ""}`,
          },
          {
            label: "Gonflement ou fièvre",
            valeur: r.gonflement || "Non renseigné",
          },
        ]
      : motif?.id === "rdv"
        ? [
            { label: "Motif", valeur: "Prendre un rendez-vous" },
            { label: "Disponibilités", valeur: r.dispo || "Indifférent" },
          ]
        : [
            { label: "Motif", valeur: motif?.titre ?? "" },
            { label: "Message", valeur: r.texte || "—" },
          ];

  const complet =
    motif?.id === "mal"
      ? !!(r.depuis && r.gonflement)
      : motif?.id === "rdv"
        ? !!r.dispo
        : r.texte.trim().length > 3;

  function envoyer() {
    const id = `d${Date.now()}`;
    update((s) => ({
      demandes: [
        ...s.demandes,
        {
          id,
          motifId: motif!.id,
          motif: motif!.titre,
          resume,
          envoyeeLe: maintenant(),
        },
      ],
      messages: [
        ...s.messages,
        {
          id,
          fil: `demande-${id}`,
          de: "patient",
          texte: resume
            .map((x) =>
              x.label === "Motif"
                ? x.valeur
                : `${x.label} : ${x.valeur.toLowerCase()}`,
            )
            .join(" · "),
          heure: maintenant(),
        },
      ],
    }));
    setEnvoyeId(id);
    setEtape(3);
  }

  return (
    <main className="flex flex-1 flex-col">
      {etape < 3 && (
        <TopBar
          back={etape === 1 ? true : undefined}
          title={etape === 1 ? "Écrire au cabinet" : motif?.titre}
          right={
            etape === 2 ? (
              <button
                onClick={() => setEtape(1)}
                className="text-sm font-medium text-muted-foreground"
              >
                Modifier
              </button>
            ) : (
              <span className="text-xs text-muted-foreground">Oralpes</span>
            )
          }
        />
      )}

      {etape === 1 && (
        <>
          <Body>
            <h1 className="text-heading-xl">
              Qu&apos;est-ce qui vous amène, {patient.prenom} ?
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Le cabinet vous pose quelques questions pour vous répondre au plus
              vite.
            </p>
            <div className="mt-5 space-y-2.5">
              {motifsEcrire.map((m) => (
                <Card
                  key={m.id}
                  onClick={() => {
                    setMotif(m);
                    setEtape(2);
                  }}
                  className={cn(
                    "flex items-center gap-3",
                    m.urgent && "border-rose-poudre-200 bg-rose-poudre-50",
                  )}
                >
                  {m.urgent && (
                    <span className="flex size-9 items-center justify-center rounded-full bg-rose-poudre-500 text-white">
                      <AlertCircle className="size-5" />
                    </span>
                  )}
                  <span className="flex-1">
                    <span className="block text-[15px] font-semibold">
                      {m.titre}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {m.detail}
                    </span>
                  </span>
                  <ChevronRight className="size-4 text-slate-400" />
                </Card>
              ))}
            </div>
            <div className="mt-4">
              <Notice tone="glacier" icon={<Clock />}>
                <b>Réponse sous 24 h ouvrées.</b> La nuit et le week-end :
                dentiste de garde ou 15.
              </Notice>
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Motifs et questions définis par le cabinet. Ne remplace pas une
              consultation.
            </p>
          </Body>
        </>
      )}

      {etape === 2 && motif && (
        <>
          <Body>
            <div className="text-xs font-semibold uppercase tracking-wide text-rose-poudre-600">
              {motif.titre}
            </div>
            <h1 className="text-heading-xl mt-1">Dites-nous en un peu plus</h1>
            <div className="mt-5 space-y-3">
              {motif.id === "mal" && (
                <>
                  <Card>
                    <div className="flex items-center justify-between text-sm font-semibold">
                      Intensité de la douleur{" "}
                      <span className="text-rose-poudre-600">
                        {r.intensite} / 10
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={r.intensite}
                      onChange={(e) =>
                        setR({ ...r, intensite: +e.target.value })
                      }
                      className="mt-3 w-full accent-[#172a3a]"
                    />
                  </Card>
                  <Card>
                    <div className="text-sm font-semibold">Depuis quand ?</div>
                    <div className="mt-2 flex gap-2">
                      {["Aujourd'hui", "2-3 jours", "Plus"].map((v) => (
                        <Chip
                          key={v}
                          active={r.depuis === v}
                          onClick={() => setR({ ...r, depuis: v })}
                        >
                          {v}
                        </Chip>
                      ))}
                    </div>
                  </Card>
                  <Card>
                    <div className="text-sm font-semibold">
                      Gonflement ou fièvre ?
                    </div>
                    <div className="mt-2 flex gap-2">
                      {["Oui", "Non"].map((v) => (
                        <Chip
                          key={v}
                          active={r.gonflement === v}
                          onClick={() => setR({ ...r, gonflement: v })}
                        >
                          {v}
                        </Chip>
                      ))}
                    </div>
                  </Card>
                </>
              )}
              {motif.id === "rdv" && (
                <Card>
                  <div className="text-sm font-semibold">
                    Vos disponibilités
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {["Matin", "Midi", "Après-midi", "Indifférent"].map((v) => (
                      <Chip
                        key={v}
                        active={r.dispo === v}
                        onClick={() => setR({ ...r, dispo: v })}
                      >
                        {v}
                      </Chip>
                    ))}
                  </div>
                </Card>
              )}
              {(motif.id === "question" || motif.id === "autre") && (
                <textarea
                  value={r.texte}
                  onChange={(e) => setR({ ...r, texte: e.target.value })}
                  placeholder="Votre message pour le cabinet…"
                  className="h-36 w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-bleu-profond-400 focus:ring-2 focus:ring-bleu-profond-100"
                />
              )}
              <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 p-3 text-sm font-medium text-muted-foreground hover:bg-white">
                <ImagePlus className="size-4" /> Ajouter une photo (facultatif)
              </button>
            </div>
          </Body>
          <Footer>
            <Button disabled={!complet} onClick={envoyer}>
              Envoyer au cabinet
            </Button>
          </Footer>
        </>
      )}

      {etape === 3 && (
        <>
          <Body className="pt-14 text-center">
            <SuccessMark />
            <h1 className="text-heading-xl mt-5">
              C&apos;est envoyé au cabinet
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              L&apos;équipe d&apos;Oralpes voit votre demande avec votre
              dossier. Elle vous répond sous 24 h ouvrées et vous serez
              prévenu(e) de sa réponse.
            </p>
            {alerte && (
              <div className="mt-5 rounded-xl border border-rose-poudre-300 bg-rose-poudre-50 p-4 text-left">
                <div className="text-sm font-semibold text-rose-poudre-800">
                  Message du Dr Moreau
                </div>
                <p className="mt-1 text-sm text-rose-poudre-800">
                  Gonflement ou fièvre : appelez le cabinet dès maintenant, sans
                  attendre la réponse écrite.
                </p>
                <Button variant="outline" className="mt-3 h-10 text-sm">
                  <Phone /> Appeler Oralpes
                </Button>
              </div>
            )}
            <Card className="mt-5 space-y-1.5 text-left text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Votre demande
              </div>
              {resume.map((x) => (
                <div key={x.label} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{x.label}</span>
                  <b className="text-right">{x.valeur}</b>
                </div>
              ))}
            </Card>
            <div className="mt-4">
              <Notice tone="rose">
                <b>Urgence vitale ?</b> Appelez le 15. Hors horaires, le 09 ••
                •• •• ••, dentiste de garde.
              </Notice>
            </div>
          </Body>
          <Footer>
            <Button onClick={() => router.push(envoyeId ? `/echanges?fil=demande-${envoyeId}` : "/echanges")}>
              Suivre dans mes échanges
            </Button>
            <Button variant="ghost" href="/soins/administratif">
              Démo : voir la demande côté cabinet
            </Button>
          </Footer>
        </>
      )}
    </main>
  );
}

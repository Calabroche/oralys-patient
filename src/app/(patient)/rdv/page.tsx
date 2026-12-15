"use client";

import { useState } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import {
  Badge,
  Body,
  Button,
  Card,
  Notice,
  Screen,
  Sheet,
  Title,
} from "@/components/ui";
import { cabinets } from "@/lib/data";
import { euros } from "@/lib/data";
import { acompteDemande, useDemo, type Rdv, trierRdvs } from "@/lib/store";

export default function RdvPage() {
  const { state, update } = useDemo();
  const [action, setAction] = useState<Rdv | null>(null);

  return (
    <Screen withNav>
      <Body className="ordi:max-w-4xl">
        <Title>Mes rendez-vous</Title>
        {state.rdvs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
            <CalendarDays className="mx-auto size-6 text-slate-400" />
            <p className="mt-2 text-sm text-muted-foreground">
              Aucun rendez-vous à venir.
            </p>
            <Button variant="outline" href="/ecrire?motif=rdv" className="mt-4">
              Demander un rendez-vous
            </Button>
          </div>
        ) : (
          <div className="space-y-3 ordi:grid ordi:grid-cols-2 ordi:gap-4 ordi:space-y-0">
            {trierRdvs(state.rdvs).map((r) => (
              <Card key={r.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-[15px] font-semibold">{r.titre}</div>
                    <div className="text-xs text-muted-foreground">
                      {cabinets[r.cabinet].nom} · {r.praticien}
                    </div>
                  </div>
                  {r.aConfirmer ? (
                    <Badge tone="rose">À confirmer</Badge>
                  ) : (
                    <Badge tone="citron">Confirmé</Badge>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-muted-foreground" />{" "}
                    {r.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4 text-muted-foreground" /> {r.heure}{" "}
                    · {r.duree}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4 text-muted-foreground" />{" "}
                    {cabinets[r.cabinet].adresse}
                  </span>
                </div>
                {r.aConfirmer && (
                  <Button href="/devis/acompte" className="mt-4 h-10 text-sm">
                    Verser l&apos;acompte de {euros(acompteDemande(state))} pour
                    confirmer
                  </Button>
                )}
                <div className="mt-2 flex gap-2">
                  <Button
                    variant="outline"
                    className="h-10 flex-1 text-sm"
                    onClick={() => setAction(r)}
                  >
                    Déplacer ou annuler
                  </Button>
                </div>
              </Card>
            ))}
            <div className="ordi:col-span-2">
              <Notice tone="glacier">
                Rappel par SMS 48 h avant, avec le questionnaire médical et les
                infos pratiques.
              </Notice>
            </div>
          </div>
        )}
      </Body>

      <Sheet
        open={!!action}
        onClose={() => setAction(null)}
        title="Modifier ce rendez-vous"
      >
        <p className="-mt-2 text-sm text-muted-foreground">
          {action?.titre} · {action?.date} à {action?.heure}
        </p>
        <div className="mt-5 space-y-2.5">
          <Button href="/devis/confirmation">Choisir un autre créneau</Button>
          <Button variant="outline" onClick={() => setAction(null)}>
            M&apos;inscrire sur la liste d&apos;attente
          </Button>
          <Button
            variant="destructive-link"
            onClick={() => {
              update((s) => ({
                rdvs: s.rdvs.filter((x) => x.id !== action?.id),
              }));
              setAction(null);
            }}
          >
            Annuler le rendez-vous
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}

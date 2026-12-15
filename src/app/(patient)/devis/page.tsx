"use client";

import { ChevronRight } from "lucide-react";
import { Badge, Body, Card, Screen, Title } from "@/components/ui";
import { calculImplant, devis, devisImplant, euros, texteFourchette } from "@/lib/data";
import { useDemo } from "@/lib/store";

const statutBadge = {
  a_valider: <Badge tone="rose">À valider</Badge>,
  en_discussion: <Badge tone="glacier">En discussion</Badge>,
  signe: <Badge tone="citron">Signé</Badge>,
  refuse: <Badge tone="slate">Refusé</Badge>,
};

export default function DevisListPage() {
  const { state } = useDemo();
  const option = devis.options.find((o) => o.id === state.optionId)!;
  return (
    <Screen withNav>
      <Body>
        <Title>Mes devis</Title>
        <Card href="/devis/couronne-36">
          <div className="flex items-start justify-between">
            {statutBadge[state.devisStatut]}
            <span className="text-xs text-muted-foreground">
              Oralpes · {devis.dateConsultation}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="text-[15px] font-semibold">{devis.titre}</div>
              <div className="text-xs text-muted-foreground">
                {state.devisStatut === "signe"
                  ? `${option.libelle} · ${euros(option.prix)}`
                  : `3 options · à valider avant le ${devis.echeance}`}
              </div>
            </div>
            <ChevronRight className="size-4 text-slate-400" />
          </div>
        </Card>
        <Card href="/devis/implant-46" className="mt-3">
          <div className="flex items-start justify-between">
            {statutBadge[state.devisImplantStatut]}
            <span className="text-xs text-muted-foreground">Oralpes · {devisImplant.dateConsultation}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="text-[15px] font-semibold">{devisImplant.titre}</div>
              <div className="text-xs text-muted-foreground">
                {(() => {
                  const r = calculImplant(state.mutuelle).reste;
                  return `3 étapes · reste ${texteFourchette({ min: Math.round(r.min), max: Math.round(r.max), exact: r.exact })}`;
                })()}
              </div>
            </div>
            <ChevronRight className="size-4 text-slate-400" />
          </div>
        </Card>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Les devis de tous vos cabinets reliés apparaissent ici.
        </p>
      </Body>
    </Screen>
  );
}

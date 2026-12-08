"use client";

import { use, useState } from "react";
import { ChevronRight, Download, Eye, MapPin, MessageSquare, Phone } from "lucide-react";
import { Badge, Body, Button, Card, Chip, Footer, Screen, TopBar } from "@/components/ui";
import { cabinets, devis, documents, type CabinetId } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function CabinetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const cabinet = cabinets[(id as CabinetId) in cabinets ? (id as CabinetId) : "oralpes"];
  const { state } = useDemo();
  const [onglet, setOnglet] = useState<"docs" | "rdv" | "echanges">("docs");
  const docs = documents.filter((d) => d.cabinet === cabinet.id);
  const rdvs = state.rdvs.filter((r) => r.cabinet === cabinet.id);

  return (
    <Screen>
      <TopBar back="/accueil" title={cabinet.nom} />
      <Body>
        <h1 className="text-heading-xl">{cabinet.nom}</h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5" /> {cabinet.praticien} · {cabinet.adresse}
        </p>
        <div className="mt-3 flex gap-2">
          <Button variant="outline" className="h-10 flex-1 text-sm">
            <Phone /> Appeler
          </Button>
          <Button variant="outline" className="h-10 flex-1 text-sm">
            <MapPin /> Itinéraire
          </Button>
        </div>

        <div className="mt-5 flex gap-2">
          <Chip active={onglet === "docs"} onClick={() => setOnglet("docs")}>Documents</Chip>
          <Chip active={onglet === "rdv"} onClick={() => setOnglet("rdv")}>RDV</Chip>
          <Chip active={onglet === "echanges"} onClick={() => setOnglet("echanges")}>Échanges</Chip>
        </div>

        <div className="mt-4 space-y-2.5">
          {onglet === "docs" &&
            docs.map((d) =>
              d.type === "devis" ? (
                <Card key={d.id} href="/devis/couronne-36" className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{d.titre}</div>
                    {state.devisStatut === "signe" ? (
                      <div className="text-xs font-semibold text-vert-citron-700">Signé</div>
                    ) : (
                      <div className="text-xs font-semibold text-rose-poudre-600">À valider avant le {devis.echeance}</div>
                    )}
                  </div>
                  <ChevronRight className="size-4 text-slate-400" />
                </Card>
              ) : (
                <Card key={d.id} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{d.titre}</div>
                    <div className="text-xs text-muted-foreground">{d.detail}</div>
                  </div>
                  {d.type === "pdf" ? (
                    <Badge tone="glacier">
                      <Download className="size-3" /> PDF
                    </Badge>
                  ) : (
                    <Badge tone="glacier">
                      <Eye className="size-3" /> Voir
                    </Badge>
                  )}
                </Card>
              ),
            )}
          {onglet === "rdv" &&
            (rdvs.length ? (
              rdvs.map((r) => (
                <Card key={r.id} href="/rdv">
                  <div className="text-sm font-semibold">{r.titre}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.date} · {r.heure} · {r.praticien}
                  </div>
                </Card>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-muted-foreground">
                Aucun rendez-vous à venir.
              </p>
            ))}
          {onglet === "echanges" && (
            <Card href="/echanges" className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Fil avec {cabinet.nom}</div>
                <div className="text-xs text-muted-foreground">{state.messages.length} message(s)</div>
              </div>
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
          )}
        </div>
      </Body>
      <Footer>
        <Button href="/ecrire">
          <MessageSquare /> Écrire au cabinet
        </Button>
      </Footer>
    </Screen>
  );
}

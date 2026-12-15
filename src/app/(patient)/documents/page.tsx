"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Download, Eye, FileText, FolderOpen, Pill, Receipt, ScanLine, ClipboardList } from "lucide-react";
import { Badge, Body, Screen, TopBar, cn } from "@/components/ui";
import { cabinets, categoriesDocuments, documents, type CabinetId, type CategorieDocument } from "@/lib/data";
import { useDemo } from "@/lib/store";

/*
 * Mes documents : tous les documents des cabinets reliés (devis, ordonnances, radios, factures,
 * comptes rendus). Même contenu sur téléphone et ordi ; sur ordi les filtres passent dans une
 * colonne à gauche et la liste prend le reste.
 */

const ICONES: Record<CategorieDocument, typeof FileText> = {
  devis: FileText,
  ordonnance: Pill,
  radio: ScanLine,
  facture: Receipt,
  "compte-rendu": ClipboardList,
};

export default function DocumentsPage() {
  const { state } = useDemo();
  const [categorie, setCategorie] = useState<CategorieDocument | "tous">("tous");
  const [cabinet, setCabinet] = useState<CabinetId | "tous">("tous");

  const mesDocs = documents.filter((d) => state.cabinets.includes(d.cabinet));
  const liste = mesDocs.filter((d) => (categorie === "tous" || d.categorie === categorie) && (cabinet === "tous" || d.cabinet === cabinet));
  const compte = (c: CategorieDocument | "tous") => mesDocs.filter((d) => c === "tous" || d.categorie === c).length;

  // Regroupement par année pour lire l'historique
  const annees = [...new Set(liste.map((d) => d.date.split(" ").pop()!))];

  const filtreBouton = (actif: boolean, onClick: () => void, contenu: React.ReactNode, n?: number) => (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ordi:w-full ordi:justify-between ordi:rounded-lg ordi:border-0 ordi:px-3 ordi:py-2",
        actif ? "border-primary bg-primary text-white ordi:bg-vert-citron-200 ordi:text-primary" : "border-slate-200 bg-white text-primary hover:bg-slate-50 ordi:bg-transparent ordi:hover:bg-slate-100",
      )}
    >
      <span className="inline-flex items-center gap-2">{contenu}</span>
      {n !== undefined && <span className={cn("text-xs", actif ? "opacity-80" : "text-muted-foreground")}>{n}</span>}
    </button>
  );

  return (
    <Screen withNav>
      <TopBar back="/accueil" title="Mes documents" />
      <Body className="ordi:max-w-none">
        <h1 className="text-heading-xl ordi:text-3xl">Mes documents</h1>
        <p className="mt-1 text-sm text-muted-foreground">Devis, ordonnances, radios et factures de tous vos cabinets reliés.</p>

        <div className="mt-5 ordi:grid ordi:grid-cols-[240px_minmax(0,1fr)] ordi:items-start ordi:gap-8">
          {/* Filtres : chips défilantes sur téléphone, colonne sur ordi */}
          <div className="space-y-4 ordi:sticky ordi:top-6 ordi:rounded-xl ordi:border ordi:border-slate-200 ordi:bg-white ordi:p-3">
            <div>
              <div className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground ordi:block">Type</div>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 ordi:mx-0 ordi:flex-col ordi:gap-0.5 ordi:px-0">
                {filtreBouton(categorie === "tous", () => setCategorie("tous"), <><FolderOpen className="size-4" /> Tous</>, compte("tous"))}
                {categoriesDocuments.map((c) => {
                  const Icon = ICONES[c.id];
                  return <span key={c.id} className="contents">{filtreBouton(categorie === c.id, () => setCategorie(c.id), <><Icon className="size-4" /> {c.label}</>, compte(c.id))}</span>;
                })}
              </div>
            </div>
            <div>
              <div className="mb-2 hidden px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground ordi:block">Cabinet</div>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 ordi:mx-0 ordi:flex-col ordi:gap-0.5 ordi:px-0">
                {filtreBouton(cabinet === "tous", () => setCabinet("tous"), <>Tous les cabinets</>)}
                {state.cabinets.map((id) => (
                  <span key={id} className="contents">
                    {filtreBouton(cabinet === id, () => setCabinet(id), <>{cabinets[id].praticien}</>)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-5 ordi:mt-0">
            {liste.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-muted-foreground">Aucun document pour ces filtres.</p>
            )}
            {annees.map((annee) => (
              <section key={annee}>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{annee}</div>
                <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {liste
                    .filter((d) => d.date.endsWith(annee))
                    .map((d) => {
                      const Icon = ICONES[d.categorie];
                      const contenu = (
                        <>
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-primary">
                            <Icon className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{d.titre}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {d.date.replace(` ${annee}`, "")} · {cabinets[d.cabinet].praticien} · {d.detail}
                            </span>
                          </span>
                          <span className="hidden shrink-0 ordi:inline">
                            <Badge tone="glacier">{categoriesDocuments.find((c) => c.id === d.categorie)!.label.replace(/s$/, "")}</Badge>
                          </span>
                          {d.href ? (
                            <ChevronRight className="size-4 shrink-0 text-slate-400" />
                          ) : d.type === "image" ? (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                              <Eye className="size-4" /> <span className="hidden ordi:inline">Voir</span>
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                              <Download className="size-4" /> <span className="hidden ordi:inline">PDF</span>
                            </span>
                          )}
                        </>
                      );
                      return (
                        <li key={d.id}>
                          {d.href ? (
                            <Link href={d.href} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                              {contenu}
                            </Link>
                          ) : (
                            <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">{contenu}</button>
                          )}
                        </li>
                      );
                    })}
                </ul>
              </section>
            ))}
            <p className="text-xs text-muted-foreground">Un document d&apos;un autre cabinet ? Il apparaît ici dès que vous reliez ce cabinet à votre espace.</p>
          </div>
        </div>
      </Body>
    </Screen>
  );
}

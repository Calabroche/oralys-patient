"use client";

import { Check, Clock, FileText } from "lucide-react";
import { Badge, cn } from "@/components/ui";
import { euros } from "@/lib/data";
import { panierLong, totaux, type DevisSoins, type Panier, type PlanSoins, type TypeRdv } from "@/lib/plans";

const tonePanier: Record<Panier, "citron" | "glacier" | "slate" | "rose" | "mauve"> = {
  RACO: "citron",
  Maîtrisé: "glacier",
  Libre: "slate",
  Soin: "glacier",
  "Hors nomenclature": "rose",
};

const couleurRdv: Record<TypeRdv, string> = {
  Prothèse: "bg-bleu-glacier-500",
  Chirurgie: "bg-rose-poudre-500",
  Implantologie: "bg-mauve-500",
};

export function BadgePanier({ panier }: { panier: Panier }) {
  return (
    <span title={panierLong[panier]}>
      <Badge tone={tonePanier[panier]}>{panier}</Badge>
    </span>
  );
}

/**
 * Plan de traitement tel qu'il est saisi dans le module Devis d'Oralys Soins :
 * plusieurs devis dans le même plan (le patient en signe un), chacun découpé en rendez-vous et en actes.
 */
export function PlanDevisSoins({
  plan,
  choisi,
  onChoisir,
  signe,
}: {
  plan: PlanSoins;
  choisi: string;
  onChoisir?: (id: string) => void;
  signe: boolean;
}) {
  const devis = plan.devis.find((d) => d.id === choisi) ?? plan.devis[0];
  return (
    <section>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-heading-md">
          {plan.nom} · {plan.devis.length} devis
        </h2>
        <span className="text-xs text-muted-foreground">{signe ? "Vous avez signé un devis de ce plan" : "Choisissez un devis, vous n'en signez qu'un"}</span>
      </div>

      <div className={cn("grid gap-2.5", plan.devis.length === 3 ? "ordi:grid-cols-3" : "ordi:grid-cols-2")}>
        {plan.devis.map((d, i) => {
          const t = totaux(d);
          const actif = d.id === devis.id;
          return (
            <button
              key={d.id}
              disabled={signe && !actif}
              onClick={() => !signe && onChoisir?.(d.id)}
              aria-pressed={actif}
              className={cn(
                "relative rounded-xl border bg-white p-3.5 text-left transition-all",
                actif ? "border-primary ring-2 ring-primary" : "border-slate-200 opacity-50 grayscale hover:opacity-80",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">Devis {i + 1}</span>
                {actif ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    <Check className="size-3.5" /> {signe ? "Signé" : "Choisi"}
                  </span>
                ) : (
                  <BadgePanier panier={d.panier} />
                )}
              </div>
              <div className="mt-1.5 text-sm font-semibold">{d.libelle}</div>
              {d.detail && <div className="text-xs text-muted-foreground">{d.detail}</div>}
              <dl className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Honoraires</dt>
                  <dd className="font-medium">{euros(t.honoraires)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">AMO</dt>
                  <dd className="font-medium">{euros(t.amo)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">RAC</dt>
                  <dd className="font-bold">{euros(t.rac)}</dd>
                </div>
              </dl>
            </button>
          );
        })}
      </div>

      <DetailDevis devis={devis} numero={plan.devis.indexOf(devis) + 1} plan={plan} />
    </section>
  );
}

/** Le devis ouvert, présenté comme dans Soins : totaux en tête, puis chaque rendez-vous et ses actes. */
function DetailDevis({ devis, numero, plan }: { devis: DevisSoins; numero: number; plan: PlanSoins }) {
  const t = totaux(devis);
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <FileText className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">
              Devis {numero} · {devis.numero}
            </div>
            <div className="text-xs text-muted-foreground">
              {plan.praticien} · {plan.date} · {t.nbActes} acte{t.nbActes > 1 ? "s" : ""}
            </div>
          </div>
        </div>
        <dl className="flex gap-5 text-right text-xs">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Honoraires</dt>
            <dd className="font-semibold">{euros(t.honoraires)}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">AMO</dt>
            <dd className="font-semibold">{euros(t.amo)}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">RAC</dt>
            <dd className="font-bold">{euros(t.rac)}</dd>
          </div>
        </dl>
      </div>

      <div className="space-y-2 p-3 ordi:p-4">
        <div className="hidden grid-cols-[auto_5rem_minmax(0,1fr)_5rem_4.5rem_6.5rem_5rem] gap-x-3 px-[1.4rem] text-[10px] font-semibold uppercase tracking-wide text-muted-foreground ordi:grid">
          <span className="w-[1.9rem]">Dent</span>
          <span>Code</span>
          <span>Acte</span>
          <span className="text-right">Honoraires</span>
          <span className="text-right">AMO</span>
          <span className="text-center">Panier</span>
          <span className="text-right">RAC</span>
        </div>
        {devis.rdvs.map((r) => (
          <div key={r.numero}>
            {r.delaiAvant && (
              <div className="mb-2 ml-3 flex items-center gap-1.5 border-l-2 border-slate-200 py-1 pl-3 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> {r.delaiAvant}
              </div>
            )}
            <div className="rounded-lg border border-slate-200 border-l-4 border-l-bleu-glacier-300 bg-slate-50/60 p-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">Rendez-vous {r.numero}</span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-0.5 text-xs font-medium ring-1 ring-slate-200">
                  <i className={cn("size-2 rounded-full", couleurRdv[r.type])} /> {r.type}
                </span>
                <span className="text-xs text-muted-foreground">{r.duree} min</span>
                <span className="text-xs text-muted-foreground">· {r.titre}</span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {r.actes.map((a, k) => (
                  <li key={k} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-md bg-white px-2.5 py-2 text-xs ring-1 ring-slate-100 ordi:grid-cols-[auto_5rem_minmax(0,1fr)_5rem_4.5rem_6.5rem_5rem]">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold">{a.dent}</span>
                    <span className="hidden font-medium underline decoration-slate-300 underline-offset-2 ordi:block">{a.code ?? "—"}</span>
                    <span className="truncate">
                      {a.libelle}
                      {a.code && <span className="ml-1 text-muted-foreground ordi:hidden">· {a.code}</span>}
                    </span>
                    <span className="hidden text-right ordi:block">{euros(a.honoraires)}</span>
                    <span className="hidden text-right text-vert-citron-700 ordi:block">{a.amo ? euros(a.amo) : "0 €"}</span>
                    <span className="hidden justify-self-center ordi:block">
                      <BadgePanier panier={a.panier} />
                    </span>
                    <span className="text-right font-semibold">{euros(Math.round((a.honoraires - a.amo) * 100) / 100)}</span>
                    <span className="col-span-3 flex items-center gap-2 text-muted-foreground ordi:hidden">
                      <BadgePanier panier={a.panier} /> {euros(a.honoraires)} · Sécu {euros(a.amo)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <p className="border-t border-slate-100 px-4 py-2.5 text-[11px] text-muted-foreground">
        Repris tel quel du devis saisi par votre dentiste dans son logiciel. RAC : reste à charge après la Sécu, avant votre mutuelle.
      </p>
    </div>
  );
}

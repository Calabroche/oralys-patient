"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/components/ui";
import { calculImplant, devisImplant, euros, texteFourchette, type ContratMutuelle, type PropositionImplantId } from "@/lib/data";

/** Frise du plan extraction + implant (mêmes pastilles que le plan de la couronne). */
export function FriseImplant({ signe, compact = false }: { signe: boolean; compact?: boolean }) {
  return (
    <div className="relative">
      <div className={cn("absolute w-0.5 bg-slate-200", compact ? "bottom-3 left-[11px] top-3" : "bottom-4 left-[13px] top-4")} />
      {devisImplant.etapes.map((e, i) => {
        const etat = i === 0 ? "fait" : i === 1 && signe ? "encours" : "avenir";
        return (
          <div key={e.id} className={cn("relative flex items-start", compact ? "gap-3 pb-3 last:pb-0" : "gap-4 pb-5 last:pb-0")}>
            <span
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full",
                compact ? "size-6" : "size-7",
                etat === "fait" && "bg-primary text-vert-citron-200",
                etat === "encours" && "bg-vert-citron-200 ring-4 ring-vert-citron-100",
                etat === "avenir" && "border-2 border-slate-200 bg-white",
              )}
            >
              {etat === "fait" && <Check className="size-3" strokeWidth={3} />}
            </span>
            <div>
              <div className={cn("text-sm font-semibold", etat === "avenir" && "text-muted-foreground")}>{e.titre}</div>
              <div className="text-xs text-muted-foreground">
                {e.id === "consult" ? (signe ? "2 déc. · devis signé" : "2 déc. · devis à valider") : e.id === "extraction" ? (signe ? "à planifier · 30 min" : e.detail) : e.detail}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Détail des montants ligne par ligne : prix, Sécu, mutuelle, reste à charge. */
export function TableauImplant({ contrat, proposition = "standard" }: { contrat: ContratMutuelle | null; proposition?: PropositionImplantId }) {
  const c = calculImplant(contrat, proposition);
  const plage = (a: number, b: number) => (a === b ? euros(a) : `${Math.round(a)} à ${euros(Math.round(b))}`);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] text-muted-foreground">
            <th className="py-1.5 font-medium">Acte</th>
            <th className="py-1.5 text-right font-medium">Prix</th>
            <th className="py-1.5 text-right font-medium">Sécu</th>
            <th className="py-1.5 text-right font-medium">Mutuelle</th>
            <th className="py-1.5 text-right font-medium">Reste</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {c.lignes.map((l) => (
            <tr key={l.id}>
              <td className="py-2 pr-2">
                {l.libelle}
                {l.code && <span className="block text-[11px] text-muted-foreground">{l.code}</span>}
              </td>
              <td className="py-2 text-right">{euros(l.prix)}</td>
              <td className="py-2 text-right text-muted-foreground">{l.assuranceMaladie ? euros(l.assuranceMaladie) : "0 €"}</td>
              <td className="whitespace-nowrap py-2 text-right text-muted-foreground">{plage(l.mMin, l.mMax)}</td>
              <td className="whitespace-nowrap py-2 text-right font-semibold">{plage(l.resteMin, l.resteMax)}</td>
            </tr>
          ))}
          <tr className="font-semibold">
            <td className="py-2.5">Total</td>
            <td className="py-2.5 text-right">{euros(c.prix)}</td>
            <td className="py-2.5 text-right text-muted-foreground">{euros(c.assuranceMaladie)}</td>
            <td />
            <td className="whitespace-nowrap py-2.5 text-right">{texteFourchette({ min: Math.round(c.reste.min), max: Math.round(c.reste.max), exact: c.reste.exact })}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-[11px] text-muted-foreground">
        L&apos;implant n&apos;est pas remboursé par l&apos;Assurance maladie. Seule votre mutuelle peut verser un forfait.{" "}
        {contrat ? (
          `Calcul d'après votre contrat ${contrat.organisme} ${contrat.formule}.`
        ) : (
          <Link href="/profil#mutuelle" className="font-semibold text-primary underline">
            Renseignez votre mutuelle pour un montant exact.
          </Link>
        )}
      </p>
    </div>
  );
}

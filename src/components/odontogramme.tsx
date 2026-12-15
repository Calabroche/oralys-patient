"use client";

import { useState } from "react";
import { arcadeBas, arcadeHaut, dentsPlan } from "@/lib/data";
import { cn } from "@/components/ui";

// Odontogramme simplifié (numérotation FDI), même logique que dans Oralys Soins :
// la dent du prochain acte est mise en avant, les soins faits restent visibles.
export function Odontogramme({ actif = true }: { actif?: boolean }) {
  const [sel, setSel] = useState<number | null>(actif ? 36 : null);
  const info = sel ? dentsPlan[sel] : undefined;

  const dent = (n: number, bas: boolean) => {
    const plan = actif ? dentsPlan[n] : undefined;
    return (
      <button
        key={n}
        onClick={() => setSel(n)}
        aria-label={`Dent ${n}`}
        className={cn("flex flex-col items-center gap-0.5", bas && "flex-col-reverse")}
      >
        <span
          className={cn(
            "h-6 w-full rounded-[5px] border transition-colors",
            plan?.etat === "a_faire" && "border-rose-poudre-500 bg-rose-poudre-200",
            plan?.etat === "fait" && "border-bleu-glacier-500 bg-bleu-glacier-200",
            !plan && "border-slate-200 bg-white",
            sel === n && "ring-2 ring-primary ring-offset-1",
          )}
        />
        <span className={cn("text-[8px] tabular-nums", sel === n ? "font-bold text-primary" : "text-slate-400")}>{n}</span>
      </button>
    );
  };

  return (
    <div>
      <div className="grid grid-cols-16 gap-[3px]">{arcadeHaut.map((n) => dent(n, false))}</div>
      <div className="my-1.5 border-t border-dashed border-slate-200" />
      <div className="grid grid-cols-16 gap-[3px]">{arcadeBas.map((n) => dent(n, true))}</div>
      <div className="mt-3 flex min-h-5 items-center justify-between text-xs">
        <span className="font-semibold">
          {sel ? `Dent ${sel}` : "Touchez une dent"}
          {info && <span className="font-normal text-muted-foreground"> · {info.acte}</span>}
          {sel && !info && <span className="font-normal text-muted-foreground"> · rien de prévu</span>}
        </span>
        {actif && (
          <span className="flex gap-2.5 text-[10px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <i className="size-2 rounded-sm bg-rose-poudre-300" /> À faire
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="size-2 rounded-sm bg-bleu-glacier-300" /> Fait
            </span>
          </span>
        )}
      </div>
    </div>
  );
}

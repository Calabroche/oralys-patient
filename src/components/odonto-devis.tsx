"use client";

import { OdontogrammePatient } from "@/components/odontogramme-oralys/OdontogrammePatient";
import { STRUCTURE_ADULTE, actesPrevus, actesRealises, dentsAvecRadio } from "@/lib/odontogramme-demo";

/**
 * Odontogramme affiché sur un devis : même composant que la page praticien, centré sur la dent
 * du devis (ses actes restent nets, le reste passe en retrait) et le détail de la dent ouvert.
 */
export function OdontoDevis({ dent, rdv, lien, titre }: { dent: number; rdv: string; lien: string; titre: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sur votre dentition</span>
        <span className="truncate text-xs text-muted-foreground">{titre}</span>
      </div>
      <OdontogrammePatient
        structure={STRUCTURE_ADULTE}
        realises={actesRealises}
        prevus={actesPrevus}
        dentsAvecRadio={dentsAvecRadio}
        rdvMisEnAvant={rdv}
        dentInitiale={dent}
        lienActePrevu={lien}
      />
    </div>
  );
}

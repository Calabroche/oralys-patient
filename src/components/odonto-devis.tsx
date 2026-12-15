"use client";

import { useMemo } from "react";
import { OdontogrammePatient } from "@/components/odontogramme-oralys/OdontogrammePatient";
import { STRUCTURE_ADULTE, actesPrevus, actesRealises, dentsAvecRadio } from "@/lib/odontogramme-demo";

/**
 * Odontogramme affiché sur un devis : même composant et même taille que dans Oralys Soins,
 * sur toute la largeur. Les actes du devis restent nets, le reste passe en retrait,
 * et les libellés suivent la proposition choisie.
 */
export function OdontoDevis({
  dent,
  rdv,
  lien,
  titre,
  libelles = {},
}: {
  dent: number;
  rdv: string;
  lien: string;
  titre: string;
  /** id d'acte prévu → libellé de la proposition choisie */
  libelles?: Record<string, string>;
}) {
  const cle = JSON.stringify(libelles);
  const prevus = useMemo(() => {
    const l = JSON.parse(cle) as Record<string, string>;
    return actesPrevus.map((t) => ({
        ...t,
        appointmentItems: t.appointmentItems.map((a) => ({
          ...a,
          items: a.items.map((i) => (l[i.id] ? { ...i, label: l[i.id] } : i)),
        })),
      }));
  }, [cle]);
  return (
    <div className="odonto-grand rounded-2xl border border-slate-200 bg-white p-3 ordi:p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sur votre dentition</span>
        <span className="truncate text-xs text-muted-foreground">{titre}</span>
      </div>
      <OdontogrammePatient
        structure={STRUCTURE_ADULTE}
        realises={actesRealises}
        prevus={prevus}
        dentsAvecRadio={dentsAvecRadio}
        rdvMisEnAvant={rdv}
        dentInitiale={dent}
        lienActePrevu={lien}
      />
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, ImageIcon, Loader2 } from "lucide-react";
import { cn } from "@/components/ui";
import { attachHandlers, runMarkupTransforms } from "./common/pipeline/runner";
import { applyPatientOdontogramStructure } from "./common/pipeline/markup/applyPatientOdontogramStructure";
import { getBaseMarkupTransforms } from "./odontogram-shell/getBaseMarkupTransforms";
import { getOdontogramRawSvg, parseOdontogramSvg, serializeOdontogramSvg } from "./odontogram-shell/getOdontogramRawSvg";
import { OdontogramSvg } from "./odontogram-shell/OdontogramSvg";
import { PLANNED_LIGHT_COLOR, PLANNED_MEDIUM_COLOR, REALIZED_DARK_COLOR, REALIZED_LIGHT_COLOR } from "./odontogram-shell/types";
import { applyPatientOdontogramActs } from "./layers/patient/pipeline/markup/applyPatientOdontogramActs";
import { applyAppointmentActsEmphasis } from "./layers/patient/pipeline/markup/applyAppointmentActsEmphasis";
import { applyPatientOdontogramImageIndicators } from "./layers/patient/pipeline/markup/applyPatientOdontogramImageIndicators";
import { attachHoverHandlers } from "./layers/patient/pipeline/handlers/attachHoverHandlers";
import { attachLeftClickHandlers } from "./layers/patient/pipeline/handlers/attachLeftClickHandlers";
import { PATIENT_ODONTOGRAM_CUSTOM_CSS } from "./layers/patient/patientOdontogramStyles";
import type { PatientOdontogramToothItemsOutput } from "./data-types";
import { formatToothIsoLabel } from "./tooth-face-labels";

type Props = {
  structure: number[];
  realises: PatientOdontogramToothItemsOutput[];
  prevus: PatientOdontogramToothItemsOutput[];
  dentsAvecRadio?: number[];
  /** RDV mis en avant : ses dents restent nettes, le reste passe à 40 % (comme dans Oralys) */
  rdvMisEnAvant?: string | null;
  dentInitiale?: number | null;
  lienActePrevu?: string;
  /** > 1 : l'odontogramme est dessiné plus large que l'écran et défile horizontalement (vue agrandie) */
  zoom?: number;
};

const dateCourte = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : null;

/**
 * Odontogramme d'Oralys (même SVG, même pipeline de transformations, mêmes couleurs que Soins),
 * en lecture seule pour le patient : survol, clic sur une dent, détail des actes faits et prévus.
 */
export function OdontogrammePatient({ structure, realises, prevus, dentsAvecRadio = [], rdvMisEnAvant = null, dentInitiale = null, lienActePrevu, zoom = 1 }: Props) {
  const defilementRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [dent, setDent] = useState<number | null>(dentInitiale);

  const transforms = useMemo(
    () => [
      ...getBaseMarkupTransforms(),
      /** l'ordre compte, comme dans buildPatientMarkupTransforms d'Oralys */
      applyPatientOdontogramStructure(structure),
      applyPatientOdontogramActs(realises, "realized"),
      applyPatientOdontogramActs(prevus, "planned"),
      applyPatientOdontogramImageIndicators(dentsAvecRadio),
      applyAppointmentActsEmphasis([...realises, ...prevus], rdvMisEnAvant),
    ],
    [structure, realises, prevus, dentsAvecRadio, rdvMisEnAvant],
  );

  useEffect(() => {
    let annule = false;
    getOdontogramRawSvg().then((raw) => {
      if (annule) return;
      const svg = parseOdontogramSvg(raw);
      if (!svg) return setSvgMarkup(raw);
      runMarkupTransforms(svg, transforms);
      setSvgMarkup(serializeOdontogramSvg(svg));
    });
    return () => {
      annule = true;
    };
  }, [transforms]);

  useEffect(() => {
    const svg = containerRef.current?.querySelector("svg");
    if (!svgMarkup || !svg) return;
    return attachHandlers(svg, [
      attachHoverHandlers,
      attachLeftClickHandlers({ setItemsPopover: (iso) => iso >= 11 && setDent(iso) }),
    ]);
  }, [svgMarkup]);

  // Dent sélectionnée : même repère que le popover d'Oralys, en version patient
  useEffect(() => {
    const svg = containerRef.current?.querySelector("svg");
    if (!svg) return;
    svg.querySelectorAll("[data-selected-tooth]").forEach((el) => el.removeAttribute("data-selected-tooth"));
    if (dent) svg.querySelector(`#b${dent}`)?.setAttribute("data-selected-tooth", "true");
  }, [dent, svgMarkup]);

  // Vue agrandie : on centre le défilement sur la dent sélectionnée à l'ouverture
  useEffect(() => {
    const zone = defilementRef.current;
    if (zoom <= 1 || !zone || !svgMarkup) return;
    const bouton = zone.querySelector(`#b${dentInitiale ?? 11}`);
    if (!bouton) return;
    const z = zone.getBoundingClientRect();
    const b = bouton.getBoundingClientRect();
    zone.scrollLeft += b.left + b.width / 2 - (z.left + z.width / 2);
  }, [svgMarkup, zoom, dentInitiale]);

  const lignes = (items: PatientOdontogramToothItemsOutput[], statut: "fait" | "prevu") =>
    items
      .filter((t) => t.toothIso === dent)
      .flatMap((t) => t.appointmentItems.flatMap((a) => a.items.map((i) => ({ ...i, date: a.date, statut }))));
  const actes = [...lignes(prevus, "prevu"), ...lignes(realises, "fait")];
  const radio = dent != null && dentsAvecRadio.includes(dent);

  return (
    <div>
      <div ref={defilementRef} className={cn("relative", zoom > 1 && "no-scrollbar overflow-x-auto")}>
        <div style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined} className={zoom > 1 ? "odonto-zoom" : undefined}>
        {!svgMarkup ? (
          <div className="flex h-44 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-slate-400" />
          </div>
        ) : (
          <OdontogramSvg
            svgMarkup={svgMarkup}
            containerRef={containerRef}
            layerId="patient"
            customCSS={`${PATIENT_ODONTOGRAM_CUSTOM_CSS}
  .odontogram-svg g[id^="b"][data-selected-tooth="true"] > rect:nth-of-type(2) { stroke: #172A3A !important; stroke-width: 2.5; }
  .odonto-zoom .odontogram-svg svg { max-height: none; width: 100%; }
  .odonto-grand .odontogram-svg svg { max-height: none; width: 100%; }`}
          />
        )}
        </div>
      </div>

      <div className="mt-2 flex justify-end gap-3 text-[10px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <i className="size-2.5 rounded-sm border" style={{ background: PLANNED_LIGHT_COLOR, borderColor: PLANNED_MEDIUM_COLOR }} /> Prévu
        </span>
        <span className="inline-flex items-center gap-1">
          <i className="size-2.5 rounded-sm border" style={{ background: REALIZED_LIGHT_COLOR, borderColor: REALIZED_DARK_COLOR }} /> Fait
        </span>
        <span className="inline-flex items-center gap-1">
          <ImageIcon className="size-3 text-[#EBC105]" /> Radio
        </span>
      </div>

      <div className="mt-2 rounded-lg bg-slate-50 p-3">
        {dent == null ? (
          <p className="text-xs text-muted-foreground">Touchez une dent pour voir ce qui a été fait ou ce qui est prévu.</p>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs">
              <b>Dent {formatToothIsoLabel(dent)}</b>
              {radio && (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <ImageIcon className="size-3" /> Radio dans votre dossier
                </span>
              )}
            </div>
            {actes.length === 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">Rien de fait ni de prévu sur cette dent.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {actes.map((a) => {
                  const ligne = (
                    <>
                      <span
                        className="size-2.5 shrink-0 rounded-sm border"
                        style={
                          a.statut === "prevu"
                            ? { background: PLANNED_LIGHT_COLOR, borderColor: PLANNED_MEDIUM_COLOR }
                            : { background: REALIZED_LIGHT_COLOR, borderColor: REALIZED_DARK_COLOR }
                        }
                      />
                      <span className="flex-1">{a.label}</span>
                      <span className="text-muted-foreground">{a.statut === "prevu" ? "Prévu" : `Fait · ${dateCourte(a.date)}`}</span>
                    </>
                  );
                  return (
                    <li key={a.id}>
                      {a.statut === "prevu" && lienActePrevu ? (
                        <Link href={lienActePrevu} className={cn("flex items-center gap-2 text-xs font-medium")}>
                          {ligne}
                          <ChevronRight className="size-3.5 text-slate-400" />
                        </Link>
                      ) : (
                        <div className="flex items-center gap-2 text-xs">{ligne}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

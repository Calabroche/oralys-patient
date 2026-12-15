"use client";

import { useEffect, useState } from "react";
import { cabinets, type CabinetId } from "@/lib/data";

/**
 * Un devis ouvert depuis la page d'un praticien (?depuis=oralpes) reste dans « Mon dentiste » :
 * le bouton retour ramène au praticien et le menu garde « Mon dentiste » actif.
 * Sans paramètre, on revient à la liste « Mes devis ».
 */
export function depuisPraticien(search: string): CabinetId | null {
  const d = new URLSearchParams(search).get("depuis");
  return d && d in cabinets ? (d as CabinetId) : null;
}

export function useRetourDevis() {
  const [depuis, setDepuis] = useState<CabinetId | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'URL au montage
    setDepuis(depuisPraticien(window.location.search));
  }, []);
  return depuis
    ? { href: `/cabinet/${depuis}`, titre: cabinets[depuis].praticien, suffixe: `?depuis=${depuis}` }
    : { href: "/devis", titre: "Mes devis", suffixe: "" };
}

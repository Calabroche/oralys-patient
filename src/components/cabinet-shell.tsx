"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, Smartphone } from "lucide-react";
import { Logo, cn } from "@/components/ui";

/*
 * Même gabarit que l'en-tête de Soins (MainLayout du vrai Oralys, repris dans Team) :
 * carte blanche arrondie sur fond gris #DDDFEA, rangée de 64 px (logo 30 px, sélecteur d'univers,
 * cabinet au centre, boutons ronds et avatar), liseré de la couleur de la planète (vert = Soins,
 * ambre = Manage), rangée d'onglets en pastilles.
 */

type Planete = "soins" | "manage";

const planetes = {
  soins: {
    label: "Soins",
    dot: "bg-lime-400",
    pill: "border-lime-200 bg-lime-50 text-lime-900",
    lisere: "bg-lime-300",
    actif: "border-lime-300 bg-lime-50 text-lime-950 shadow-[0_1px_3px_rgba(77,124,15,0.18)]",
    onglets: [
      { label: "Activité" },
      { label: "Calendrier" },
      { label: "Administratif", href: "/soins/administratif" },
      { label: "Télétransmission" },
      { label: "Stérilisation" },
      { label: "Stock" },
    ],
  },
  manage: {
    label: "Gérant",
    dot: "bg-amber-400",
    pill: "border-amber-200 bg-amber-50 text-amber-900",
    lisere: "bg-amber-300",
    actif: "border-amber-300 bg-amber-50 text-amber-950 shadow-[0_1px_3px_rgba(180,83,9,0.18)]",
    onglets: [
      { label: "Pilotage" },
      { label: "Oralys Patient", href: "/manage/pilotage" },
      { label: "Devis" },
      { label: "Comptabilité" },
    ],
  },
} satisfies Record<Planete, unknown>;

export function CabinetShell({ planete, children }: { planete: Planete; children: React.ReactNode }) {
  const p = planetes[planete];
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col bg-[#DDDFEA]">
      <div className="sticky top-0 z-40 mx-auto w-full max-w-[1700px] px-2 pt-2 sm:px-4 sm:pt-4">
        <header className="flex flex-col rounded-t-[25px] border-b border-slate-200 bg-white">
          <div className="relative flex h-16 items-center gap-3 px-4 sm:px-6">
            <div className="flex flex-none items-center gap-3">
              <Logo className="h-[26px] sm:h-[30px]" />
              <div className="relative">
                <button
                  onClick={() => setOpen((v) => !v)}
                  className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium", p.pill)}
                >
                  <span className={cn("size-2 rounded-full", p.dot)} />
                  {p.label}
                  <ChevronDown className="size-3.5 opacity-60" />
                </button>
                {open && (
                  <>
                    <button className="fixed inset-0 z-40 cursor-default" aria-hidden tabIndex={-1} onClick={() => setOpen(false)} />
                    <div className="absolute left-0 top-full z-50 mt-2 w-60 rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg">
                      <div className="px-3 py-1.5 text-xs text-slate-400">Univers Oralys</div>
                      <Link href="/soins/administratif" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50">
                        <span className="size-2.5 rounded-full bg-lime-400" /> Oralys Soins {planete === "soins" && "✓"}
                      </Link>
                      <Link href="/manage/pilotage" className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50">
                        <span className="size-2.5 rounded-full bg-amber-400" /> Oralys Gérant {planete === "manage" && "✓"}
                      </Link>
                      <div className="my-1 border-t border-slate-100" />
                      <Link href="/" className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-50">
                        <Smartphone className="size-4" /> App Oralys Patient
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="hidden flex-1 text-center md:block">
              <span className="inline-flex items-center gap-2 text-lg font-medium text-slate-900">
                Oralpes <ChevronDown className="size-4" />
              </span>
            </div>
            <div className="ml-auto flex flex-none items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                <Bell className="size-4" />
              </span>
              <span className="flex size-10 items-center justify-center rounded-full border border-slate-300 bg-sky-100 text-sm font-medium text-sky-700">
                DM
              </span>
            </div>
            <div className={cn("absolute inset-x-0 bottom-0 h-1.5 rounded-full", p.lisere)} />
          </div>
          <nav className="no-scrollbar flex h-16 items-center overflow-x-auto bg-gradient-to-b from-[#F2F4F8] to-white px-4 sm:px-6">
            <ul className="flex items-center gap-1.5">
              {p.onglets.map((t) => {
                const href = "href" in t ? t.href : undefined;
                const active = href && path.startsWith(href);
                return (
                  <li key={t.label}>
                    {href ? (
                      <Link
                        href={href}
                        className={cn(
                          "inline-flex h-10 items-center rounded-full border px-[1.1rem] text-[15px] whitespace-nowrap transition-colors",
                          active ? cn("font-semibold", p.actif) : "border-transparent font-medium text-slate-900 hover:bg-slate-100",
                        )}
                      >
                        {t.label}
                      </Link>
                    ) : (
                      <span title="Hors prototype" className="inline-flex h-10 cursor-not-allowed items-center px-[1.1rem] text-[15px] whitespace-nowrap text-slate-300">
                        {t.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>
      </div>
      <div className="mx-auto flex w-full max-w-[1700px] flex-1 flex-col px-2 sm:px-4">
        <main className="flex-1 bg-white px-4 pb-8 pt-4 sm:px-6">{children}</main>
      </div>
    </div>
  );
}

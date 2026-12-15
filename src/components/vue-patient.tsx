"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, FileText, FolderOpen, Home, Laptop, MessageSquare, Smartphone, Stethoscope, UserRound } from "lucide-react";
import { Avatar, Logo, cn } from "@/components/ui";
import { patient } from "@/lib/data";
import { FooterSite } from "@/components/footer-site";
import { depuisPraticien } from "@/components/retour-devis";

export type Vue = "mobile" | "ordi";
const KEY = "oralys-patient-vue";

const VueContext = createContext<{ vue: Vue; setVue: (v: Vue) => void }>({ vue: "mobile", setVue: () => {} });
export const useVue = () => useContext(VueContext);

// Écrans de l'espace connecté : en vue ordinateur ils ont la barre latérale.
// Les parcours d'entrée (mail, SMS, code, connexion, page publique) restent une colonne centrée.
const ESPACE = ["/accueil", "/devis", "/rdv", "/echanges", "/ecrire", "/traitement", "/cabinet", "/profil", "/documents"];

const nav = [
  { href: "/accueil", label: "Accueil", icon: Home },
  { href: "/cabinet/oralpes", label: "Mon dentiste", icon: Stethoscope },
  { href: "/devis", label: "Devis", icon: FileText },
  { href: "/rdv", label: "Rendez-vous", icon: CalendarDays },
  { href: "/echanges", label: "Échanges", icon: MessageSquare },
  { href: "/documents", label: "Documents", icon: FolderOpen },
  { href: "/profil", label: "Mon profil", icon: UserRound },
];

export function PatientFrame({ children }: { children: React.ReactNode }) {
  const [vue, setVueState] = useState<Vue>("mobile");
  const path = usePathname();
  // Devis ouvert depuis la page d'un praticien : le menu reste sur « Mon dentiste »
  const [depuis, setDepuis] = useState<string | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'URL change à chaque navigation
    setDepuis(depuisPraticien(window.location.search));
  }, [path]);

  useEffect(() => {
    const saved = localStorage.getItem(KEY) as Vue | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique au montage
    setVueState(saved ?? (window.innerWidth >= 1024 ? "ordi" : "mobile"));
  }, []);

  const setVue = (v: Vue) => {
    setVueState(v);
    localStorage.setItem(KEY, v);
  };

  // La page praticien reprend la fiche patient de Soins : pleine largeur, ses colonnes gèrent leur défilement
  const pleineLargeur = path.startsWith("/cabinet/") || path === "/echanges";
  const espace = ESPACE.some((p) => path === p || path.startsWith(p + "/"));

  return (
    <VueContext.Provider value={{ vue, setVue }}>
      <div data-vue={vue} className="contents">
        {vue === "mobile" ? (
          <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-slate-50 sm:shadow-floating">{children}</div>
        ) : espace ? (
          <div className="flex min-h-dvh bg-slate-50">
            <aside className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-5">
              <Logo />
              <nav className="mt-8 space-y-1">
                {nav.map(({ href, label, icon: Icon }) => {
                  const depuisDentiste = path.startsWith("/devis/") && depuis === "oralpes";
                  const actif =
                    (href === "/devis" && depuisDentiste)
                      ? false
                      : path === href || path.startsWith(href + "/") || (href === "/cabinet/oralpes" && (path.startsWith("/traitement") || depuisDentiste));
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        actif ? "bg-vert-citron-200 text-primary" : "text-slate-600 hover:bg-slate-100",
                      )}
                    >
                      <Icon className="size-4" /> {label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-auto flex items-center gap-2.5 rounded-lg border border-slate-200 p-2.5">
                <Avatar className="size-8 text-xs">{patient.initiales}</Avatar>
                <div className="min-w-0 text-xs">
                  <div className="truncate font-semibold">
                    {patient.prenom} {patient.nom}
                  </div>
                  <div className="truncate text-muted-foreground">Oralys Patient</div>
                </div>
              </div>
            </aside>
            <main className="min-w-0 flex-1">
              {pleineLargeur ? children : <div className="mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col px-10 pb-12">{children}</div>}
              <FooterSite />
            </main>
          </div>
        ) : (
          <div className="bg-slate-50">
            <div className="flex min-h-dvh justify-center py-12">
              <div className="flex w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">{children}</div>
            </div>
            <FooterSite />
          </div>
        )}
        <BasculeVue />
      </div>
    </VueContext.Provider>
  );
}

// Petit bouton flottant pour passer de la vue téléphone à la vue ordinateur (caché sur un vrai téléphone).
function BasculeVue() {
  const { vue, setVue } = useVue();
  return (
    <div className="fixed bottom-4 right-4 z-50 hidden items-center gap-0.5 rounded-full border border-slate-200 bg-white p-1 shadow-floating md:flex">
      {(
        [
          ["mobile", Smartphone, "Vue téléphone"],
          ["ordi", Laptop, "Vue ordinateur"],
        ] as const
      ).map(([v, Icon, label]) => (
        <button
          key={v}
          onClick={() => setVue(v)}
          title={label}
          aria-label={label}
          aria-pressed={vue === v}
          className={cn("flex size-8 items-center justify-center rounded-full transition-colors", vue === v ? "bg-primary text-vert-citron-200" : "text-slate-500 hover:bg-slate-100")}
        >
          <Icon className="size-4" />
        </button>
      ))}
    </div>
  );
}

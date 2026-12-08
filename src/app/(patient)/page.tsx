"use client";

import Link from "next/link";
import { Mail, MessageCircle, Search, LogIn, RotateCcw, ChevronRight, Stethoscope, Inbox, BarChart3 } from "lucide-react";
import { Logo, Badge } from "@/components/ui";
import { useDemo } from "@/lib/store";

const parcours = [
  {
    href: "/mail",
    icon: Mail,
    titre: "Je reçois mon devis par mail",
    detail: "Patient connu · comprendre, signer, payer, planifier",
    version: "V1",
  },
  {
    href: "/sms",
    icon: MessageCircle,
    titre: "Le cabinet m'envoie le lien",
    detail: "Vu au cabinet, sans compte · activation de l'espace",
    version: "V1",
  },
  {
    href: "/accueil",
    icon: Stethoscope,
    titre: "J'écris à mon cabinet",
    detail: "4e voie · questions du dentiste, le cabinet décide",
    version: "V2",
    avantAccueil: true,
  },
  {
    href: "/c/oralpes",
    icon: Search,
    titre: "Nouveau patient, depuis Google",
    detail: "Page du cabinet · créneaux ou demande",
    version: "V2",
  },
  {
    href: "/connexion",
    icon: LogIn,
    titre: "Je me reconnecte",
    detail: "Connexions suivantes · e-mail et mot de passe",
    version: "V1",
  },
];

export default function DemoHome() {
  const { reset, update } = useDemo();
  return (
    <main className="flex flex-1 flex-col px-5 pb-10 pt-8">
      <Logo />
      <div className="mt-10">
        <Badge tone="citron">Prototype · données fictives</Badge>
        <h1 className="text-heading-xl mt-3">Oralys Patient</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Voir, comprendre et agir sur mes soins dentaires, directement relié au logiciel de mon dentiste.
        </p>
      </div>

      <div className="mt-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Choisir un parcours</div>
      <div className="mt-3 space-y-2.5">
        {parcours.map(({ href, icon: Icon, titre, detail, version, avantAccueil }) => (
          <Link
            key={href}
            href={href}
            onClick={() => avantAccueil && update({ active: true })}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-slate-300"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[15px] font-semibold">
                {titre} <Badge tone={version === "V1" ? "primary" : "mauve"}>{version}</Badge>
              </span>
              <span className="block text-xs text-muted-foreground">{detail}</span>
            </span>
            <ChevronRight className="size-4 text-slate-400" />
          </Link>
        ))}
      </div>

      <div className="mt-8 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Côté cabinet</div>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Link href="/soins/administratif" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300">
          <span className="flex items-center gap-1.5 text-xs font-medium text-lime-900">
            <span className="size-2 rounded-full bg-lime-400" /> Soins
          </span>
          <span className="mt-1.5 flex items-center gap-1 text-sm font-semibold">
            <Inbox className="size-4" /> Administratif
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">Les demandes de l&apos;app</span>
        </Link>
        <Link href="/manage/pilotage" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300">
          <span className="flex items-center gap-1.5 text-xs font-medium text-amber-900">
            <span className="size-2 rounded-full bg-amber-400" /> Gérant
          </span>
          <span className="mt-1.5 flex items-center gap-1 text-sm font-semibold">
            <BarChart3 className="size-4" /> Pilotage
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">Indicateurs de succès</span>
        </Link>
      </div>

      <button
        onClick={reset}
        className="mt-8 inline-flex items-center gap-2 self-center text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <RotateCcw className="size-4" /> Remettre la démo à zéro
      </button>
    </main>
  );
}

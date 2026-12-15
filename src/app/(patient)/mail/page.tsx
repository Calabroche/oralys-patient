"use client";

import { ChevronLeft, Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function MailPage() {
  return (
    <main className="flex flex-1 flex-col bg-slate-100">
      <div className="flex h-14 items-center justify-between px-4 text-sm text-muted-foreground">
        <Link href="/" className="inline-flex items-center gap-1 font-medium">
          <ChevronLeft className="size-4" /> Boîte de réception
        </Link>
        <span>9:41</span>
      </div>
      <div className="mx-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-vert-citron-200">
            OR
          </span>
          <div>
            <div className="text-[15px] font-semibold">Oralpes</div>
            <div className="text-xs text-muted-foreground">
              à moi · aujourd&apos;hui 11:02
            </div>
          </div>
        </div>
        <div className="px-5 pt-5">
          <h1 className="text-heading-xl">Votre devis est prêt, Claire</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Suite à votre consultation du 2 décembre, le Dr Moreau vous a
            préparé un devis pour votre dent 36.
          </p>
        </div>
        <div className="m-5 rounded-xl bg-primary p-5 text-white">
          <div className="text-xs font-semibold uppercase tracking-wide text-vert-citron-200">
            Couronne · dent 36
          </div>
          <div className="text-heading-lg mt-1">3 options proposées</div>
          <div className="mt-1 text-sm text-bleu-profond-200">
            dont une prise en charge à 100 %
          </div>
          <Button href="/code?from=mail" variant="accent" className="mt-5">
            Voir mon devis
          </Button>
        </div>
        <div className="flex items-center gap-2 px-5 pb-6 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> Lien sécurisé, valable 30 jours.
          Hébergement HDS.
        </div>
      </div>
    </main>
  );
}

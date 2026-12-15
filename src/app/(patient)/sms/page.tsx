"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button, Logo } from "@/components/ui";

export default function SmsPage() {
  return (
    <main className="flex flex-1 flex-col bg-slate-100">
      <div className="flex h-14 items-center justify-between px-4 text-sm text-muted-foreground">
        <Link href="/" className="inline-flex items-center gap-1 font-medium">
          <ChevronLeft className="size-4" /> Messages
        </Link>
        <span>17:20</span>
      </div>
      <div className="text-center text-xs text-muted-foreground">
        Oralpes · SMS
      </div>
      <div className="mx-4 mt-4 max-w-[85%] rounded-2xl rounded-bl-sm bg-white p-4 text-sm leading-relaxed shadow-sm">
        Bonjour Claire, suite à votre visite chez Oralpes aujourd&apos;hui, le
        cabinet vous a ouvert votre espace patient. Vous y retrouvez vos
        documents.
      </div>
      <div className="mx-4 mt-3 max-w-[85%] rounded-2xl bg-white p-5 shadow-sm">
        <Logo className="h-5" />
        <div className="text-heading-lg mt-3">Votre espace est prêt</div>
        <div className="mt-1 text-sm text-muted-foreground">
          Documents, RDV et échanges avec le cabinet
        </div>
        <Button href="/code?from=sms" className="mt-4">
          Ouvrir mon espace
        </Button>
      </div>
      <div className="mx-4 mt-4 rounded-lg bg-mauve-100 p-3 text-xs text-mauve-700">
        Envoyé depuis Oralys Soins par le cabinet, au fauteuil ou à la fin du
        RDV.
      </div>
    </main>
  );
}

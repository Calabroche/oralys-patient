"use client";

import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Body, Footer, Logo, Notice, OtpInput, TopBar } from "@/components/ui";
import { patient } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function CodePage() {
  const router = useRouter();
  const { state } = useDemo();

  function next() {
    const from = new URLSearchParams(window.location.search).get("from") ?? "";
    if (!state.active) router.push(`/activer?from=${from}`);
    else router.push(from === "mail" ? "/devis/couronne-36" : "/accueil");
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back={true} right={<Logo className="h-5" />} />
      <Body>
        <h1 className="text-heading-xl mt-6">
          Un code,
          <br />
          et c&apos;est tout.
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Code envoyé au{" "}
          <b className="text-primary">{patient.telephoneMasque}</b>.
        </p>
        <div className="mt-8">
          <OtpInput
            onComplete={() => setTimeout(next, 250)}
            autoFill="481729"
          />
        </div>
        <div className="mt-6">
          <Notice tone="citron" icon={<ShieldCheck />}>
            Identité déjà vérifiée par le cabinet.
          </Notice>
        </div>
        <button className="mt-4 self-start text-sm font-medium text-muted-foreground hover:text-primary">
          Renvoyer le code
        </button>
      </Body>
      <Footer>
        <p className="text-center text-xs text-muted-foreground">
          Le code expire dans 10 minutes.
        </p>
      </Footer>
    </main>
  );
}

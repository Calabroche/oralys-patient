"use client";

import { useRouter } from "next/navigation";
import { ScanFace } from "lucide-react";
import { Body, Button, Field, Footer, Logo, inputCls } from "@/components/ui";
import { patient } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function ConnexionPage() {
  const router = useRouter();
  const { update } = useDemo();

  function login(e?: React.FormEvent) {
    e?.preventDefault();
    update({ active: true });
    router.push("/accueil");
  }

  return (
    <main className="flex flex-1 flex-col">
      <form onSubmit={login} className="flex flex-1 flex-col">
        <Body className="pt-10">
          <Logo />
          <h1 className="text-heading-xl mt-10">Bon retour</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Connectez-vous à votre espace.
          </p>
          <div className="mt-6 space-y-4">
            <Field label="E-mail">
              <input
                className={inputCls}
                type="email"
                defaultValue={patient.email}
                autoComplete="email"
              />
            </Field>
            <Field label="Mot de passe">
              <input
                className={inputCls}
                type="password"
                placeholder="••••••••••••"
                autoComplete="current-password"
              />
            </Field>
            <button
              type="button"
              className="block w-full text-right text-sm font-medium text-bleu-profond-600"
            >
              Mot de passe oublié ?
            </button>
          </div>
          <div className="mt-6 space-y-2.5">
            <Button type="submit">Se connecter</Button>
            <Button type="button" variant="outline" onClick={() => login()}>
              <ScanFace /> Face ID / clé d&apos;accès
            </Button>
          </div>
          <Button variant="ghost" href="/c/oralpes" className="mt-3">
            Nouveau patient ? Prendre rendez-vous
          </Button>
        </Body>
        <Footer>
          <p className="text-center text-xs text-muted-foreground">
            Nouvel appareil : code SMS demandé · Hébergement HDS
          </p>
        </Footer>
      </form>
    </main>
  );
}

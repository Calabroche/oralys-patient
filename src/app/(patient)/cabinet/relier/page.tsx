"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  Body,
  Button,
  Card,
  Checkbox,
  Footer,
  Title,
  TopBar,
} from "@/components/ui";
import { useDemo } from "@/lib/store";

export default function RelierPage() {
  const router = useRouter();
  const { update } = useDemo();
  const [ok, setOk] = useState(false);

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/accueil" title="Nouveau cabinet" />
      <Body>
        <Title sub="Dr Lefèvre, orthodontiste, vous invite à retrouver votre dossier dans votre espace.">
          Relier un nouveau cabinet
        </Title>
        <Card className="space-y-2.5 text-sm">
          {[
            <>
              Identité vérifiée par le cabinet <b>(INS)</b>
            </>,
            <>
              Déjà relié : <b>Oralpes</b>
            </>,
            <>
              Adressée par <b>Dr Moreau</b> via Oralink
            </>,
          ].map((t, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="flex size-6 items-center justify-center rounded-full bg-vert-citron-200 text-primary">
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              <span>{t}</span>
            </div>
          ))}
        </Card>
        <Card className="mt-3" selected={ok}>
          <Checkbox checked={ok} onChange={setOk}>
            J&apos;accepte que mon espace affiche les documents de ce cabinet.
            Chaque cabinet ne voit que son propre dossier.
          </Checkbox>
        </Card>
      </Body>
      <Footer>
        <Button
          disabled={!ok}
          onClick={() => {
            update((s) => ({
              cabinets: s.cabinets.includes("lefevre")
                ? s.cabinets
                : [...s.cabinets, "lefevre"],
            }));
            router.push("/accueil");
          }}
        >
          Relier ce cabinet
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Vous pourrez retirer ce cabinet à tout moment.
        </p>
      </Footer>
    </main>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Body,
  Button,
  Chip,
  Footer,
  Sheet,
  SuccessMark,
  Title,
  Toggle,
  TopBar,
} from "@/components/ui";
import { motifsHesitation } from "@/lib/data";
import { maintenant, useDemo } from "@/lib/store";

export default function HesitationPage() {
  const router = useRouter();
  const { update } = useDemo();
  const [motifs, setMotifs] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [rappel, setRappel] = useState(true);
  const [envoye, setEnvoye] = useState<null | "discussion" | "refus">(null);

  const toggle = (m: string) =>
    setMotifs((x) => (x.includes(m) ? x.filter((y) => y !== m) : [...x, m]));

  function envoyer(refus: boolean) {
    update((s) => ({
      devisStatut: refus ? "refuse" : "en_discussion",
      hesitation: { motifs, note, rappel },
      messages: [
        ...s.messages,
        {
          id: `h${Date.now()}`,
          de: "patient",
          texte: `${refus ? "Je refuse le devis" : "J'hésite sur le devis"}${motifs.length ? ` · ${motifs.join(", ")}` : ""}${note ? ` · « ${note} »` : ""}${rappel ? " · Je souhaite être rappelée" : ""}`,
          heure: maintenant(),
        },
      ],
    }));
    setEnvoye(refus ? "refus" : "discussion");
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/devis/reste-a-charge" />
      <Body>
        <Title sub="Le cabinet verra votre réponse. Rien n'est définitif.">
          Qu&apos;est-ce qui vous retient ?
        </Title>
        <div className="flex flex-wrap gap-2">
          {motifsHesitation.map((m) => (
            <Chip key={m} active={motifs.includes(m)} onClick={() => toggle(m)}>
              {m}
            </Chip>
          ))}
        </div>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Un mot pour le Dr Moreau (facultatif)…"
          className="mt-5 h-24 w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-bleu-profond-400 focus:ring-2 focus:ring-bleu-profond-100"
        />
        <div className="mt-3">
          <Toggle
            checked={rappel}
            onChange={setRappel}
            label="Être rappelé(e)"
            hint="Le secrétariat vous appelle sous 48 h"
          />
        </div>
      </Body>
      <Footer>
        <Button onClick={() => envoyer(false)}>Envoyer au cabinet</Button>
        <Button variant="destructive-link" onClick={() => envoyer(true)}>
          Je refuse ce devis
        </Button>
      </Footer>

      <Sheet open={envoye !== null} onClose={() => router.push("/accueil")}>
        <div className="text-center">
          <SuccessMark />
          <div className="text-heading-lg mt-4">
            {envoye === "refus" ? "Réponse envoyée" : "C'est noté"}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {envoye === "refus"
              ? "Oralpes a reçu votre refus et son motif. Vous pourrez toujours en reparler avec le cabinet."
              : rappel
                ? "Oralpes a reçu votre message. Le secrétariat vous rappelle sous 48 h."
                : "Oralpes a reçu votre message et vous répond dans vos échanges."}
          </p>
        </div>
        <Button className="mt-6" onClick={() => router.push("/accueil")}>
          Retour à l&apos;accueil
        </Button>
      </Sheet>
    </main>
  );
}

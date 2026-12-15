"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck } from "lucide-react";
import {
  Body,
  Button,
  Field,
  Footer,
  Notice,
  Title,
  Toggle,
  TopBar,
  inputCls,
  cn,
} from "@/components/ui";
import { patient } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function ActiverPage() {
  const router = useRouter();
  const { update } = useDemo();
  const [mdp, setMdp] = useState("");
  const [faceId, setFaceId] = useState(true);

  const regles = [
    { ok: mdp.length >= 12, label: "12 caractères" },
    { ok: /\d/.test(mdp), label: "un chiffre" },
    { ok: /[^A-Za-z0-9]/.test(mdp), label: "un symbole" },
  ];
  const valide = regles.every((r) => r.ok);

  function activer() {
    update({ active: true });
    const from = new URLSearchParams(window.location.search).get("from");
    router.push(from === "mail" ? "/devis/couronne-36" : "/accueil");
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back={true} title="Après le code SMS" />
      <Body>
        <Title sub="Votre identité est déjà vérifiée par Oralpes. Choisissez vos identifiants.">
          Sécurisez votre espace
        </Title>
        <Notice tone="citron" icon={<ShieldCheck />}>
          Dossier relié :{" "}
          <b>
            {patient.prenom} {patient.nom}
          </b>{" "}
          · Oralpes (INS)
        </Notice>
        <div className="mt-5 space-y-4">
          <Field label="E-mail" hint="Pré-rempli par le cabinet">
            <input
              className={inputCls}
              defaultValue={patient.email}
              type="email"
              autoComplete="email"
            />
          </Field>
          <Field label="Mot de passe">
            <input
              className={inputCls}
              type="password"
              autoComplete="new-password"
              value={mdp}
              onChange={(e) => setMdp(e.target.value)}
              placeholder="Choisissez un mot de passe"
            />
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {regles.map((r) => (
              <span
                key={r.label}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium",
                  r.ok
                    ? "bg-vert-citron-100 text-vert-citron-800"
                    : "bg-slate-100 text-slate-500",
                )}
              >
                {r.ok && <Check className="size-3" />} {r.label}
              </span>
            ))}
          </div>
          <Toggle
            checked={faceId}
            onChange={setFaceId}
            label="Activer Face ID"
            hint="Pour vos prochaines connexions"
          />
        </div>
      </Body>
      <Footer>
        <Button disabled={!valide} onClick={activer}>
          Activer mon espace
        </Button>
        {!valide && (
          <button
            onClick={() => setMdp("Oralys-demo-2026!")}
            className="w-full text-center text-sm font-medium text-bleu-profond-600"
          >
            Démo : proposer un mot de passe
          </button>
        )}
      </Footer>
    </main>
  );
}

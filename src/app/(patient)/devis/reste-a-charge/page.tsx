"use client";

import { Check, Upload } from "lucide-react";
import { Body, Button, Card, Footer, TopBar } from "@/components/ui";
import Link from "next/link";
import {
  devis,
  euros,
  fourchette,
  mutuelleSelonContrat,
  texteFourchette,
} from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function ResteAChargePage() {
  const { state, update } = useDemo();
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
  const parContrat =
    !state.mutuelleDeposee && state.mutuelle
      ? mutuelleSelonContrat(o, state.mutuelle)
      : null;
  const mutMin = state.mutuelleDeposee
    ? o.mutuelle
    : (parContrat ?? o.mutuelleMin);
  const mutMax = state.mutuelleDeposee
    ? o.mutuelle
    : (parContrat ?? o.mutuelleMax);
  const pct = (n: number) => `${Math.round((n / o.prix) * 100)}%`;

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/devis/couronne-36" title={o.libelle} />
      <Body>
        <div className="text-sm font-medium text-muted-foreground">
          Ce que vous payez vraiment
        </div>
        <div className="mt-1 flex items-end gap-2">
          <span
            className={
              f.exact
                ? "font-heading text-5xl font-semibold tracking-tight"
                : "font-heading text-4xl font-semibold tracking-tight"
            }
          >
            {texteFourchette(f)}
          </span>
          <span className="mb-1.5 text-sm text-muted-foreground">
            {f.exact
              ? state.mutuelleDeposee
                ? "confirmé"
                : state.mutuelle && o.panier !== "100 % Santé"
                  ? "selon votre contrat"
                  : ""
              : "selon votre mutuelle"}
          </span>
        </div>

        <Card className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span>Prix de la couronne</span>
            <b>{euros(o.prix)}</b>
          </div>
          <div className="flex justify-between text-bleu-profond-600">
            <span>
              Assurance maladie
              <span className="block text-[11px] text-muted-foreground">
                Connue tout de suite grâce à la carte Vitale
              </span>
            </span>
            <b>− {euros(o.assuranceMaladie)}</b>
          </div>
          <div className="flex justify-between text-bleu-profond-600">
            <span>
              Ma mutuelle
              <span className="block text-[11px] text-muted-foreground">
                {state.mutuelleDeposee ? (
                  "Confirmée par sa réponse"
                ) : o.panier === "100 % Santé" ? (
                  "Prise en charge 100 % Santé"
                ) : state.mutuelle ? (
                  `${state.mutuelle.organisme} · ${state.mutuelle.formule}, calculé d'après votre contrat`
                ) : (
                  <>
                    Estimation entre le minimum et le maximum.{" "}
                    <Link
                      href="/profil#mutuelle"
                      className="font-semibold text-primary underline"
                    >
                      Renseigner ma mutuelle
                    </Link>
                  </>
                )}
              </span>
            </span>
            <b className="shrink-0 whitespace-nowrap pl-3">
              −{" "}
              {mutMin === mutMax
                ? euros(mutMin)
                : `${mutMin} à ${euros(mutMax)}`}
            </b>
          </div>
          <div className="!mt-4 flex h-3 overflow-hidden rounded-full bg-vert-citron-300">
            <div
              className="bg-bleu-profond-700"
              style={{ width: pct(o.assuranceMaladie) }}
            />
            <div
              className="border-l-2 border-white bg-bleu-glacier-300"
              style={{ width: pct(mutMin) }}
            />
            {mutMax > mutMin && (
              <div
                className="border-l-2 border-white bg-[repeating-linear-gradient(135deg,#79caff_0_3px,#ffffff_3px_6px)]"
                style={{ width: pct(mutMax - mutMin) }}
              />
            )}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <i className="size-2 rounded-full bg-bleu-profond-700" />{" "}
              Assurance maladie
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="size-2 rounded-full bg-bleu-glacier-300" /> Mutuelle
            </span>
            {mutMax > mutMin && (
              <span className="inline-flex items-center gap-1">
                <i className="size-2 rounded-full bg-[repeating-linear-gradient(135deg,#79caff_0_2px,#ffffff_2px_4px)] ring-1 ring-bleu-glacier-300" />{" "}
                Selon mutuelle
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <i className="size-2 rounded-full bg-vert-citron-300" /> Vous
            </span>
          </div>
        </Card>

        <Card className="mt-3">
          <div className="text-sm font-semibold">Ma mutuelle</div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-vert-citron-200">
              <Check className="size-3" strokeWidth={3} />
            </span>
            Devis envoyé le 2 déc.
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm">
            {state.mutuelleDeposee ? (
              <>
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-vert-citron-200">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                Réponse déposée, transmise au cabinet
              </>
            ) : (
              <>
                <span className="size-5 rounded-full border-2 border-slate-300" />
                <span className="text-muted-foreground">
                  En attente de sa réponse
                </span>
              </>
            )}
          </div>
          {!state.mutuelleDeposee && (
            <button
              onClick={() => update({ mutuelleDeposee: true })}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm font-semibold text-primary hover:bg-slate-50"
            >
              <Upload className="size-4" /> Déposer la réponse de ma mutuelle
            </button>
          )}
        </Card>
      </Body>
      <Footer>
        <Button href="/devis/signature">Je signe le devis</Button>
        <Button variant="outline" href="/devis/hesitation">
          J&apos;hésite, j&apos;aimerais en parler
        </Button>
      </Footer>
    </main>
  );
}

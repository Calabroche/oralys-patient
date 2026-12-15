"use client";

import Link from "next/link";
import { ChevronRight, CreditCard, HeartHandshake, HelpCircle, Info } from "lucide-react";
import { Badge, Body, Card, Screen, Title, cn } from "@/components/ui";
import { calculImplant, devis, devisImplant, euros, fourchette, texteFourchette } from "@/lib/data";
import { useDemo } from "@/lib/store";

const statutBadge = {
  a_valider: <Badge tone="rose">À valider</Badge>,
  en_discussion: <Badge tone="glacier">En discussion</Badge>,
  signe: <Badge tone="citron">Signé</Badge>,
  refuse: <Badge tone="slate">Refusé</Badge>,
};

type Ligne = { label: string; valeur: string; fort?: boolean };

export default function DevisListPage() {
  const { state } = useDemo();
  const signe = state.devisStatut === "signe";
  const option = devis.options.find((o) => o.id === state.optionId)!;
  const fs = devis.options.map((o) => fourchette(o, state.mutuelleDeposee, state.mutuelle));
  const fChoisie = fourchette(option, state.mutuelleDeposee, state.mutuelle);
  const resteCouronne = signe ? fChoisie : { min: Math.min(...fs.map((f) => f.min)), max: Math.max(...fs.map((f) => f.max)), exact: false };
  const impl = calculImplant(state.mutuelle);
  const resteImplant = { min: Math.round(impl.reste.min), max: Math.round(impl.reste.max), exact: impl.reste.exact };
  const pose = state.rdvs.find((r) => r.id === "pose");
  const implantSigne = state.devisImplantStatut === "signe";

  const devisListe = [
    {
      href: "/devis/couronne-36",
      badge: statutBadge[state.devisStatut],
      titre: devis.titre,
      dent: 36,
      sousTitre: signe ? `${option.libelle} · ${option.panier}` : "3 options : métallique, céramo-métallique, zircone",
      lignes: [
        { label: "Prix", valeur: signe ? euros(option.prix) : `${euros(devis.options[0].prix)} à ${euros(devis.options[2].prix)}` },
        { label: "Assurance maladie", valeur: euros(option.assuranceMaladie) },
        { label: "Reste à charge", valeur: signe ? texteFourchette(fChoisie) : `dès ${euros(resteCouronne.min)}`, fort: true },
      ] as Ligne[],
      etape: signe ? (pose ? `Prochaine étape : préparation le ${pose.date} à ${pose.heure}` : "Prochaine étape : planifier la préparation") : `À valider avant le ${devis.echeance}`,
      progression: signe ? (pose ? 50 : 25) : 10,
    },
    {
      href: "/devis/implant-46",
      badge: statutBadge[state.devisImplantStatut],
      titre: devisImplant.titre,
      dent: 46,
      sousTitre: "Extraction, implant, puis couronne sur implant · environ 6 mois",
      lignes: [
        { label: "Prix", valeur: euros(impl.prix) },
        { label: "Assurance maladie", valeur: euros(impl.assuranceMaladie) },
        { label: "Reste à charge", valeur: texteFourchette(resteImplant), fort: true },
      ] as Ligne[],
      etape: implantSigne ? "Prochaine étape : extraction de la 46" : `À valider avant le ${devisImplant.echeance}`,
      progression: implantSigne ? 17 : 5,
    },
  ];

  const totalMin = resteCouronne.min + resteImplant.min;
  const totalMax = (signe ? fChoisie.max : resteCouronne.max) + resteImplant.max;

  return (
    <Screen withNav>
      <Body className="ordi:max-w-none">
        <Title sub="Les devis de tous vos cabinets reliés. Comparez, posez vos questions, signez en ligne.">Mes devis</Title>

        <div className="ordi:grid ordi:grid-cols-[minmax(0,1fr)_340px] ordi:items-start ordi:gap-8">
          <div className="space-y-3 ordi:space-y-4">
            {devisListe.map((d) => (
              <Card key={d.href} href={d.href} className="!p-0">
                <div className="p-4 ordi:p-5">
                  <div className="flex items-center justify-between gap-2">
                    {d.badge}
                    <span className="text-xs text-muted-foreground">Oralpes · Dr Moreau · 2 déc.</span>
                  </div>
                  <div className="mt-3 flex items-start gap-3">
                    <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                      <span className="text-[9px] font-semibold uppercase leading-none text-muted-foreground">dent</span>
                      <span className="text-base font-bold leading-tight">{d.dent}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-heading-md">{d.titre}</div>
                      <div className="text-xs text-muted-foreground">{d.sousTitre}</div>
                    </div>
                    <ChevronRight className="mt-1 size-4 shrink-0 text-slate-400" />
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3">
                    {d.lignes.map((l) => (
                      <div key={l.label}>
                        <dt className="text-[11px] text-muted-foreground">{l.label}</dt>
                        <dd className={cn("text-sm", l.fort ? "font-bold" : "font-medium")}>{l.valeur}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-3 ordi:px-5">
                  <div className="h-1.5 w-20 shrink-0 rounded-full bg-slate-100">
                    <div className="h-1.5 rounded-full bg-primary" style={{ width: `${d.progression}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{d.etape}</span>
                </div>
              </Card>
            ))}
            <p className="pt-1 text-center text-xs text-muted-foreground ordi:text-left">
              Un devis d&apos;un autre cabinet ? Il apparaît ici dès que vous reliez ce cabinet à votre espace.
            </p>
          </div>

          {/* Colonne de droite : synthèse */}
          <div className="mt-6 space-y-3 ordi:mt-0">
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Total à prévoir</div>
              <div className="mt-1 font-heading text-3xl font-semibold tracking-tight">
                {totalMin === totalMax ? euros(totalMin) : `${totalMin} à ${euros(totalMax)}`}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Reste à charge des 2 devis, après Sécu et mutuelle{signe ? "" : ", avec l'option la moins chère pour la couronne"}.</p>
            </Card>

            <Card href="/profil#mutuelle" className="!p-0">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold">Mes remboursements</span>
                <ChevronRight className="size-4 text-slate-400" />
              </div>
              <ul className="space-y-2.5 p-4 text-sm">
                <li className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <CreditCard className="size-4 text-muted-foreground" /> Carte Vitale
                  </span>
                  <Badge tone="citron">À jour</Badge>
                </li>
                <li className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <HeartHandshake className="size-4 text-muted-foreground" /> Mutuelle
                  </span>
                  {state.mutuelle ? <span className="text-xs font-semibold">{state.mutuelle.organisme} · {state.mutuelle.formule}</span> : <Badge tone="rose">À renseigner</Badge>}
                </li>
              </ul>
              {!state.mutuelle && <p className="px-4 pb-4 text-xs text-muted-foreground">Sans votre contrat, les montants de mutuelle sont des fourchettes.</p>}
            </Card>

            <Card>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Info className="size-4 text-muted-foreground" /> Lire un devis dentaire
              </div>
              <ul className="mt-3 space-y-2.5 text-xs text-muted-foreground">
                <li>
                  <Badge tone="citron">100 % Santé</Badge> <span className="ml-1">Aucun reste à charge, Sécu et mutuelle paient tout.</span>
                </li>
                <li>
                  <Badge tone="glacier">Tarif maîtrisé</Badge> <span className="ml-1">Prix plafonné, petit reste à charge selon la mutuelle.</span>
                </li>
                <li>
                  <Badge tone="slate">Tarif libre</Badge> <span className="ml-1">Prix fixé par le cabinet, remboursement selon votre contrat.</span>
                </li>
              </ul>
              <Link href="/devis/reste-a-charge" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Comprendre mon reste à charge <ChevronRight className="size-3.5" />
              </Link>
            </Card>

            <Card href="/ecrire" className="flex items-center gap-3">
              <HelpCircle className="size-5 text-muted-foreground" />
              <span className="flex-1">
                <span className="block text-sm font-semibold">Une question sur un devis ?</span>
                <span className="block text-xs text-muted-foreground">Le cabinet répond sous 24 h ouvrées</span>
              </span>
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
          </div>
        </div>
      </Body>
    </Screen>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, CreditCard, HeartHandshake, HelpCircle, Info } from "lucide-react";
import { Badge, Body, Card, Screen, Title, cn } from "@/components/ui";
import { calculImplant, devis, devisImplant, euros, fourchette, propositionsImplant, texteFourchette } from "@/lib/data";
import { useDemo } from "@/lib/store";

/*
 * Mes devis, organisés par plan de traitement. Dans Oralys Soins, un même plan peut porter
 * plusieurs propositions (ex. couronne métallique, céramo-métallique, zircone) : on les montre
 * côte à côte avec celle qui est choisie ou signée. Filtres : à valider, signés, passés.
 * Même contenu sur téléphone et ordi ; sur ordi, une colonne de synthèse à droite.
 */

type Filtre = "tous" | "a_valider" | "signe" | "passe";
type Proposition = { id: string; libelle: string; panier?: string; prix: string; secu: string; reste: string; choisie: boolean; refusee?: boolean };
type Plan = {
  id: string;
  href?: string;
  dent: number | string;
  titre: string;
  sousTitre: string;
  cabinet: string;
  date: string;
  statut: Exclude<Filtre, "tous">;
  badge: React.ReactNode;
  propositions: Proposition[];
  plan?: string;
  etape?: string;
  progression?: number;
};

const panierTone: Record<string, "citron" | "glacier" | "slate"> = { "100 % Santé": "citron", "Tarif maîtrisé": "glacier", "Tarif libre": "slate" };

export default function DevisListPage() {
  const { state } = useDemo();
  const [filtre, setFiltre] = useState<Filtre>("tous");

  const signe = state.devisStatut === "signe";
  const implantSigne = state.devisImplantStatut === "signe";
  const pose = state.rdvs.find((r) => r.id === "pose");
  const extraction = state.rdvs.find((r) => r.titre === "Extraction de la 46");
  const fChoisie = fourchette(devis.options.find((o) => o.id === state.optionId)!, state.mutuelleDeposee, state.mutuelle);
  const impl = calculImplant(state.mutuelle, state.implantPropositionId);
  const resteImplant = { min: Math.round(impl.reste.min), max: Math.round(impl.reste.max), exact: impl.reste.exact };
  const minCouronne = Math.min(...devis.options.map((o) => fourchette(o, state.mutuelleDeposee, state.mutuelle).min));

  const plans: Plan[] = [
    {
      id: "couronne-36",
      plan: "Plan de traitement 1",
      href: "/devis/couronne-36",
      dent: 36,
      titre: "Plan dent 36 · couronne",
      sousTitre: "Couronne après dévitalisation · 4 étapes",
      cabinet: "Oralpes · Dr Moreau",
      date: "2 déc. 2026",
      statut: signe ? "signe" : "a_valider",
      badge: signe ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À valider avant le {devis.echeance}</Badge>,
      propositions: devis.options.map((o) => {
        const f = fourchette(o, state.mutuelleDeposee, state.mutuelle);
        return { id: o.id, libelle: o.libelle, panier: o.panier, prix: euros(o.prix), secu: euros(o.assuranceMaladie), reste: texteFourchette(f), choisie: state.optionId === o.id };
      }),
      etape: signe ? (pose ? `Préparation le ${pose.date} à ${pose.heure}` : "Prochaine étape : planifier la préparation") : "Comparez les 3 devis puis signez-en un en ligne",
      progression: signe ? (pose ? 50 : 25) : 10,
    },
    {
      id: "implant-46",
      plan: "Plan de traitement 2",
      href: "/devis/implant-46",
      dent: 46,
      titre: "Plan dent 46 · extraction et implant",
      sousTitre: "Extraction, implant, puis couronne sur implant · environ 6 mois",
      cabinet: "Oralpes · Dr Moreau",
      date: "2 déc. 2026",
      statut: implantSigne ? "signe" : "a_valider",
      badge: implantSigne ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">À valider avant le {devisImplant.echeance}</Badge>,
      propositions: propositionsImplant.map((p) => {
        const c = calculImplant(state.mutuelle, p.id);
        return {
          id: p.id,
          libelle: p.libelle,
          panier: p.panier,
          prix: euros(c.prix),
          secu: euros(c.assuranceMaladie),
          reste: texteFourchette({ min: Math.round(c.reste.min), max: Math.round(c.reste.max), exact: c.reste.exact }),
          choisie: state.implantPropositionId === p.id,
        };
      }),
      etape: implantSigne ? (extraction ? `Extraction le ${extraction.date} à ${extraction.heure}` : "Prochaine étape : extraction de la 46") : "Comparez les 2 devis puis signez-en un en ligne",
      progression: implantSigne ? 17 : 5,
    },
    {
      id: "couronne-47",
      dent: 47,
      titre: "Plan dent 47 · couronne",
      sousTitre: "Terminé le 8 mars 2023",
      cabinet: "Oralpes · Dr Moreau",
      date: "1 févr. 2023",
      statut: "passe",
      badge: <Badge tone="slate">Terminé</Badge>,
      propositions: [
        { id: "47-ceramo", libelle: "Céramo-métallique", panier: "Tarif maîtrisé", prix: "520 €", secu: "72 €", reste: "180 €", choisie: true },
        { id: "47-zircone", libelle: "Zircone", panier: "Tarif libre", prix: "690 €", secu: "72 €", reste: "350 €", choisie: false, refusee: true },
      ],
    },
    {
      id: "gouttiere-2024",
      dent: "—",
      titre: "Gouttière de protection",
      sousTitre: "Contre le grincement de dents · non retenu",
      cabinet: "Oralpes · Dr Moreau",
      date: "14 mai 2024",
      statut: "passe",
      badge: <Badge tone="slate">Non retenu</Badge>,
      propositions: [{ id: "gouttiere", libelle: "Gouttière sur mesure", panier: "Tarif libre", prix: "250 €", secu: "0 €", reste: "250 €", choisie: false, refusee: true }],
    },
  ];

  const compte = (f: Filtre) => plans.filter((p) => f === "tous" || p.statut === f).length;
  const liste = plans.filter((p) => filtre === "tous" || p.statut === filtre);
  const FILTRES: [Filtre, string][] = [
    ["tous", "Tous"],
    ["a_valider", "À valider"],
    ["signe", "Signés"],
    ["passe", "Passés"],
  ];

  const totalMin = (signe ? fChoisie.min : minCouronne) + resteImplant.min;
  const totalMax = (signe ? fChoisie.max : minCouronne) + resteImplant.max;

  return (
    <Screen withNav>
      <Body className="ordi:max-w-none">
        <Title sub="Vos devis par plan de traitement, avec tous les devis du cabinet. Comparez, posez vos questions, signez en ligne.">Mes devis</Title>

        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 ordi:mx-0 ordi:px-0">
          {FILTRES.map(([f, label]) => (
            <button
              key={f}
              onClick={() => setFiltre(f)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                filtre === f ? "border-primary bg-primary text-white" : "border-slate-200 bg-white text-primary hover:bg-slate-50",
              )}
            >
              {label} <span className={cn("text-xs", filtre === f ? "opacity-80" : "text-muted-foreground")}>{compte(f)}</span>
            </button>
          ))}
        </div>

        <div className="ordi:grid ordi:grid-cols-[minmax(0,1fr)_340px] ordi:items-start ordi:gap-8">
          <div className="space-y-3 ordi:space-y-4">
            {liste.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-muted-foreground">Aucun devis ici.</p>}
            {liste.map((p) => (
              <CartePlan key={p.id} plan={p} />
            ))}
            <p className="pt-1 text-center text-xs text-muted-foreground ordi:text-left">
              Un devis d&apos;un autre cabinet ? Il apparaît ici dès que vous reliez ce cabinet à votre espace.
            </p>
          </div>

          {/* Synthèse */}
          <div className="mt-6 space-y-3 ordi:mt-0">
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Total à prévoir</div>
              <div className="mt-1 font-heading text-3xl font-semibold tracking-tight">{totalMin === totalMax ? euros(totalMin) : `${totalMin} à ${euros(totalMax)}`}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Reste à charge des 2 plans en cours, après Sécu et mutuelle{signe ? "" : ", avec la proposition la moins chère pour la couronne"}.
              </p>
            </Card>

            <Card href="/profil#mutuelle" className="!p-0">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold">Ce qui sert au calcul</span>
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
                  {state.mutuelle ? (
                    <span className="text-xs font-semibold">
                      {state.mutuelle.organisme} · {state.mutuelle.formule}
                    </span>
                  ) : (
                    <Badge tone="rose">À renseigner</Badge>
                  )}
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
              <p className="mt-3 text-xs text-muted-foreground">Pour un même plan de traitement, le cabinet peut vous faire plusieurs devis. Vous n&apos;en signez qu&apos;un.</p>
              <Link href="/devis/reste-a-charge" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Comprendre mon reste à charge <ChevronRight className="size-3.5" />
              </Link>
            </Card>

            <Card href="/ecrire?motif=question" className="flex items-center gap-3">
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

function CartePlan({ plan: p }: { plan: Plan }) {
  const passe = p.statut === "passe";
  const entete = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {p.badge}
        <span className="text-xs text-muted-foreground">
          {p.cabinet} · {p.date}
        </span>
      </div>
      <div className="mt-3 flex items-start gap-3">
        <span className={cn("flex size-11 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200", passe ? "bg-white" : "bg-slate-50")}>
          <span className="text-[9px] font-semibold uppercase leading-none text-muted-foreground">dent</span>
          <span className="text-base font-bold leading-tight">{p.dent}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className={cn("text-heading-md", passe && "text-muted-foreground")}>{p.titre}</div>
          <div className="text-xs text-muted-foreground">{p.sousTitre}</div>
        </div>
        {p.href && <ChevronRight className="mt-1 size-4 shrink-0 text-slate-400" />}
      </div>
    </>
  );

  return (
    <div className={cn("overflow-hidden rounded-xl border border-slate-200 shadow-sm", passe ? "bg-slate-50" : "bg-white")}>
      {p.href ? (
        <Link href={p.href} className="block p-4 hover:bg-slate-50/60 ordi:p-5">
          {entete}
        </Link>
      ) : (
        <div className="p-4 ordi:p-5">{entete}</div>
      )}

      <div className="px-4 pb-4 ordi:px-5">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {p.plan ? `${p.plan} · ` : ""}{p.propositions.length > 1 ? `${p.propositions.length} devis` : "1 devis"}
        </div>
        <div className={cn("grid gap-2", p.propositions.length === 3 ? "ordi:grid-cols-3" : p.propositions.length === 2 ? "ordi:grid-cols-2" : "")}>
          {p.propositions.map((o) => (
            <Link
              key={o.id}
              href={p.href ?? "/documents"}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 text-sm transition-colors ordi:flex-col ordi:items-stretch ordi:gap-2",
                o.choisie ? "border-primary bg-white ring-1 ring-primary" : "border-slate-200 bg-white hover:border-slate-300",
                o.refusee && "opacity-60",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {o.panier && <Badge tone={panierTone[o.panier] ?? "slate"}>{o.panier}</Badge>}
                  {o.choisie && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary">
                      <Check className="size-3" /> {p.statut === "a_valider" ? "Choisi" : "Signé"}
                    </span>
                  )}
                </div>
                <div className="mt-1 truncate font-semibold">{o.libelle}</div>
              </div>
              <dl className="grid shrink-0 grid-cols-3 gap-2 text-right text-xs ordi:text-left">
                <div>
                  <dt className="text-muted-foreground">Prix</dt>
                  <dd className="font-medium">{o.prix}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Sécu</dt>
                  <dd className="font-medium">{o.secu}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Reste</dt>
                  <dd className="font-bold">{o.reste}</dd>
                </div>
              </dl>
            </Link>
          ))}
        </div>
      </div>

      {p.etape && (
        <div className="flex items-center gap-3 border-t border-slate-100 px-4 py-3 ordi:px-5">
          <div className="h-1.5 w-20 shrink-0 rounded-full bg-slate-100">
            <div className="h-1.5 rounded-full bg-primary" style={{ width: `${p.progression}%` }} />
          </div>
          <span className="text-xs text-muted-foreground">{p.etape}</span>
        </div>
      )}
    </div>
  );
}

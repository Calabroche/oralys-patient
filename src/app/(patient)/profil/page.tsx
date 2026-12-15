"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  CreditCard,
  HeartHandshake,
  KeyRound,
  LogOut,
  Pencil,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Body,
  Button,
  Card,
  Field,
  Notice,
  TopBar,
  cn,
  inputCls,
} from "@/components/ui";
import {
  BR_COURONNE,
  carteVitale,
  devis,
  euros,
  formulesMutuelle,
  mutuelleSelonContrat,
  organismesMutuelle,
  patient,
  type ContratMutuelle,
} from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function ProfilPage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const lignes = [
    { icon: Users, label: "Proches et aidants", detail: "Léo, mon fils" },
    { icon: Bell, label: "Notifications", detail: "SMS et e-mail" },
    {
      icon: KeyRound,
      label: "Connexion et sécurité",
      detail: "Mot de passe, Face ID",
    },
  ];

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/accueil" title="Mon profil" />
      <Body className="ordi:max-w-none">
        <div className="ordi:grid ordi:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] ordi:items-start ordi:gap-10">
          {/* Identité et réglages */}
          <div>
            <div className="flex items-center gap-4">
              <Avatar className="size-14 text-lg">{patient.initiales}</Avatar>
              <div>
                <div className="text-heading-lg ordi:text-2xl">
                  {patient.prenom} {patient.nom}
                </div>
                <div className="text-sm text-muted-foreground">
                  {patient.email}
                </div>
              </div>
            </div>
            <div className="mt-5">
              <Notice tone="citron" icon={<ShieldCheck />}>
                Identité vérifiée par Oralpes (INS). Chaque cabinet ne voit que
                son propre dossier.
              </Notice>
            </div>
            <div className="mt-5 space-y-2.5">
              {lignes.map(({ icon: Icon, label, detail }) => (
                <Card key={label} className="flex items-center gap-3">
                  <Icon className="size-5 text-muted-foreground" />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {detail}
                    </span>
                  </span>
                  <ChevronRight className="size-4 text-slate-400" />
                </Card>
              ))}
            </div>
            <div className="mt-6 hidden flex-col items-start gap-3 ordi:flex">
              {deconnexion()}
            </div>
          </div>

          {/* Remboursements : carte Vitale + mutuelle */}
          <div className="mt-8 space-y-4 ordi:mt-0">
            <h2 className="text-heading-md">Mes remboursements</h2>
            <CarteVitale />
            <Mutuelle
              contrat={state.mutuelle}
              onSave={(c) => update({ mutuelle: c })}
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start gap-3 ordi:hidden">
          {deconnexion()}
        </div>
      </Body>
    </main>
  );

  function deconnexion() {
    return (
      <>
        <button
          onClick={() => {
            update({ active: false });
            router.push("/connexion");
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-red-600"
        >
          <LogOut className="size-4" /> Se déconnecter
        </button>
        <button
          onClick={() => router.push("/")}
          className="text-sm font-medium text-muted-foreground"
        >
          Revenir au choix des parcours (démo)
        </button>
      </>
    );
  }
}

function CarteVitale() {
  return (
    <Card className="!p-0">
      <div className="flex items-center gap-3 border-b border-slate-100 p-4">
        <span className="flex size-10 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
          <CreditCard className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">Carte Vitale</div>
          <div className="truncate text-xs text-muted-foreground">
            {carteVitale.numero} · {carteVitale.regime} · {carteVitale.caisse}
          </div>
        </div>
        <Badge tone="citron">À jour</Badge>
      </div>
      <div className="p-4">
        <div className="text-xs text-muted-foreground">
          Remboursé automatiquement par l&apos;Assurance maladie, sur la base de
          remboursement (BR) de chaque acte :
        </div>
        <ul className="mt-2 divide-y divide-slate-100 text-sm">
          {carteVitale.taux.map((t) => (
            <li key={t.acte} className="flex items-center justify-between py-2">
              <span>{t.acte}</span>
              <b className="shrink-0 whitespace-nowrap pl-3">{t.taux} %</b>
            </li>
          ))}
        </ul>
        <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-muted-foreground">
          Sur votre devis couronne 36 : BR de {euros(BR_COURONNE)}, soit{" "}
          <b className="text-primary">
            {euros(devis.options[0].assuranceMaladie)}
          </b>{" "}
          remboursés quelle que soit l&apos;option. Carte{" "}
          {carteVitale.miseAJour}.
        </p>
      </div>
    </Card>
  );
}

function Mutuelle({
  contrat,
  onSave,
}: {
  contrat: ContratMutuelle | null;
  onSave: (c: ContratMutuelle | null) => void;
}) {
  const [edition, setEdition] = useState(!contrat);
  const [organisme, setOrganisme] = useState(contrat?.organisme ?? "");
  const [formuleId, setFormuleId] = useState(
    formulesMutuelle.find((f) => f.libelle === contrat?.formule)?.id ?? "",
  );
  const [adherent, setAdherent] = useState(contrat?.adherent ?? "");
  const formule = formulesMutuelle.find((f) => f.id === formuleId);

  return (
    <Card id="mutuelle" className="scroll-mt-20 !p-0">
      <div className="flex items-center gap-3 border-b border-slate-100 p-4">
        <span className="flex size-10 items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
          <HeartHandshake className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">Mutuelle</div>
          <div className="truncate text-xs text-muted-foreground">
            {contrat
              ? `${contrat.organisme} · formule ${contrat.formule} (${contrat.niveau} % de la BR en prothèse)`
              : "Pas encore renseignée"}
          </div>
        </div>
        {contrat && !edition ? (
          <button
            onClick={() => setEdition(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
          >
            <Pencil className="size-3.5" /> Modifier
          </button>
        ) : (
          !contrat && <Badge tone="rose">À renseigner</Badge>
        )}
      </div>

      {edition ? (
        <div className="space-y-4 p-4">
          <p className="text-xs text-muted-foreground">
            Avec votre contrat, on calcule ce que votre mutuelle rembourse sur
            chaque devis, au lieu d&apos;une fourchette.
          </p>
          <Field label="Organisme">
            <select
              value={organisme}
              onChange={(e) => setOrganisme(e.target.value)}
              className={inputCls}
            >
              <option value="">Choisir…</option>
              {organismesMutuelle.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field
            label="Niveau de garantie en prothèse dentaire"
            hint="C'est écrit sur votre tableau de garanties, ligne « Prothèses dentaires » ou « Couronnes »."
          >
            <div className="grid grid-cols-2 gap-2 ordi:grid-cols-4">
              {formulesMutuelle.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormuleId(f.id)}
                  className={cn(
                    "rounded-lg border p-2.5 text-left transition-colors",
                    formuleId === f.id
                      ? "border-primary ring-1 ring-primary"
                      : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <span className="block text-sm font-semibold">
                    {f.libelle}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {f.detail}
                  </span>
                </button>
              ))}
            </div>
          </Field>
          <Field label="Numéro d'adhérent (facultatif)">
            <input
              value={adherent}
              onChange={(e) => setAdherent(e.target.value)}
              placeholder="Ex. 0012 3456 78"
              className={inputCls}
            />
          </Field>
          <div className="flex gap-2">
            <Button
              className="h-10 text-sm ordi:w-auto ordi:px-5"
              disabled={!organisme || !formule}
              onClick={() => {
                onSave({
                  organisme,
                  formule: formule!.libelle,
                  niveau: formule!.niveau,
                  adherent: adherent || undefined,
                });
                setEdition(false);
              }}
            >
              Enregistrer
            </Button>
            {contrat && (
              <Button
                variant="ghost"
                className="h-10 w-auto px-4 text-sm"
                onClick={() => setEdition(false)}
              >
                Annuler
              </Button>
            )}
          </div>
        </div>
      ) : (
        contrat && (
          <div className="p-4">
            <div className="text-xs text-muted-foreground">
              Votre remboursement sur le devis couronne 36 · {contrat.niveau} %
              de la BR ={" "}
              {euros(Math.round((contrat.niveau / 100) * BR_COURONNE))} au total
              avec la Sécu
            </div>
            <table className="mt-2 w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] text-muted-foreground">
                  <th className="py-1.5 font-medium">Option</th>
                  <th className="py-1.5 text-right font-medium">Prix</th>
                  <th className="py-1.5 text-right font-medium">Sécu</th>
                  <th className="py-1.5 text-right font-medium">Mutuelle</th>
                  <th className="py-1.5 text-right font-medium">Reste</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {devis.options.map((o) => {
                  const m = mutuelleSelonContrat(o, contrat);
                  const reste = o.prix - o.assuranceMaladie - m;
                  return (
                    <tr key={o.id}>
                      <td className="py-2">{o.libelle}</td>
                      <td className="py-2 text-right">{euros(o.prix)}</td>
                      <td className="py-2 text-right text-muted-foreground">
                        {euros(o.assuranceMaladie)}
                      </td>
                      <td className="py-2 text-right text-muted-foreground">
                        {euros(m)}
                      </td>
                      <td
                        className={cn(
                          "py-2 text-right font-semibold",
                          reste === 0 && "text-vert-citron-700",
                        )}
                      >
                        {euros(reste)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Calcul d&apos;après votre contrat. Le montant devient définitif
              quand la mutuelle répond à la demande de prise en charge.
            </p>
          </div>
        )
      )}
    </Card>
  );
}

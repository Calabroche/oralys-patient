"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Laptop,
  Plus,
  Smartphone,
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
  // Section ouverte (accordéon, identique sur téléphone et ordi). ?section=proches l'ouvre directement.
  const [ouvert, setOuvert] = useState<string | null>(null);
  useEffect(() => {
    const sct = new URLSearchParams(window.location.search).get("section");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'URL au montage
    if (sct) setOuvert(sct);
  }, []);
  const lignes = [
    {
      id: "proches",
      icon: Users,
      label: "Proches et aidants",
      detail: ["Léo, mon fils", ...state.prochesAjoutes.map((p) => p.prenom)].join(", "),
    },
    { id: "notifications", icon: Bell, label: "Notifications", detail: "Rendez-vous, messages, devis · SMS et e-mail" },
    { id: "securite", icon: KeyRound, label: "Connexion et sécurité", detail: "Mot de passe, Face ID, appareils" },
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
              {lignes.map(({ id, icon: Icon, label, detail }) => (
                <div key={id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <button onClick={() => setOuvert(ouvert === id ? null : id)} aria-expanded={ouvert === id} className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50">
                    <Icon className="size-5 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{label}</span>
                      <span className="block truncate text-xs text-muted-foreground">{detail}</span>
                    </span>
                    <ChevronDown className={cn("size-4 text-slate-400 transition-transform", ouvert === id && "rotate-180")} />
                  </button>
                  {ouvert === id && (
                    <div className="border-t border-slate-100 p-4">
                      {id === "proches" && <Proches />}
                      {id === "notifications" && <Notifications />}
                      {id === "securite" && <Securite />}
                    </div>
                  )}
                </div>
              ))}
              <Link href="/documents" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:bg-slate-50">
                <FolderOpen className="size-5 text-muted-foreground" />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">Mes documents</span>
                  <span className="block text-xs text-muted-foreground">Devis, ordonnances, radios, factures</span>
                </span>
                <ChevronRight className="size-4 text-slate-400" />
              </Link>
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


/* ---------- Sections du profil ---------- */

function Proches() {
  const { state, update } = useDemo();
  const [ajout, setAjout] = useState(false);
  const [f, setF] = useState({ prenom: "", lien: "Enfant", naissance: "" });
  const liste = [
    { id: "leo", prenom: "Léo", lien: "Fils", detail: "9 ans · rattaché par Oralpes · vous et l'autre parent" },
    ...state.prochesAjoutes.map((p) => ({ id: p.id, prenom: p.prenom, lien: p.lien, detail: `${p.naissance ? `né(e) le ${p.naissance} · ` : ""}en attente de vérification par le cabinet` })),
  ];
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {liste.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
            <Avatar className="size-9 text-xs">{p.prenom.slice(0, 2).toUpperCase()}</Avatar>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">
                {p.prenom} <span className="font-normal text-muted-foreground">· {p.lien}</span>
              </span>
              <span className="block truncate text-xs text-muted-foreground">{p.detail}</span>
            </span>
            {p.id !== "leo" && (
              <button onClick={() => update((s) => ({ prochesAjoutes: s.prochesAjoutes.filter((x) => x.id !== p.id), profil: s.profil === p.id ? "moi" : s.profil }))} className="text-xs font-semibold text-red-600">
                Retirer
              </button>
            )}
          </li>
        ))}
      </ul>
      {ajout ? (
        <div className="space-y-3 rounded-lg border border-slate-200 p-3">
          <Field label="Prénom">
            <input value={f.prenom} onChange={(e) => setF({ ...f, prenom: e.target.value })} placeholder="Ex. Emma" className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Lien">
              <select value={f.lien} onChange={(e) => setF({ ...f, lien: e.target.value })} className={inputCls}>
                {["Enfant", "Conjoint(e)", "Parent", "Personne aidée"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </Field>
            <Field label="Date de naissance">
              <input value={f.naissance} onChange={(e) => setF({ ...f, naissance: e.target.value })} placeholder="JJ/MM/AAAA" className={inputCls} />
            </Field>
          </div>
          <p className="text-xs text-muted-foreground">Le cabinet vérifie l&apos;identité au premier rendez-vous avant de relier son dossier.</p>
          <div className="flex gap-2">
            <Button variant="outline" className="h-10 flex-1 text-sm" onClick={() => setAjout(false)}>
              Annuler
            </Button>
            <Button
              className="h-10 flex-1 text-sm"
              disabled={f.prenom.trim().length < 2}
              onClick={() => {
                update((s) => ({ prochesAjoutes: [...s.prochesAjoutes, { id: `p${Date.now()}`, prenom: f.prenom.trim(), lien: f.lien, naissance: f.naissance }] }));
                setF({ prenom: "", lien: "Enfant", naissance: "" });
                setAjout(false);
              }}
            >
              Ajouter
            </Button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAjout(true)} className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 p-3 text-sm font-semibold text-primary hover:bg-slate-50">
          <Plus className="size-4" /> Ajouter un proche
        </button>
      )}
    </div>
  );
}

const TYPES_NOTIF = [
  { id: "rdv", label: "Rendez-vous", detail: "Confirmation, rappel 48 h avant, changement" },
  { id: "messages", label: "Messages du cabinet", detail: "Réponse à une demande ou une question" },
  { id: "devis", label: "Devis", detail: "Nouveau devis, échéance de validation" },
  { id: "documents", label: "Documents", detail: "Ordonnance, radio ou facture disponible" },
  { id: "rappels", label: "Rappels de soins", detail: "Contrôle annuel, détartrage" },
];

function Interrupteur({ actif, onClick, label }: { actif: boolean; onClick: () => void; label: string }) {
  return (
    <button role="switch" aria-checked={actif} aria-label={label} onClick={onClick} className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", actif ? "bg-primary" : "bg-slate-200")}>
      <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", actif ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

function Notifications() {
  const { state, update } = useDemo();
  const basculer = (id: string, canal: "sms" | "email") =>
    update((s) => ({ notifications: { ...s.notifications, [id]: { ...s.notifications[id], [canal]: !s.notifications[id]?.[canal] } } }));
  return (
    <div>
      <div className="mb-2 grid grid-cols-[1fr_44px_44px] items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <span />
        <span className="text-center">SMS</span>
        <span className="text-center">E-mail</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {TYPES_NOTIF.map((t) => (
          <li key={t.id} className="grid grid-cols-[1fr_44px_44px] items-center gap-2 py-2.5">
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{t.label}</span>
              <span className="block text-xs text-muted-foreground">{t.detail}</span>
            </span>
            <span className="flex justify-center">
              <Interrupteur label={`${t.label} par SMS`} actif={!!state.notifications[t.id]?.sms} onClick={() => basculer(t.id, "sms")} />
            </span>
            <span className="flex justify-center">
              <Interrupteur label={`${t.label} par e-mail`} actif={!!state.notifications[t.id]?.email} onClick={() => basculer(t.id, "email")} />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        SMS au {patient.telephoneMasque} · e-mail à {patient.email}. Les messages urgents du cabinet sont toujours envoyés.
      </p>
    </div>
  );
}

function Securite() {
  const [faceId, setFaceId] = useState(true);
  const [mdp, setMdp] = useState(false);
  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <span>
          <span className="block font-semibold">E-mail de connexion</span>
          <span className="block text-xs text-muted-foreground">{patient.email}</span>
        </span>
        <button className="text-xs font-semibold text-primary">Modifier</button>
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <span>
            <span className="block font-semibold">Mot de passe</span>
            <span className="block text-xs text-muted-foreground">Modifié il y a 2 semaines</span>
          </span>
          <button onClick={() => setMdp(!mdp)} className="text-xs font-semibold text-primary">
            {mdp ? "Annuler" : "Changer"}
          </button>
        </div>
        {mdp && (
          <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
            <input type="password" placeholder="Mot de passe actuel" className={inputCls} />
            <input type="password" placeholder="Nouveau mot de passe (12 caractères min.)" className={inputCls} />
            <Button className="h-10 text-sm" onClick={() => setMdp(false)}>
              Enregistrer
            </Button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span>
          <span className="block font-semibold">Face ID / empreinte</span>
          <span className="block text-xs text-muted-foreground">Pour ouvrir l&apos;app sur ce téléphone</span>
        </span>
        <Interrupteur label="Face ID" actif={faceId} onClick={() => setFaceId(!faceId)} />
      </div>
      <div>
        <div className="mb-2 font-semibold">Appareils connectés</div>
        <ul className="space-y-2">
          {[
            { icon: Smartphone, nom: "iPhone de Claire", detail: "App Oralys · cet appareil" },
            { icon: Laptop, nom: "Mac · Safari", detail: "Dernière connexion aujourd'hui, 9:12" },
          ].map((a) => (
            <li key={a.nom} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
              <a.icon className="size-4 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{a.nom}</span>
                <span className="block text-xs text-muted-foreground">{a.detail}</span>
              </span>
              {!a.detail.includes("cet appareil") && <button className="text-xs font-semibold text-red-600">Déconnecter</button>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

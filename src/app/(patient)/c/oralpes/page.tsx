"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronRight,
  Sparkles,
  Stethoscope,
  Info,
} from "lucide-react";
import {
  Avatar,
  Body,
  Button,
  Card,
  Chip,
  Field,
  Footer,
  Logo,
  Notice,
  SuccessMark,
  Toggle,
  TopBar,
  cn,
  inputCls,
} from "@/components/ui";
import { heuresNouveau, joursNouveau, motifsNouveauPatient } from "@/lib/data";
import { useDemo } from "@/lib/store";

type Motif = (typeof motifsNouveauPatient)[number];
const icones = {
  urgence: AlertCircle,
  premiere: Stethoscope,
  controle: Sparkles,
} as const;

export default function PageCabinet() {
  const router = useRouter();
  const { update } = useDemo();
  const [agendaOuvert, setAgendaOuvert] = useState(true);
  const [etape, setEtape] = useState<"page" | "creneau" | "demande" | "ok">(
    "page",
  );
  const [motif, setMotif] = useState<Motif | null>(null);
  const [jour, setJour] = useState("9");
  const [heure, setHeure] = useState("10:45");
  const [proche, setProche] = useState(false);
  const [besoin, setBesoin] = useState("");
  const [dispos, setDispos] = useState<string[]>([]);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [naissance, setNaissance] = useState("");
  const j = joursNouveau.find((x) => x.id === jour)!;
  const identiteOk =
    nom.trim().length > 2 && tel.replace(/\D/g, "").length >= 10 && naissance;

  function choisir(m: Motif) {
    setMotif(m);
    setEtape(agendaOuvert ? "creneau" : "demande");
  }

  function terminer() {
    update({
      nouveauPatient: {
        motif: motif!.titre,
        creneau: agendaOuvert
          ? `${j.long} à ${heure}`
          : `Demande · ${dispos.join(", ")}`,
        nom,
      },
    });
    setEtape("ok");
  }

  const formIdentite = (
    <div className="mt-3 space-y-2.5">
      <Field label="Prénom et nom">
        <input
          className={inputCls}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          autoComplete="name"
          placeholder="Marc Durand"
        />
      </Field>
      <div className="flex gap-2">
        <Field label="Téléphone">
          <input
            className={inputCls}
            value={tel}
            onChange={(e) => setTel(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            placeholder="06 12 34 56 78"
          />
        </Field>
        <Field label="Né(e) le">
          <input
            className={inputCls}
            value={naissance}
            onChange={(e) => setNaissance(e.target.value)}
            type="date"
          />
        </Field>
      </div>
      <button
        type="button"
        onClick={() => {
          setNom("Marc Durand");
          setTel("06 12 34 56 78");
          setNaissance("1986-04-12");
        }}
        className="text-sm font-medium text-bleu-profond-600"
      >
        Démo : remplir un patient fictif
      </button>
    </div>
  );

  if (etape === "ok")
    return (
      <main className="flex flex-1 flex-col">
        <Body className="pt-16 text-center">
          <SuccessMark />
          <h1 className="text-heading-xl mt-5">
            {agendaOuvert
              ? "Rendez-vous confirmé"
              : "Demande envoyée à Oralpes"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {agendaOuvert
              ? `${motif?.titre} · ${j.long} à ${heure} avec le Dr Petit. Confirmation envoyée par SMS.`
              : "Le secrétariat vous propose un créneau ici, sous 24 h ouvrées."}
          </p>
          <Card className="mt-6 space-y-1.5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Motif</span>
              <b>{motif?.titre}</b>
            </div>
            {!agendaOuvert && besoin && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Besoin</span>
                <b>{besoin}</b>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {agendaOuvert ? "Créneau" : "Disponibilités"}
              </span>
              <b>
                {agendaOuvert
                  ? `${j.long}, ${heure}`
                  : dispos.join(", ") || "Indifférent"}
              </b>
            </div>
          </Card>
          <div className="mt-3">
            <Notice tone="citron" icon={<Info />}>
              Votre compte Oralys Patient est créé. Votre dossier sera ouvert
              chez Oralpes.
            </Notice>
          </div>
          <div className="mt-3">
            <Notice tone="glacier">
              Identité à vérifier au 1er RDV (carte Vitale + pièce
              d&apos;identité).
            </Notice>
          </div>
        </Body>
        <Footer>
          <Button onClick={() => router.push("/")}>Terminer la démo</Button>
        </Footer>
      </main>
    );

  if (etape === "creneau" && motif)
    return (
      <main className="flex flex-1 flex-col">
        <TopBar
          back={undefined}
          title={motif.titre}
          right={
            <button
              onClick={() => setEtape("page")}
              className="text-sm font-medium text-muted-foreground"
            >
              Retour
            </button>
          }
        />
        <Body>
          <div className="text-xs text-muted-foreground">
            {motif.duree} · Oralpes Grenoble
          </div>
          <div className="mt-3 grid grid-cols-5 gap-1.5 text-center">
            {joursNouveau.map((d) => (
              <button
                key={d.id}
                disabled={d.complet}
                onClick={() => setJour(d.id)}
                className={cn(
                  "rounded-lg border py-2 transition-colors disabled:opacity-40",
                  jour === d.id
                    ? "border-primary bg-primary text-white"
                    : "border-slate-200 bg-white",
                )}
              >
                <div
                  className={cn(
                    "text-[11px]",
                    jour === d.id
                      ? "text-bleu-profond-200"
                      : "text-muted-foreground",
                  )}
                >
                  {d.court}
                </div>
                <div className="font-semibold">{d.num}</div>
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center text-sm font-semibold">
            {heuresNouveau.map(({ h, libre }) => (
              <button
                key={h}
                disabled={!libre}
                onClick={() => setHeure(h)}
                className={cn(
                  "rounded-lg border py-2 transition-colors disabled:line-through disabled:opacity-40",
                  heure === h
                    ? "border-vert-citron-400 bg-vert-citron-200"
                    : "border-slate-200 bg-white",
                )}
              >
                {h}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-bleu-glacier-100 p-3 text-xs text-bleu-glacier-800">
            <Avatar className="size-8 bg-white text-[11px]">AP</Avatar>
            <span>
              Vous serez reçu(e) par le <b>Dr Petit</b>, choisi selon votre
              besoin.
            </span>
          </div>

          <div className="mt-6 text-heading-md">Réservez en 30 secondes</div>
          {formIdentite}
          <div className="mt-3">
            <Toggle
              checked={proche}
              onChange={setProche}
              label="Je réserve pour un proche"
            />
          </div>
        </Body>
        <Footer>
          <Button disabled={!identiteOk} onClick={terminer}>
            Réserver {j.long} à {heure}
          </Button>
        </Footer>
      </main>
    );

  if (etape === "demande" && motif)
    return (
      <main className="flex flex-1 flex-col">
        <TopBar
          title={motif.titre}
          right={
            <button
              onClick={() => setEtape("page")}
              className="text-sm font-medium text-muted-foreground"
            >
              Retour
            </button>
          }
        />
        <Body>
          <Notice tone="glacier" icon={<Info />}>
            Oralpes ne propose pas d&apos;agenda en ligne. Envoyez une demande :
            le secrétariat vous propose un créneau sous 24 h ouvrées.
          </Notice>
          <div className="mt-5 text-heading-md">Votre besoin</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              "Dent cassée, sans douleur",
              "Bilan complet",
              "Esthétique",
              "Autre",
            ].map((v) => (
              <Chip key={v} active={besoin === v} onClick={() => setBesoin(v)}>
                {v}
              </Chip>
            ))}
          </div>
          <div className="mt-5 text-heading-md">Vos disponibilités</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              "Lun.",
              "Mar.",
              "Mer.",
              "Jeu.",
              "Ven.",
              "Matin",
              "Après-midi",
            ].map((v) => (
              <Chip
                key={v}
                active={dispos.includes(v)}
                onClick={() =>
                  setDispos((x) =>
                    x.includes(v) ? x.filter((y) => y !== v) : [...x, v],
                  )
                }
              >
                {v}
              </Chip>
            ))}
          </div>
          <div className="mt-6 text-heading-md">Vos coordonnées</div>
          {formIdentite}
        </Body>
        <Footer>
          <Button disabled={!identiteOk || !besoin} onClick={terminer}>
            Envoyer ma demande
          </Button>
        </Footer>
      </main>
    );

  return (
    <main className="flex flex-1 flex-col">
      <div className="relative overflow-hidden bg-primary px-5 pb-10 pt-6 text-white">
        <div className="absolute -right-12 -top-12 size-44 rounded-full bg-bleu-profond-800" />
        <div className="absolute right-12 top-24 size-14 rounded-full bg-vert-citron-200" />
        <div className="relative flex items-center justify-between">
          <span className="rounded-md bg-white/10 px-2 py-1 text-[11px] font-medium">
            Page publique · Oralys Patient
          </span>
        </div>
        <h1 className="relative mt-8 font-heading text-3xl font-semibold leading-tight tracking-tight">
          Oralpes,
          <br />
          Grenoble
        </h1>
        <div className="relative mt-2 text-sm text-bleu-profond-200">
          Chirurgie orale · Implantologie · Soins
        </div>
        <div className="relative mt-4 flex flex-wrap gap-1.5 text-[11px] font-medium">
          {["Carte Vitale", "Tiers payant", "Accès PMR"].map((t) => (
            <span key={t} className="rounded-md bg-white/10 px-2 py-1">
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="relative -mt-5 px-4">
        <Card className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Prochain créneau
            </div>
            <div className="mt-0.5 text-[15px] font-semibold">
              {agendaOuvert
                ? "Aujourd'hui, 17:15"
                : "Sur demande, réponse sous 24 h"}
            </div>
          </div>
          <span
            className={cn(
              "size-3 rounded-full",
              agendaOuvert ? "bg-vert-citron-500" : "bg-slate-300",
            )}
          />
        </Card>
      </div>
      <Body className="pt-6">
        <div className="text-heading-md">Pourquoi venez-vous ?</div>
        <div className="mt-3 space-y-2.5">
          {motifsNouveauPatient.map((m) => {
            const Icon = icones[m.id as keyof typeof icones];
            return (
              <Card
                key={m.id}
                onClick={() => choisir(m)}
                className={cn(
                  "flex items-center gap-3",
                  m.urgent && "border-rose-poudre-200 bg-rose-poudre-50",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-lg",
                    m.urgent
                      ? "bg-rose-poudre-500 text-white"
                      : "bg-vert-citron-200 text-primary",
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold">
                    {m.titre}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {m.detail}
                  </span>
                </span>
                <ChevronRight className="size-4 text-slate-400" />
              </Card>
            );
          })}
        </div>
        <Link
          href="/connexion"
          className="mt-5 text-sm font-semibold text-bleu-profond-600"
        >
          Déjà patient ? Se connecter
        </Link>

        <div className="mt-8 rounded-xl border border-dashed border-mauve-200 bg-mauve-50 p-3">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-mauve-700">
            Réglage de démo
          </div>
          <Toggle
            checked={agendaOuvert}
            onChange={setAgendaOuvert}
            label="Agenda en ligne ouvert"
            hint="Désactivé : le patient envoie une demande au hub admin"
          />
        </div>
        <div className="mt-6 flex justify-center pb-6">
          <Logo className="h-5 opacity-60" />
        </div>
      </Body>
    </main>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Download,
  Eye,
  FileText,
  HeartHandshake,
  MapPin,
  MessageSquare,
  Play,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Avatar, Badge, Card, Chip, Logo, Screen, SectionLabel, cn } from "@/components/ui";
import {
  annuaire,
  cabinets,
  calculImplant,
  devis,
  devisImplant,
  documents,
  euros,
  fourchette,
  patient,
  proches,
  suggestionsRecherche,
  texteFourchette,
} from "@/lib/data";
import { acompteDemande, useDemo, trierRdvs } from "@/lib/store";

export default function AccueilPage() {
  const { state, update } = useDemo();
  const minRac = Math.min(...devis.options.map((o) => fourchette(o, state.mutuelleDeposee, state.mutuelle).min));
  const option = devis.options.find((o) => o.id === state.optionId)!;
  const fChoisie = fourchette(option, state.mutuelleDeposee, state.mutuelle);
  const resteImplant = calculImplant(state.mutuelle).reste;
  const pose = state.rdvs.find((r) => r.id === "pose");
  const implantSigne = state.devisImplantStatut === "signe";

  // Recherche de praticien (en haut, façon annuaire)
  const [quoi, setQuoi] = useState("");
  const [ou, setOu] = useState("");
  const [lancee, setLancee] = useState<{ quoi: string; ou: string } | null>(null);
  const resultats = lancee
    ? annuaire.filter((p) => {
        const q = lancee.quoi.trim().toLowerCase();
        const l = lancee.ou.trim().toLowerCase();
        const okQuoi = !q || `${p.nom} ${p.specialite} ${p.soins}`.toLowerCase().includes(q);
        const okOu = !l || `${p.lieu} ${p.adresse}`.toLowerCase().includes(l);
        return okQuoi && okOu;
      })
    : [];
  const chercher = (q = quoi, l = ou) => setLancee({ quoi: q, ou: l });

  // Ce qui attend une action de la patiente
  const aFaire = [
    (state.devisStatut === "a_valider" || state.devisStatut === "en_discussion") && {
      href: "/devis/couronne-36",
      titre: "Valider le devis de la couronne 36",
      detail: `avant le ${devis.echeance}`,
    },
    pose?.aConfirmer && { href: "/devis/acompte", titre: `Verser l'acompte de ${euros(acompteDemande(state))}`, detail: "pour confirmer votre rendez-vous" },
    !implantSigne && { href: "/devis/implant-46", titre: "Valider le devis extraction et implant 46", detail: `avant le ${devisImplant.echeance}` },
    !state.mutuelle && { href: "/profil#mutuelle", titre: "Renseigner votre mutuelle", detail: "pour connaître vos remboursements exacts" },
    { href: "/rdv", titre: "Remplir le questionnaire médical", detail: "avant votre prochain rendez-vous" },
  ].filter(Boolean) as { href: string; titre: string; detail: string }[];

  return (
    <Screen withNav>
      <header className="flex items-center justify-between px-4 pt-5 ordi:hidden">
        <Logo className="h-6" />
        <Link href="/profil" aria-label="Mon profil">
          <Avatar>{patient.initiales}</Avatar>
        </Link>
      </header>

      <div className="px-4 pt-6 ordi:flex ordi:items-end ordi:justify-between ordi:px-0 ordi:pt-10">
        <h1 className="text-heading-xl ordi:text-3xl">Bonjour {patient.prenom}</h1>
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 ordi:mx-0 ordi:mt-0 ordi:px-0">
          {proches.map((p) => (
            <Chip key={p.id} active={state.profil === p.id} onClick={() => update({ profil: p.id })}>
              {p.label}
            </Chip>
          ))}
          <Chip dashed>
            <span className="inline-flex items-center gap-1">
              <Plus className="size-3.5" /> Proche
            </span>
          </Chip>
        </div>
      </div>

      {/* Recherche d'un praticien : en premier, sur toute la largeur */}
      <div className="px-4 ordi:px-0">
        <section className="mt-5 rounded-2xl bg-primary p-4 text-white ordi:mt-6 ordi:p-7">
          <h2 className="font-heading text-lg font-semibold ordi:text-2xl">Trouver un praticien</h2>
          <p className="mt-0.5 text-xs text-bleu-profond-200 ordi:text-sm">Dentistes, orthodontistes, chirurgiens oraux près de chez vous</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              chercher();
            }}
            className="mt-4 flex flex-col gap-2 ordi:flex-row ordi:gap-0 ordi:rounded-xl ordi:bg-white ordi:p-1.5"
          >
            <label className="flex h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm text-primary ordi:h-12 ordi:flex-1">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input value={quoi} onChange={(e) => setQuoi(e.target.value)} placeholder="Nom, spécialité, soin…" className="w-full bg-transparent outline-none placeholder:text-slate-400" />
            </label>
            <label className="flex h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm text-primary ordi:h-12 ordi:w-72 ordi:border-l ordi:border-slate-200 ordi:rounded-none">
              <MapPin className="size-4 shrink-0 text-muted-foreground" />
              <input value={ou} onChange={(e) => setOu(e.target.value)} placeholder="Où ? (Grenoble)" className="w-full bg-transparent outline-none placeholder:text-slate-400" />
            </label>
            <button className="h-11 rounded-lg bg-vert-citron-200 px-6 text-sm font-semibold text-primary hover:bg-vert-citron-300 ordi:h-12">Rechercher</button>
          </form>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 ordi:mx-0 ordi:px-0">
            {suggestionsRecherche.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setQuoi(s);
                  chercher(s.replace("Urgence dentaire", "urgence"), ou);
                }}
                className="shrink-0 rounded-full border border-white/25 px-3 py-1 text-xs font-medium text-white hover:bg-white/10"
              >
                {s}
              </button>
            ))}
          </div>
        </section>

        {lancee && (
          <section className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">
                {resultats.length} praticien{resultats.length > 1 ? "s" : ""}
                {lancee.quoi && ` · ${lancee.quoi}`}
                {lancee.ou && ` · ${lancee.ou}`}
              </div>
              <button onClick={() => setLancee(null)} aria-label="Fermer la recherche" className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-slate-100">
                <X className="size-4" />
              </button>
            </div>
            {resultats.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">Aucun praticien trouvé. Essayez une autre spécialité ou une autre ville.</p>
            ) : (
              <ul className="mt-3 grid gap-2 ordi:grid-cols-3 ordi:gap-3">
                {resultats.map((p) => {
                  const relie = p.cabinet && state.cabinets.includes(p.cabinet);
                  return (
                    <li key={p.id} className="flex flex-col rounded-xl border border-slate-200 p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 text-xs">{p.nom.replace("Dr ", "").slice(0, 2).toUpperCase()}</Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold">{p.nom}</div>
                          <div className="truncate text-xs text-muted-foreground">{p.specialite}</div>
                        </div>
                        {relie && <Badge tone="citron">Mon praticien</Badge>}
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3" /> {p.adresse}
                      </div>
                      <div className="mt-1 text-xs">
                        Prochaine dispo : <b>{p.dispo}</b>
                      </div>
                      <Link
                        href={relie ? `/cabinet/${p.cabinet}` : "/c/oralpes"}
                        className="mt-3 inline-flex h-9 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-white hover:bg-primary/90"
                      >
                        {relie ? "Voir mon dossier" : "Prendre rendez-vous"}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
      </div>

      {state.profil === "leo" ? (
        <div className="px-4 ordi:max-w-2xl ordi:px-0">
          <Card className="mt-5 ordi:mt-8">
            <div className="text-sm font-semibold">Léo, 9 ans</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Profil créé par Oralpes et rattaché à vos deux comptes de représentants légaux. Rien à valider pour le moment.
            </p>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <CalendarDays className="size-4 text-muted-foreground" /> Contrôle annuel · rappel en mars
            </div>
          </Card>
        </div>
      ) : (
        <div className="px-4 ordi:mt-8 ordi:grid ordi:grid-cols-[minmax(0,1fr)_360px] ordi:items-start ordi:gap-8 ordi:px-0">
          {/* Colonne principale */}
          <div>
            {aFaire.length > 0 && (
              <>
                <SectionLabel action={<Badge tone="rose">{aFaire.length}</Badge>}>À faire</SectionLabel>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white ordi:-mt-0">
                  {aFaire.map((a) => (
                    <Link key={a.titre} href={a.href} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-poudre-100 text-rose-poudre-800">
                        <ClipboardList className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{a.titre}</span>
                        <span className="block text-xs text-muted-foreground">{a.detail}</span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-slate-400" />
                    </Link>
                  ))}
                </div>
              </>
            )}

            <SectionLabel>Mes traitements</SectionLabel>
            <div className="grid gap-3 ordi:grid-cols-2">
              {state.devisStatut === "signe" ? (
                <Link href="/traitement" className="block rounded-2xl bg-primary p-5 text-white shadow-sm">
                  <div className="text-xs font-semibold uppercase tracking-wide text-vert-citron-200">En cours · Oralpes</div>
                  <div className="text-heading-lg mt-2">{devis.titre}</div>
                  <div className="mt-1 text-sm text-bleu-profond-200">
                    {pose ? `Étape 2/4 · ${pose.date} à ${pose.heure}` : "Étape 1/4 · pose à planifier"}
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-white/15">
                    <div className="h-2 rounded-full bg-vert-citron-200" style={{ width: pose ? "50%" : "25%" }} />
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-vert-citron-200">
                    Voir le suivi <ChevronRight className="size-4" />
                  </div>
                </Link>
              ) : state.devisStatut === "refuse" ? (
                <Card href="/devis/couronne-36">
                  <Badge tone="slate">Refusé</Badge>
                  <div className="mt-2 text-sm font-semibold">Devis {devis.titre.toLowerCase()}</div>
                  <div className="text-xs text-muted-foreground">Le cabinet a reçu votre réponse.</div>
                </Card>
              ) : (
                <Link href="/devis/couronne-36" className="block rounded-2xl bg-primary p-5 text-white shadow-sm">
                  <div className="flex items-start justify-between">
                    <span className="rounded-md bg-vert-citron-200 px-2 py-0.5 text-xs font-semibold text-primary">
                      {state.devisStatut === "en_discussion" ? "En discussion" : "Devis à valider"}
                    </span>
                    <span className="text-xs text-bleu-profond-200">avant le {devis.echeance}</span>
                  </div>
                  <div className="text-heading-lg mt-3">{devis.titre}</div>
                  <div className="mt-1 text-sm text-bleu-profond-200">3 options · dès {euros(minRac)} de reste à charge</div>
                  <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-vert-citron-200">
                    Voir le devis <ChevronRight className="size-4" />
                  </div>
                </Link>
              )}

              <Link href="/devis/implant-46" className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-slate-300">
                <div className="flex items-start justify-between">
                  {implantSigne ? <Badge tone="citron">Signé</Badge> : <Badge tone="rose">Devis à valider</Badge>}
                  <span className="text-xs text-muted-foreground">avant le {devisImplant.echeance}</span>
                </div>
                <div className="text-heading-lg mt-3">{devisImplant.titre}</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  6 étapes · environ 6 mois · reste{" "}
                  {texteFourchette({ min: Math.round(resteImplant.min), max: Math.round(resteImplant.max), exact: resteImplant.exact })}
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Voir le devis <ChevronRight className="size-4" />
                </div>
              </Link>
            </div>

            <SectionLabel action={<Link href="/rdv" className="text-xs font-semibold text-primary">Tout voir</Link>}>Prochains rendez-vous</SectionLabel>
            {state.rdvs.length === 0 ? (
              <Link href="/ecrire" className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-muted-foreground hover:bg-white">
                <CalendarDays className="size-5" /> Aucun rendez-vous à venir. Demander un rendez-vous
              </Link>
            ) : (
              <div className="grid gap-2.5 ordi:grid-cols-2 ordi:gap-3">
                {trierRdvs(state.rdvs).map((r) => (
                  <Card key={r.id} href="/rdv" className="flex items-center gap-3">
                    <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
                      <span className="text-[10px] font-semibold uppercase leading-none">{r.date.split(" ")[0]}</span>
                      <span className="text-base font-bold leading-tight">{r.date.split(" ")[1]}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{r.titre}</span>
                      <span className="block text-xs text-muted-foreground">
                        {r.heure} · {r.duree} · {r.praticien}
                      </span>
                    </span>
                    {r.aConfirmer ? <Badge tone="rose">À confirmer</Badge> : <Badge tone="citron">Confirmé</Badge>}
                  </Card>
                ))}
              </div>
            )}

            <SectionLabel>Mes praticiens</SectionLabel>
            <div className="grid gap-2.5 ordi:grid-cols-2 ordi:gap-3">
              {state.cabinets.map((id) => {
                const c = cabinets[id];
                const rdv = trierRdvs(state.rdvs).find((r) => r.cabinet === id);
                return (
                  <Card key={id} href={`/cabinet/${id}`} className="flex items-center gap-3">
                    <Avatar className="size-10 text-xs">{c.initiales}</Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-semibold">{c.praticien}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {rdv ? `Prochain RDV ${rdv.date} à ${rdv.heure}` : id === "oralpes" ? "Dentiste traitant · Oralpes" : c.sousTitre}
                      </div>
                    </div>
                    {id === "oralpes" && rdv?.aConfirmer && <Badge tone="rose">À confirmer</Badge>}
                    {id === "lefevre" && <Badge tone="oralink">Nouveau</Badge>}
                    <ChevronRight className="size-4 shrink-0 text-slate-400" />
                  </Card>
                );
              })}
              {!state.cabinets.includes("lefevre") && (
                <Link
                  href="/cabinet/relier"
                  className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 p-4 text-sm font-medium text-muted-foreground hover:bg-white"
                >
                  <Plus className="size-4" /> Dr Lefèvre vous invite à relier son cabinet
                </Link>
              )}
            </div>
          </div>

          {/* Colonne de droite en vue ordi, à la suite sur téléphone */}
          <div className="mt-6 space-y-3 ordi:mt-6">
            <Card href="/profil#mutuelle" className="!p-0">
              <div className="flex items-center gap-3 border-b border-slate-100 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-bleu-glacier-100 text-bleu-glacier-800">
                  <HeartHandshake className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">Mes remboursements</span>
                  <span className="block text-xs text-muted-foreground">{state.mutuelle ? `${state.mutuelle.organisme} · ${state.mutuelle.formule}` : "Mutuelle à renseigner"}</span>
                </span>
                <ChevronRight className="size-4 text-slate-400" />
              </div>
              <ul className="space-y-2 p-4 text-sm">
                <li className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <CreditCard className="size-4 text-muted-foreground" /> Carte Vitale
                  </span>
                  <Badge tone="citron">À jour</Badge>
                </li>
                <li className="flex items-center justify-between">
                  <span>Reste couronne 36</span>
                  <b>{texteFourchette(fChoisie)}</b>
                </li>
                <li className="flex items-center justify-between">
                  <span>Reste implant 46</span>
                  <b>{texteFourchette({ min: Math.round(resteImplant.min), max: Math.round(resteImplant.max), exact: resteImplant.exact })}</b>
                </li>
              </ul>
            </Card>

            <Card className="!p-0">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold">Documents récents</span>
                <FileText className="size-4 text-muted-foreground" />
              </div>
              <ul className="divide-y divide-slate-100">
                {documents
                  .filter((d) => state.cabinets.includes(d.cabinet))
                  .map((d) => (
                    <li key={d.id}>
                      <Link href={d.type === "devis" ? "/devis/couronne-36" : "#"} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{d.titre}</span>
                          <span className="block truncate text-xs text-muted-foreground">{d.detail}</span>
                        </span>
                        {d.type === "pdf" ? <Download className="size-4 text-slate-400" /> : d.type === "image" ? <Eye className="size-4 text-slate-400" /> : <ChevronRight className="size-4 text-slate-400" />}
                      </Link>
                    </li>
                  ))}
              </ul>
            </Card>

            <Card className="!p-0">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold">Comprendre mes soins</span>
                <BookOpen className="size-4 text-muted-foreground" />
              </div>
              <ul className="divide-y divide-slate-100">
                {[
                  ["La pose d'une couronne", "Vidéo · 2 min", "/devis/couronne-36"],
                  ["L'implant dentaire, étape par étape", "Vidéo · 3 min", "/devis/implant-46"],
                  ["Lire son reste à charge", "Article · 3 min", "/devis/reste-a-charge"],
                ].map(([t, d, h]) => (
                  <li key={t}>
                    <Link href={h} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-vert-citron-200">
                        <Play className={cn("size-3.5", d.startsWith("Vidéo") && "fill-current")} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{t}</span>
                        <span className="block text-xs text-muted-foreground">{d}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>

            <Card href="/ecrire" className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-vert-citron-200 text-primary">
                <MessageSquare className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">Une question ?</span>
                <span className="block text-xs text-muted-foreground">Le cabinet répond sous 24 h ouvrées</span>
              </span>
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
          </div>
        </div>
      )}
    </Screen>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CalendarDays, Check, ChevronRight, Clock, ImagePlus, Link2, MapPin, Phone, Search } from "lucide-react";
import { Avatar, Body, Button, Card, Chip, Footer, Notice, SuccessMark, TopBar, cn } from "@/components/ui";
import { annuaire, cabinets, motifsEcrire, patient, type CabinetId } from "@/lib/data";
import { maintenant, useDemo } from "@/lib/store";

/*
 * Écrire au cabinet / demander un rendez-vous.
 * 0. Chez qui ?  (sauté si on arrive depuis la page d'un praticien : ?cabinet=oralpes)
 * 1. Le motif    (sauté si ?motif=… : ex. « Une question sur mon traitement ? »)
 * 2. Les questions du cabinet
 * 3. Envoyé : la demande ouvre sa propre conversation dans les Échanges
 * Même contenu sur téléphone et ordi ; sur ordi, le praticien choisi est rappelé dans une colonne à droite.
 */

type Reponses = { intensite: number; depuis: string; gonflement: string; texte: string; dispo: string };
type Motif = (typeof motifsEcrire)[number];

export default function EcrirePage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const [etape, setEtape] = useState<0 | 1 | 2 | 3>(0);
  const [cabinet, setCabinet] = useState<CabinetId | null>(null);
  const [motif, setMotif] = useState<Motif | null>(null);
  const [envoyeId, setEnvoyeId] = useState<string | null>(null);
  const [r, setR] = useState<Reponses>({ intensite: 5, depuis: "", gonflement: "", texte: "", dispo: "" });

  // Praticien et motif présélectionnés depuis un lien
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("cabinet");
    const m = motifsEcrire.find((x) => x.id === p.get("motif")) ?? null;
    const cab = c && c in cabinets ? (c as CabinetId) : null;
    /* eslint-disable react-hooks/set-state-in-effect -- lecture unique de l'URL au montage */
    setMotif(m);
    setCabinet(cab);
    setEtape(cab ? (m ? 2 : 1) : 0);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const cab = cabinet ? cabinets[cabinet] : null;
  const alerte = motif?.id === "mal" && r.gonflement === "Oui";

  const resume =
    motif?.id === "mal"
      ? [
          { label: "Motif", valeur: "J'ai mal" },
          { label: "Douleur", valeur: `${r.intensite} / 10${r.depuis ? `, ${r.depuis}` : ""}` },
          { label: "Gonflement ou fièvre", valeur: r.gonflement || "Non renseigné" },
        ]
      : motif?.id === "rdv"
        ? [
            { label: "Motif", valeur: "Prendre un rendez-vous" },
            { label: "Disponibilités", valeur: r.dispo || "Indifférent" },
          ]
        : [
            { label: "Motif", valeur: motif?.titre ?? "" },
            { label: "Message", valeur: r.texte || "-" },
          ];

  const complet = motif?.id === "mal" ? !!(r.depuis && r.gonflement) : motif?.id === "rdv" ? !!r.dispo : r.texte.trim().length > 3;

  function choisirCabinet(id: CabinetId) {
    setCabinet(id);
    setEtape(motif ? 2 : 1);
  }

  function envoyer() {
    const id = `d${Date.now()}`;
    update((s) => ({
      demandes: [...s.demandes, { id, motifId: motif!.id, motif: motif!.titre, resume, envoyeeLe: maintenant(), cabinet: cabinet ?? "oralpes" }],
      messages: [
        ...s.messages,
        {
          id,
          fil: `demande-${id}`,
          de: "patient",
          texte: resume.map((x) => (x.label === "Motif" ? x.valeur : `${x.label} : ${x.valeur.toLowerCase()}`)).join(" · "),
          heure: maintenant(),
        },
      ],
    }));
    setEnvoyeId(id);
    setEtape(3);
  }

  const titreBarre = etape === 0 ? "Nouvelle demande" : etape === 1 ? `Écrire à ${cab?.praticien}` : etape === 2 ? motif?.titre : undefined;

  // Colonne praticien (à droite sur ordi, sous le formulaire sur téléphone)
  const panneau = (
    <aside className="mt-6 space-y-3 ordi:mt-0">
      {cab ? (
        <Card className="!p-0">
          <div className="flex items-center gap-3 p-4">
            <Avatar className="size-11 text-sm">{cab.initiales}</Avatar>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{cab.praticien}</div>
              <div className="truncate text-xs text-muted-foreground">{cab.nom === cab.praticien ? cab.sousTitre.split(" · ")[0] : cab.nom}</div>
            </div>
            {etape < 3 && (
              <button onClick={() => setEtape(0)} className="text-xs font-semibold text-primary">
                Changer
              </button>
            )}
          </div>
          <ul className="space-y-2 border-t border-slate-100 p-4 text-sm">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" /> {cab.adresse}
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" /> Prochaine dispo : {annuaire.find((a) => a.cabinet === cab.id)?.dispo ?? "à définir"}
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 text-muted-foreground" /> Répond sous 24 h ouvrées
            </li>
          </ul>
        </Card>
      ) : (
        <Card>
          <div className="text-sm font-semibold">Pourquoi choisir le praticien ?</div>
          <p className="mt-1 text-sm text-muted-foreground">Votre demande arrive directement chez lui, avec votre dossier. Chaque cabinet ne voit que ce qui le concerne.</p>
        </Card>
      )}
      <Card>
        <div className="text-sm font-semibold">Ensuite</div>
        <ol className="mt-2 space-y-2 text-sm text-muted-foreground">
          {["Le cabinet lit votre demande avec votre dossier.", "Il vous répond ou vous propose un créneau dans vos Échanges.", "Vous acceptez le créneau en un clic, il s'ajoute à vos rendez-vous."].map((t, i) => (
            <li key={t} className="flex gap-2">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-primary">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </Card>
      <Notice tone="rose">
        <b>Urgence vitale ?</b> Appelez le 15. La nuit et le week-end : dentiste de garde.
      </Notice>
    </aside>
  );

  const grille = (contenu: React.ReactNode) => (
    <div className="ordi:grid ordi:grid-cols-[minmax(0,1fr)_340px] ordi:items-start ordi:gap-10">
      <div>{contenu}</div>
      {panneau}
    </div>
  );

  return (
    <main className="flex flex-1 flex-col">
      {etape < 3 && (
        <TopBar
          back
          title={titreBarre}
          right={
            etape > 0 ? (
              <button onClick={() => setEtape(etape === 2 ? 1 : 0)} className="text-sm font-medium text-muted-foreground">
                Modifier
              </button>
            ) : undefined
          }
        />
      )}

      {etape === 0 && (
        <Body className="ordi:max-w-none">
          {grille(
            <>
              <h1 className="text-heading-xl ordi:text-3xl">Chez qui, {patient.prenom} ?</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {motif ? `${motif.titre} : choisissez le praticien.` : "Choisissez le praticien à qui écrire ou demander un rendez-vous."}
              </p>
              <div className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mes praticiens</div>
              <div className="mt-2 space-y-2.5">
                {(Object.keys(cabinets) as CabinetId[]).map((id) => {
                  const c = cabinets[id];
                  const relie = state.cabinets.includes(id);
                  return relie ? (
                    <Card key={id} onClick={() => choisirCabinet(id)} className="flex items-center gap-3">
                      <Avatar className="size-10 text-xs">{c.initiales}</Avatar>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold">{c.praticien}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {c.nom === c.praticien ? c.sousTitre.split(" · ")[0] : c.nom} · {c.adresse}
                        </span>
                      </span>
                      <ChevronRight className="size-4 text-slate-400" />
                    </Card>
                  ) : (
                    <Link key={id} href="/cabinet/relier" className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 hover:bg-slate-50">
                      <Avatar className="size-10 text-xs">{c.initiales}</Avatar>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold">{c.praticien}</span>
                        <span className="block truncate text-xs text-muted-foreground">Cabinet pas encore relié à votre espace</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                        <Link2 className="size-3.5" /> Relier
                      </span>
                    </Link>
                  );
                })}
                <Link href="/accueil" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:bg-slate-50">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-primary">
                    <Search className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">Un autre praticien</span>
                    <span className="block text-xs text-muted-foreground">Chercher par nom, spécialité ou soin</span>
                  </span>
                  <ChevronRight className="size-4 text-slate-400" />
                </Link>
              </div>
            </>,
          )}
        </Body>
      )}

      {etape === 1 && cab && (
        <Body className="ordi:max-w-none">
          {grille(
            <>
              <h1 className="text-heading-xl ordi:text-3xl">Qu&apos;est-ce qui vous amène, {patient.prenom} ?</h1>
              <p className="mt-2 text-sm text-muted-foreground">{cab.praticien} vous pose quelques questions pour vous répondre au plus vite.</p>
              <div className="mt-5 space-y-2.5">
                {motifsEcrire.map((m) => (
                  <Card
                    key={m.id}
                    onClick={() => {
                      setMotif(m);
                      setEtape(2);
                    }}
                    className={cn("flex items-center gap-3", m.urgent && "border-rose-poudre-200 bg-rose-poudre-50")}
                  >
                    {m.urgent && (
                      <span className="flex size-9 items-center justify-center rounded-full bg-rose-poudre-500 text-white">
                        <AlertCircle className="size-5" />
                      </span>
                    )}
                    <span className="flex-1">
                      <span className="block text-[15px] font-semibold">{m.titre}</span>
                      <span className="block text-xs text-muted-foreground">{m.detail}</span>
                    </span>
                    <ChevronRight className="size-4 text-slate-400" />
                  </Card>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-muted-foreground">Motifs et questions définis par le cabinet. Ne remplace pas une consultation.</p>
            </>,
          )}
        </Body>
      )}

      {etape === 2 && motif && cab && (
        <>
          <Body className="ordi:max-w-none">
            {grille(
              <>
                <div className="text-xs font-semibold uppercase tracking-wide text-rose-poudre-600">
                  {motif.titre} · {cab.praticien}
                </div>
                <h1 className="text-heading-xl mt-1 ordi:text-3xl">Dites-nous en un peu plus</h1>
                <div className="mt-5 space-y-3">
                  {motif.id === "mal" && (
                    <>
                      <Card>
                        <div className="flex items-center justify-between text-sm font-semibold">
                          Intensité de la douleur <span className="text-rose-poudre-600">{r.intensite} / 10</span>
                        </div>
                        <input type="range" min={0} max={10} value={r.intensite} onChange={(e) => setR({ ...r, intensite: +e.target.value })} className="mt-3 w-full accent-[#172a3a]" />
                      </Card>
                      <Card>
                        <div className="text-sm font-semibold">Depuis quand ?</div>
                        <div className="mt-2 flex gap-2">
                          {["Aujourd'hui", "2-3 jours", "Plus"].map((v) => (
                            <Chip key={v} active={r.depuis === v} onClick={() => setR({ ...r, depuis: v })}>
                              {v}
                            </Chip>
                          ))}
                        </div>
                      </Card>
                      <Card>
                        <div className="text-sm font-semibold">Gonflement ou fièvre ?</div>
                        <div className="mt-2 flex gap-2">
                          {["Oui", "Non"].map((v) => (
                            <Chip key={v} active={r.gonflement === v} onClick={() => setR({ ...r, gonflement: v })}>
                              {v}
                            </Chip>
                          ))}
                        </div>
                      </Card>
                    </>
                  )}
                  {motif.id === "rdv" && (
                    <Card>
                      <div className="text-sm font-semibold">Vos disponibilités</div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {["Matin", "Midi", "Après-midi", "Indifférent"].map((v) => (
                          <Chip key={v} active={r.dispo === v} onClick={() => setR({ ...r, dispo: v })}>
                            {v}
                          </Chip>
                        ))}
                      </div>
                    </Card>
                  )}
                  {(motif.id === "question" || motif.id === "autre") && (
                    <textarea
                      value={r.texte}
                      onChange={(e) => setR({ ...r, texte: e.target.value })}
                      placeholder={`Votre message pour ${cab.praticien}…`}
                      className="h-36 w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-bleu-profond-400 focus:ring-2 focus:ring-bleu-profond-100"
                    />
                  )}
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 p-3 text-sm font-medium text-muted-foreground hover:bg-white">
                    <ImagePlus className="size-4" /> Ajouter une photo (facultatif)
                  </button>
                </div>
                <Footer className="ordi:max-w-none">
                  <Button disabled={!complet} onClick={envoyer}>
                    Envoyer à {cab.praticien}
                  </Button>
                </Footer>
              </>,
            )}
          </Body>
        </>
      )}

      {etape === 3 && cab && (
        <>
          <Body className="pt-14 text-center">
            <SuccessMark />
            <h1 className="text-heading-xl mt-5">C&apos;est envoyé à {cab.praticien}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              L&apos;équipe de {cab.nom} voit votre demande avec votre dossier. Elle vous répond sous 24 h ouvrées dans une conversation dédiée, et vous serez prévenu(e) de sa réponse.
            </p>
            {alerte && (
              <div className="mt-5 rounded-xl border border-rose-poudre-300 bg-rose-poudre-50 p-4 text-left">
                <div className="text-sm font-semibold text-rose-poudre-800">Message du {cab.praticien}</div>
                <p className="mt-1 text-sm text-rose-poudre-800">Gonflement ou fièvre : appelez le cabinet dès maintenant, sans attendre la réponse écrite.</p>
                <Button variant="outline" className="mt-3 h-10 text-sm">
                  <Phone /> Appeler {cab.nom}
                </Button>
              </div>
            )}
            <Card className="mt-5 space-y-1.5 text-left text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Votre demande</div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Praticien</span>
                <b className="text-right">{cab.praticien}</b>
              </div>
              {resume.map((x) => (
                <div key={x.label} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{x.label}</span>
                  <b className="text-right">{x.valeur}</b>
                </div>
              ))}
            </Card>
            <div className="mt-4">
              <Notice tone="rose">
                <b>Urgence vitale ?</b> Appelez le 15. Hors horaires, le 09 •• •• •• ••, dentiste de garde.
              </Notice>
            </div>
          </Body>
          <Footer>
            <Button onClick={() => router.push(envoyeId ? `/echanges?fil=demande-${envoyeId}` : "/echanges")}>
              <Check /> Suivre dans mes échanges
            </Button>
            <Button variant="ghost" href="/soins/administratif">
              Démo : voir la demande côté cabinet
            </Button>
          </Footer>
        </>
      )}
    </main>
  );
}

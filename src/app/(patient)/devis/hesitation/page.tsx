"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, FileText, PhoneCall } from "lucide-react";
import { Avatar, Body, Button, Card, Chip, Footer, Sheet, SuccessMark, Title, Toggle, TopBar } from "@/components/ui";
import { calculImplant, devis, devisImplant, euros, fourchette, motifsHesitation, propositionsImplant, texteFourchette } from "@/lib/data";
import { FIL_DEFAUT } from "@/lib/echanges";
import { maintenant, useDemo } from "@/lib/store";
import { depuisPraticien } from "@/components/retour-devis";

type DevisId = "couronne-36" | "implant-46";

/**
 * « Poser une question » sur un devis = l'écran « J'hésite » du parcours (Miro) :
 * ce qui retient le patient, un mot pour le praticien, être rappelé. La réponse ouvre la
 * conversation du devis dans les Échanges et remonte côté cabinet (Soins > Administratif, Manage > Questions).
 */
export default function HesitationPage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const [devisId, setDevisId] = useState<DevisId>("couronne-36");
  const [suffixe, setSuffixe] = useState("");
  const [motifs, setMotifs] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [rappel, setRappel] = useState(true);
  const [envoye, setEnvoye] = useState<null | "discussion" | "refus">(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const depuis = depuisPraticien(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- lecture unique de l'URL au montage */
    if (q.get("devis") === "implant-46") setDevisId("implant-46");
    if (depuis) setSuffixe(`?depuis=${depuis}`);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const implant = devisId === "implant-46";
  const fil = implant ? "implant-46" : FIL_DEFAUT;
  // Devis déjà signé : on peut encore poser une question, sans toucher à la signature
  const dejaSigne = (implant ? state.devisImplantStatut : state.devisStatut) === "signe";
  const resume = implant
    ? (() => {
        const p = propositionsImplant.find((x) => x.id === state.implantPropositionId) ?? propositionsImplant[0];
        const c = calculImplant(state.mutuelle, p.id);
        return { titre: devisImplant.titre, choix: p.libelle, prix: c.prix, reste: texteFourchette({ min: Math.round(c.reste.min), max: Math.round(c.reste.max), exact: c.reste.exact }), echeance: devisImplant.echeance };
      })()
    : (() => {
        const o = devis.options.find((x) => x.id === state.optionId)!;
        return { titre: devis.titre, choix: o.libelle, prix: o.prix, reste: texteFourchette(fourchette(o, state.mutuelleDeposee, state.mutuelle)), echeance: devis.echeance };
      })();
  const retour = `/devis/${devisId}${suffixe}`;

  const toggle = (m: string) => setMotifs((x) => (x.includes(m) ? x.filter((y) => y !== m) : [...x, m]));

  function envoyer(refus: boolean) {
    const statut = refus ? "refuse" : "en_discussion";
    update((s) => ({
      ...(dejaSigne ? {} : implant ? { devisImplantStatut: statut } : { devisStatut: statut }),
      hesitation: { motifs, note, rappel, devis: devisId },
      messages: [
        ...s.messages,
        {
          id: `h${Date.now()}`,
          fil,
          de: "patient",
          texte: `${refus ? "Je refuse le devis" : dejaSigne ? "Une question sur le devis signé" : "J'hésite sur le devis"} « ${resume.choix} »${motifs.length ? ` · ${motifs.join(", ")}` : ""}${note ? ` · « ${note} »` : ""}${rappel ? " · Je souhaite être rappelée" : ""}`,
          heure: maintenant(),
        },
      ],
    }));
    setEnvoye(refus ? "refus" : "discussion");
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar back={retour} title="Retour au devis" />
      <Body className="ordi:max-w-none">
        <div className="ordi:grid ordi:grid-cols-[minmax(0,1fr)_320px] ordi:items-start ordi:gap-10">
          <div>
            {dejaSigne ? (
              <Title sub="Votre devis est signé. Le Dr Moreau voit votre question avec le devis.">Une question sur votre devis ?</Title>
            ) : (
              <Title sub="Le Dr Moreau verra votre réponse avec le devis. Rien n'est définitif.">Qu&apos;est-ce qui vous retient ?</Title>
            )}

            <Card className="mb-5 flex items-center gap-3 ordi:hidden">
              <FileText className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1 text-sm">
                <div className="truncate font-semibold">{resume.titre}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {resume.choix} · reste {resume.reste}
                </div>
              </div>
            </Card>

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
              className="mt-5 h-28 w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-bleu-profond-400 focus:ring-2 focus:ring-bleu-profond-100"
            />
            <div className="mt-3">
              <Toggle checked={rappel} onChange={setRappel} label="Être rappelé(e)" hint="Le secrétariat vous appelle sous 48 h" />
            </div>
            <div className="mt-6 hidden max-w-sm space-y-2 ordi:block">
              <Button onClick={() => envoyer(false)}>Envoyer au cabinet</Button>
              {!dejaSigne && (
                <Button variant="destructive-link" onClick={() => envoyer(true)}>
                  Je refuse ce devis
                </Button>
              )}
            </div>
          </div>

          <aside className="mt-6 hidden space-y-3 ordi:mt-0 ordi:block">
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Le devis concerné</div>
              <div className="mt-2 font-semibold">{resume.titre}</div>
              <div className="text-sm text-muted-foreground">{resume.choix}</div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Prix</dt>
                  <dd className="font-medium">{euros(resume.prix)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Votre reste</dt>
                  <dd className="font-bold">{resume.reste}</dd>
                </div>
              </dl>
              <div className="mt-3 text-xs text-muted-foreground">{dejaSigne ? "Devis signé" : `À valider avant le ${resume.echeance}`}</div>
            </Card>
            <Card>
              <div className="flex items-center gap-3">
                <Avatar className="size-9 text-xs">OR</Avatar>
                <div className="text-sm">
                  <div className="font-semibold">Dr Moreau</div>
                  <div className="text-xs text-muted-foreground">Oralpes · 12 rue des Alpes, Grenoble</div>
                </div>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Clock className="size-3.5" /> Réponse sous 24 h ouvrées, dans vos échanges
                </li>
                <li className="flex items-center gap-2">
                  <PhoneCall className="size-3.5" /> Ou un appel du secrétariat si vous le demandez
                </li>
              </ul>
            </Card>
          </aside>
        </div>
      </Body>
      <Footer className="ordi:hidden">
        <Button onClick={() => envoyer(false)}>Envoyer au cabinet</Button>
        {!dejaSigne && (
          <Button variant="destructive-link" onClick={() => envoyer(true)}>
            Je refuse ce devis
          </Button>
        )}
      </Footer>

      <Sheet open={envoye !== null} onClose={() => router.push(retour)}>
        <div className="text-center">
          <SuccessMark />
          <div className="text-heading-lg mt-4">{envoye === "refus" ? "Réponse envoyée" : "C'est noté"}</div>
          <p className="mt-2 text-sm text-muted-foreground">
            {envoye === "refus"
              ? "Oralpes a reçu votre refus et son motif. Vous pourrez toujours en reparler avec le cabinet."
              : rappel
                ? "Oralpes a reçu votre message. Le secrétariat vous rappelle sous 48 h."
                : "Oralpes a reçu votre message et vous répond dans vos échanges."}
          </p>
        </div>
        <div className="mt-6 space-y-2">
          <Button onClick={() => router.push(`/echanges?fil=${fil}`)}>Voir dans mes échanges</Button>
          <Button variant="outline" onClick={() => router.push(retour)}>
            Retour au devis
          </Button>
        </div>
      </Sheet>
    </main>
  );
}

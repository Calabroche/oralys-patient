"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, Paperclip, Plus, Search, Send } from "lucide-react";
import { Avatar, Badge, Screen, cn } from "@/components/ui";
import { useVue } from "@/components/vue-patient";
import { cabinets } from "@/lib/data";
import { FIL_DEFAUT, filsDeConversation, nomCabinet, nonLu, type Fil } from "@/lib/echanges";
import { maintenant, useDemo } from "@/lib/store";

/*
 * Échanges : boîte de réception, une conversation par sujet et par cabinet.
 * Même contenu sur téléphone et ordi :
 *  - ordi : liste à gauche, conversation ouverte à droite (comme une messagerie) ;
 *  - téléphone : la liste, puis la conversation en plein écran avec un retour.
 * ?fil=<id> ouvre directement une conversation (ex. après une demande envoyée).
 */

export default function EchangesPage() {
  const { state, update } = useDemo();
  const { vue } = useVue();
  const ordi = vue === "ordi";
  const fils = filsDeConversation(state);
  const [selId, setSelId] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("fil");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'URL au montage
    if (f) setSelId(f);
  }, []);

  // Sur ordi, une conversation est toujours ouverte (la plus récente par défaut)
  const ouvert = fils.find((f) => f.id === selId) ?? (ordi ? fils[0] : null);

  useEffect(() => {
    if (ouvert && !state.filsLus.includes(ouvert.id)) update((s) => ({ filsLus: [...s.filsLus, ouvert.id] }));
  }, [ouvert, state.filsLus, update]);

  const q = recherche.trim().toLowerCase();
  const visibles = fils.filter(
    (f) => !q || f.titre.toLowerCase().includes(q) || nomCabinet(f.cabinet).toLowerCase().includes(q) || f.messages.some((m) => m.texte.toLowerCase().includes(q)),
  );
  const nonLus = fils.filter((f) => nonLu(f, state)).length;

  const liste = (
    <div className="flex min-h-0 flex-col">
      <div className="space-y-3 p-4 ordi:border-b ordi:border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-heading-xl ordi:text-xl">
            Échanges {nonLus > 0 && <span className="ml-1 align-middle text-sm font-semibold text-rose-poudre-600">{nonLus} non lu{nonLus > 1 ? "s" : ""}</span>}
          </h1>
          <Link href="/ecrire" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-white">
            <Plus className="size-4" /> Nouvelle
          </Link>
        </div>
        <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm">
          <Search className="size-4 text-muted-foreground" />
          <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un cabinet, un sujet…" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-400" />
        </label>
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto border-y border-slate-200 bg-white ordi:border-y-0">
        {visibles.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Aucune conversation.</li>}
        {visibles.map((f) => {
          const dernier = f.messages[f.messages.length - 1];
          const nl = nonLu(f, state);
          return (
            <li key={f.id}>
              <button
                onClick={() => setSelId(f.id)}
                className={cn("flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50", ordi && ouvert?.id === f.id && "bg-vert-citron-50 hover:bg-vert-citron-50")}
              >
                <Avatar className="size-10 text-xs">{cabinets[f.cabinet].initiales}</Avatar>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn("min-w-0 flex-1 truncate text-sm", nl ? "font-bold" : "font-semibold")}>{f.titre}</span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{dernier?.heure.split(",")[0]}</span>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{nomCabinet(f.cabinet)}</span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span className={cn("min-w-0 flex-1 truncate text-xs", nl ? "font-medium text-foreground" : "text-muted-foreground")}>
                      {dernier ? `${dernier.de === "patient" ? "Vous : " : ""}${dernier.texte}` : "Pas encore de message"}
                    </span>
                    {nl && <span className="size-2 shrink-0 rounded-full bg-rose-poudre-500" aria-label="Non lu" />}
                    {f.ferme && <Badge tone="slate">Terminée</Badge>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="p-4 text-xs text-muted-foreground">Chaque cabinet relié a ses propres conversations. Réponse sous 24 h ouvrées.</p>
    </div>
  );

  if (ordi)
    return (
      <div className="grid h-dvh min-h-0 grid-cols-[340px_minmax(0,1fr)] bg-white">
        <div className="flex min-h-0 flex-col border-r border-slate-200 bg-slate-50">{liste}</div>
        {ouvert ? <Conversation fil={ouvert} /> : <div />}
      </div>
    );

  return (
    <Screen withNav={!ouvert}>
      {ouvert ? (
        <Conversation fil={ouvert} onRetour={() => setSelId(null)} />
      ) : (
        <>
          {liste}
          {fils.length === 0 && <p className="p-4 text-sm text-muted-foreground">Aucune conversation pour le moment.</p>}
        </>
      )}
    </Screen>
  );
}

function Conversation({ fil, onRetour }: { fil: Fil; onRetour?: () => void }) {
  const { update } = useDemo();
  const [texte, setTexte] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const cab = cabinets[fil.cabinet];

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [fil.id, fil.messages.length]);

  function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!texte.trim()) return;
    update((s) => ({
      messages: [...s.messages, { id: `p${Date.now()}`, fil: fil.id === FIL_DEFAUT ? undefined : fil.id, de: "patient", texte: texte.trim(), heure: maintenant() }],
    }));
    setTexte("");
  }

  function repondre(id: string, statut: "acceptee" | "autre") {
    update((s) => {
      const m = s.messages.find((x) => x.id === id);
      const p = m?.proposition;
      const rdvs =
        statut === "acceptee" && p
          ? [
              {
                id: `rdv${id}`,
                cabinet: fil.cabinet,
                ...(p.rdv ?? { titre: "Consultation", date: "Aujourd'hui", heure: "16:30", praticien: cab.praticien, duree: "20 min" }),
              },
              ...s.rdvs,
            ]
          : s.rdvs;
      return {
        rdvs,
        messages: [
          ...s.messages.map((x) => (x.id === id && x.proposition ? { ...x, proposition: { ...x.proposition, statut } } : x)),
          {
            id: `r${Date.now()}`,
            fil: m?.fil,
            de: "patient" as const,
            texte: statut === "acceptee" ? "J'accepte ce créneau, merci." : "Ce créneau ne m'arrange pas, auriez-vous autre chose ?",
            heure: maintenant(),
          },
        ],
      };
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        {onRetour && (
          <button aria-label="Retour aux conversations" onClick={onRetour} className="-ml-1 flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-primary">
            <ChevronLeft className="size-5" />
          </button>
        )}
        <Avatar className="size-9 text-xs">{cab.initiales}</Avatar>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{fil.titre}</div>
          <div className="truncate text-xs text-muted-foreground">
            {nomCabinet(fil.cabinet)} · <span className="text-vert-citron-700">{fil.ferme ? "conversation terminée" : "répond sous 24 h ouvrées"}</span>
          </div>
        </div>
        {fil.lien && (
          <Link href={fil.lien.href} className="hidden shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-slate-50 sm:inline-flex ordi:inline-flex">
            {fil.lien.label} <ChevronRight className="size-3.5" />
          </Link>
        )}
      </header>

      {fil.lien && (
        <Link href={fil.lien.href} className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-primary ordi:hidden sm:hidden">
          {fil.lien.label} <ChevronRight className="size-3.5" />
        </Link>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 pb-24 ordi:px-8 ordi:pb-4">
        <div className="text-center text-[11px] text-muted-foreground">
          <Badge tone="glacier">{fil.sujet}</Badge>
        </div>
        {fil.messages.map((m) => (
          <div key={m.id} className={cn("animate-fade-in flex flex-col", m.de === "patient" ? "items-end" : "items-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ordi:max-w-[65%]",
                m.de === "patient" ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-slate-200 bg-white shadow-sm",
              )}
            >
              {m.texte}
            </div>
            {m.proposition && (
              <div className="mt-2 w-[85%] rounded-2xl border border-vert-citron-300 bg-vert-citron-50 p-4 ordi:w-[420px]">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-vert-citron-800">
                  <CalendarCheck className="size-3.5" /> {m.proposition.titre}
                </div>
                <div className="text-heading-lg mt-1">{m.proposition.detail.split(" · ")[0]}</div>
                <div className="text-xs text-muted-foreground">{m.proposition.detail.split(" · ").slice(1).join(" · ")}</div>
                {m.proposition.statut === "proposee" ? (
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => repondre(m.id, "acceptee")} className="h-10 flex-1 rounded-lg bg-primary text-sm font-semibold text-white">
                      Accepter
                    </button>
                    <button onClick={() => repondre(m.id, "autre")} className="h-10 flex-1 rounded-lg border border-slate-200 bg-white text-sm font-semibold">
                      Autre créneau
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 text-sm font-semibold">{m.proposition.statut === "acceptee" ? "✓ Rendez-vous confirmé" : "Autre créneau demandé"}</div>
                )}
              </div>
            )}
            <span className="mt-1 text-[10px] text-slate-400">{m.heure}</span>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      {fil.ferme ? (
        <div className="border-t border-slate-200 bg-white p-4 text-center text-xs text-muted-foreground">
          Conversation terminée.{" "}
          <Link href="/ecrire" className="font-semibold text-primary">
            Écrire une nouvelle demande
          </Link>
        </div>
      ) : (
        <form
          onSubmit={envoyer}
          className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[440px] -translate-x-1/2 items-center gap-2 border-t border-slate-200 bg-white px-4 py-3 pb-safe ordi:sticky ordi:left-auto ordi:max-w-none ordi:translate-x-0 ordi:px-8"
        >
          <div className="flex h-11 flex-1 items-center rounded-full border border-slate-200 bg-white px-4 shadow-sm">
            <input value={texte} onChange={(e) => setTexte(e.target.value)} placeholder={`Écrire à ${cab.praticien}…`} className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
            <Paperclip className="size-4 text-slate-400" />
          </div>
          <button aria-label="Envoyer" className="flex size-11 items-center justify-center rounded-full bg-primary text-vert-citron-200">
            <Send className="size-4" />
          </button>
        </form>
      )}
    </div>
  );
}

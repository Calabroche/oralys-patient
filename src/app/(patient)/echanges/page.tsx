"use client";

import { useEffect, useRef, useState } from "react";
import { Paperclip, Send, CalendarCheck } from "lucide-react";
import { Screen, TopBar, cn } from "@/components/ui";
import { maintenant, useDemo } from "@/lib/store";

export default function EchangesPage() {
  const { state, update } = useDemo();
  const [texte, setTexte] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [state.messages.length]);

  function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!texte.trim()) return;
    update((s) => ({
      messages: [
        ...s.messages,
        {
          id: `p${Date.now()}`,
          de: "patient",
          texte: texte.trim(),
          heure: maintenant(),
        },
      ],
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
                cabinet: "oralpes" as const,
                ...(p.rdv ?? {
                  titre: "Consultation",
                  date: "Aujourd'hui",
                  heure: "16:30",
                  praticien: "Dr Moreau",
                  duree: "20 min",
                }),
              },
              ...s.rdvs,
            ]
          : s.rdvs;
      return {
        rdvs,
        messages: [
          ...s.messages.map((x) =>
            x.id === id && x.proposition
              ? { ...x, proposition: { ...x.proposition, statut } }
              : x,
          ),
          {
            id: `r${Date.now()}`,
            de: "patient" as const,
            texte:
              statut === "acceptee"
                ? "J'accepte ce créneau, merci."
                : "Ce créneau ne m'arrange pas, auriez-vous autre chose ?",
            heure: maintenant(),
          },
        ],
      };
    });
  }

  return (
    <Screen withNav>
      <TopBar
        back="/accueil"
        title="Oralpes"
        right={
          <span className="text-xs font-medium text-vert-citron-700">
            ● Répond sous 24 h ouvrées
          </span>
        }
      />
      <div className="flex-1 space-y-3 px-4 pb-24 pt-4 ordi:w-full ordi:max-w-3xl ordi:px-0 ordi:pb-4">
        {state.messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "animate-fade-in flex flex-col",
              m.de === "patient" ? "items-end" : "items-start",
            )}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-2xl p-3 ordi:max-w-[65%] text-sm leading-relaxed",
                m.de === "patient"
                  ? "rounded-br-sm bg-primary text-white"
                  : "rounded-bl-sm border border-slate-200 bg-white shadow-sm",
              )}
            >
              {m.texte}
            </div>
            {m.proposition && (
              <div className="mt-2 w-[85%] ordi:w-[420px] rounded-2xl border border-vert-citron-300 bg-vert-citron-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-vert-citron-800">
                  <CalendarCheck className="size-3.5" /> {m.proposition.titre}
                </div>
                <div className="text-heading-lg mt-1">
                  {m.proposition.detail.split(" · ")[0]}
                </div>
                <div className="text-xs text-muted-foreground">
                  {m.proposition.detail.split(" · ").slice(1).join(" · ")}
                </div>
                {m.proposition.statut === "proposee" ? (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => repondre(m.id, "acceptee")}
                      className="h-10 flex-1 rounded-lg bg-primary text-sm font-semibold text-white"
                    >
                      Accepter
                    </button>
                    <button
                      onClick={() => repondre(m.id, "autre")}
                      className="h-10 flex-1 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                    >
                      Autre créneau
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 text-sm font-semibold">
                    {m.proposition.statut === "acceptee"
                      ? "✓ Rendez-vous confirmé"
                      : "Autre créneau demandé"}
                  </div>
                )}
              </div>
            )}
            <span className="mt-1 text-[10px] text-slate-400">{m.heure}</span>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form
        onSubmit={envoyer}
        className="fixed bottom-[68px] left-1/2 z-20 flex w-full max-w-[440px] -translate-x-1/2 items-center gap-2 bg-slate-50 px-4 py-2 ordi:sticky ordi:bottom-0 ordi:left-auto ordi:max-w-3xl ordi:translate-x-0 ordi:px-0 ordi:py-4"
      >
        <div className="flex h-11 flex-1 items-center rounded-full border border-slate-200 bg-white px-4 shadow-sm">
          <input
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Écrire un message…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <Paperclip className="size-4 text-slate-400" />
        </div>
        <button
          aria-label="Envoyer"
          className="flex size-11 items-center justify-center rounded-full bg-primary text-vert-citron-200"
        >
          <Send className="size-4" />
        </button>
      </form>
    </Screen>
  );
}

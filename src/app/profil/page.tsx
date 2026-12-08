"use client";

import { useRouter } from "next/navigation";
import { Bell, ChevronRight, KeyRound, LogOut, ShieldCheck, Users } from "lucide-react";
import { Avatar, Body, Card, Notice, TopBar } from "@/components/ui";
import { patient } from "@/lib/data";
import { useDemo } from "@/lib/store";

export default function ProfilPage() {
  const router = useRouter();
  const { update } = useDemo();
  const lignes = [
    { icon: Users, label: "Proches et aidants", detail: "Léo, mon fils" },
    { icon: Bell, label: "Notifications", detail: "SMS et e-mail" },
    { icon: KeyRound, label: "Connexion et sécurité", detail: "Mot de passe, Face ID" },
  ];
  return (
    <main className="flex flex-1 flex-col">
      <TopBar back="/accueil" title="Mon profil" />
      <Body>
        <div className="flex items-center gap-4">
          <Avatar className="size-14 text-lg">{patient.initiales}</Avatar>
          <div>
            <div className="text-heading-lg">
              {patient.prenom} {patient.nom}
            </div>
            <div className="text-sm text-muted-foreground">{patient.email}</div>
          </div>
        </div>
        <div className="mt-5">
          <Notice tone="citron" icon={<ShieldCheck />}>
            Identité vérifiée par Oralpes (INS). Chaque cabinet ne voit que son propre dossier.
          </Notice>
        </div>
        <div className="mt-5 space-y-2.5">
          {lignes.map(({ icon: Icon, label, detail }) => (
            <Card key={label} className="flex items-center gap-3">
              <Icon className="size-5 text-muted-foreground" />
              <span className="flex-1">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{detail}</span>
              </span>
              <ChevronRight className="size-4 text-slate-400" />
            </Card>
          ))}
        </div>
        <button
          onClick={() => {
            update({ active: false });
            router.push("/connexion");
          }}
          className="mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold text-red-600"
        >
          <LogOut className="size-4" /> Se déconnecter
        </button>
        <button onClick={() => router.push("/")} className="mt-3 self-start text-sm font-medium text-muted-foreground">
          Revenir au choix des parcours (démo)
        </button>
      </Body>
    </main>
  );
}

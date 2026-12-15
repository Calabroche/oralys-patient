import Link from "next/link";
import { ChevronDown, Facebook, Globe, Instagram, Linkedin, ShieldCheck, Smartphone, Youtube } from "lucide-react";
import { Logo } from "@/components/ui";

/*
 * Pied de page du site Oralys Patient (vue ordinateur).
 * Même structure qu'un pied de page de site de santé grand public : logo et copyright,
 * applis mobiles, colonnes de liens, pays et langue, réseaux, mentions légales.
 */

const colonnes: { titre: string; liens: { label: string; href?: string }[] }[] = [
  {
    titre: "Oralys",
    liens: [
      { label: "À propos de nous" },
      { label: "Sécurité de vos données" },
      { label: "Hébergement certifié HDS" },
      { label: "Carrières" },
      { label: "Presse" },
      { label: "Besoin d'aide ?" },
      { label: "Signaler un message frauduleux" },
    ],
  },
  {
    titre: "Mon espace patient",
    liens: [
      { label: "Accueil", href: "/accueil" },
      { label: "Mes devis", href: "/devis" },
      { label: "Mes rendez-vous", href: "/rdv" },
      { label: "Mon traitement", href: "/traitement" },
      { label: "Mes remboursements", href: "/profil#mutuelle" },
      { label: "Échanges avec mon cabinet", href: "/echanges" },
      { label: "Mes proches", href: "/profil" },
    ],
  },
  {
    titre: "Comprendre mes soins",
    liens: [
      { label: "La couronne dentaire" },
      { label: "L'implant dentaire" },
      { label: "L'extraction" },
      { label: "La dévitalisation" },
      { label: "Le détartrage" },
      { label: "Le 100 % Santé dentaire" },
      { label: "Lire un devis et son reste à charge" },
    ],
  },
  {
    titre: "Pour les cabinets dentaires",
    liens: [
      { label: "Oralys Soins, logiciel de cabinet" },
      { label: "Oralys Team, gestion d'équipe" },
      { label: "Oralink, réseau de correspondants" },
      { label: "Devenir cabinet partenaire" },
      { label: "Demander une démo" },
    ],
  },
];

const legal = ["Mentions légales", "Conditions d'utilisation", "Politique de confidentialité", "Gestion des cookies", "Accessibilité : partiellement conforme"];

export function FooterSite() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto w-full max-w-[1180px] px-10 py-12">
        {/* Logo, copyright, applis */}
        <div className="flex items-center gap-6">
          <Logo />
          <span className="text-sm text-muted-foreground">Copyright © 2026 Oralys, tous droits réservés.</span>
          <span className="flex-1" />
          {[
            ["Télécharger dans", "l'App Store"],
            ["Disponible sur", "Google Play"],
          ].map(([petit, grand]) => (
            <a key={grand} href="#" className="flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-white hover:bg-primary/90">
              <Smartphone className="size-4" />
              <span className="leading-tight">
                <span className="block text-[9px] uppercase tracking-wide text-bleu-profond-200">{petit}</span>
                <span className="block text-sm font-semibold">{grand}</span>
              </span>
            </a>
          ))}
        </div>

        {/* Colonnes de liens */}
        <h2 className="mt-12 font-heading text-xl font-semibold">Aide et information</h2>
        <div className="mt-4 grid grid-cols-4 gap-8">
          {colonnes.map((c) => (
            <div key={c.titre}>
              <h3 className="text-sm font-semibold text-bleu-profond-500">{c.titre}</h3>
              <ul className="mt-3 space-y-2">
                {c.liens.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href ?? "#"} className="text-sm text-primary/80 hover:text-primary hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Pays, langue, réseaux */}
        <div className="mt-12 flex items-center gap-8 text-sm">
          <span className="inline-flex items-center gap-2">
            <b>Pays :</b>
            <span aria-hidden className="flex h-3 overflow-hidden rounded-[2px]">
              <i className="w-1.5 bg-[#0055A4]" />
              <i className="w-1.5 bg-white ring-1 ring-inset ring-slate-200" />
              <i className="w-1.5 bg-[#EF4135]" />
            </span>
            France <ChevronDown className="size-4 text-muted-foreground" />
          </span>
          <span className="inline-flex items-center gap-2">
            <Globe className="size-4 text-muted-foreground" />
            <b>Langue :</b> Français <ChevronDown className="size-4 text-muted-foreground" />
          </span>
          <span className="flex-1" />
          {[
            [Linkedin, "LinkedIn"],
            [Instagram, "Instagram"],
            [Facebook, "Facebook"],
            [Youtube, "YouTube"],
          ].map(([Icon, nom]) => {
            const I = Icon as typeof Linkedin;
            return (
              <a key={nom as string} href="#" aria-label={nom as string} className="flex size-9 items-center justify-center rounded-lg bg-primary text-vert-citron-200 hover:bg-primary/90">
                <I className="size-4" />
              </a>
            );
          })}
        </div>

        {/* Confiance et mentions légales */}
        <div className="mt-10 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-xs text-muted-foreground">
          <ShieldCheck className="size-5 shrink-0 text-primary" />
          Vos données de santé sont hébergées en France chez un hébergeur certifié HDS. Seul votre cabinet voit votre dossier.
        </div>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
          {legal.map((l) => (
            <a key={l} href="#" className="hover:text-primary hover:underline">
              {l}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

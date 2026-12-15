"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  ChevronLeft,
  Home,
  FileText,
  Stethoscope,
  MessageSquare,
  Check,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const cn = clsx;

/* ---------- Boutons (variantes du Button d'Oralys Soins, en taille mobile) ---------- */

type BtnVariant =
  "primary" | "accent" | "outline" | "secondary" | "ghost" | "destructive-link";

const btnBase =
  "inline-flex w-full items-center justify-center gap-2 rounded-lg text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bleu-profond-300 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0";

const btnVariants: Record<BtnVariant, string> = {
  primary: "h-12 bg-primary text-white shadow-sm hover:bg-primary/90",
  accent:
    "h-12 bg-vert-citron-200 text-primary shadow-sm hover:bg-vert-citron-300",
  outline:
    "h-12 border border-slate-200 bg-white text-primary shadow-sm hover:bg-slate-50",
  secondary: "h-12 bg-slate-100 text-primary hover:bg-slate-200",
  ghost: "h-11 text-primary hover:bg-slate-100",
  "destructive-link": "h-10 text-sm text-red-600 hover:underline",
};

export function Button({
  variant = "primary",
  href,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  href?: string;
}) {
  const cls = cn(btnBase, btnVariants[variant], className);
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

/* ---------- Mise en page d'un écran ---------- */

export function Screen({
  children,
  className,
  withNav = false,
}: {
  children: React.ReactNode;
  className?: string;
  withNav?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-1 flex-col",
        withNav && "pb-24 ordi:pb-6",
        className,
      )}
    >
      {children}
      {withNav && <BottomNav />}
    </div>
  );
}

export function TopBar({
  back,
  title,
  right,
}: {
  back?: string | true;
  title?: string;
  right?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200/70 bg-slate-50/90 px-4 backdrop-blur ordi:static ordi:h-auto ordi:border-0 ordi:bg-transparent ordi:px-0 ordi:pt-8 ordi:backdrop-blur-none">
      {back && (
        <button
          aria-label="Retour"
          onClick={() => (back === true ? router.back() : router.push(back))}
          className="-ml-1 flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-primary shadow-sm hover:bg-slate-50"
        >
          <ChevronLeft className="size-5" />
        </button>
      )}
      <div className="min-w-0 flex-1 truncate text-[15px] font-semibold ordi:font-heading ordi:text-sm ordi:font-medium ordi:text-muted-foreground">
        {title}
      </div>
      {right}
    </header>
  );
}

export function Logo({ className }: { className?: string }) {
  // Logo officiel d'Oralys (même fichier que Soins), hauteur h-7 comme dans l'en-tête de Soins.
  return (
    <Image
      src="/images/oralys-logo-text.png"
      alt="Oralys"
      width={102}
      height={28}
      className={cn(
        "h-7 w-auto shrink-0 self-start object-contain object-left",
        className,
      )}
      priority
    />
  );
}

export function Body({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col px-4 pt-5 ordi:w-full ordi:max-w-2xl ordi:flex-none ordi:px-0 ordi:pt-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Footer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 mt-auto space-y-2 bg-gradient-to-t from-slate-50 via-slate-50 to-slate-50/0 px-4 pt-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] ordi:static ordi:mt-8 ordi:flex ordi:w-full ordi:max-w-2xl ordi:flex-row-reverse ordi:justify-start ordi:gap-3 ordi:space-y-0 ordi:bg-none ordi:px-0 ordi:pb-0 ordi:pt-0 ordi:[&>*]:w-auto ordi:[&>*]:px-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Title({
  children,
  sub,
  eyebrow,
}: {
  children: React.ReactNode;
  sub?: React.ReactNode;
  eyebrow?: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      {eyebrow && (
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {eyebrow}
        </div>
      )}
      <h1 className="text-heading-xl ordi:text-3xl">{children}</h1>
      {sub && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {sub}
        </p>
      )}
    </div>
  );
}

export function SectionLabel({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between">
      <h2 className="text-heading-md">{children}</h2>
      {action}
    </div>
  );
}

/* ---------- Cartes, badges, puces ---------- */

export function Card({
  children,
  className,
  href,
  onClick,
  selected,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  href?: string;
  onClick?: () => void;
  selected?: boolean;
}) {
  const cls = cn(
    "block w-full rounded-xl border bg-white p-4 text-left shadow-sm transition-colors",
    selected ? "border-primary ring-1 ring-primary" : "border-slate-200",
    (href || onClick) && "hover:border-slate-300",
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
      </button>
    );
  return (
    <div id={id} className={cls}>
      {children}
    </div>
  );
}

type Tone =
  "citron" | "glacier" | "rose" | "mauve" | "slate" | "primary" | "oralink";
const tones: Record<Tone, string> = {
  citron: "bg-vert-citron-100 text-vert-citron-800",
  glacier: "bg-bleu-glacier-100 text-bleu-glacier-800",
  rose: "bg-rose-poudre-100 text-rose-poudre-800",
  mauve: "bg-mauve-100 text-mauve-700",
  slate: "bg-slate-100 text-slate-600",
  primary: "bg-primary text-white",
  oralink: "bg-oralink-100 text-oralink-700",
};

export function Badge({
  tone = "slate",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Chip({
  active,
  children,
  onClick,
  dashed,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  dashed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-white"
          : dashed
            ? "border-dashed border-slate-300 text-muted-foreground hover:bg-white"
            : "border-slate-200 bg-white text-primary hover:bg-slate-50",
      )}
    >
      {children}
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm"
    >
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && (
          <span className="block text-xs text-muted-foreground">{hint}</span>
        )}
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-slate-200",
        )}
      >
        <span
          className={cn(
            "absolute top-1 size-4 rounded-full bg-white transition-all",
            checked ? "left-6 bg-vert-citron-200" : "left-1",
          )}
        />
      </span>
    </button>
  );
}

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 text-left text-sm leading-relaxed"
    >
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border transition-colors",
          checked
            ? "border-primary bg-primary text-vert-citron-200"
            : "border-slate-300 bg-white",
        )}
      >
        {checked && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span>{children}</span>
    </button>
  );
}

export function Notice({
  tone = "slate",
  icon,
  children,
}: {
  tone?: Tone;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-lg p-3 text-[13px] leading-relaxed",
        tones[tone],
      )}
    >
      {icon && <span className="mt-0.5 shrink-0 [&_svg]:size-4">{icon}</span>}
      <div>{children}</div>
    </div>
  );
}

export function Steps({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              i < current ? "bg-primary" : "bg-slate-200",
            )}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-muted-foreground">
        {current}/{total}
      </span>
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
      )}
    </label>
  );
}

export const inputCls =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-[15px] shadow-sm outline-none placeholder:text-slate-400 focus:border-bleu-profond-400 focus:ring-2 focus:ring-bleu-profond-100";

export function Avatar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-bleu-profond-100 text-sm font-semibold text-primary",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SuccessMark() {
  return (
    <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-vert-citron-200 text-primary">
      <Check className="size-8" strokeWidth={2.5} />
    </div>
  );
}

/* ---------- Code à 6 chiffres (SMS) ---------- */

export function OtpInput({
  onComplete,
  autoFill,
}: {
  onComplete: (code: string) => void;
  autoFill?: string;
}) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  function set(i: number, v: string) {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      const next = clean.slice(0, 6).split("");
      const filled = [...next, ...Array(6 - next.length).fill("")];
      setDigits(filled);
      if (next.length === 6) onComplete(next.join(""));
      refs.current[Math.min(next.length, 5)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) onComplete(next.join(""));
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Chiffre ${i + 1}`}
            value={d}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !d && i > 0)
                refs.current[i - 1]?.focus();
            }}
            className={cn(
              "h-14 w-full min-w-0 rounded-lg border bg-white text-center text-2xl font-semibold shadow-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-bleu-profond-100",
              d ? "border-primary" : "border-slate-200",
            )}
          />
        ))}
      </div>
      {autoFill && (
        <button
          type="button"
          onClick={() => set(0, autoFill)}
          className="text-sm font-medium text-bleu-profond-600 hover:underline"
        >
          Démo : remplir le code reçu par SMS
        </button>
      )}
    </div>
  );
}

/* ---------- Feuille du bas ---------- */

export function Sheet({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center ordi:items-center">
      <button
        aria-label="Fermer"
        className="absolute inset-0 bg-primary/40"
        onClick={onClose}
      />
      <div className="animate-sheet-up relative w-full max-w-[440px] rounded-t-3xl bg-white px-5 pb-8 pt-3 shadow-floating ordi:max-w-lg ordi:rounded-2xl ordi:p-6">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200 ordi:hidden" />
        {title && <div className="text-heading-lg mb-4">{title}</div>}
        {children}
      </div>
    </div>
  );
}

/* ---------- Barre d'onglets ---------- */

const tabs = [
  { href: "/accueil", label: "Accueil", icon: Home },
  { href: "/cabinet/oralpes", label: "Mon dentiste", icon: Stethoscope },
  { href: "/devis", label: "Devis", icon: FileText },
  { href: "/echanges", label: "Échanges", icon: MessageSquare },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[440px] -translate-x-1/2 border-t border-slate-200 bg-white/95 backdrop-blur pb-safe ordi:hidden">
      <div className="grid grid-cols-4">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium"
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  active ? "bg-vert-citron-200 text-primary" : "text-slate-400",
                )}
              >
                <Icon className="size-[18px]" />
              </span>
              <span className={active ? "text-primary" : "text-slate-500"}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

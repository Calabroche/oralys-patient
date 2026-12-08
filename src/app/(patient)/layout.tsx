export default function PatientLayout({ children }: { children: React.ReactNode }) {
  // Cadre mobile : plein écran sur téléphone, colonne centrée sur ordinateur.
  return <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-slate-50 sm:shadow-floating">{children}</div>;
}

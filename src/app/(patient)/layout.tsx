import { PatientFrame } from "@/components/vue-patient";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Vue téléphone (cadre 440 px) ou vue ordinateur (barre latérale), au choix avec le bouton en bas à droite.
  return <PatientFrame>{children}</PatientFrame>;
}

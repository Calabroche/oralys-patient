import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { DemoProvider } from "@/lib/store";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Oralys Patient",
  description: "Voir, comprendre et agir sur mes soins dentaires, directement relié au logiciel de mon dentiste.",
  icons: { icon: "/images/oralys-logo.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f8fafc",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${inter.variable} h-full`}>
      <body className="min-h-full" suppressHydrationWarning>
        <DemoProvider>
          {/* Cadre mobile : plein écran sur téléphone, colonne centrée sur ordinateur. */}
          <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-slate-50 sm:shadow-floating">
            {children}
          </div>
        </DemoProvider>
      </body>
    </html>
  );
}

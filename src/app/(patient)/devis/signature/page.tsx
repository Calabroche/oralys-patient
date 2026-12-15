"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eraser } from "lucide-react";
import {
  Body,
  Button,
  Checkbox,
  Footer,
  OtpInput,
  Sheet,
  Steps,
  TopBar,
} from "@/components/ui";
import { devis, euros, patient } from "@/lib/data";
import { acompteDemande, maintenant, useDemo } from "@/lib/store";

function SignaturePad({ onChange }: { onChange: (signed: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const c = ref.current!;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio;
    c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#172a3a";
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div className="relative">
      <canvas
        ref={ref}
        className="h-40 w-full touch-none rounded-xl border border-dashed border-slate-300 bg-white"
        onPointerDown={(e) => {
          drawing.current = true;
          ref.current!.setPointerCapture(e.pointerId);
          const ctx = ref.current!.getContext("2d")!;
          ctx.beginPath();
          ctx.moveTo(...pos(e));
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = ref.current!.getContext("2d")!;
          ctx.lineTo(...pos(e));
          ctx.stroke();
          if (empty) {
            setEmpty(false);
            onChange(true);
          }
        }}
        onPointerUp={() => (drawing.current = false)}
      />
      <span className="pointer-events-none absolute bottom-3 left-4 text-[11px] text-slate-400">
        {empty
          ? "Signez ici avec le doigt"
          : `Signé · ${patient.prenom} ${patient.nom}`}
      </span>
      {!empty && (
        <button
          onClick={() => {
            const c = ref.current!;
            c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
            setEmpty(true);
            onChange(false);
          }}
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-muted-foreground"
        >
          <Eraser className="size-3" /> Effacer
        </button>
      )}
    </div>
  );
}

export default function SignaturePage() {
  const router = useRouter();
  const { state, update } = useDemo();
  const o = devis.options.find((x) => x.id === state.optionId)!;
  const [c1, setC1] = useState(false);
  const [c2, setC2] = useState(false);
  const [signed, setSigned] = useState(false);
  const [otp, setOtp] = useState(false);

  function signer() {
    update((s) => ({
      devisStatut: "signe",
      messages: [
        ...s.messages,
        {
          id: `s${Date.now()}`,
          de: "patient",
          texte: `Devis signé : ${o.libelle} (${euros(o.prix)})`,
          heure: maintenant(),
        },
      ],
    }));
    router.push("/devis/confirmation");
  }

  return (
    <main className="flex flex-1 flex-col">
      <TopBar
        back="/devis/reste-a-charge"
        right={
          <div className="w-28">
            <Steps current={1} total={acompteDemande(state) > 0 ? 3 : 2} />
          </div>
        }
      />
      <Body>
        <h1 className="text-heading-xl">Signer votre devis</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {o.libelle}, dent 36 · {euros(o.prix)}
        </p>
        <div className="mt-5 space-y-3">
          <Checkbox checked={c1} onChange={setC1}>
            J&apos;ai reçu les explications et les alternatives possibles.
          </Checkbox>
          <Checkbox checked={c2} onChange={setC2}>
            Je donne mon consentement éclairé aux actes de ce devis.
          </Checkbox>
        </div>
        <div className="mt-5">
          <SignaturePad onChange={setSigned} />
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
          <Lock className="mt-0.5 size-3.5 shrink-0" /> Signature électronique
          eIDAS. Copie signée archivée et envoyée par mail.
        </p>
      </Body>
      <Footer>
        <Button disabled={!(c1 && c2 && signed)} onClick={() => setOtp(true)}>
          Signer avec le code SMS
        </Button>
      </Footer>

      <Sheet
        open={otp}
        onClose={() => setOtp(false)}
        title="Confirmez votre signature"
      >
        <p className="-mt-2 mb-5 text-sm text-muted-foreground">
          Code envoyé au {patient.telephoneMasque}.
        </p>
        <OtpInput
          onComplete={() => setTimeout(signer, 300)}
          autoFill="203614"
        />
      </Sheet>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";

// Contagem regressiva até o sorteio (dias, horas, min, seg). Some sozinha quando chega a hora.
const dois = (n: number) => String(Math.max(0, n)).padStart(2, "0");

export function Contagem({ ate, rotulo }: { ate: string; rotulo: string }) {
  const alvo = new Date(ate).getTime();
  const [agora, setAgora] = useState<number | null>(null);

  useEffect(() => {
    const tic = () => setAgora(Date.now());
    tic();
    const id = setInterval(tic, 1000);
    return () => clearInterval(id);
  }, []);

  const falta = agora === null ? null : alvo - agora;
  if (falta !== null && falta <= 0) return null;
  const s = falta === null ? 0 : Math.floor(falta / 1000);
  const partes = [
    [Math.floor(s / 86400), "dias"],
    [Math.floor((s % 86400) / 3600), "horas"],
    [Math.floor((s % 3600) / 60), "min"],
    [s % 60, "seg"],
  ] as const;

  return (
    <div className="rk-conta" role="timer" aria-label={rotulo}>
      <span className="rk-conta__rot">{rotulo}</span>
      <div className="rk-conta__nums">
        {partes.map(([n, nome]) => (
          <span key={nome} className="rk-conta__n">
            <b suppressHydrationWarning>{agora === null ? "--" : dois(n)}</b>
            <small>{nome}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

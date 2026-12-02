"use client";

import { Children, useState } from "react";

// Leque de 3 posts. No PC ele abre com o mouse (CSS). No celular (sem mouse),
// tocar num post de trás traz ele pra frente e o da frente vai pro lugar dele.
const POS = ["hubposts__frente", "hubposts__tras", "hubposts__dir"];

export function Leque({ children, className = "", label }: { children: React.ReactNode; className?: string; label: string }) {
  const itens = Children.toArray(children);
  // ordem[posição] = qual post está nela
  const [ordem, setOrdem] = useState(() => itens.map((_, i) => i));

  const tocar = (p: number) => {
    if (p === 0 || !window.matchMedia("(hover: none)").matches) return;
    const n = [...ordem];
    [n[0], n[p]] = [n[p], n[0]];
    setOrdem(n);
  };

  return (
    <div className={`hubposts ${className}`} aria-label={label}>
      {itens.map((it, i) => {
        const p = ordem.indexOf(i);
        return (
          <div key={i} className={POS[p]} onClick={() => tocar(p)}>
            {it}
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { useState } from "react";

/** Compartilhar a promoção: menu do celular quando tem; senão copia o link. */
export function Compartilhar({ titulo, caminho, className, rotulo }: { titulo: string; caminho: string; className?: string; rotulo?: string }) {
  const [copiado, setCopiado] = useState(false);
  const enviar = async () => {
    const url = `${location.origin}${caminho}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: titulo, text: `${titulo} · achado na ACHOU`, url });
        return;
      }
    } catch {
      return; // a pessoa fechou o menu
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {}
  };
  return (
    <button type="button" className={className} onClick={enviar} aria-label={rotulo ? undefined : "Compartilhar promoção"}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
      </svg>
      {rotulo && <span>{copiado ? "Link copiado!" : rotulo}</span>}
      {!rotulo && copiado && <span className="pz-copiado">Copiado!</span>}
    </button>
  );
}

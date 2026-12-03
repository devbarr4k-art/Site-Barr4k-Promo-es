"use client";

import { useEffect, useRef, useState } from "react";
import { rastrear } from "@/lib/rastrear";
import { TelegramIcon, WhatsIcon } from "./Icons";
import { LINKS } from "@/lib/config";

// Entrar do topo: abre um menu com o grupo principal no WhatsApp e no Telegram.
export function EntrarMenu({ origem, icon }: { origem: string; icon: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  const ir = (canal: "whatsapp" | "telegram") => {
    rastrear("clique", { c: canal, o: origem });
    rastrear("grupo", { c: canal, o: origem });
    setAberto(false);
  };

  return (
    <div className="entrar" ref={raiz}>
      <button type="button" className="btn btn--lime btn--sm" aria-expanded={aberto} aria-haspopup="menu" onClick={() => setAberto((v) => !v)}>
        <span className="btn__fill" aria-hidden="true" />
        <span className="btn__ico" aria-hidden="true">
          <span className="btn__ico-a">{icon}</span>
          <span className="btn__ico-b">{icon}</span>
        </span>
        <span className="btn__label">
          <span>Entrar</span>
          <span aria-hidden="true">Entrar</span>
        </span>
      </button>
      {aberto && (
        <div className="entrar__menu" role="menu">
          <p className="entrar__tit">Grupo principal da ACHOU</p>
          <a role="menuitem" className="entrar__op entrar__op--wa" href={LINKS.whatsapp} target="_blank" rel="noopener" onClick={() => ir("whatsapp")}>
            <WhatsIcon size={18} /> WhatsApp <span aria-hidden="true">↗</span>
          </a>
          <a role="menuitem" className="entrar__op entrar__op--tg" href={LINKS.telegram} target="_blank" rel="noopener" onClick={() => ir("telegram")}>
            <TelegramIcon size={18} /> Telegram <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </div>
  );
}

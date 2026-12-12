"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Menu hambúrguer da navbar, só no celular (até 700px, onde os links da barra somem):
// abre um painel embaixo da pílula com todos os links e o botão de entrar no final.
export function MenuMobile({ children, cta }: { children: ReactNode; cta: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Element;
      // o formulário de cadastro (LeadGate) abre por cima: clicar nele não fecha o menu
      if (!raiz.current?.contains(alvo) && !alvo.closest?.("dialog, [role=dialog]")) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    const largo = () => window.innerWidth > 700 && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    window.addEventListener("resize", largo);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
      window.removeEventListener("resize", largo);
    };
  }, [aberto]);

  return (
    <div className="navm" ref={raiz}>
      <button
        type="button"
        className={`navm__btn ${aberto ? "is-on" : ""}`}
        aria-expanded={aberto}
        aria-controls="navm-painel"
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        onClick={() => setAberto((v) => !v)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <div
        id="navm-painel"
        className={`navm__painel ${aberto ? "is-on" : ""}`}
        hidden={!aberto}
        // tocou num link da lista: fecha (âncoras da mesma página não trocam de rota)
        onClick={(e) => (e.target as Element).closest(".navm__links a") && setAberto(false)}
      >
        <nav className="navm__links" aria-label="Menu">
          {children}
        </nav>
        <div className="navm__cta">{cta}</div>
      </div>
    </div>
  );
}

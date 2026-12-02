"use client";

import { useEffect, useRef, useState } from "react";
import { entrar } from "./LeadGate";
import { TelegramIcon, WhatsIcon } from "./Icons";

// Botão 2 em 1: um botão só ("Entrar no grupo") que abre um popup pra pessoa escolher
// WhatsApp ou Telegram. Depois segue o fluxo normal (cadastro → link do canal escolhido).
export function EntrarDuplo({ origem }: { origem: string }) {
  const [aberto, setAberto] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  const escolher = (canal: "telegram" | "whatsapp") => {
    setAberto(false);
    entrar(canal, origem);
  };

  return (
    <div className="ctas">
      <button type="button" className="btn btn--lime btn--lg btn--duo" onClick={() => setAberto(true)}>
        <span className="btn__fill" aria-hidden="true" />
        <span className="btn__ico btn__ico--duo" aria-hidden="true">
          <TelegramIcon size={16} />
          <WhatsIcon size={16} />
        </span>
        <span className="btn__label">
          <span>Entrar no grupo</span>
          <span aria-hidden="true">Entrar no grupo</span>
        </span>
      </button>

      <dialog
        ref={dialog}
        className="duo"
        onClose={() => setAberto(false)}
        onClick={(e) => e.target === dialog.current && setAberto(false)}
        aria-labelledby="duo-titulo"
      >
        <div className="duo__box">
          <button type="button" className="duo__x" aria-label="Fechar" onClick={() => setAberto(false)}>
            ×
          </button>
          <h2 id="duo-titulo">Onde você quer receber as ofertas?</h2>
          <p>Escolha o app. As ofertas são as mesmas nos dois.</p>
          <div className="duo__opcoes">
            <button type="button" className="duo__op duo__op--whats" onClick={() => escolher("whatsapp")}>
              <span className="duo__ico">
                <WhatsIcon size={26} />
              </span>
              <span>
                <b>WhatsApp</b>
                <small>Mais prático, já tá no seu celular</small>
              </span>
            </button>
            <button type="button" className="duo__op duo__op--tg" onClick={() => escolher("telegram")}>
              <span className="duo__ico">
                <TelegramIcon size={26} />
              </span>
              <span>
                <b>Telegram</b>
                <small>Chega uns segundos antes e dá pra buscar ofertas antigas</small>
              </span>
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

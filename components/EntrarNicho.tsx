"use client";

import { useEffect, useRef, useState } from "react";
import { TelegramIcon, WhatsIcon } from "./Icons";
import { abrirCadastro } from "./LeadGate";

type Props = {
  nome: string;
  cor: string;
  telegram: string;
  // link de convite do grupo do WhatsApp desse nicho; sem ele o botão vai direto pro Telegram
  whats?: string;
  variante?: "lg" | "sm" | "bloco";
  rotulo?: string;
};

/**
 * Botão "Entrar no ACHOU X". Se o nicho tem grupo no WhatsApp, abre um popup pra pessoa escolher
 * WhatsApp ou Telegram; se ainda não tem, leva direto pro Telegram.
 */
export function EntrarNicho({ nome, cor, telegram, whats, variante = "lg", rotulo }: Props) {
  const [aberto, setAberto] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const texto = rotulo ?? (variante === "lg" ? `Entrar no ${nome}` : "Entrar no grupo");
  const estilo = { "--cor": cor } as React.CSSProperties;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  const classe =
    variante === "lg"
      ? `btn btn--lime btn--lg btn--nicho${whats ? " btn--duo" : ""}`
      : variante === "sm"
        ? `btn btn--lime btn--sm btn--txt${whats ? " btn--duo" : ""}`
        : `btn btn--block btn--nicho${whats ? " btn--duo" : ""}`;

  const miolo = (
      <>
        <span className="btn__fill" aria-hidden="true" />
        {variante === "lg" &&
          (whats ? (
            <span className="btn__ico btn__ico--duo" aria-hidden="true">
              <TelegramIcon size={16} />
              <WhatsIcon size={16} />
            </span>
          ) : (
            <span className="btn__ico" aria-hidden="true">
              <span className="btn__ico-a">
                <TelegramIcon size={18} />
              </span>
              <span className="btn__ico-b">
                <TelegramIcon size={18} />
              </span>
            </span>
          ))}
        <span className="btn__label">
          <span>{texto}</span>
          <span aria-hidden="true">{texto}</span>
        </span>
      </>
    );

  // sempre passa pelo formulário; depois do cadastro o botão leva pro grupo deste nicho
  const cadastro = (canal: "telegram" | "whatsapp") => {
    setAberto(false);
    abrirCadastro(canal, `nicho:${nome}`, canal === "whatsapp" ? whats : telegram, nome);
  };

  if (!whats) {
    return (
      <button type="button" className={classe} style={estilo} onClick={() => cadastro("telegram")}>
        {miolo}
      </button>
    );
  }

  return (
    <>
      <button type="button" className={classe} style={estilo} onClick={() => setAberto(true)}>
        {miolo}
      </button>
      <dialog
        ref={dialog}
        className="duo"
        onClose={() => setAberto(false)}
        onClick={(e) => e.target === dialog.current && setAberto(false)}
        aria-label={`Entrar no ${nome}`}
      >
        <div className="duo__box">
          <button type="button" className="duo__x" aria-label="Fechar" onClick={() => setAberto(false)}>
            ×
          </button>
          <h2>Onde você quer receber as ofertas do {nome}?</h2>
          <p>Escolha o app. As ofertas são as mesmas nos dois.</p>
          <div className="duo__opcoes">
            <button type="button" className="duo__op duo__op--whats" onClick={() => cadastro("whatsapp")}>
              <span className="duo__ico">
                <WhatsIcon size={26} />
              </span>
              <span>
                <b>WhatsApp</b>
                <small>Mais prático, já tá no seu celular</small>
              </span>
            </button>
            <button type="button" className="duo__op duo__op--tg" onClick={() => cadastro("telegram")}>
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
    </>
  );
}

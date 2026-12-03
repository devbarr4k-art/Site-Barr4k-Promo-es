"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Grupo como aparece na lista de chats do celular (vem da home, na ordem do painel).
export type ChatGrupo = { id: string; nome: string; emoji: string; foto: string; oferta: string; preco: string; ico?: string };

const SOMA = [10, 30, 40, 20, 30, 10, 40]; // "+10", "+30"... a cada oferta nova
const INICIAL = [4, 27, 12, 41, 8, 19, 33, 6, 15, 22, 9, 37, 14, 25, 11, 30];
const PASSO = 2600; // ms entre uma notificação e outra

type Estado = { ordem: string[]; lidas: Record<string, number>; hora: Record<string, string>; ultimo: string | null; soma: number; vez: number };

const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

function StatusIcons() {
  return (
    <span className="ios__icons" aria-hidden="true">
      {/* sinal */}
      <svg width="19" height="12" viewBox="0 0 19 12">
        <rect x="0" y="7.5" width="3.4" height="4.5" rx="0.9" fill="#fff" />
        <rect x="5.2" y="5" width="3.4" height="7" rx="0.9" fill="#fff" />
        <rect x="10.4" y="2.5" width="3.4" height="9.5" rx="0.9" fill="#fff" />
        <rect x="15.6" y="0" width="3.4" height="12" rx="0.9" fill="#fff" />
      </svg>
      {/* wi-fi */}
      <svg width="17" height="12" viewBox="0 0 17 12">
        <path fill="#fff" d="M8.5 2.4c2.3 0 4.4.9 6 2.4.1.1.4.1.5 0l1.2-1.2c.1-.1.1-.4 0-.5A10.3 10.3 0 0 0 .8 3.1c-.1.1-.1.4 0 .5L2 4.8c.1.1.4.1.5 0a8.6 8.6 0 0 1 6-2.4Z" />
        <path fill="#fff" d="M8.5 6.3c1.3 0 2.5.5 3.4 1.3.2.1.4.1.5 0l1.2-1.2c.1-.1.1-.4 0-.5a7 7 0 0 0-10.2 0c-.1.1-.1.4 0 .5l1.2 1.2c.1.1.4.1.5 0 .9-.8 2.1-1.3 3.4-1.3Z" />
        <path fill="#fff" d="M10.8 9.2c.1-.1.1-.4 0-.5a3.4 3.4 0 0 0-4.6 0c-.1.1-.1.4 0 .5l2 2c.1.1.4.1.5 0l2.1-2Z" />
      </svg>
      {/* bateria */}
      <svg width="27" height="13" viewBox="0 0 27 13">
        <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="#fff" strokeOpacity="0.38" />
        <rect x="2" y="2" width="18" height="9" rx="2.4" fill="#fff" />
        <path d="M25 4.3v4.4a2.4 2.4 0 0 0 0-4.4Z" fill="#fff" fillOpacity="0.4" />
      </svg>
    </span>
  );
}

export function PhoneFeed({ grupos }: { grupos: ChatGrupo[] }) {
  const [e, setE] = useState<Estado>(() => ({
    ordem: grupos.map((g) => g.id),
    lidas: Object.fromEntries(grupos.map((g, i) => [g.id, INICIAL[i % INICIAL.length]])),
    hora: Object.fromEntries(grupos.map((g, i) => [g.id, hhmm(11 * 60 + 15 - i * 3)])),
    ultimo: null,
    soma: 0,
    vez: 0,
  }));
  const [aviso, setAviso] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (grupos.length < 2) return;
    let vez = 0;
    let relogio = 11 * 60 + 16;
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    const tick = () => {
      vez += 1;
      relogio += 1;
      const soma = SOMA[vez % SOMA.length];
      setE((p) => {
        // quem recebe é um grupo do meio/fim da lista: ele sobe pro topo
        const id = p.ordem[Math.min(p.ordem.length - 1, 2 + ((vez * 3) % Math.max(1, p.ordem.length - 2)))];
        return {
          ordem: [id, ...p.ordem.filter((x) => x !== id)],
          lidas: { ...p.lidas, [id]: (p.lidas[id] ?? 0) + soma },
          hora: { ...p.hora, [id]: hhmm(relogio) },
          ultimo: id,
          soma,
          vez,
        };
      });
      setAviso(true);
      later(() => setAviso(false), PASSO - 700);
    };
    later(tick, 1200);
    const loop = window.setInterval(tick, PASSO);
    const list = timers.current;
    return () => {
      window.clearInterval(loop);
      list.forEach(window.clearTimeout);
    };
  }, [grupos.length]);

  const porId = Object.fromEntries(grupos.map((g) => [g.id, g]));
  const ult = e.ultimo ? porId[e.ultimo] : null;
  const pos = Object.fromEntries(e.ordem.map((id, i) => [id, i]));

  return (
    <div className="phone" aria-label="Prévia dos grupos da ACHOU no Telegram">
      <span className="phone__btn phone__btn--action" />
      <span className="phone__btn phone__btn--volup" />
      <span className="phone__btn phone__btn--voldown" />
      <span className="phone__btn phone__btn--power" />

      <div className="phone__body">
        <div className="phone__screen">
          <div className="ios__status">
            <span className="ios__time">9:41</span>
            <StatusIcons />
          </div>

          <div className={`island ${aviso && ult ? "is-open" : ""}`} aria-live="polite">
            <div className="island__banner">
              {ult && (
                <>
                  <span className="island__icon island__icon--foto">
                    <Image src={ult.foto} alt="" width={42} height={42} />
                  </span>
                  <span className="island__text">
                    <span className="island__row">
                      <strong>{ult.nome}</strong>
                      <span>agora</span>
                    </span>
                    <span className="island__line">{ult.oferta}</span>
                    <span className="island__line">
                      por <b>{ult.preco}</b> · +{e.soma} ofertas novas
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="tgl__head">
            <span className="tgl__editar">Editar</span>
            <strong>Chats</strong>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="tgl__novo">
              <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16v4Z" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="tgl__busca">
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.4" fill="none" />
              <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            Buscar
          </div>

          <ul className="tgl__lista">
            {grupos.map((g) => {
              const i = pos[g.id] ?? 0;
              const novo = g.id === e.ultimo;
              return (
                <li key={g.id} className={`tgl__chat ${novo ? "is-novo" : ""}`} style={{ "--pos": i, zIndex: novo ? 3 : 1 } as React.CSSProperties}>
                  <Image className="tgl__foto" src={g.foto} alt="" width={52} height={52} sizes="52px" />
                  <span className="tgl__meio">
                    <span className="tgl__linha">
                      <strong>
                        <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true" className="tgl__mega">
                          <path d="M3 10v4h3l6 5V5L6 10H3Zm13-2a5 5 0 0 1 0 8" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
                        </svg>
                        {g.nome} {g.emoji}
                      </strong>
                      <time>
                        <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
                          <path d="m1 5 3 3 6-7M7 7l1 1 6-7" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {e.hora[g.id]}
                      </time>
                    </span>
                    <span className="tgl__linha">
                      <span className="tgl__prev">
                        {g.ico || "🔥"} {g.oferta} por {g.preco}
                      </span>
                      <span className="tgl__badge" key={`${g.id}-${e.lidas[g.id]}`}>
                        {e.lidas[g.id]}
                      </span>
                    </span>
                  </span>
                  {novo && (
                    <span className="tgl__soma" key={e.vez}>
                      +{e.soma}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          <nav className="tgl__abas" aria-hidden="true">
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="currentColor" /><path d="M4 21a8 8 0 0 1 16 0" fill="currentColor" /></svg>
              Contatos
            </span>
            <span className="is-on">
              <svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.4 1.2 4.6 3.1 6.1L4 21l4.2-1.8c1.2.4 2.5.6 3.8.6 5.5 0 10-3.8 10-8.5S17.5 3 12 3Z" fill="currentColor" /></svg>
              Chats
            </span>
            <span>
              <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              Ajustes
            </span>
          </nav>
          <span className="ios__home" />
          <span className="phone__glare" />
        </div>
      </div>
      <span className="phone__shadow" aria-hidden="true" />
    </div>
  );
}

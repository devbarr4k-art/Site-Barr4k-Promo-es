"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Banner de cookies (LGPD) + Microsoft Clarity (gravação das visitas e mapa de calor).
// O Clarity só carrega depois que a pessoa aceita; recusou, nada de fora roda.
// O id do projeto vem da Vercel (NEXT_PUBLIC_CLARITY_ID) ou, se ela não chegar no build, o do projeto "Achou"
// no Clarity (não é segredo: aparece no site de qualquer jeito quando o Clarity carrega).
// O funil do painel (visitas, cliques, cadastros) não depende disso: é do próprio site, sem cookie de terceiros.
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID || "zwp0aumwpi";
const CHAVE = "achou_cookies"; // "sim" | "nao"
const REABRIR = "achou:cookies";

type Clarity = ((...a: unknown[]) => void) & { q?: unknown[][] };

function carregarClarity() {
  const w = window as unknown as { clarity?: Clarity };
  if (!/^[a-z0-9]{6,20}$/i.test(CLARITY) || document.getElementById("clarity-tag")) return;
  const fila: Clarity = (...a: unknown[]) => void (fila.q ??= []).push(a);
  w.clarity ??= fila;
  const s = document.createElement("script");
  s.id = "clarity-tag";
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${CLARITY}`;
  document.head.appendChild(s);
  // aceite registrado no Clarity (modo de consentimento dele)
  w.clarity?.("consent");
}

const ler = () => {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
};

/** Link do rodapé: abre o banner de novo pra mudar a escolha. */
export function PreferenciasCookies({ className }: { className?: string }) {
  if (!CLARITY) return null;
  return (
    <button type="button" className={`cookie-link ${className ?? ""}`} onClick={() => window.dispatchEvent(new Event(REABRIR))}>
      Cookies
    </button>
  );
}

export function Cookies() {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const painel = !!caminho?.startsWith("/admin");

  useEffect(() => {
    if (!CLARITY || painel) return;
    const escolha = ler();
    if (escolha === "sim") carregarClarity();
    // espera um pouco pra não brigar com a primeira dobra da página
    const t = escolha ? null : setTimeout(() => setAberto(true), 1200);
    const reabrir = () => setAberto(true);
    window.addEventListener(REABRIR, reabrir);
    return () => {
      if (t) clearTimeout(t);
      window.removeEventListener(REABRIR, reabrir);
    };
  }, [painel]);

  if (!CLARITY || painel || !aberto) return null;

  const escolher = (sim: boolean) => {
    try {
      localStorage.setItem(CHAVE, sim ? "sim" : "nao");
    } catch {}
    setAberto(false);
    if (sim) carregarClarity();
    // recusou depois de ter aceitado: o Clarity para no próximo carregamento da página
    else if (document.getElementById("clarity-tag")) location.reload();
  };

  return (
    <div className="cookie" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
      <span className="cookie__ico" aria-hidden="true">
        🍪
      </span>
      <p className="cookie__txt">
        <b>A gente usa cookies</b> pra entender como você usa o site e deixar as ofertas cada vez melhores. Nada de vender seus
        dados. <a href="/privacidade#cookies">Saiba mais</a>
      </p>
      <div className="cookie__btns">
        <button type="button" className="cookie__btn cookie__btn--nao" onClick={() => escolher(false)}>
          Recusar
        </button>
        <button type="button" className="cookie__btn cookie__btn--sim" onClick={() => escolher(true)}>
          Aceitar
        </button>
      </div>
    </div>
  );
}

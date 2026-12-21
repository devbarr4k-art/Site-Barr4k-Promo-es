"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Formulário do sorteio: nome, e-mail, telefone e ID do pedido.
// Lembra nome/e-mail/telefone neste aparelho (a pessoa só troca o pedido da próxima vez).
const CHAVE = "achou_rk_v1";

const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

type Resposta = { ok: boolean; erro?: string; status?: "pendente" | "aprovado" | "recusado"; chances?: number; motivo?: string | null };

export function FormRanking({ sorteio }: { sorteio: string }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [pedido, setPedido] = useState("");
  const [aceite, setAceite] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [res, setRes] = useState<Resposta | null>(null);

  // dados guardados neste aparelho
  useEffect(() => {
    try {
      const o = JSON.parse(localStorage.getItem(CHAVE) || "{}");
      /* eslint-disable react-hooks/set-state-in-effect -- lê o localStorage uma vez, depois de montar (evita diferença com o HTML do servidor) */
      if (o.nome) setNome(o.nome);
      if (o.email) setEmail(o.email);
      if (o.tel) setTel(o.tel);
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {}
  }, []);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setRes(null);
    setEnviando(true);
    try {
      const f = new FormData();
      f.set("sorteio", sorteio);
      f.set("nome", nome);
      f.set("email", email);
      f.set("telefone", tel);
      f.set("pedido", pedido);
      if (aceite) f.set("aceite", "on");
      const r = await fetch("/api/ranking/enviar", { method: "POST", body: f });
      const j = (await r.json().catch(() => ({ ok: false, erro: "Não deu pra enviar agora. Tente de novo." }))) as Resposta;
      setRes(j);
      if (j.ok) {
        try {
          localStorage.setItem(CHAVE, JSON.stringify({ nome, email, tel }));
        } catch {}
        setPedido("");
        // avisa o "Minhas entradas" pra atualizar
        window.dispatchEvent(new CustomEvent("achou:rk-enviado", { detail: { tel } }));
      }
    } catch {
      setRes({ ok: false, erro: "Sem conexão. Tente de novo." });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="rk-form" onSubmit={enviar} noValidate data-clarity-mask="true">
      <div className="rk-form__2">
        <label className="rk-campo">
          <span>Nome</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" maxLength={80} required placeholder="Seu nome" />
        </label>
        <label className="rk-campo">
          <span>Telefone (WhatsApp)</span>
          <input
            value={tel}
            onChange={(e) => setTel(mascara(e.target.value))}
            inputMode="tel"
            autoComplete="tel-national"
            required
            placeholder="(11) 91234-5678"
          />
        </label>
      </div>
      <label className="rk-campo">
        <span>E-mail</span>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" maxLength={120} required placeholder="voce@email.com" />
      </label>
      <label className="rk-campo">
        <span>ID do pedido no Mercado Livre</span>
        <input
          value={pedido}
          onChange={(e) => setPedido(e.target.value.replace(/[^\d#\s]/g, "").slice(0, 30))}
          inputMode="numeric"
          required
          placeholder="Ex.: 2000019878014632"
        />
        <small>
          No app do Mercado Livre: <b>Minhas compras</b> › abra a compra › o número aparece como <b>#2000…</b>
        </small>
      </label>

      <label className="rk-aceite">
        <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} />
        <span>
          Li as regras do sorteio e aceito os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.
        </span>
      </label>

      <button className="rk-btn rk-btn--full" disabled={enviando} aria-busy={enviando}>
        {enviando ? "Enviando e conferindo…" : "Enviar meu pedido"}
      </button>

      {res && (
        <p className={`rk-res rk-res--${res.ok ? res.status : "erro"}`} role="status">
          {!res.ok
            ? res.erro
            : res.status === "aprovado"
              ? `✅ Pedido conferido! +${(res.chances ?? 0).toLocaleString("pt-BR")} entradas no sorteio pra você.`
              : res.status === "recusado"
                ? `❌ Esse pedido não vale: ${res.motivo ?? "não bateu com as vendas da ACHOU"}.`
                : "⏳ Recebido! O pedido ainda não apareceu no Mercado Livre. A gente confere de novo nas próximas horas e as entradas entram sozinhas."}
        </p>
      )}
    </form>
  );
}

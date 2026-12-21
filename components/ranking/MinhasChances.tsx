"use client";

import { useCallback, useEffect, useState } from "react";

// "Minhas entradas": digita o telefone e vê os pedidos e o total de entradas neste sorteio.
const CHAVE = "achou_rk_v1";
const POR_PAGINA = 5;

type Item = { pedido: string; status: "pendente" | "aprovado" | "recusado"; motivo: string | null; valor: number | null; chances: number; quando: string };
type Res = { ok: boolean; erro?: string; nome?: string | null; envios?: Item[]; chances?: number };

const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
const ROTULO = { pendente: "⏳ Conferindo", aprovado: "✅ Aprovado", recusado: "❌ Recusado" } as const;

export function MinhasChances({ sorteio }: { sorteio: string }) {
  const [tel, setTel] = useState("");
  const [res, setRes] = useState<Res | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [pagina, setPagina] = useState(1);

  const buscar = useCallback(
    async (t: string) => {
      if (t.replace(/\D/g, "").length < 10) return;
      setCarregando(true);
      try {
        const r = await fetch("/api/ranking/minhas", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ telefone: t, sorteio }) });
        setRes(await r.json());
        setPagina(1);
      } catch {
        setRes({ ok: false, erro: "Sem conexão. Tente de novo." });
      } finally {
        setCarregando(false);
      }
    },
    [sorteio],
  );

  // quem já mandou neste aparelho vê as entradas sem digitar nada
  useEffect(() => {
    let t = "";
    try {
      t = JSON.parse(localStorage.getItem(CHAVE) || "{}").tel ?? "";
    } catch {}
    if (t) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect -- lê o localStorage uma vez, depois de montar */
      setTel(t);
      void buscar(t);
    }
    const aoEnviar = (e: Event) => {
      const novo = (e as CustomEvent<{ tel: string }>).detail?.tel;
      if (novo) {
        setTel(novo);
        void buscar(novo);
      }
    };
    window.addEventListener("achou:rk-enviado", aoEnviar);
    return () => window.removeEventListener("achou:rk-enviado", aoEnviar);
  }, [buscar]);

  const lista = res?.envios ?? [];
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const pedaco = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <div className="rk-minhas">
      <form data-clarity-mask="true"
        className="rk-minhas__busca"
        onSubmit={(e) => {
          e.preventDefault();
          void buscar(tel);
        }}
      >
        <input value={tel} onChange={(e) => setTel(mascara(e.target.value))} inputMode="tel" placeholder="Seu telefone" aria-label="Seu telefone" />
        <button className="rk-btn rk-btn--sm" disabled={carregando}>
          {carregando ? "…" : "Ver"}
        </button>
      </form>

      {res && !res.ok && <p className="rk-res rk-res--erro">{res.erro}</p>}
      {res?.ok && !lista.length && <p className="rk-minhas__vazio">Nenhum pedido com esse telefone neste sorteio ainda.</p>}
      {res?.ok && lista.length > 0 && (
        <>
          <p className="rk-minhas__total">
            {res.nome ? `${res.nome}, você` : "Você"} tem <b>{(res.chances ?? 0).toLocaleString("pt-BR")}</b> {res.chances === 1 ? "entrada" : "entradas"} no sorteio
          </p>
          <ul className="rk-minhas__lista">
            {pedaco.map((e, i) => (
              <li key={`${e.pedido}-${i}`} className={`is-${e.status}`}>
                <span className="rk-minhas__ped">Pedido {e.pedido}</span>
                <span className="rk-minhas__st">{ROTULO[e.status]}</span>
                {e.status === "aprovado" && (
                  <span className="rk-minhas__val">
                    {(e.valor ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} · +{e.chances.toLocaleString("pt-BR")} entradas
                  </span>
                )}
                {e.status === "recusado" && e.motivo && <span className="rk-minhas__mot">{e.motivo}</span>}
              </li>
            ))}
          </ul>
          {paginas > 1 && (
            <div className="rk-minhas__pag">
              <button type="button" onClick={() => setPagina((p) => Math.max(1, p - 1))} disabled={pagina === 1} aria-label="Anteriores">
                ‹
              </button>
              <span>
                {pagina} de {paginas}
              </span>
              <button type="button" onClick={() => setPagina((p) => Math.min(paginas, p + 1))} disabled={pagina === paginas} aria-label="Próximos">
                ›
              </button>
            </div>
          )}
        </>
      )}
      <p className="rk-minhas__dica">Errou o nome ou o e-mail? Sem problema: o que conta é o telefone. Use sempre o mesmo.</p>
    </div>
  );
}

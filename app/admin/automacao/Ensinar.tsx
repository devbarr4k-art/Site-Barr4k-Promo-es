"use client";

import { useMemo, useState, useTransition } from "react";
import { NICHOS } from "@/lib/config";
import { classificar, type Ensino } from "@/lib/automacao/nicho";
import { salvarEnsino } from "./acoes";

const nomeCurto = (nome: string) => nome.replace("ACHOU ", "");
// texto da caixa ↔ lista (uma por linha ou separadas por vírgula)
const paraLista = (t: string) => t.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
const paraTexto = (l: string[] = []) => l.join(", ");

type Caixas = Record<string, { sim: string; nao: string }>;

// Aba "Ensinar o filtro": o operador diz que palavras são (ou não são) de cada grupo.
export function Ensinar({ inicial }: { inicial: Ensino }) {
  const [caixas, setCaixas] = useState<Caixas>(() =>
    Object.fromEntries(NICHOS.map((n) => [n.id, { sim: paraTexto(inicial[n.id]?.sim), nao: paraTexto(inicial[n.id]?.nao) }])),
  );
  const [atual, setAtual] = useState(NICHOS[0].id);
  const [teste, setTeste] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [salvando, comecar] = useTransition();

  const ensino: Ensino = useMemo(
    () => Object.fromEntries(Object.entries(caixas).map(([id, c]) => [id, { sim: paraLista(c.sim), nao: paraLista(c.nao) }])),
    [caixas],
  );
  const resultado = teste.trim() ? classificar(teste, "", null, ensino) : undefined;
  const nr = NICHOS.find((n) => n.id === resultado);
  const n = NICHOS.find((x) => x.id === atual)!;
  const mudar = (campo: "sim" | "nao", v: string) => setCaixas((c) => ({ ...c, [atual]: { ...c[atual], [campo]: v } }));
  const conta = (id: string) => paraLista(caixas[id].sim).length + paraLista(caixas[id].nao).length;

  const salvar = (refazer: boolean) =>
    comecar(async () => {
      setMsg(null);
      const r = await salvarEnsino(ensino, refazer);
      setMsg(
        r.ok
          ? { ok: true, t: refazer ? `Salvo. ${r.mudou} ${r.mudou === 1 ? "oferta mudou" : "ofertas mudaram"} de grupo na fila.` : "Salvo. Vale pras próximas ofertas." }
          : { ok: false, t: r.erro },
      );
    });

  return (
    <section className="auto__secao ens">
      <div className="auto__bloco">
        <h2>Testar um produto</h2>
        <p className="auto__ajuda">Escreva o nome de um produto e veja em qual grupo o robô colocaria (já contando o que você ensinou abaixo).</p>
        <input className="auto__campo" value={teste} onChange={(e) => setTeste(e.target.value)} placeholder="Ex.: Kit 4 pneus Michelin aro 15" />
        {resultado !== undefined && (
          <p className={`ens__res ${nr ? "" : "is-sem"}`} style={nr ? ({ "--cor": nr.cor } as React.CSSProperties) : undefined}>
            {nr ? (
              <>
                Vai pro <b>{nr.emoji} {nomeCurto(nr.nome)}</b>
              </>
            ) : (
              "Não encaixou em nenhum grupo: ensine uma palavra desse produto."
            )}
          </p>
        )}
      </div>

      <div className="auto__bloco">
        <h2>Ensinar o filtro</h2>
        <p className="auto__ajuda">
          Escolha o grupo e escreva palavras separadas por vírgula. <b>É deste grupo</b>: o produto que tiver a palavra vai pra cá. <b>Não é deste
          grupo</b>: tira daqui mesmo que pareça (ex.: em Pets, “capa de banco” não é).
        </p>
        <div className="ens__chips" role="tablist">
          {NICHOS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={x.id === atual}
              className="ens__chip"
              style={{ "--cor": x.cor } as React.CSSProperties}
              onClick={() => setAtual(x.id)}
            >
              {x.emoji} {nomeCurto(x.nome)}
              {conta(x.id) > 0 && <i>{conta(x.id)}</i>}
            </button>
          ))}
        </div>

        <div className="ens__grupo" style={{ "--cor": n.cor } as React.CSSProperties}>
          <label>
            <span>✅ É do {nomeCurto(n.nome)}</span>
            <textarea className="auto__campo" rows={4} value={caixas[atual].sim} onChange={(e) => mudar("sim", e.target.value)} placeholder="Ex.: aspirador, air fryer, jogo de panelas" />
          </label>
          <label>
            <span>🚫 Não é do {nomeCurto(n.nome)}</span>
            <textarea className="auto__campo" rows={3} value={caixas[atual].nao} onChange={(e) => mudar("nao", e.target.value)} placeholder="Ex.: capinha, película" />
          </label>
        </div>

        <div className="ens__acoes">
          <button type="button" className="adm__btn" disabled={salvando} onClick={() => salvar(false)}>
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          <button type="button" className="adm__btn adm__btn--ghost" disabled={salvando} onClick={() => salvar(true)}>
            Salvar e reorganizar a fila
          </button>
        </div>
        {msg && <p className={msg.ok ? "ens__ok" : "auto__motivo"}>{msg.t}</p>}
      </div>
    </section>
  );
}

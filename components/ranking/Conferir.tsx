"use client";

import { useState } from "react";
import { drandRodada, drandRoundUrl, escolherGanhador, sha256Hex, textoDaLista, type Entrada } from "@/lib/ranking/justo";

// "Conferir": refaz a conta do sorteio no navegador de quem clicou, com o número público do drand.
type Props = { lista: Entrada[]; hash: string; rodada: number; ganhador: string; bilhete: string };
type Passo = { ok: boolean; txt: string };

export function Conferir({ lista, hash, rodada, ganhador, bilhete }: Props) {
  const [passos, setPassos] = useState<Passo[] | null>(null);
  const [rodando, setRodando] = useState(false);

  const conferir = async () => {
    setRodando(true);
    const p: Passo[] = [];
    try {
      const h = await sha256Hex(textoDaLista(lista));
      p.push({ ok: h === hash, txt: h === hash ? "A lista de participantes é a mesma que foi gravada antes do sorteio." : "A lista não bate com o hash gravado." });
      const n = await drandRodada(rodada);
      p.push({ ok: true, txt: `Número público da rodada ${rodada.toLocaleString("pt-BR")} do drand conferido pela assinatura.` });
      const { bilhete: b, indice } = await escolherGanhador(lista, hash, n.aleatorio);
      const ok = lista[indice]?.label === ganhador && b.toString() === bilhete;
      p.push({ ok, txt: ok ? `Bilhete ${Number(b).toLocaleString("pt-BR")} → ${ganhador}. Resultado confere!` : "O resultado refeito não bate com o divulgado." });
    } catch {
      p.push({ ok: false, txt: "Não deu pra falar com o drand agora. Tente de novo em instantes." });
    }
    setPassos(p);
    setRodando(false);
  };

  return (
    <div className="rk-conf">
      <button type="button" className="rk-btn rk-btn--ghost rk-btn--sm" onClick={conferir} disabled={rodando}>
        {rodando ? "Conferindo…" : "Conferir o resultado"}
      </button>
      {passos && (
        <ul className="rk-conf__lista">
          {passos.map((x, i) => (
            <li key={i} className={x.ok ? "is-ok" : "is-erro"}>
              {x.ok ? "✓" : "✗"} {x.txt}
            </li>
          ))}
        </ul>
      )}
      <details className="rk-conf__det">
        <summary>Ver os dados do sorteio</summary>
        <dl>
          <dt>Hash da lista (SHA-256)</dt>
          <dd>
            <code>{hash}</code>
          </dd>
          <dt>Rodada do drand</dt>
          <dd>
            <a href={drandRoundUrl(rodada)} target="_blank" rel="noopener">
              {rodada}
            </a>
          </dd>
          <dt>Bilhete sorteado</dt>
          <dd>
            {Number(bilhete).toLocaleString("pt-BR")} de {lista.reduce((t, e) => t + e.weight, 0).toLocaleString("pt-BR")} entradas
          </dd>
          <dt>Lista ({lista.length} participantes)</dt>
          <dd>
            <pre>{textoDaLista(lista)}</pre>
          </dd>
        </dl>
      </details>
    </div>
  );
}

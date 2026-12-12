"use client";

import { useState } from "react";
import type { Pergunta } from "@/lib/ranking/textos";

/** Regras da página no formato de Dúvidas (pergunta + resposta): editar, apagar, subir/descer e adicionar.
 *  Vão juntas, em JSON, no campo "tx_regras" do formulário. */
export function PerguntasEditor({ inicial }: { inicial: Pergunta[] }) {
  const [lista, setLista] = useState<Pergunta[]>(inicial);
  const muda = (i: number, k: keyof Pergunta, v: string) => setLista((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i: number, d: -1 | 1) =>
    setLista((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <div className="rka-perg">
      <input type="hidden" name="tx_regras" value={JSON.stringify(lista)} />
      {lista.map((x, i) => (
        <div key={i} className="rka-perg__item">
          <span className="rka-regras__n">{i + 1}</span>
          <div className="rka-perg__campos">
            <input className="auto__campo" value={x.p} onChange={(e) => muda(i, "p", e.target.value)} placeholder="Pergunta" aria-label={`Pergunta ${i + 1}`} maxLength={160} />
            <textarea className="auto__campo" value={x.r} onChange={(e) => muda(i, "r", e.target.value)} placeholder="Resposta" aria-label={`Resposta ${i + 1}`} rows={2} maxLength={800} />
          </div>
          <div className="rka-perg__acoes">
            <button type="button" className="adm__btn adm__btn--ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir">
              ↑
            </button>
            <button type="button" className="adm__btn adm__btn--ghost" onClick={() => move(i, 1)} disabled={i === lista.length - 1} aria-label="Descer">
              ↓
            </button>
            <button type="button" className="adm__btn adm__btn--perigo" onClick={() => setLista((l) => l.filter((_, j) => j !== i))}>
              Apagar
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="adm__btn adm__btn--ghost" onClick={() => setLista((l) => [...l, { p: "", r: "" }])} disabled={lista.length >= 20}>
        + Adicionar pergunta
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";

/** Regras extras do ranking no painel: cada regra vira uma caixa que dá pra editar e apagar.
 *  Vão juntas, uma por linha, no campo "descricao" do formulário. */
export function RegrasExtras({ inicial }: { inicial: string | null }) {
  const [regras, setRegras] = useState<string[]>(() =>
    (inicial ?? "").split("\n").map((r) => r.trim()).filter(Boolean),
  );
  const [nova, setNova] = useState("");
  const [editando, setEditando] = useState<number | null>(null);
  const [texto, setTexto] = useState("");

  const limpa = (t: string) => t.replace(/\s+/g, " ").trim().slice(0, 300);
  const adicionar = () => {
    const t = limpa(nova);
    if (!t) return;
    setRegras((r) => [...r, t]);
    setNova("");
  };
  const salvarEdicao = () => {
    if (editando === null) return;
    const t = limpa(texto);
    setRegras((r) => (t ? r.map((x, i) => (i === editando ? t : x)) : r.filter((_, i) => i !== editando)));
    setEditando(null);
  };
  const enter = (fn: () => void) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      fn();
    }
  };

  return (
    <div className="rka-regras">
      <input type="hidden" name="descricao" value={regras.join("\n")} />
      {regras.length > 0 && (
        <ul className="rka-regras__lista">
          {regras.map((r, i) => (
            <li key={i} className="rka-regras__item">
              {editando === i ? (
                <>
                  <input
                    className="auto__campo"
                    value={texto}
                    autoFocus
                    onChange={(e) => setTexto(e.target.value)}
                    onKeyDown={enter(salvarEdicao)}
                    aria-label={`Editar regra ${i + 1}`}
                  />
                  <div className="rka-regras__acoes">
                    <button type="button" className="adm__btn" onClick={salvarEdicao}>
                      OK
                    </button>
                    <button type="button" className="adm__btn adm__btn--ghost" onClick={() => setEditando(null)}>
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="rka-regras__n">{i + 1}</span>
                  <p className="rka-regras__txt">{r}</p>
                  <div className="rka-regras__acoes">
                    <button
                      type="button"
                      className="adm__btn adm__btn--ghost"
                      onClick={() => {
                        setEditando(i);
                        setTexto(r);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="adm__btn adm__btn--perigo"
                      onClick={() => {
                        setRegras((x) => x.filter((_, j) => j !== i));
                        if (editando !== null) setEditando(null);
                      }}
                    >
                      Apagar
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="rka-regras__nova">
        <input
          className="auto__campo"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          onKeyDown={enter(adicionar)}
          placeholder="Ex.: Prêmios entregues até 10 dias depois do fim."
          aria-label="Nova regra"
        />
        <button type="button" className="adm__btn" onClick={adicionar} disabled={!limpa(nova)}>
          + Adicionar
        </button>
      </div>
      <small className="rka-regras__dica">As regras ficam salvas quando você clicar em “Salvar alterações”.</small>
    </div>
  );
}

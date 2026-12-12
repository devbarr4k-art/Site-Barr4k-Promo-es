"use client";

import { useState } from "react";
import { partesDestaque } from "@/lib/ranking/textos";

// Título da página Premiações no painel: escreve as duas linhas e clica nas palavras
// que devem ficar com o fundo verde. Vai pro formulário como "Compre e ==concorra a prêmios!==".

type Palavra = { w: string; hl: boolean };

/** "Compre ==e concorra==" → palavras com a marca de destaque */
function lerLinha(linha: string): Palavra[] {
  return partesDestaque(linha).flatMap((p) =>
    p.t
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => ({ w, hl: p.hl })),
  );
}

/** Junta as palavras e põe == em volta de cada trecho seguido com destaque. */
function escrever(ps: Palavra[]) {
  const out: string[] = [];
  let aberto = false;
  ps.forEach((p, i) => {
    let w = p.w;
    if (p.hl && !aberto) {
      w = `==${w}`;
      aberto = true;
    }
    if (aberto && (!ps[i + 1] || !ps[i + 1].hl)) {
      w = `${w}==`;
      aberto = false;
    }
    out.push(w);
  });
  return out.join(" ");
}

function Linha({ nome, rotulo, inicial }: { nome: string; rotulo: string; inicial: string }) {
  // o campo guarda o texto como foi digitado (com espaço no fim enquanto escreve); as palavras saem dele
  const [texto, setTexto] = useState(() => lerLinha(inicial).map((p) => p.w).join(" "));
  const [ps, setPs] = useState<Palavra[]>(() => lerLinha(inicial));

  // digitou: mantém o destaque das palavras que continuam iguais na mesma posição
  const mudarTexto = (v: string) => {
    setTexto(v);
    const novas = v.split(/\s+/).filter(Boolean);
    setPs(novas.map((w, i) => ({ w, hl: ps[i]?.w === w ? ps[i].hl : false })));
  };

  return (
    <div className="rka-tit__linha">
      <label>
        {rotulo}
        <input value={texto} onChange={(e) => mudarTexto(e.target.value.replace(/=/g, ""))} className="auto__campo" maxLength={60} />
      </label>
      <input type="hidden" name={nome} value={escrever(ps)} />
      <div className="rka-tit__palavras" role="group" aria-label={`Destaque verde: ${rotulo}`}>
        {ps.map((p, i) => (
          <button
            key={i}
            type="button"
            className={`rka-tit__p ${p.hl ? "is-hl" : ""}`}
            aria-pressed={p.hl}
            onClick={() => setPs((x) => x.map((y, j) => (j === i ? { ...y, hl: !y.hl } : y)))}
          >
            {p.w}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TituloDestaque({ chamada, destaque }: { chamada: string; destaque: string }) {
  return (
    <div className="rka-tit">
      <Linha nome="tx_chamada" rotulo="Título (1ª linha)" inicial={chamada} />
      <Linha nome="tx_destaque" rotulo="Título (2ª linha)" inicial={destaque} />
      <small className="rka-dica rka-tit__dica">Toque nas palavras pra escolher quais ficam com o fundo verde na página. Toque de novo pra tirar.</small>
    </div>
  );
}

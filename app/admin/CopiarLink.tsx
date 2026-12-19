"use client";

import { useState } from "react";

// Botão "Copiar" do link do parceiro.
export function CopiarLink({ url }: { url: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="pc-copiar"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          // navegador sem permissão pra área de transferência: copia do jeito antigo
          const t = document.createElement("textarea");
          t.value = url;
          t.style.cssText = "position:fixed;opacity:0";
          document.body.appendChild(t);
          t.select();
          document.execCommand("copy");
          t.remove();
        }
        setOk(true);
        setTimeout(() => setOk(false), 1600);
      }}
    >
      {ok ? "Copiado ✓" : "Copiar"}
    </button>
  );
}

// Excluir com confirmação (o link para de funcionar; os números antigos continuam no funil).
export function ExcluirParceiroBtn({ nome }: { nome: string }) {
  return (
    <button
      type="submit"
      className="pc-excluir"
      aria-label={`Excluir o link de ${nome}`}
      onClick={(e) => {
        if (
          !confirm(
            `Excluir o link de ${nome}? Ele para de funcionar, mas os números antigos continuam no funil.`,
          )
        )
          e.preventDefault();
      }}
    >
      Excluir
    </button>
  );
}

// Destino do link na tabela: salva assim que escolhe (sem botão).
export function DestinoSelect({ atual, opcoes, nome }: { atual: string; opcoes: { valor: string; nome: string }[]; nome: string }) {
  return (
    <select
      name="destino"
      defaultValue={atual}
      className="pc-leva__sel"
      aria-label={`Pra onde o link de ${nome} leva`}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      {opcoes.map((d) => (
        <option key={d.valor} value={d.valor}>
          {d.nome}
        </option>
      ))}
    </select>
  );
}

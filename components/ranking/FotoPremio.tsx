"use client";

import { useEffect, useState } from "react";

/** Quadrado de foto do prêmio no painel: mostra a atual ou a escolhida, troca e tira. */
export function FotoPremio({ n, atual }: { n: number; atual: string | null }) {
  const [previa, setPrevia] = useState<string | null>(null);
  const [tirar, setTirar] = useState(false);

  useEffect(() => () => void (previa && URL.revokeObjectURL(previa)), [previa]);

  const mostra = previa ?? (tirar ? null : atual);
  return (
    <div className="rka-fp">
      <label className={`rka-fp__caixa ${mostra ? "tem" : ""}`}>
        {mostra ? (
          // eslint-disable-next-line @next/next/no-img-element -- prévia local ou do bucket
          <img src={mostra} alt={`Foto do prêmio do ${n}º`} />
        ) : (
          <span>
            <b>+</b> Foto
          </span>
        )}
        <input
          name={`foto${n}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPrevia(f ? URL.createObjectURL(f) : null);
            if (f) setTirar(false);
          }}
        />
      </label>
      {(atual || previa) && (
        <label className="rka-fp__tirar">
          <input type="checkbox" name={`tirar${n}`} checked={tirar && !previa} onChange={(e) => setTirar(e.target.checked)} disabled={!!previa} />
          Tirar
        </label>
      )}
    </div>
  );
}

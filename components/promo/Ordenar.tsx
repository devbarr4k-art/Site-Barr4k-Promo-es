"use client";

import { ORDENS, type Ordem } from "@/lib/promo-ordem";

/** Select "Ordenar por": muda e já recarrega a lista (o form é GET, então funciona sem JS também). */
export function Ordenar({ atual }: { atual: Ordem }) {
  return (
    <label className="pz-ordem">
      <span>Ordenar por</span>
      <select name="ordem" defaultValue={atual} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {(Object.keys(ORDENS) as Ordem[]).map((k) => (
          <option key={k} value={k}>
            {ORDENS[k]}
          </option>
        ))}
      </select>
    </label>
  );
}

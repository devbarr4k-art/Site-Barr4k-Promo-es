// Palavras que o operador ensina no painel (Automação → Ensinar o filtro), por grupo.
// Fica num JSON no Storage do Supabase, no mesmo bucket das landings.
import { db, dbPronto } from "./db";
import { BUCKET, garantirBucket } from "@/lib/landings";
import { nichoValido, type Ensino } from "./nicho";

const ARQUIVO = "ensino.json";

export async function lerEnsino(): Promise<Ensino> {
  if (!dbPronto()) return {};
  try {
    const { data, error } = await db().storage.from(BUCKET).download(ARQUIVO);
    if (error || !data) return {};
    return limparEnsino(JSON.parse(await data.text()));
  } catch {
    return {};
  }
}

/** Só grupos que existem, palavras curtas e sem repetir. */
export function limparEnsino(bruto: unknown): Ensino {
  const out: Ensino = {};
  if (!bruto || typeof bruto !== "object") return out;
  const lista = (v: unknown) =>
    [...new Set((Array.isArray(v) ? v : []).filter((x): x is string => typeof x === "string").map((x) => x.trim().toLowerCase().slice(0, 40)).filter(Boolean))].slice(0, 200);
  for (const [id, e] of Object.entries(bruto as Record<string, { sim?: unknown; nao?: unknown }>)) {
    if (!nichoValido(id)) continue;
    const sim = lista(e?.sim);
    const nao = lista(e?.nao);
    if (sim.length || nao.length) out[id] = { sim, nao };
  }
  return out;
}

export async function gravarEnsino(e: Ensino) {
  await garantirBucket();
  const corpo = new Blob([JSON.stringify(e, null, 2)], { type: "application/json" });
  const { error } = await db().storage.from(BUCKET).upload(ARQUIVO, corpo, { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error(`Storage: ${error.message}`);
}

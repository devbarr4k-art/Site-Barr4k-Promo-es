import { db, dbPronto } from "@/lib/automacao/db";
import type { Landings } from "@/lib/landing-edit";
export { aplicarLanding, type Landings, type LandingEdit, type PostEdit } from "@/lib/landing-edit";

// O que o operador muda pelo painel (Landing Pages): título do topo e os 3 posts do leque.
// Fica num JSON no Storage do Supabase (bucket público "landings"), junto das fotos enviadas.
// O que não foi mexido continua vindo de lib/config.ts.
export const BUCKET = "landings";
const ARQUIVO = "config.json";

let bucketOk = false;
export async function garantirBucket() {
  if (bucketOk) return;
  const s = db().storage;
  const { data } = await s.getBucket(BUCKET);
  if (!data) {
    const { error } = await s.createBucket(BUCKET, { public: true, fileSizeLimit: 4 * 1024 * 1024 });
    if (error && !/exist/i.test(error.message)) throw new Error(`Storage: ${error.message}`);
  }
  bucketOk = true;
}

/** Lê as edições salvas; sem banco ou sem arquivo, volta vazio (as landings usam o padrão). */
export async function lerLandings(): Promise<Landings> {
  if (!dbPronto()) return {};
  try {
    const { data, error } = await db().storage.from(BUCKET).download(ARQUIVO);
    if (error || !data) return {};
    return JSON.parse(await data.text()) as Landings;
  } catch {
    return {};
  }
}

export async function gravarLandings(tudo: Landings) {
  await garantirBucket();
  const corpo = new Blob([JSON.stringify(tudo, null, 2)], { type: "application/json" });
  const { error } = await db().storage.from(BUCKET).upload(ARQUIVO, corpo, { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error(`Storage: ${error.message}`);
}

export const urlPublica = (caminho: string) => db().storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;

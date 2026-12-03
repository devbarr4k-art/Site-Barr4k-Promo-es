import { db, dbPronto } from "@/lib/automacao/db";
import { NICHOS, NICHOS_LANDING, nichoPorId, type Nicho } from "@/lib/config";
import { aplicarLanding, organizar, type ConfigLandings, type Landings } from "@/lib/landing-edit";
export { aplicarLanding, organizar, type ConfigLandings, type Landings, type LandingEdit, type PostEdit, type CatEdit, type DestaqueEdit, type ProvaEdit } from "@/lib/landing-edit";

// O que o operador muda pelo painel (Landing Pages): títulos, tópicos, card da comparação,
// posts do leque, landing oculta e ordem dos grupos.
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

/** Lê tudo o que foi salvo; sem banco ou sem arquivo, volta vazio (o site usa o padrão). */
export async function lerConfigLandings(): Promise<ConfigLandings> {
  if (!dbPronto()) return { landings: {} };
  try {
    const { data, error } = await db().storage.from(BUCKET).download(ARQUIVO);
    if (error || !data) return { landings: {} };
    const j = JSON.parse(await data.text());
    // formato antigo: o arquivo era só o mapa de landings
    if (j && typeof j === "object" && !("landings" in j)) return { landings: j as Landings };
    return { landings: j.landings ?? {}, ordem: Array.isArray(j.ordem) ? j.ordem : undefined };
  } catch {
    return { landings: {} };
  }
}

export const lerLandings = async () => (await lerConfigLandings()).landings;

export async function gravarConfigLandings(cfg: ConfigLandings) {
  await garantirBucket();
  const corpo = new Blob([JSON.stringify(cfg, null, 2)], { type: "application/json" });
  const { error } = await db().storage.from(BUCKET).upload(ARQUIVO, corpo, { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error(`Storage: ${error.message}`);
}

export const urlPublica = (caminho: string) => db().storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;

/** Grupos como aparecem no site: ordem do painel, sem os ocultos e com as edições aplicadas. */
export async function nichosDoSite(): Promise<{ todos: Nicho[]; comLanding: Nicho[]; cfg: ConfigLandings }> {
  const cfg = await lerConfigLandings();
  const todos = organizar(NICHOS, cfg).map((n) => aplicarLanding(n, cfg.landings[n.id]));
  return { todos, comLanding: todos.filter((n) => !!n.hero), cfg };
}

/** Uma landing com as edições; null se não existe ou está oculta. */
export async function landingDoSite(id: string): Promise<{ n: Nicho; outros: Nicho[] } | null> {
  const { comLanding, cfg } = await nichosDoSite();
  const base = nichoPorId(id);
  if (!base?.hero || cfg.landings[id]?.oculta) return null;
  const n = aplicarLanding(base, cfg.landings[id]);
  const i = comLanding.findIndex((x) => x.id === id);
  // todos os outros grupos, começando pelo seguinte a este
  const outros = comLanding.map((_, k) => comLanding[(i + 1 + k) % comLanding.length]).filter((o) => o.id !== id);
  return { n, outros };
}

export { NICHOS_LANDING };

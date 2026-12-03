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

// O CDN do Supabase Storage segura a cópia velha de um arquivo regravado por um tempo
// (mesmo com cacheControl 0 e ?t= na URL). Ler logo depois de salvar devolvia a versão anterior:
// a página regenerava com o texto antigo e o próximo salvamento partia de dados velhos.
// Por isso cada gravação é um arquivo NOVO (v/<nome>/<timestamp>.json) — caminho novo nunca está
// no cache — e a leitura acha o mais recente pela listagem, que não passa pelo CDN.
const pastaDe = (nome: string) => `v/${nome.replace(/\.json$/, "")}`;

/** Lê o JSON mais recente salvo com gravarJson (ou o arquivo antigo, se ainda não tem versão). Erro de rede lança. */
export async function lerJson(nome: string): Promise<unknown | null> {
  const s = db().storage.from(BUCKET);
  const pasta = pastaDe(nome);
  const { data: lista, error: e1 } = await s.list(pasta, { limit: 5, sortBy: { column: "name", order: "desc" } });
  if (e1) throw new Error(`Storage: ${e1.message}`);
  const ultimo = (lista ?? []).find((f) => /^\d+-[a-z0-9]+\.json$/.test(f.name));
  const { data, error } = await s.download(ultimo ? `${pasta}/${ultimo.name}` : nome);
  if (error || !data) {
    if (!ultimo) return null; // nunca foi salvo
    throw new Error(`Storage: ${error?.message ?? "sem arquivo"}`);
  }
  return JSON.parse(await data.text());
}

/** Grava uma versão nova (e apaga as antigas, guardando as últimas 20 pra conserto manual). */
export async function gravarJson(nome: string, valor: unknown) {
  await garantirBucket();
  const s = db().storage.from(BUCKET);
  const pasta = pastaDe(nome);
  const corpo = new Blob([JSON.stringify(valor, null, 2)], { type: "application/json" });
  const caminho = `${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`;
  const { error } = await s.upload(caminho, corpo, { contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error(`Storage: ${error.message}`);
  try {
    const { data: lista } = await s.list(pasta, { limit: 200, sortBy: { column: "name", order: "desc" } });
    const velhos = (lista ?? []).slice(20).map((f) => `${pasta}/${f.name}`);
    if (velhos.length) await s.remove(velhos);
  } catch {}
}

/** Lê tudo o que foi salvo; sem banco ou sem arquivo, volta vazio (o site usa o padrão). */
/** estrito: na hora de salvar, erro de leitura lança (senão gravaria um config vazio por cima do real). */
export async function lerConfigLandings(estrito = false): Promise<ConfigLandings> {
  if (!dbPronto()) return { landings: {} };
  try {
    const j = (await lerJson(ARQUIVO)) as Record<string, unknown> | null;
    if (!j) return { landings: {} };
    // formato antigo: o arquivo era só o mapa de landings
    if (j && typeof j === "object" && !("landings" in j)) return { landings: j as Landings };
    return { landings: (j.landings ?? {}) as Landings, ordem: Array.isArray(j.ordem) ? j.ordem : undefined };
  } catch (e) {
    if (estrito) throw e;
    return { landings: {} };
  }
}

export const lerLandings = async () => (await lerConfigLandings()).landings;

export async function gravarConfigLandings(cfg: ConfigLandings) {
  await gravarJson(ARQUIVO, cfg);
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

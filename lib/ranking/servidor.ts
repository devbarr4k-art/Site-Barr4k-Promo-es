// Ranking de compradores (achou.io/ranking): só roda no servidor (service_role).
// R$ 1 de compra = 1 ponto. Top 1, 2 e 3 de cada ranking levam os prêmios.
// Tabelas em supabase/ranking.sql.
import { db } from "@/lib/automacao/db";

export type Sorteio = {
  id: string;
  titulo: string;
  premio: string; // 1º lugar
  premio2: string | null;
  premio3: string | null;
  descricao: string | null;
  imagem: string | null;
  inicio: string;
  fim: string;
  sorteio_em: string | null;
  status: "aberto" | "encerrado" | "sorteado";
  criado_em: string;
};
export type Pessoa = { id: string; telefone: string; nome: string; email: string | null; criado_em: string };
export type Venda = { pedido: string; data: string | null; valor: number; status: string | null; produto: string | null; imagem: string | null; loja: string | null };
export type Envio = {
  id: string;
  sorteio_id: string;
  pessoa_id: string;
  pedido: string;
  comprovante: string | null;
  status: "pendente" | "aprovado" | "recusado";
  motivo: string | null;
  valor: number | null;
  chances: number;
  auto: boolean;
  criado_em: string;
  decidido_em: string | null;
};

export const FALTA_SQL = "Falta rodar o supabase/ranking.sql no Supabase.";
export const BUCKET = "comprovantes";

// ───────── regras ─────────

/** Telefone só com dígitos, sem o 55 do Brasil. Válido: DDD + 8 ou 9 dígitos. */
export function telefoneLimpo(s: string) {
  let d = (s ?? "").replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  return /^\d{10,11}$/.test(d) ? d : null;
}

/** ID do pedido do ML: só dígitos (o painel mostra "#2000019878014632"). */
export const pedidoLimpo = (s: string) => {
  const d = (s ?? "").replace(/\D/g, "");
  return d.length >= 8 && d.length <= 24 ? d : null;
};

/** R$ 1 = 1 ponto. Centavos não contam, menos o ,99: R$ 34,99 vira 35 pontos. */
export const chancesDe = (valor: number) => {
  const centavos = Math.round((Number(valor) || 0) * 100);
  if (centavos <= 0) return 0;
  return Math.floor(centavos / 100) + (centavos % 100 >= 99 ? 1 : 0);
};

/** "Lucas Martins Souza" → "Lucas M." (o ranking público não mostra nome inteiro). */
export function nomeCurto(nome: string) {
  const p = (nome ?? "").trim().split(/\s+/).filter(Boolean);
  if (!p.length) return "Participante";
  const primeiro = p[0].charAt(0).toUpperCase() + p[0].slice(1).toLowerCase();
  return p.length > 1 ? `${primeiro} ${p[p.length - 1].charAt(0).toUpperCase()}.` : primeiro;
}

/** Data (AAAA-MM-DD) no horário de Brasília. */
const diaBr = (iso: string | Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(iso));

/** "29/11/2026" → "2026-11-29" */
const dataMl = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s ?? "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
};

const VALE = new Set(["IN_REVIEW", "APPROVED"]);
const CAIU = new Set(["REJECTED", "CANCELED", "CANCELLED"]);

/** O que fazer com um envio, olhando a venda no ML. null = ainda não achou (fica pendente). */
function decidir(venda: Venda | undefined, s: Pick<Sorteio, "inicio" | "fim">) {
  if (!venda) return null;
  if (venda.status && CAIU.has(venda.status)) return { status: "recusado" as const, motivo: "Venda cancelada ou não efetivada no Mercado Livre", valor: venda.valor, chances: 0 };
  if (venda.data && (venda.data < diaBr(s.inicio) || venda.data > diaBr(s.fim)))
    return { status: "recusado" as const, motivo: "Compra fora do período deste ranking", valor: venda.valor, chances: 0 };
  if (!venda.status || VALE.has(venda.status)) return { status: "aprovado" as const, motivo: null, valor: venda.valor, chances: chancesDe(venda.valor) };
  return null;
}

// ───────── vendas do Mercado Livre ─────────

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36";
const VENDAS = "https://www.mercadolivre.com.br/affiliate-program/api/dashboard/sales/general";

type VendaMl = { id: string; date: string; productName?: string; productImage?: string; storeName?: string; saleValue?: number; status?: string };

/**
 * Puxa as vendas do painel de afiliado (a mesma lista da aba "Vendas"), pela sessão do ML que a
 * extensão da ACHOU guardou, e grava em rk_vendas. No máximo uma vez a cada `intervalo` segundos.
 */
export async function sincronizarVendas(intervalo = 120): Promise<{ ok: boolean; novas?: number; total?: number; erro?: string; pulou?: boolean }> {
  const { data: cfg } = await db().from("auto_config").select("ml_cookies, rk_sync_em").eq("id", 1).maybeSingle();
  const c = cfg as { ml_cookies?: string | null; rk_sync_em?: string | null } | null;
  if (c?.rk_sync_em && Date.now() - new Date(c.rk_sync_em).getTime() < intervalo * 1000) return { ok: true, pulou: true };
  const marcar = (erro: string | null) => db().from("auto_config").update({ rk_sync_em: new Date().toISOString(), rk_sync_erro: erro }).eq("id", 1);
  if (!c?.ml_cookies) {
    await marcar("Sem a sessão do Mercado Livre: conecte a extensão da ACHOU (Automação › Configurar).");
    return { ok: false, erro: "sem sessão do Mercado Livre" };
  }
  const vistas: VendaMl[] = [];
  try {
    for (let page = 1; page <= 20; page++) {
      const r = await fetch(`${VENDAS}?page=${page}&items_per_page=50&_t=${Date.now()}`, {
        headers: {
          cookie: c.ml_cookies,
          "user-agent": UA,
          accept: "application/json",
          "accept-language": "pt-BR,pt;q=0.9",
          "x-requested-with": "XMLHttpRequest",
          referer: "https://www.mercadolivre.com.br/afiliados/dashboard",
        },
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      if (r.status >= 300 && r.status < 400) throw new Error("a sessão do Mercado Livre expirou: conecte a extensão de novo");
      if (!r.ok) throw new Error(`o Mercado Livre respondeu ${r.status}`);
      const j = (await r.json()) as { item_list?: VendaMl[]; total_results?: number; items_per_page?: number };
      const lista = j.item_list ?? [];
      vistas.push(...lista);
      if (lista.length < (j.items_per_page ?? 50) || vistas.length >= (j.total_results ?? 0)) break;
    }
  } catch (e) {
    const msg = (e as Error).message;
    await marcar(msg);
    return { ok: false, erro: msg };
  }
  const agora = new Date().toISOString();
  const linhas = vistas
    .filter((v) => v?.id)
    .map((v) => ({
      pedido: String(v.id).replace(/\D/g, ""),
      data: dataMl(v.date),
      valor: Number(v.saleValue) || 0,
      status: v.status ?? null,
      produto: v.productName?.slice(0, 200) ?? null,
      imagem: v.productImage ?? null,
      loja: v.storeName?.slice(0, 80) ?? null,
      atualizado_em: agora,
    }));
  let novas = 0;
  if (linhas.length) {
    const { data: ja } = await db().from("rk_vendas").select("pedido").in("pedido", linhas.map((l) => l.pedido));
    novas = linhas.length - (ja?.length ?? 0);
    const { error } = await db().from("rk_vendas").upsert(linhas, { onConflict: "pedido" });
    if (error) {
      await marcar(error.message);
      return { ok: false, erro: error.message };
    }
  }
  await marcar(null);
  await reconferir();
  return { ok: true, novas, total: linhas.length };
}

/**
 * Confere de novo os envios com o que veio do ML: pendente que apareceu → aprova (ou recusa);
 * aprovado pelo robô cuja venda foi cancelada → recusa. Decisão manual do Barr4k não é mexida.
 */
export async function reconferir(sorteioId?: string) {
  let q = db().from("rk_envios").select("id, sorteio_id, pedido, status, auto, valor").or("status.eq.pendente,auto.eq.true");
  if (sorteioId) q = q.eq("sorteio_id", sorteioId);
  const { data: envios } = await q.limit(2000);
  if (!envios?.length) return 0;
  const pedidos = [...new Set(envios.map((e) => e.pedido))];
  const sorteiosIds = [...new Set(envios.map((e) => e.sorteio_id))];
  const [{ data: vendas }, { data: sorteios }] = await Promise.all([
    db().from("rk_vendas").select("*").in("pedido", pedidos),
    db().from("rk_sorteios").select("id, inicio, fim").in("id", sorteiosIds),
  ]);
  const vendaDe = new Map((vendas as Venda[] | null)?.map((v) => [v.pedido, { ...v, valor: Number(v.valor) }]) ?? []);
  const sorteioDe = new Map((sorteios ?? []).map((s) => [s.id, s]));
  let mudou = 0;
  for (const e of envios) {
    const s = sorteioDe.get(e.sorteio_id);
    if (!s) continue;
    const d = decidir(vendaDe.get(e.pedido), s);
    if (!d) continue;
    if (d.status === e.status && Number(e.valor ?? -1) === d.valor) continue;
    if (e.status === "recusado" && !e.auto) continue;
    await db()
      .from("rk_envios")
      .update({ ...d, auto: true, decidido_em: new Date().toISOString() })
      .eq("id", e.id);
    mudou++;
  }
  return mudou;
}

/** Decide um envio recém-chegado (sem esperar a próxima sincronização se a venda já está guardada). */
export async function conferirUm(envioId: string) {
  const { data: e } = await db().from("rk_envios").select("id, sorteio_id, pedido").eq("id", envioId).maybeSingle();
  if (!e) return null;
  const [{ data: v }, { data: s }] = await Promise.all([
    db().from("rk_vendas").select("*").eq("pedido", e.pedido).maybeSingle(),
    db().from("rk_sorteios").select("inicio, fim").eq("id", e.sorteio_id).maybeSingle(),
  ]);
  if (!s) return null;
  const d = decidir(v ? { ...(v as Venda), valor: Number((v as Venda).valor) } : undefined, s);
  if (!d) return null;
  await db()
    .from("rk_envios")
    .update({ ...d, auto: true, decidido_em: new Date().toISOString() })
    .eq("id", envioId);
  return d;
}

// ───────── leitura ─────────

/** Ranking que aparece no /ranking: o aberto mais recente; senão, o último. */
export async function sorteioAtual(): Promise<Sorteio | null> {
  const { data: aberto } = await db().from("rk_sorteios").select("*").eq("status", "aberto").order("criado_em", { ascending: false }).limit(1);
  if (aberto?.length) return aberto[0] as Sorteio;
  const { data } = await db().from("rk_sorteios").select("*").order("criado_em", { ascending: false }).limit(1);
  return (data?.[0] as Sorteio) ?? null;
}

export type Linha = { pessoa: Pessoa; chances: number; valor: number; pedidos: number };

/** Ranking: soma dos pontos aprovados de cada pessoa, do maior pro menor (empate: quem chegou primeiro). */
export async function ranking(sorteioId: string): Promise<Linha[]> {
  const { data: envios } = await db().from("rk_envios").select("pessoa_id, chances, valor").eq("sorteio_id", sorteioId).eq("status", "aprovado").limit(20000);
  const soma = new Map<string, { chances: number; valor: number; pedidos: number }>();
  for (const e of envios ?? []) {
    const s = soma.get(e.pessoa_id) ?? { chances: 0, valor: 0, pedidos: 0 };
    s.chances += e.chances;
    s.valor += Number(e.valor) || 0;
    s.pedidos++;
    soma.set(e.pessoa_id, s);
  }
  if (!soma.size) return [];
  const { data: pessoas } = await db().from("rk_pessoas").select("*").in("id", [...soma.keys()]);
  const porId = new Map((pessoas as Pessoa[] | null)?.map((p) => [p.id, p]) ?? []);
  return [...soma]
    .filter(([id, s]) => porId.has(id) && s.chances > 0)
    .map(([id, s]) => ({ pessoa: porId.get(id)!, ...s }))
    .sort((a, b) => b.chances - a.chances || a.pessoa.criado_em.localeCompare(b.pessoa.criado_em));
}

// ───────── fotos de avatar (sem coluna no banco: o arquivo leva o id da pessoa no nome) ─────────

export const BUCKET_AVATAR = "landings";
export const PASTA_AVATAR = "ranking-avatar";

/** id da pessoa → URL pública da foto. Arquivo: `ranking-avatar/<id>-<carimbo>.<ext>` (o mais novo vale). */
export async function avatares(): Promise<Map<string, string>> {
  const m = new Map<string, string>();
  const { data } = await db().storage.from(BUCKET_AVATAR).list(PASTA_AVATAR, { limit: 1000, sortBy: { column: "name", order: "asc" } });
  for (const f of data ?? []) {
    if (!/^[0-9a-f-]{36}-/.test(f.name)) continue;
    m.set(f.name.slice(0, 36), db().storage.from(BUCKET_AVATAR).getPublicUrl(`${PASTA_AVATAR}/${f.name}`).data.publicUrl);
  }
  return m;
}

/** Iniciais pro avatar sem foto ("Lucas Martins" → "LM"). */
export const iniciais = (nome: string) =>
  nome
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("") || "?";

// ───────── foto de cada prêmio (arquivo `ranking-premio/<ranking>-<1|2|3>-<carimbo>.<ext>`) ─────────

export const PASTA_PREMIO = "ranking-premio";

/** [foto do 1º, do 2º, do 3º] do ranking (null se não tem). */
export async function fotosPremios(sorteioId: string): Promise<(string | null)[]> {
  const fotos: (string | null)[] = [null, null, null];
  const { data } = await db().storage.from(BUCKET_AVATAR).list(PASTA_PREMIO, { limit: 100, search: sorteioId, sortBy: { column: "name", order: "asc" } });
  for (const f of data ?? []) {
    const m = f.name.match(/^([0-9a-f-]{36})-([123])-/);
    if (m?.[1] === sorteioId) fotos[Number(m[2]) - 1] = db().storage.from(BUCKET_AVATAR).getPublicUrl(`${PASTA_PREMIO}/${f.name}`).data.publicUrl;
  }
  return fotos;
}

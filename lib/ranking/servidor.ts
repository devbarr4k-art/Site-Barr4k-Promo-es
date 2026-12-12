// Sorteio de compradores (achou.io/sorteio): só roda no servidor (service_role).
// R$ 1 de compra = 1 entrada. Cada prêmio é sorteado entre todas as entradas (quanto mais entradas, mais chance).
// Tabelas em supabase/ranking.sql (os nomes rk_* ficaram da época do ranking).
import { db } from "@/lib/automacao/db";
import { drandRodada, drandRoundTime, drandUltimaRodada, escolherGanhador, sha256Hex, textoDaLista, type Entrada } from "@/lib/ranking/justo";

export type Sorteio = {
  id: string;
  titulo: string;
  premio: string; // 1º prêmio
  premio2: string | null;
  premio3: string | null;
  descricao: string | null;
  imagem: string | null;
  inicio: string;
  fim: string;
  sorteio_em: string | null; // dia e hora do sorteio
  status: "aberto" | "encerrado" | "sorteado";
  textos?: unknown; // textos da página (lib/ranking/textos.ts)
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
export const FALTA_SQL_GIROS = "Falta rodar a parte nova do supabase/ranking.sql (tabela rk_giros) no Supabase.";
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

/** R$ 1 = 1 entrada. Centavos não contam, menos o ,99: R$ 34,99 vira 35 entradas. */
export const chancesDe = (valor: number) => {
  const centavos = Math.round((Number(valor) || 0) * 100);
  if (centavos <= 0) return 0;
  return Math.floor(centavos / 100) + (centavos % 100 >= 99 ? 1 : 0);
};

/** "Lucas Martins Souza" → "Lucas M." (a página pública não mostra nome inteiro). */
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
    return { status: "recusado" as const, motivo: "Compra fora do período deste sorteio", valor: venda.valor, chances: 0 };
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

/** Sorteio que aparece no /sorteio: o aberto mais recente; senão, o último. */
export async function sorteioAtual(): Promise<Sorteio | null> {
  const { data: aberto } = await db().from("rk_sorteios").select("*").eq("status", "aberto").order("criado_em", { ascending: false }).limit(1);
  if (aberto?.length) return aberto[0] as Sorteio;
  const { data } = await db().from("rk_sorteios").select("*").order("criado_em", { ascending: false }).limit(1);
  return (data?.[0] as Sorteio) ?? null;
}

export type Linha = { pessoa: Pessoa; chances: number; valor: number; pedidos: number };

/** Participantes: soma das entradas aprovadas de cada pessoa, de quem tem mais pra quem tem menos (empate: quem chegou primeiro). */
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

// ───────── sorteio (roleta verificável) ─────────

export type Giro = {
  id: string;
  sorteio_id: string;
  premio: 1 | 2 | 3;
  lista: Entrada[];
  total: number;
  hash_lista: string;
  drand_rodada: number;
  drand_aleatorio: string | null;
  drand_assinatura: string | null;
  bilhete: string | null;
  ganhador_id: string | null;
  ganhador_label: string | null;
  status: "esperando" | "sorteado" | "confirmado" | "descartado";
  criado_em: string;
  sorteado_em: string | null;
};
const COLUNAS_GIRO =
  "id, sorteio_id, premio, lista, total, hash_lista, drand_rodada, drand_aleatorio, drand_assinatura, bilhete, ganhador_id, ganhador_label, status, criado_em, sorteado_em";

/** Nome que aparece na lista pública do sorteio: "Lucas M. #3f9a2c" (o código separa nomes iguais). */
export const rotulo = (p: Pick<Pessoa, "id" | "nome">) => `${nomeCurto(p.nome)} #${p.id.replace(/-/g, "").slice(0, 6)}`;

/** Prêmios que têm nome, na ordem (1º sempre existe). */
export const premiosDe = (s: Pick<Sorteio, "premio" | "premio2" | "premio3">) =>
  ([s.premio, s.premio2, s.premio3] as (string | null)[]).map((nome, i) => ({ n: (i + 1) as 1 | 2 | 3, nome: nome?.trim() || "" })).filter((p) => p.n === 1 || p.nome);

/** Todos os giros do sorteio, do mais antigo pro mais novo (sem a coluna "donos", que é só do servidor). */
export async function giros(sorteioId: string): Promise<Giro[]> {
  const { data, error } = await db().from("rk_giros").select(COLUNAS_GIRO).eq("sorteio_id", sorteioId).order("criado_em", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((g) => ({ ...g, drand_rodada: Number(g.drand_rodada) })) as Giro[];
}

/** Ganhador confirmado de cada prêmio (1, 2, 3). */
export const ganhadores = (lista: Giro[]) => new Map(lista.filter((g) => g.status === "confirmado").map((g) => [g.premio, g]));

const espera = (ms: number) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

/**
 * Sorteia um prêmio: congela a lista (entradas aprovadas; quem já ganhou outro prêmio deste sorteio e
 * quem foi descartado neste prêmio ficam de fora), grava com uma rodada futura do drand e, quando a
 * rodada sai, calcula e grava o ganhador. Leva de 3 a 10 segundos.
 */
export async function sortear(sorteioId: string, premio: 1 | 2 | 3): Promise<{ giro?: Giro; erro?: string }> {
  const { data: s } = await db().from("rk_sorteios").select("*").eq("id", sorteioId).maybeSingle();
  if (!s) return { erro: "Sorteio não encontrado." };
  if (!premiosDe(s as Sorteio).some((p) => p.n === premio)) return { erro: "Esse prêmio não existe neste sorteio." };

  let anteriores: Giro[];
  try {
    anteriores = await giros(sorteioId);
  } catch (e) {
    return { erro: /rk_giros|schema cache|does not exist/i.test((e as Error).message) ? FALTA_SQL_GIROS : (e as Error).message };
  }
  const desteP = anteriores.filter((g) => g.premio === premio);
  if (desteP.some((g) => g.status === "confirmado")) return { erro: "Esse prêmio já tem ganhador confirmado." };
  if (desteP.some((g) => g.status === "sorteado")) return { erro: "Confirme ou descarte o último ganhador desse prêmio antes de sortear de novo." };
  if (desteP.some((g) => g.status === "esperando" && Date.now() - new Date(g.criado_em).getTime() < 60_000))
    return { erro: "Já tem um sorteio desse prêmio rodando. Espere uns segundos." };

  // fora da lista: quem já levou outro prêmio deste sorteio e quem foi descartado neste prêmio
  const fora = new Set<string>();
  for (const g of anteriores) {
    if (!g.ganhador_id) continue;
    if (g.premio !== premio && (g.status === "confirmado" || g.status === "sorteado")) fora.add(g.ganhador_id);
    if (g.premio === premio && g.status === "descartado") fora.add(g.ganhador_id);
  }
  const participantes = (await ranking(sorteioId)).filter((l) => !fora.has(l.pessoa.id) && l.chances > 0);
  if (!participantes.length) return { erro: "Não tem ninguém com entrada aprovada pra sortear." };

  const linhas = participantes
    .map((l) => ({ label: rotulo(l.pessoa), weight: l.chances, dono: l.pessoa.id }))
    .sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
  const lista: Entrada[] = linhas.map(({ label, weight }) => ({ label, weight }));
  const hashLista = await sha256Hex(textoDaLista(lista));

  // duas rodadas à frente da última publicada: o número ainda não existe quando a lista é gravada
  let ultima: number;
  try {
    ultima = await drandUltimaRodada();
  } catch {
    return { erro: "O número público (drand) não respondeu. Tente sortear de novo." };
  }
  const rodada = ultima + 2;
  const { data: criado, error } = await db()
    .from("rk_giros")
    .insert({
      sorteio_id: sorteioId,
      premio,
      lista,
      donos: linhas.map((l) => l.dono),
      total: lista.reduce((t, e) => t + e.weight, 0),
      hash_lista: hashLista,
      drand_rodada: rodada,
    })
    .select("id")
    .single();
  if (error || !criado) return { erro: /rk_giros|schema cache|does not exist/i.test(error?.message ?? "") ? FALTA_SQL_GIROS : (error?.message ?? "Não deu pra sortear.") };

  // espera a rodada sair (~3 a 6 s) e tenta buscar por até ~12 s
  await espera(Math.min(6500, drandRoundTime(rodada) - Date.now() + 400));
  let numero: { aleatorio: string; assinatura: string } | null = null;
  for (let i = 0; i < 12 && !numero; i++) {
    try {
      numero = await drandRodada(rodada);
    } catch {
      await espera(1000);
    }
  }
  if (!numero) {
    await db().from("rk_giros").update({ status: "descartado" }).eq("id", criado.id);
    return { erro: "O número público (drand) não respondeu. Tente sortear de novo." };
  }

  const { bilhete, indice } = await escolherGanhador(lista, hashLista, numero.aleatorio);
  const { data: giro, error: e2 } = await db()
    .from("rk_giros")
    .update({
      drand_aleatorio: numero.aleatorio,
      drand_assinatura: numero.assinatura,
      bilhete: bilhete.toString(),
      ganhador_id: linhas[indice].dono,
      ganhador_label: lista[indice].label,
      status: "sorteado",
      sorteado_em: new Date().toISOString(),
    })
    .eq("id", criado.id)
    .select(COLUNAS_GIRO)
    .single();
  if (e2 || !giro) return { erro: e2?.message ?? "Não deu pra sortear." };
  return { giro: { ...(giro as Giro), drand_rodada: Number(giro.drand_rodada) } };
}

/**
 * Confirma o ganhador sorteado (vale pra página) ou descarta (não respondeu, não pode receber...):
 * descartado fica de fora quando esse prêmio for sorteado de novo. Quando todos os prêmios têm
 * ganhador confirmado, o sorteio vira "sorteado".
 */
export async function decidirGiro(id: string, status: "confirmado" | "descartado") {
  const { data: g, error } = await db().from("rk_giros").update({ status }).eq("id", id).eq("status", "sorteado").select("sorteio_id").maybeSingle();
  if (error) return { erro: error.message };
  if (!g) return { erro: "Esse giro já foi decidido." };
  if (status === "confirmado") {
    const [{ data: s }, lista] = await Promise.all([db().from("rk_sorteios").select("premio, premio2, premio3").eq("id", g.sorteio_id).maybeSingle(), giros(g.sorteio_id)]);
    const ok = ganhadores(lista);
    if (s && premiosDe(s as Sorteio).every((p) => ok.has(p.n))) await db().from("rk_sorteios").update({ status: "sorteado" }).eq("id", g.sorteio_id);
  }
  return { ok: true };
}

export type GanhadorAnterior = Giro & { sorteio: Pick<Sorteio, "titulo" | "premio" | "premio2" | "premio3"> | null; premioNome: string; foto: string | null };

/** Mural "Ganhadores anteriores": giros confirmados de todos os sorteios, do mais novo pro mais antigo. */
export async function ganhadoresAnteriores(semSorteio?: string, limite = 12): Promise<GanhadorAnterior[]> {
  let q = db()
    .from("rk_giros")
    .select(`${COLUNAS_GIRO}, rk_sorteios(titulo, premio, premio2, premio3)`)
    .eq("status", "confirmado")
    .order("sorteado_em", { ascending: false })
    .limit(limite);
  if (semSorteio) q = q.neq("sorteio_id", semSorteio);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const lista = (data ?? []) as unknown as (Giro & { rk_sorteios: GanhadorAnterior["sorteio"] })[];
  const fotos = new Map<string, (string | null)[]>();
  for (const id of new Set(lista.map((g) => g.sorteio_id))) fotos.set(id, await fotosPremios(id).catch(() => [null, null, null]));
  return lista.map(({ rk_sorteios, ...g }) => {
    const nomes = rk_sorteios ? [rk_sorteios.premio, rk_sorteios.premio2, rk_sorteios.premio3] : [];
    return {
      ...g,
      drand_rodada: Number(g.drand_rodada),
      sorteio: rk_sorteios,
      premioNome: nomes[g.premio - 1]?.trim() || "Prêmio surpresa",
      foto: fotos.get(g.sorteio_id)?.[g.premio - 1] ?? null,
    };
  });
}

// ───────── textos da página (painel › Editar site) ─────────

/** Textos da página salvos em "Editar site" (valem pra qualquer sorteio). null = nunca salvou ou falta o SQL. */
export async function textosSite(): Promise<(Record<string, unknown> & { extras?: string[] }) | null> {
  const { data, error } = await db().from("auto_config").select("rk_textos").eq("id", 1).maybeSingle();
  if (error) return null;
  const t = (data as { rk_textos?: unknown } | null)?.rk_textos;
  return t && typeof t === "object" ? (t as Record<string, unknown> & { extras?: string[] }) : null;
}

// Números do Microsoft Clarity pro painel (aba Cookies), pela API de exportação dele.
//
// Limites da API (docs da Microsoft): só os últimos 1 a 3 dias, no máximo 10 pedidos por dia por projeto,
// até 1.000 linhas por pedido. Por isso: cada atualização faz 4 pedidos (geral, aparelho, origem, página)
// e o resultado fica guardado no Storage; o painel só busca de novo depois de 12 horas
// (ou no botão "Atualizar agora", se ainda sobrar pedido no dia).
//
// Gravações e mapas de calor NÃO saem pela API: no painel eles abrem direto no Clarity.
// Precisa de CLARITY_API_TOKEN na Vercel (Clarity › Settings › Data Export › Generate new API token).
import { dbPronto } from "@/lib/automacao/db";
import { gravarJson, lerJson } from "@/lib/landings";

export const CLARITY_PROJETO = process.env.NEXT_PUBLIC_CLARITY_ID || "zwp0aumwpi";
export const linkClarity = (aba = "dashboard") => `https://clarity.microsoft.com/projects/view/${CLARITY_PROJETO}/${aba}?date_d=Last%203%20days`;

const API = "https://www.clarity.ms/export-data/api/v1/project-live-insights";
const ARQUIVO = "clarity.json";
const DIAS = 3;
const VALIDADE = 12 * 3600_000;
const LIMITE_DIA = 10;
const VISOES = { geral: null, aparelho: "Device", origem: "Source", pagina: "URL" } as const;
export type Visao = keyof typeof VISOES;

type Linha = Record<string, string | number | null>;
type Metrica = { metricName: string; information: Linha[] };
export type Resumo = {
  em: string;
  dados: Partial<Record<Visao, Metrica[]>>;
  erro?: string;
  /** pedidos já feitos no dia (UTC), pra não estourar os 10 */
  uso: { dia: string; n: number };
};

export const tokenClarity = () => process.env.CLARITY_API_TOKEN?.trim() || "";
const diaUTC = () => new Date().toISOString().slice(0, 10);

async function lerGuardado(): Promise<Resumo | null> {
  if (!dbPronto()) return null;
  try {
    const j = (await lerJson(ARQUIVO)) as Resumo | null;
    return j && typeof j === "object" && j.em ? j : null;
  } catch {
    return null;
  }
}

async function pedir(token: string, dimensao: string | null): Promise<Metrica[]> {
  const u = new URL(API);
  u.searchParams.set("numOfDays", String(DIAS));
  if (dimensao) u.searchParams.set("dimension1", dimensao);
  const r = await fetch(u, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (r.status === 401 || r.status === 403) throw new Error("O token do Clarity não vale mais (gere outro em Settings › Data Export).");
  if (r.status === 429) throw new Error("O Clarity já atendeu os 10 pedidos de hoje; amanhã atualiza sozinho.");
  if (!r.ok) throw new Error(`O Clarity respondeu ${r.status}.`);
  const j = (await r.json()) as unknown;
  return Array.isArray(j) ? (j as Metrica[]).filter((m) => m && typeof m.metricName === "string" && Array.isArray(m.information)) : [];
}

/** Os números guardados; busca de novo no Clarity se passaram 12 horas (ou `forcar`, se sobrar pedido no dia). */
export async function resumoClarity(forcar = false): Promise<{ resumo: Resumo | null; aviso?: string }> {
  const token = tokenClarity();
  const guardado = await lerGuardado();
  if (!token) return { resumo: guardado };
  const velho = !guardado || Date.now() - new Date(guardado.em).getTime() > VALIDADE;
  const uso = guardado?.uso?.dia === diaUTC() ? guardado.uso : { dia: diaUTC(), n: 0 };
  const pedidos = Object.keys(VISOES).length;
  if (!(velho || forcar)) return { resumo: guardado };
  if (uso.n + pedidos > LIMITE_DIA) {
    return { resumo: guardado, aviso: "Hoje já foram usados os pedidos do Clarity (são 10 por dia). Amanhã atualiza sozinho." };
  }
  const novo: Resumo = { em: new Date().toISOString(), dados: {}, uso: { dia: uso.dia, n: uso.n } };
  try {
    for (const [visao, dim] of Object.entries(VISOES) as [Visao, string | null][]) {
      novo.uso.n++;
      novo.dados[visao] = await pedir(token, dim);
    }
  } catch (e) {
    // deu erro no meio: guarda o uso (pra não repetir o pedido) e mantém os números antigos na tela
    const comErro: Resumo = { ...(guardado ?? novo), uso: novo.uso, erro: (e as Error).message };
    if (dbPronto()) await gravarJson(ARQUIVO, comErro).catch(() => {});
    return { resumo: comErro };
  }
  if (dbPronto()) await gravarJson(ARQUIVO, novo).catch(() => {});
  return { resumo: novo };
}

// ───────── leitura dos números ─────────
// A Microsoft só documenta os campos do "Traffic" (totalSessionCount, totalBotSessionCount, distantUserCount,
// PagesPerSessionPercentage). Os outros são lidos pelo jeito do nome do campo, sem depender de grafia exata.

const nomeMetrica = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
const numero = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) ? n : null;
};

/** Primeiro campo numérico da linha cujo nome bate com o padrão. */
export function campo(l: Linha | undefined, ...padroes: RegExp[]): number | null {
  if (!l) return null;
  for (const re of padroes) {
    for (const [k, v] of Object.entries(l)) if (re.test(k)) {
      const n = numero(v);
      if (n !== null) return n;
    }
  }
  return null;
}

export function metrica(lista: Metrica[] | undefined, ...nomes: string[]): Linha[] {
  const alvo = nomes.map(nomeMetrica);
  return lista?.find((m) => alvo.includes(nomeMetrica(m.metricName)))?.information ?? [];
}

/** Nome do grupo (aparelho, origem, página) na linha: o campo de texto que não é número. */
export function rotulo(l: Linha, dimensao: string): string {
  const k = Object.keys(l).find((x) => nomeMetrica(x) === nomeMetrica(dimensao));
  const v = k ? l[k] : null;
  return typeof v === "string" && v.trim() ? v.trim() : "Outros";
}

export const DIMENSAO: Record<Exclude<Visao, "geral">, string> = { aparelho: "Device", origem: "Source", pagina: "URL" };

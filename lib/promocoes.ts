import { db, dbPronto } from "@/lib/automacao/db";
import { codigoProduto } from "@/lib/automacao/curto";
import { classificar, nichosDe, type Ensino } from "@/lib/automacao/nicho";
import { lerEnsino } from "@/lib/automacao/ensino";
import { BUCKET, garantirBucket } from "@/lib/landings";

// Vitrine pública (achou.io/promocoes): as ofertas que o robô JÁ disparou nos grupos.
// Tudo sai do texto do post (título, preço, desconto, cupom). O banco guarda 30 dias de ofertas.

export type Promo = {
  id: string;
  titulo: string;
  img: string | null;
  preco: number | null;
  de: number | null;
  desconto: number | null;
  cupom: string | null;
  oficial: boolean;
  link: string;
  nichos: string[];
  em: string;
  busca: string; // título/texto sem acento, pra pesquisa
};

import type { Ordem } from "@/lib/promo-ordem";

export const POR_PAGINA = 24;

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const valor = (s?: string) => {
  if (!s) return null;
  const n = Number(s.replace(/[^\d,]/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};

type Linha = { id: string; texto_final: string | null; imagem: string | null; nicho: string | null; enviado_em: string | null; link_afiliado: string | null };

function montar(o: Linha, ensino: Ensino): Promo | null {
  const t = (o.texto_final ?? "").replace(/\r/g, "");
  if (!t || !o.enviado_em) return null;
  // título: a linha "🔥 *Nome do produto*"; senão a primeira em negrito
  const titulo = (t.match(/🔥\s*\*([^*\n]+)\*/)?.[1] ?? t.match(/\*([^*\n]{6,})\*/)?.[1] ?? t.split("\n")[0]).trim();
  const preco = valor(t.match(/Por:?\s*\*?R\$\s?([\d.,]+\d)/i)?.[1]);
  const de = valor(t.match(/De:?\s*~?R\$\s?([\d.,]+\d)/i)?.[1]);
  const pct = Number(t.match(/\((\d{1,2})% OFF\)/i)?.[1]);
  const desconto = pct > 0 ? pct : preco && de && de > preco ? Math.round((1 - preco / de) * 100) : null;
  const cupom = t.match(/Cupom:\s*\*?([A-Z0-9_-]{3,30})\*?/i)?.[1]?.toUpperCase() ?? null;
  const codigo = o.link_afiliado ? codigoProduto(o.link_afiliado) : null;
  // o link curto conta o clique e leva o código de afiliado
  const link = codigo ? `/o/${codigo}` : o.link_afiliado ?? t.match(/https?:\/\/\S+/)?.[0] ?? "";
  if (!link) return null;
  return {
    id: o.id,
    titulo,
    img: o.imagem,
    preco,
    de: de && preco && de > preco ? de : null,
    desconto,
    cupom,
    oficial: /loja oficial/i.test(t),
    link,
    // ofertas antigas (antes dos grupos por nicho) não têm categoria: o mesmo filtro do robô decide
    nichos: o.nicho ? nichosDe(o.nicho) : nichosDe(classificar(titulo, t, null, ensino)),
    em: o.enviado_em,
    busca: semAcento(`${titulo} ${t}`),
  };
}

// "Zerar promoções" do painel: a página só mostra o que foi enviado depois dessa data.
// Não apaga nada do banco (links achou.io/o, métricas e histórico continuam); dá pra desfazer.
const INICIO = "promocoes.json";

export async function lerInicioPromos(): Promise<string | null> {
  if (!dbPronto()) return null;
  try {
    const { data } = await db().storage.from(BUCKET).download(INICIO);
    if (!data) return null;
    const j = JSON.parse(await data.text()) as { desde?: string | null };
    return j.desde && !Number.isNaN(Date.parse(j.desde)) ? j.desde : null;
  } catch {
    return null;
  }
}

export async function gravarInicioPromos(desde: string | null) {
  await garantirBucket();
  const corpo = new Blob([JSON.stringify({ desde })], { type: "application/json" });
  const { error } = await db().storage.from(BUCKET).upload(INICIO, corpo, { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error(`Storage: ${error.message}`);
  memo = null;
}

// a lista muda a cada disparo (minutos): guarda 60 s por servidor pra não ler o banco a cada visita
let memo: { em: number; lista: Promo[] } | null = null;

export async function todasPromos(): Promise<Promo[]> {
  if (memo && Date.now() - memo.em < 60_000) return memo.lista;
  if (!dbPronto()) return [];
  const desde = await lerInicioPromos();
  let busca = db()
    .from("auto_ofertas")
    .select("id, texto_final, imagem, nicho, enviado_em, link_afiliado")
    .eq("status", "enviada");
  if (desde) busca = busca.gt("enviado_em", desde);
  const { data } = await busca.order("enviado_em", { ascending: false }).limit(1500);
  const ensino = await lerEnsino().catch(() => ({}) as Ensino);
  const lista = ((data ?? []) as Linha[]).map((o) => montar(o, ensino)).filter((x): x is Promo => !!x);
  memo = { em: Date.now(), lista };
  return lista;
}

export type Filtro = { q?: string; cat?: string; min?: number; max?: number; ordem?: Ordem; pagina?: number };

export async function buscarPromos(f: Filtro) {
  let l = await todasPromos();
  const termos = semAcento(f.q ?? "").split(/\s+/).filter((x) => x.length > 1);
  if (termos.length) l = l.filter((p) => termos.every((x) => p.busca.includes(x)));
  if (f.cat) l = l.filter((p) => p.nichos.includes(f.cat!));
  if (f.min) l = l.filter((p) => p.preco !== null && p.preco >= f.min!);
  if (f.max) l = l.filter((p) => p.preco !== null && p.preco <= f.max!);
  const ordem = f.ordem ?? "recente";
  if (ordem === "desconto") l = [...l].sort((a, b) => (b.desconto ?? 0) - (a.desconto ?? 0));
  if (ordem === "menor") l = [...l].sort((a, b) => (a.preco ?? Infinity) - (b.preco ?? Infinity));
  if (ordem === "maior") l = [...l].sort((a, b) => (b.preco ?? -1) - (a.preco ?? -1));
  const total = l.length;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(Math.max(1, f.pagina ?? 1), paginas);
  return { itens: l.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA), total, pagina, paginas };
}

export async function promoPorId(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const l = await todasPromos();
  return l.find((p) => p.id === id) ?? null;
}

/** "há 3 min", "há 2 h", "há 4 dias" */
export function haQuanto(iso: string, agora = Date.now()) {
  const min = Math.max(1, Math.round((agora - new Date(iso).getTime()) / 60000));
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return `há ${d} ${d === 1 ? "dia" : "dias"}`;
}

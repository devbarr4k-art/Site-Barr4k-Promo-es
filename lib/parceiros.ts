// Links de parceiro: achou.io/r/gaules grava um cookie com o parceiro e cada evento do funil
// (visita, clique, cadastro, grupo, oferta) leva esse parceiro junto. Tabela em supabase/parceiros.sql.
import { db, dbPronto } from "@/lib/automacao/db";
import { NICHOS_LANDING } from "@/lib/config";

export const COOKIE_PARCEIRO = "achou_p";
export const DIAS_PARCEIRO = 30; // vale o último link de parceiro aberto nos últimos 30 dias
export const SLUG = /^[a-z0-9][a-z0-9-]{1,29}$/;

export type Parceiro = { slug: string; nome: string; criado_em: string; destino?: string };

/** Para onde o link do parceiro pode levar: home, todos os grupos, a página de cada grupo, Premiações e Promoções. */
export function destinos() {
  return [
    { valor: "/", nome: "Home (geral)" },
    { valor: "/grupos", nome: "Todos os grupos" },
    ...NICHOS_LANDING.map((n) => ({ valor: `/grupos/${n.id}`, nome: `Grupo ${n.nome.replace(/^ACHOU\s*/i, "")}` })),
    { valor: "/sorteio", nome: "Premiações" },
    { valor: "/promocoes", nome: "Promoções" },
  ];
}
export const destinoValido = (v: unknown): v is string => typeof v === "string" && destinos().some((d) => d.valor === v);
export const nomeDestino = (v?: string) => destinos().find((d) => d.valor === (v || "/"))?.nome ?? "Home (geral)";

/** "Gaulês TV!" → "gaules-tv" */
export function slugDe(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/, "");
}

/** Parceiro do cookie da requisição (quem chegou por achou.io/r/…), ou null. */
export function parceiroDe(req: Request) {
  const m = (req.headers.get("cookie") ?? "").match(
    new RegExp(`(?:^|;\\s*)${COOKIE_PARCEIRO}=([^;]+)`),
  );
  const v = m ? decodeURIComponent(m[1]) : "";
  return SLUG.test(v) ? v : null;
}

export async function listarParceiros(): Promise<Parceiro[] | null> {
  if (!dbPronto()) return [];
  let r = await db().from("parceiros").select("slug, nome, criado_em, destino").order("criado_em", { ascending: false });
  // coluna "destino" ainda não existe (parte nova do SQL não rodada): lista sem ela
  if (r.error) r = (await db().from("parceiros").select("slug, nome, criado_em").order("criado_em", { ascending: false })) as typeof r;
  if (r.error) return null; // tabela ainda não criada (falta rodar o SQL)
  return (r.data ?? []) as Parceiro[];
}

/** O parceiro existe? Devolve pra onde o link dele leva (home se não tiver destino). */
export async function destinoDoParceiro(slug: string): Promise<string | null> {
  if (!dbPronto() || !SLUG.test(slug)) return null;
  let r = await db().from("parceiros").select("slug, destino").eq("slug", slug).maybeSingle();
  if (r.error) r = (await db().from("parceiros").select("slug").eq("slug", slug).maybeSingle()) as typeof r;
  if (!r.data) return null;
  const d = (r.data as { destino?: string }).destino;
  return destinoValido(d) ? d : "/";
}

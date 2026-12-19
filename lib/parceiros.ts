// Links de parceiro: achou.io/r/gaules grava um cookie com o parceiro e cada evento do funil
// (visita, clique, cadastro, grupo, oferta) leva esse parceiro junto. Tabela em supabase/parceiros.sql.
import { db, dbPronto } from "@/lib/automacao/db";

export const COOKIE_PARCEIRO = "achou_p";
export const DIAS_PARCEIRO = 30; // vale o último link de parceiro aberto nos últimos 30 dias
export const SLUG = /^[a-z0-9][a-z0-9-]{1,29}$/;

export type Parceiro = { slug: string; nome: string; criado_em: string };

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
  const { data, error } = await db()
    .from("parceiros")
    .select("slug, nome, criado_em")
    .order("criado_em", { ascending: false });
  if (error) return null; // tabela ainda não criada (falta rodar o SQL)
  return (data ?? []) as Parceiro[];
}

export async function parceiroExiste(slug: string) {
  if (!dbPronto() || !SLUG.test(slug)) return false;
  const { data } = await db()
    .from("parceiros")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();
  return !!data;
}

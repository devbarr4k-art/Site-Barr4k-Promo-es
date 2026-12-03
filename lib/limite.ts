import { createHash } from "crypto";
import { db, dbPronto } from "@/lib/automacao/db";

// Limite de tentativas por IP (tabela "limites" + função bater_limite do supabase/seguranca.sql).
// Se o SQL ainda não rodou ou o banco cair, deixa passar: o limite nunca derruba o site.

/** IP de quem chamou (na Vercel vem no x-forwarded-for), guardado só como hash. */
export function ipDe(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "?";
  return createHash("sha256").update(`achou:${ip}`).digest("hex").slice(0, 24);
}

/** true = pode seguir; false = passou do limite (`max` vezes em `janela` segundos). */
export async function dentroDoLimite(chave: string, max: number, janela: number) {
  if (!dbPronto()) return true;
  try {
    const { data, error } = await db().rpc("bater_limite", { p_chave: chave.slice(0, 120), p_max: max, p_janela: janela });
    if (error) return true;
    return data !== false;
  } catch {
    return true;
  }
}

export const MUITAS = "Muitas tentativas. Espere uns minutos e tente de novo.";

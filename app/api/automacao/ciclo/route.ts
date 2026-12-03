import { NextResponse } from "next/server";
import { ciclo } from "@/lib/automacao/ciclo";
import { db, dbPronto } from "@/lib/automacao/db";
import { timingSafeEqual } from "crypto";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Chamado pelo pg_cron do Supabase a cada minuto. Tem trava interna (no máximo 1 ciclo a cada 40 s).
// Só o cron do Supabase dispara: ele manda o header x-cron com a senha guardada em auto_config.cron_segredo
// (criada pelo supabase/seguranca.sql). Enquanto o SQL não rodou, a coluna não existe e segue aberto como antes.
async function autorizado(req: Request) {
  const { data, error } = await db().from("auto_config").select("cron_segredo").eq("id", 1).maybeSingle();
  if (error) return /cron_segredo/.test(error.message);
  const s = (data as { cron_segredo?: string | null } | null)?.cron_segredo;
  if (!s) return true;
  const h = req.headers.get("x-cron") ?? "";
  return h.length === s.length && timingSafeEqual(Buffer.from(h), Buffer.from(s));
}

export async function GET(req: Request) {
  if (!dbPronto()) return NextResponse.json({ erro: "banco não configurado" }, { status: 503 });
  if (!(await autorizado(req))) return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  try {
    return NextResponse.json(await ciclo(), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ erro: (e as Error).message }, { status: 500 });
  }
}

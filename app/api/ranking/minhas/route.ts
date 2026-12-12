import { NextResponse } from "next/server";
import { db, dbPronto } from "@/lib/automacao/db";
import { dentroDoLimite, ipDe, MUITAS } from "@/lib/limite";
import { nomeCurto, telefoneLimpo } from "@/lib/ranking/servidor";

export const dynamic = "force-dynamic";

// "Minhas entradas": a pessoa digita o telefone e vê os pedidos dela no sorteio.
// Mostra só o fim do ID do pedido, o valor e o status: nada de nome completo, e-mail ou telefone.
export async function POST(req: Request) {
  if (!dbPronto()) return NextResponse.json({ ok: false, erro: "O sorteio ainda não está ligado." }, { status: 503 });
  if (!(await dentroDoLimite(`rk-minhas:${ipDe(req)}`, 20, 600))) return NextResponse.json({ ok: false, erro: MUITAS }, { status: 429 });
  const b = (await req.json().catch(() => null)) as { telefone?: string; sorteio?: string } | null;
  const tel = telefoneLimpo(b?.telefone ?? "");
  if (!tel) return NextResponse.json({ ok: false, erro: "Confira o telefone (com DDD)." }, { status: 400 });
  const sorteio = String(b?.sorteio ?? "").slice(0, 40);

  const { data: p } = await db().from("rk_pessoas").select("id, nome").eq("telefone", tel).maybeSingle();
  if (!p) return NextResponse.json({ ok: true, nome: null, envios: [], chances: 0 });
  const { data: envios } = await db()
    .from("rk_envios")
    .select("pedido, status, motivo, valor, chances, criado_em")
    .eq("pessoa_id", p.id)
    .eq("sorteio_id", sorteio)
    .order("criado_em", { ascending: false })
    .limit(100);
  const lista = (envios ?? []).map((e) => ({
    pedido: `•••${e.pedido.slice(-5)}`,
    status: e.status,
    motivo: e.status === "recusado" ? e.motivo : null,
    valor: e.status === "aprovado" ? Number(e.valor) || 0 : null,
    chances: e.status === "aprovado" ? e.chances : 0,
    quando: e.criado_em,
  }));
  return NextResponse.json({ ok: true, nome: nomeCurto(p.nome), envios: lista, chances: lista.reduce((t, e) => t + e.chances, 0) });
}

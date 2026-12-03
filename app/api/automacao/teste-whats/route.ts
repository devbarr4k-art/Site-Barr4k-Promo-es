import { NextResponse } from "next/server";
import { isLoggedIn } from "@/lib/auth";
import { testarWhats, whatsLigado } from "@/lib/automacao/whatsapp";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Painel: manda um teste (só texto e com foto) pra um grupo/canal e mostra o que a Evolution respondeu.
export async function POST(req: Request) {
  if (!(await isLoggedIn())) return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  if (!whatsLigado()) return NextResponse.json({ erro: "WhatsApp não configurado na Vercel (Evolution)." }, { status: 400 });
  const { chat, foto, encaminhar } = await req.json().catch(() => ({}));
  if (typeof chat !== "string" || !/@(g\.us|newsletter)$/.test(chat)) return NextResponse.json({ erro: "chat inválido" }, { status: 400 });
  return NextResponse.json(await testarWhats(chat, typeof foto === "string" ? foto : null, encaminhar && /@newsletter$/.test(encaminhar.jid) ? { jid: String(encaminhar.jid), name: String(encaminhar.name ?? "") } : undefined), { headers: { "cache-control": "no-store" } });
}

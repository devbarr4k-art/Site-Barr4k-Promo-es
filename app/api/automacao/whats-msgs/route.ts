import { NextResponse } from "next/server";
import { isLoggedIn } from "@/lib/auth";
import { ultimasMensagens, whatsLigado } from "@/lib/automacao/whatsapp";

export const dynamic = "force-dynamic";

// Painel (só admin, só leitura): o que a Evolution registrou nas últimas mensagens de um canal/grupo.
export async function GET(req: Request) {
  if (!(await isLoggedIn())) return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  if (!whatsLigado()) return NextResponse.json({ erro: "WhatsApp não configurado" }, { status: 400 });
  const jid = new URL(req.url).searchParams.get("jid") ?? "";
  if (!/^[\d-]+@(g\.us|newsletter)$/.test(jid)) return NextResponse.json({ erro: "jid inválido" }, { status: 400 });
  return NextResponse.json(await ultimasMensagens(jid), { headers: { "cache-control": "no-store" } });
}

import { NextResponse } from "next/server";
import { checkPassword, startSession } from "@/lib/auth";
import { dentroDoLimite, ipDe, MUITAS } from "@/lib/limite";

export async function POST(req: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "ADMIN_PASSWORD não configurada no servidor." }, { status: 500 });
  }
  // no máximo 8 tentativas a cada 15 min por IP: chutar a senha fica inviável
  if (!(await dentroDoLimite(`login:${ipDe(req)}`, 8, 900))) return NextResponse.json({ error: MUITAS }, { status: 429 });
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (!checkPassword(String(password ?? ""))) {
    await new Promise((r) => setTimeout(r, 800)); // freia quem tenta adivinhar
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }
  await startSession();
  return NextResponse.json({ ok: true });
}

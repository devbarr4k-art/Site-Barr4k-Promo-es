import { NextResponse } from "next/server";
import { isLoggedIn } from "@/lib/auth";
import { qrWhats, quedaWhats, statusWhats, whatsLigado } from "@/lib/automacao/whatsapp";

export const dynamic = "force-dynamic";

// Status da conexão do WhatsApp e, se preciso, o QR code — pra conectar dentro do painel.
export async function GET(req: Request) {
  if (!(await isLoggedIn())) return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  if (!whatsLigado()) return NextResponse.json({ ligado: false }, { headers: { "cache-control": "no-store" } });
  const status = await statusWhats();
  // qr=1: botão do painel. qr=renovar: troca o QR vencido, só enquanto espera a leitura
  // (pedir conexão nova com ela fechada, logo depois de ler o QR, derruba a sessão)
  const pedido = new URL(req.url).searchParams.get("qr");
  const qr = (pedido === "1" && status !== "conectado") || (pedido === "renovar" && status === "conectando") ? await qrWhats() : null;
  const queda = status === "desligado" ? await quedaWhats() : null;
  return NextResponse.json({ ligado: true, status, qr: qr?.qr ?? null, erro: qr?.erro ?? null, queda }, { headers: { "cache-control": "no-store" } });
}

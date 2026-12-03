import { NextResponse } from "next/server";
import { blobPronto, chaveValida, leadExiste } from "@/lib/leads";
import { dentroDoLimite, ipDe } from "@/lib/limite";

// O navegador de quem já se cadastrou pergunta se o cadastro ainda existe.
// Se o painel excluiu, o site mostra o formulário de novo. A chave é aleatória: não revela nada de ninguém.
export async function POST(req: Request) {
  const { k } = await req.json().catch(() => ({ k: null }));
  if (!chaveValida(k)) return NextResponse.json({ existe: false });
  if (!(await dentroDoLimite(`existe:${ipDe(req)}`, 60, 600))) return NextResponse.json({ existe: true });
  try {
    return NextResponse.json({ existe: await leadExiste(k) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    // na dúvida (Blob fora), não apaga o acesso de ninguém
    return NextResponse.json({ existe: true, falhou: !blobPronto() || undefined });
  }
}

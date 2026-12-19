import { NextResponse } from "next/server";
import { COOKIE_PARCEIRO, DIAS_PARCEIRO, SLUG, destinoDoParceiro } from "@/lib/parceiros";

export const dynamic = "force-dynamic";

// Link de parceiro: achou.io/r/gaules → marca o navegador com o parceiro (30 dias) e leva pro destino
// escolhido no painel (home, página de um grupo, Premiações…).
// O utm_source faz o parceiro aparecer também em "De onde vêm" no painel.
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug).toLowerCase();
  const semCache = { "cache-control": "no-store" };
  const destino = SLUG.test(slug) ? await destinoDoParceiro(slug).catch(() => null) : null;
  // link que não existe (ou foi excluído): só vai pra home, sem marcar ninguém
  if (!destino) return NextResponse.redirect(new URL("/", req.url), { status: 302, headers: semCache });

  const alvo = new URL(destino, req.url);
  alvo.searchParams.set("utm_source", slug);
  const res = NextResponse.redirect(alvo, { status: 302, headers: semCache });
  res.cookies.set(COOKIE_PARCEIRO, slug, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DIAS_PARCEIRO * 86_400,
  });
  return res;
}

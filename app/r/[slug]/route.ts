import { NextResponse } from "next/server";
import {
  COOKIE_PARCEIRO,
  DIAS_PARCEIRO,
  SLUG,
  parceiroExiste,
} from "@/lib/parceiros";

export const dynamic = "force-dynamic";

// Link de parceiro: achou.io/r/gaules → marca o navegador com o parceiro (30 dias) e leva pra home.
// O utm_source faz o parceiro aparecer também em "De onde vêm" no painel.
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const slug = decodeURIComponent((await params).slug).toLowerCase();
  const home = new URL("/", req.url);
  if (!SLUG.test(slug) || !(await parceiroExiste(slug).catch(() => false))) {
    return NextResponse.redirect(home, {
      status: 302,
      headers: { "cache-control": "no-store" },
    });
  }
  home.searchParams.set("utm_source", slug);
  const res = NextResponse.redirect(home, {
    status: 302,
    headers: { "cache-control": "no-store" },
  });
  res.cookies.set(COOKIE_PARCEIRO, slug, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DIAS_PARCEIRO * 86_400,
  });
  return res;
}

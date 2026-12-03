import { NextResponse } from "next/server";
import { nichosDoSite } from "@/lib/landings";

// Lista pública dos grupos com landing (pro popup "Tudo certo!" sugerir os outros grupos).
// Só dados que já aparecem no site: nome, cor, ícone e o endereço da landing.
export const dynamic = "force-dynamic";

export async function GET() {
  const { comLanding, cfg } = await nichosDoSite();
  const grupos = comLanding
    .filter((n) => !cfg.landings[n.id]?.oculta)
    .map((n) => ({ id: n.id, nome: n.nome, cor: n.cor, emoji: n.emoji, img: n.img ?? null, w: n.w ?? 512, h: n.h ?? 512 }));
  return NextResponse.json(grupos, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}

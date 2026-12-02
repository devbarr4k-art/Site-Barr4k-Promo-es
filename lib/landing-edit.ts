import type { Nicho } from "@/lib/config";

// Tipos e a mescla das edições do painel (Landing Pages); sem nada de servidor, serve pro navegador também.
export type PostEdit = {
  nome: string;
  img: string;
  w: number;
  h: number;
  de: number;
  por: number;
  chamada?: string;
  fechamento?: string;
};
export type LandingEdit = { frase?: string; posts?: PostEdit[]; em?: string };
export type Landings = Record<string, LandingEdit>;

/** Nicho com as edições do painel por cima do padrão. */
export function aplicarLanding(n: Nicho, e?: LandingEdit): Nicho {
  if (!e || !n.hero) return n;
  const vitrine = n.hero.vitrine.map((v, i) => {
    const p = e.posts?.[i];
    if (!p) return v;
    return { ...v, nome: p.nome || v.nome, img: p.img || v.img, w: p.w || v.w, h: p.h || v.h, de: p.de || v.de, por: p.por || v.por, chamada: p.chamada, fechamento: p.fechamento };
  });
  return { ...n, hero: { ...n.hero, frase: e.frase?.trim() || n.hero.frase, vitrine } };
}

import type { Depoimento, Nicho } from "@/lib/config";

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
// tópico da lista do topo + card do "O que cai no grupo"
export type CatEdit = { nome: string; ex: string; img: string; w: number; h: number };
// card do grupo organizado na comparação ("O mesmo produto, outro grupo")
export type DestaqueEdit = { nome: string; img: string; w: number; h: number; de: number; por: number };

// avaliação de membro ("Quem entrou, comprou.")
export type ProvaEdit = Pick<Depoimento, "nome" | "cidade" | "produto" | "texto" | "avatar" | "foto" | "foco" | "economia">;

// ícone 3D do grupo (cards de /grupos, home, filtro das Promoções)
export type IconeEdit = { img: string; w: number; h: number };

export type LandingEdit = {
  icone?: IconeEdit;
  frase?: string;
  final?: string;
  posts?: PostEdit[];
  cats?: CatEdit[];
  destaque?: DestaqueEdit;
  // quando existe, substitui a lista inteira de avaliações da landing
  provas?: ProvaEdit[];
  oculta?: boolean;
  em?: string;
};
export type Landings = Record<string, LandingEdit>;
// o arquivo inteiro: edições por landing + ordem dos grupos no site
export type ConfigLandings = { landings: Landings; ordem?: string[] };

/** Nicho com as edições do painel por cima do padrão. */
export function aplicarLanding(n0: Nicho, e?: LandingEdit): Nicho {
  const n = e?.icone?.img ? { ...n0, img: e.icone.img, w: e.icone.w, h: e.icone.h } : n0;
  if (!e || !n.hero) return n;
  const vitrine = n.hero.vitrine.map((v, i) => {
    const p = e.posts?.[i];
    if (!p) return v;
    return { ...v, nome: p.nome || v.nome, img: p.img || v.img, w: p.w || v.w, h: p.h || v.h, de: p.de || v.de, por: p.por || v.por, chamada: p.chamada, fechamento: p.fechamento };
  });
  const cats = n.hero.cats.map((c, i) => {
    const x = e.cats?.[i];
    if (!x) return c;
    return { ...c, nome: x.nome || c.nome, ex: x.ex || c.ex, img: x.img || c.img, w: x.w || c.w, h: x.h || c.h };
  });
  const base = n.hero.destaque ?? n.hero.vitrine[0];
  const d = e.destaque;
  const destaque = d
    ? { ...base, nome: d.nome || base.nome, img: d.img || base.img, w: d.w || base.w, h: d.h || base.h, de: d.de || base.de, por: d.por || base.por }
    : n.hero.destaque;
  return {
    ...n,
    hero: {
      ...n.hero,
      frase: e.frase?.trim() || n.hero.frase,
      final: e.final?.trim() || n.hero.final,
      vitrine,
      cats,
      destaque,
      provas: e.provas?.length ? e.provas : n.hero.provas,
    },
  };
}

/** Grupos na ordem escolhida no painel, sem os ocultos. */
export function organizar<T extends { id: string }>(lista: T[], cfg: ConfigLandings, comOcultos = false): T[] {
  const ordem = cfg.ordem ?? [];
  const pos = (id: string) => {
    const i = ordem.indexOf(id);
    return i < 0 ? ordem.length + lista.findIndex((x) => x.id === id) : i;
  };
  return lista.filter((x) => comOcultos || !cfg.landings[x.id]?.oculta).sort((a, b) => pos(a.id) - pos(b.id));
}

"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

// A mesma rolagem suave da home (Lenis), pras páginas de grupo.
// Links pra uma âncora da própria página deslizam até ela, descontando o menu fixo.
// Voltar/avançar do navegador mantém a posição; só link novo leva pro topo.
let voltando = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => { voltando = true; });

export function SmoothScroll() {
  const caminho = usePathname();
  const ref = useRef<Lenis | null>(null);

  // Página nova sempre abre no topo (o Lenis guardava a posição da página anterior).
  useEffect(() => {
    if (voltando) { voltando = false; return; }
    if (location.hash) return;
    const topo = () => {
      window.scrollTo(0, 0);
      ref.current?.scrollTo(0, { immediate: true, force: true });
    };
    topo();
    const q = requestAnimationFrame(topo);
    const t = window.setTimeout(topo, 80);
    return () => {
      cancelAnimationFrame(q);
      window.clearTimeout(t);
    };
  }, [caminho]);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1 });
    ref.current = lenis;
    let quadro = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      quadro = requestAnimationFrame(raf);
    };
    quadro = requestAnimationFrame(raf);

    const clique = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || !a.hash || a.pathname !== location.pathname) return;
      const alvo = document.querySelector(a.hash);
      if (!alvo) return;
      e.preventDefault();
      lenis.scrollTo(alvo as HTMLElement, { offset: -90 });
    };
    document.addEventListener("click", clique);

    return () => {
      document.removeEventListener("click", clique);
      cancelAnimationFrame(quadro);
      lenis.destroy();
      ref.current = null;
    };
  }, []);

  return null;
}

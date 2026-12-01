"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// A mesma rolagem suave da home (Lenis), pras páginas de grupo.
// Links pra uma âncora da própria página deslizam até ela, descontando o menu fixo.
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1 });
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
    };
  }, []);

  return null;
}

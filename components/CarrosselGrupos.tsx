"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Carrossel horizontal com setas (e arrastar no celular). Os cards vêm prontos como children. */
export function CarrosselGrupos({ children, rotulo }: { children: React.ReactNode; rotulo: string }) {
  const trilho = useRef<HTMLDivElement>(null);
  const [pode, setPode] = useState({ antes: false, depois: true });

  const medir = useCallback(() => {
    const t = trilho.current;
    if (!t) return;
    setPode({ antes: t.scrollLeft > 4, depois: t.scrollLeft + t.clientWidth < t.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const t = trilho.current;
    if (!t) return;
    // primeira medida depois do layout (setState fora do render)
    const id = requestAnimationFrame(medir);
    t.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(id);
      t.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, [medir]);

  const andar = (dir: 1 | -1) => {
    const t = trilho.current;
    if (!t) return;
    // pula uma "página" de cards, parando sempre no começo de um card
    const cards = [...t.children] as HTMLElement[];
    const passo = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : t.clientWidth;
    const porTela = Math.max(1, Math.round(t.clientWidth / passo));
    const atual = Math.round(t.scrollLeft / passo);
    const alvo = Math.max(0, Math.min(cards.length - porTela, atual + dir * porTela));
    // animação própria (o scroll "smooth" do navegador é cancelado pelo Lenis da página)
    const de = t.scrollLeft;
    const ate = alvo * passo;
    const ini = performance.now();
    const dur = 450;
    const quadro = (agora: number) => {
      const k = Math.min(1, (agora - ini) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      t.scrollLeft = de + (ate - de) * e;
      if (k < 1) requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  };

  return (
    <div className="gcar">
      <button type="button" className="gcar__seta gcar__seta--esq" onClick={() => andar(-1)} disabled={!pode.antes} aria-label="Grupos anteriores">
        ←
      </button>
      <div ref={trilho} className="gcar__trilho" role="region" aria-label={rotulo} tabIndex={0} data-lenis-prevent-wheel="">
        {children}
      </div>
      <button type="button" className="gcar__seta gcar__seta--dir" onClick={() => andar(1)} disabled={!pode.depois} aria-label="Próximos grupos">
        →
      </button>
    </div>
  );
}

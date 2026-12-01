"use client";

import Image from "next/image";
import { useRef } from "react";
import { brl, desconto, type Nicho } from "@/lib/config";

// Cena 3D própria da ACHOU: cards de oferta do nicho em perspectiva, com etiquetas
// flutuando. Nada gira sozinho: a cena só se inclina acompanhando o mouse.
export function Vitrine3D({ nicho }: { nicho: Nicho }) {
  const ref = useRef<HTMLDivElement>(null);
  const itens = (nicho.hero?.vitrine ?? []).slice(0, 3);

  const mover = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
  };
  const sair = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <div
      ref={ref}
      className="v3d"
      style={{ "--cor": nicho.cor } as React.CSSProperties}
      onPointerMove={mover}
      onPointerLeave={sair}
      aria-hidden="true"
    >
      <div className="v3d__glow" />
      <div className="v3d__stage">
        {itens.map((it, i) => (
          <div key={it.nome} className={`v3d__slot v3d__slot--${i}`}>
            <article className="v3d__card" style={{ "--d": `${i * -1.7}s` } as React.CSSProperties}>
              <div className="v3d__top">
                <span className="v3d__ico">
                  {it.img ? (
                    <Image
                      src={it.img}
                      alt=""
                      width={it.w ?? 512}
                      height={it.h ?? 512}
                      sizes="48px"
                      className="v3d__img"
                    />
                  ) : (
                    it.ico
                  )}
                </span>
                <span className="v3d__loja">
                  Mercado Livre
                  <small>✓ conferido pela ACHOU</small>
                </span>
              </div>
              <p className="v3d__nome">{it.nome}</p>
              <p className="v3d__precos">
                <s>{brl(it.de)}</s>
                <b>{brl(it.por)}</b>
              </p>
              <span className="v3d__badge">-{desconto(it)}%</span>
            </article>
          </div>
        ))}
        <span className="v3d__tag v3d__tag--a">CUPOM ACHOU10</span>
        <span className="v3d__tag v3d__tag--b">FRETE GRÁTIS</span>
        <span className="v3d__tag v3d__tag--c">MENOR PREÇO EM 90 DIAS</span>
      </div>
    </div>
  );
}

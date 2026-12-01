import type { Metadata } from "next";
import Link from "next/link";
import { LeadModal } from "@/components/LeadGate";
import { GrupoTopo, GrupoRodape } from "@/components/GruposUI";
import { NICHOS, NICHOS_LANDING, destinoDoNicho } from "@/lib/config";

export const metadata: Metadata = {
  title: "Grupos da ACHOU · um pra cada coisa",
  description:
    "Os outros jogam tudo junto e vira bagunça. Na ACHOU é um grupo por segmento — você entra só no que te interessa e recebe só o que importa.",
};

export default function Grupos() {
  return (
    <>
      <LeadModal />
      <div className="grain" aria-hidden="true" />
      <GrupoTopo />

      <main className="hub">
        {/* HERO */}
        <section className="hub__hero">
          <span className="hub__eyebrow">{NICHOS.length} grupos · 1 curadoria</span>
          <h1 className="mega">
            Cada coisa <span className="lime">no seu grupo.</span>
          </h1>
          <p className="hub__sub">
            Grupo de oferta que manda de tudo vira bagunça: você rola 200 mensagens pra achar o que interessa. Na ACHOU
            cada segmento tem o seu canal, com a mesma curadoria — preço conferido, cupom testado e link certo.
          </p>
          <div className="hub__stats">
            <div>
              <b>{NICHOS.length}</b>
              <span>segmentos</span>
            </div>
            <div>
              <b>1 por 1</b>
              <span>oferta conferida</span>
            </div>
            <div>
              <b>R$ 0</b>
              <span>sempre de graça</span>
            </div>
          </div>
        </section>

        {/* DESTAQUE: os que já têm landing page */}
        <section className="hub__block" aria-labelledby="hub-destaque">
          <div className="hub__blockhead">
            <h2 id="hub-destaque">Em destaque</h2>
            <p>Os grupos com página própria — veja tudo que rola em cada um antes de entrar.</p>
          </div>
          <div className="hub__feat">
            {NICHOS_LANDING.map((n) => (
              <Link
                key={n.id}
                href={`/grupos/${n.id}`}
                className="feat"
                style={{ "--cor": n.cor } as React.CSSProperties}
              >
                <span className="feat__aura" aria-hidden="true" />
                <span className="feat__emoji" aria-hidden="true">
                  {n.emoji}
                </span>
                <span className="feat__nome">{n.nome}</span>
                <span className="feat__frase">{n.hero?.frase}</span>
                <span className="feat__cta">Ver a página →</span>
              </Link>
            ))}
          </div>
        </section>

        {/* TODOS os grupos */}
        <section className="hub__block" aria-labelledby="hub-todos">
          <div className="hub__blockhead">
            <h2 id="hub-todos">Todos os grupos</h2>
            <p>Entre em quantos quiser. Novos segmentos ganham página própria aos poucos.</p>
          </div>
          <div className="nichos__grid">
            {NICHOS.map((n) => {
              const externo = !n.hero;
              return (
                <a
                  key={n.id}
                  href={destinoDoNicho(n)}
                  className="nicho"
                  style={{ "--cor": n.cor } as React.CSSProperties}
                  {...(externo ? { target: "_blank", rel: "noopener" } : {})}
                >
                  {n.hero && <span className="nicho__flag">Landing page</span>}
                  <span className="nicho__emoji" aria-hidden="true">
                    {n.emoji}
                  </span>
                  <span className="nicho__nome">{n.nome}</span>
                  <span className="nicho__desc">{n.desc}</span>
                  <span className="nicho__cta">{externo ? "Entrar no grupo →" : "Ver a página →"}</span>
                </a>
              );
            })}
          </div>
        </section>
      </main>

      <GrupoRodape />
    </>
  );
}

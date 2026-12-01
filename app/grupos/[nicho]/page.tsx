import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadModal } from "@/components/LeadGate";
import { Check } from "@/components/Icons";
import { GrupoTopo, GrupoRodape, Cena3D, BotaoEntrarNicho } from "@/components/GruposUI";
import { NICHOS_LANDING, nichoPorId } from "@/lib/config";

export function generateStaticParams() {
  return NICHOS_LANDING.map((n) => ({ nicho: n.id }));
}

type Props = { params: Promise<{ nicho: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nicho } = await params;
  const n = nichoPorId(nicho);
  if (!n?.hero) return { title: "Grupo não encontrado · ACHOU" };
  return {
    title: `${n.nome} · ${n.hero.frase}`,
    description: n.hero.sub,
  };
}

export default async function Landing({ params }: Props) {
  const { nicho } = await params;
  const n = nichoPorId(nicho);
  if (!n?.hero) notFound();

  const h = n.hero;

  return (
    <div className="land" style={{ "--cor": n.cor } as React.CSSProperties}>
      <LeadModal />
      <div className="grain" aria-hidden="true" />
      <GrupoTopo />

      <main>
        {/* HERO */}
        <section className="land__hero">
          <div className="land__copy">
            <Link href="/grupos" className="land__voltar">
              ← Todos os grupos
            </Link>
            <span className="land__eyebrow">
              <span className="land__emoji" aria-hidden="true">
                {n.emoji}
              </span>
              {n.nome}
            </span>
            <h1 className="land__titulo">{h.frase}</h1>
            <p className="land__sub">{h.sub}</p>
            <ul className="land__bullets">
              {h.itens.map((it) => (
                <li key={it}>
                  <Check /> {it}
                </li>
              ))}
            </ul>
            <div className="land__ctas">
              <BotaoEntrarNicho nicho={n} origem={`landing-${n.id}-topo`} />
              <span className="land__free">Grátis, sem spam, e você sai quando quiser.</span>
            </div>
          </div>

          <div className="land__arte">
            <Cena3D nicho={n} />
          </div>
        </section>

        {/* O QUE ROLA AQUI */}
        <section className="land__o-que" aria-labelledby="land-oque">
          <h2 id="land-oque" className="land__h2">
            O que rola no <span className="land__cor">{n.nome}</span>
          </h2>
          <div className="land__cards">
            {h.itens.map((it, i) => (
              <article key={it} className="land__card">
                <span className="land__num">{String(i + 1).padStart(2, "0")}</span>
                <p>{it}</p>
              </article>
            ))}
          </div>
        </section>

        {/* A MESMA CURADORIA */}
        <section className="land__curadoria">
          <h2 className="land__h2">A mesma curadoria da ACHOU, só pra esse nicho.</h2>
          <div className="land__passos">
            <div className="land__passo">
              <span className="land__cor">01</span>
              <h3>A gente garimpa</h3>
              <p>O robô acompanha as lojas e separa só o que é desse segmento.</p>
            </div>
            <div className="land__passo">
              <span className="land__cor">02</span>
              <h3>A gente confere</h3>
              <p>Histórico de preço, frete, vendedor e cupom — um por um, antes de postar.</p>
            </div>
            <div className="land__passo">
              <span className="land__cor">03</span>
              <h3>Chega pra você</h3>
              <p>Só o que vale a pena cai no grupo, no horário em que as lojas mais baixam preço.</p>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="land__final">
          <div className="land__finalglow" aria-hidden="true" />
          <h2 className="land__h2">{h.frase}</h2>
          <p>Entre no {n.nome} e receba as ofertas desse segmento direto no Telegram.</p>
          <BotaoEntrarNicho nicho={n} origem={`landing-${n.id}-final`} />
        </section>
      </main>

      <GrupoRodape />
    </div>
  );
}

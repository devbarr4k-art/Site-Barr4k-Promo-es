import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadModal } from "@/components/LeadGate";
import { Check } from "@/components/Icons";
import { Particles } from "@/components/Particles";
import { Vitrine3D } from "@/components/Vitrine3D";
import { GrupoTopo, GrupoRodape, BotaoEntrarNicho } from "@/components/GruposUI";
import { NICHOS_LANDING, nichoPorId } from "@/lib/config";

type Props = { params: Promise<{ nicho: string }> };

export function generateStaticParams() {
  return NICHOS_LANDING.map((n) => ({ nicho: n.id }));
}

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
      <GrupoTopo nicho={n} />

      <main>
        {/* HERO */}
        <section className="landsec landsec--hero">
          <Particles count={260} />
          <div className="landsec__glow" aria-hidden="true" />
          <div className="land__hero">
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
                <BotaoEntrarNicho nicho={n} />
                <span className="land__free">Grátis, sem spam, e você sai quando quiser.</span>
              </div>
            </div>

            <div className="land__arte">
              <Vitrine3D nicho={n} />
            </div>
          </div>
        </section>

        {/* O QUE ROLA AQUI */}
        <section className="landsec landsec--oque" aria-labelledby="land-oque">
          <div className="landsec__in">
            <span className="land__tag">O que rola no grupo</span>
            <h2 id="land-oque" className="land__h2">
              Só ofertas de <span className="land__cor">{n.nome.replace("ACHOU ", "")}</span>, conferidas uma a uma.
            </h2>
            <div className="land__cards">
              {h.itens.map((it, i) => (
                <article key={it} className="land__card">
                  <span className="land__num">{String(i + 1).padStart(2, "0")}</span>
                  <p>{it}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* A MESMA CURADORIA */}
        <section className="landsec landsec--cur">
          <div className="landsec__in">
            <span className="land__tag">Como funciona</span>
            <h2 className="land__h2">A mesma curadoria da ACHOU, só pra esse nicho.</h2>
            <div className="land__passos">
              <div className="land__passo">
                <span className="land__num">01</span>
                <h3>A gente garimpa</h3>
                <p>O robô acompanha as lojas e separa só o que é desse segmento.</p>
              </div>
              <div className="land__passo">
                <span className="land__num">02</span>
                <h3>A gente confere</h3>
                <p>Histórico de preço, frete, vendedor e cupom — um por um, antes de postar.</p>
              </div>
              <div className="land__passo">
                <span className="land__num">03</span>
                <h3>Chega pra você</h3>
                <p>Só o que vale a pena cai no grupo, no horário em que as lojas mais baixam preço.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="landsec landsec--final">
          <div className="landsec__glow landsec__glow--forte" aria-hidden="true" />
          <div className="landsec__in landsec__in--center">
            <span className="land__emoji land__emoji--grande" aria-hidden="true">
              {n.emoji}
            </span>
            <h2 className="land__h2 land__h2--grande">{h.frase}</h2>
            <p>Entre no {n.nome} e receba as ofertas desse segmento direto no Telegram.</p>
            <BotaoEntrarNicho nicho={n} />
          </div>
        </section>
      </main>

      <GrupoRodape />
    </div>
  );
}

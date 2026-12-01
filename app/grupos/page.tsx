import type { Metadata } from "next";
import Link from "next/link";
import { Particles } from "@/components/Particles";
import { GrupoTopo, GrupoRodape, BtnTxt } from "@/components/GruposUI";
import { NICHOS, NICHOS_LANDING, brl, desconto } from "@/lib/config";

export const metadata: Metadata = {
  title: "Grupos da ACHOU · um pra cada coisa",
  description:
    "Os outros jogam tudo junto e vira bagunça. Na ACHOU é um grupo por segmento — você entra só no que te interessa e recebe só o que importa.",
};

const cor = (c: string, extra?: Record<string, string | number>) => ({ "--cor": c, ...extra }) as React.CSSProperties;
const MAIS = NICHOS.filter((n) => !n.hero);

export default function Grupos() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <GrupoTopo />

      <main className="hub">
        {/* HERO: texto + mosaico 3D dos grupos */}
        <section className="hubsec hubsec--hero">
          <Particles />
          <div className="hubsec__glow" aria-hidden="true" />
          <div className="hubsec__in hub__heroin">
            <div>
              <span className="hub__eyebrow">{NICHOS.length} grupos · 1 curadoria</span>
              <h1 className="mega">
                Cada coisa <span className="lime">no seu grupo.</span>
              </h1>
              <p className="hub__sub">
                Grupo de oferta que manda de tudo vira bagunça: você rola 200 mensagens pra achar o que interessa. Na
                ACHOU cada segmento tem o seu canal, com a mesma curadoria — preço conferido, cupom testado e link certo.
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
            </div>

            {/* "seu Telegram organizado": lista de chats com os grupos e a última oferta de cada */}
            <div className="hubchats-wrap">
              <nav className="hubchats" aria-label="Grupos com página">
                <div className="hubchats__top">
                  <b>Seus grupos</b>
                  <span>organizados por assunto</span>
                </div>
                {NICHOS_LANDING.map((n, i) => {
                  const v = n.hero!.vitrine[0];
                  return (
                    <Link key={n.id} href={`/grupos/${n.id}`} className="hubchat" style={cor(n.cor)}>
                      <span className="hubchat__av" aria-hidden="true">
                        {n.nome.replace("ACHOU ", "")[0]}
                      </span>
                      <span className="hubchat__txt">
                        <b>{n.nome}</b>
                        <small>
                          🔥 {v.nome} · <em>{brl(v.por)}</em> (-{desconto(v)}%)
                        </small>
                      </span>
                      <span className="hubchat__meta">
                        <time>{`10:${String(47 - i * 9).padStart(2, "0")}`}</time>
                        <i>{[3, 1, 5, 2, 4][i]}</i>
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </section>

        {/* faixa com todos os grupos (igual ao ticker da home) */}
        <div className="ticker ticker--grupos" aria-hidden="true">
          <div className="ticker__track">
            {[0, 1].map((c) => (
              <div key={c} className="ticker__set">
                {NICHOS.map((n) => (
                  <span key={`${n.id}-${c}`} className="ticker__item">
                    <i>{n.emoji}</i>
                    <span>{n.nome}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* DESTAQUE: os que têm landing page, com uma oferta de exemplo */}
        <section className="hubsec hubsec--feat" aria-labelledby="hub-destaque">
          <div className="hubsec__in">
            <div className="hub__blockhead">
              <span className="hub__tag">Com página própria</span>
              <h2 id="hub-destaque">Em destaque</h2>
              <p>Esses grupos têm página própria — dá pra ver tudo que rola em cada um antes de entrar.</p>
            </div>
            <div className="hub__feat hub__feat--5">
              {NICHOS_LANDING.map((n) => (
                <Link key={n.id} href={`/grupos/${n.id}`} className="feat feat--poster" style={cor(n.cor)}>
                  <span className="feat__aura" aria-hidden="true" />
                  <span className="feat__emoji" aria-hidden="true">
                    {n.emoji}
                  </span>
                  <span className="feat__nome">
                    <small>ACHOU</small>
                    {n.nome.replace("ACHOU ", "")}
                  </span>
                  <span className="feat__frase">{n.hero?.frase}</span>
                  <span className="feat__cta">Ver a página →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* MAIS GRUPOS: os que ainda não têm página, direto pro Telegram */}
        <section className="hubsec hubsec--todos" aria-labelledby="hub-todos" id="hub-todos">
          <div className="hubsec__in">
            <div className="hub__blockhead">
              <span className="hub__tag">Entre direto</span>
              <h2>Mais {MAIS.length} grupos no Telegram</h2>
              <p>Entre em quantos quiser. Cada um recebe só ofertas do seu segmento, com a mesma curadoria.</p>
            </div>
            <div className="mais">
              {MAIS.map((n) => (
                <a key={n.id} href={n.href} target="_blank" rel="noopener" className="mais__item" style={cor(n.cor)}>
                  <span className="mais__ico" aria-hidden="true">
                    {n.emoji}
                  </span>
                  <span className="mais__txt">
                    <b>{n.nome}</b>
                    <small>{n.desc}</small>
                  </span>
                  <span className="mais__seta" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="hubsec hubsec--final">
          <div className="hubsec__glow hubsec__glow--lime" aria-hidden="true" />
          <div className="hubsec__in hubsec__in--center">
            <h2 className="mega">
              Achou o seu? <span className="lime">Entra.</span>
            </h2>
            <p>De graça, sem spam, e você sai quando quiser. Escolha o segmento que te interessa e receba só o que importa.</p>
            <BtnTxt href="#hub-destaque">Escolher meu grupo</BtnTxt>
          </div>
        </section>
      </main>

      <GrupoRodape />
    </>
  );
}

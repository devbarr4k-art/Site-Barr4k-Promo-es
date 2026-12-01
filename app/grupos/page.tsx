import type { Metadata } from "next";
import Image from "next/image";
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
const HORARIOS = ["10:47", "10:38", "10:29", "10:20", "10:11"];
const CONTAGENS = [3, 1, 5, 2, 4];

function NichoMedia({ n }: { n: (typeof NICHOS)[number] }) {
  if (!n.img) {
    return (
      <span className="feat__emoji" aria-hidden="true">
        {n.emoji}
      </span>
    );
  }
  return (
    <span className="feat__media" aria-hidden="true">
      <Image
        src={n.img}
        alt=""
        width={n.w ?? 512}
        height={n.h ?? 512}
        sizes="160px"
        className="feat__img"
      />
    </span>
  );
}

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

            <div className="hubwin" aria-label="Canais por segmento">
              <div className="hubwin__card">
                <div className="hubwin__head">
                  <b>Seus grupos</b>
                  <span>organizados por assunto</span>
                </div>
                <div className="hubwin__list">
                  {NICHOS_LANDING.map((n, i) => {
                    const v = n.hero!.vitrine[0];
                    const seg = n.nome.replace(/^ACHOU\s+/i, "");
                    return (
                      <Link key={n.id} href={`/grupos/${n.id}`} className="hubwin__row" style={cor(n.cor)}>
                        <span className="hubwin__av" aria-hidden="true">
                          {seg[0]}
                        </span>
                        <span className="hubwin__mid">
                          <b>{n.nome}</b>
                          <small>
                            🔥 {v.nome} · <em>{brl(v.por)}</em> (-{desconto(v)}%)
                          </small>
                        </span>
                        <span className="hubwin__meta">
                          <time>{HORARIOS[i] ?? "10:00"}</time>
                          <i>{CONTAGENS[i] ?? 1}</i>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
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
                    <i>
                      {n.img ? (
                        <Image
                          src={n.img}
                          alt=""
                          width={n.w ?? 512}
                          height={n.h ?? 512}
                          sizes="28px"
                          className="ticker__img"
                        />
                      ) : (
                        n.emoji
                      )}
                    </i>
                    <span>{n.nome}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* DESTAQUE: os que têm landing page */}
        <section className="hubsec hubsec--feat" aria-labelledby="hub-destaque">
          <div className="hubsec__in">
            <div className="hub__blockhead">
              <h2 id="hub-destaque">Em destaque</h2>
              <p>Esses grupos têm página própria — dá pra ver tudo que rola em cada um antes de entrar.</p>
            </div>
            <div className="hub__feat hub__feat--5">
              {NICHOS_LANDING.map((n) => {
                const seg = n.nome.replace(/^ACHOU\s+/i, "");
                return (
                  <Link key={n.id} href={`/grupos/${n.id}`} className="feat" style={cor(n.cor)}>
                    <span className="feat__aura" aria-hidden="true" />
                    <NichoMedia n={n} />
                    <span className="feat__marca">ACHOU</span>
                    <span className="feat__nome">{seg}</span>
                    <span className="feat__frase">{n.hero?.frase}</span>
                    <span className="feat__cta feat__cta--div">Ver a página →</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* MAIS GRUPOS: os que ainda não têm página, direto pro Telegram */}
        <section className="hubsec hubsec--todos" aria-labelledby="hub-todos" id="hub-todos">
          <div className="hubsec__in">
            <div className="hub__blockhead">
              <h2>Mais {MAIS.length} grupos no Telegram</h2>
              <p>Entre em quantos quiser. Cada um recebe só ofertas do seu segmento, com a mesma curadoria.</p>
            </div>
            <div className="mais">
              {MAIS.map((n) => {
                const seg = n.nome.replace(/^ACHOU\s+/i, "");
                return (
                  <a key={n.id} href={n.href} target="_blank" rel="noopener" className="feat feat--grupo" style={cor(n.cor)}>
                    <span className="feat__aura" aria-hidden="true" />
                    <NichoMedia n={n} />
                    <span className="feat__marca">ACHOU</span>
                    <span className="feat__nome">{seg}</span>
                    <span className="feat__frase">{n.desc}</span>
                    <span className="feat__cta feat__cta--div">Entrar no grupo ↗</span>
                  </a>
                );
              })}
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

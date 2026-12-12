import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GrupoTopo, GrupoRodape, BtnTxt } from "@/components/GruposUI";
import { LINKS, NICHOS, nichoPorId, temLanding, destinoDoNicho } from "@/lib/config";
import { PostTelegram, type PostOferta } from "@/components/PostTelegram";
import { Leque } from "@/components/Leque";
import { nichosDoSite } from "@/lib/landings";
import { fraseLimpa } from "@/components/TituloCor";
import { GateLink } from "@/components/LeadGate";
import { Bolt } from "@/components/Logo";
import { TelegramIcon, WhatsIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Grupos da ACHOU · um pra cada coisa",
  description:
    "Outros grupos jogam tudo junto e vira bagunça. Na ACHOU é um grupo por segmento — você entra só no que te interessa e recebe só o que importa.",
};

const cor = (c: string, extra?: Record<string, string | number>) => ({ "--cor": c, ...extra }) as React.CSSProperties;
const POST_TECH: PostOferta = { chamada: "🎮 PS5 COM DESCONTO DE VERDADE", titulo: "PlayStation 5 Digital", img: "/produtos/ps5-v1.webp", w: 474, h: 660, de: 3999, por: 3199, oficial: true, link: "achou.io/o/p5d8w", fechamento: "🏃 Estoque voando, garanta o seu!", hora: "10:47" };
const POST_ESPORTES: PostOferta = { chamada: "🥤 WHEY NO MENOR PREÇO DO MÊS", titulo: "Whey protein concentrado 900g", img: "/produtos/esportes-suplementos-v1.webp", w: 431, h: 512, de: 189, por: 119, link: "achou.io/o/w9h2y", fechamento: "⚡ Corre que é por tempo limitado!", hora: "10:39" };
const POST_CASA: PostOferta = { chamada: "🍟 AIR FRYER NO MENOR PREÇO", titulo: "Air fryer 4L", img: "/produtos/casa-airfryer-v1.webp", w: 247, h: 280, de: 499, por: 299, link: "achou.io/o/a4f9r", fechamento: "⏳ O preço pode subir a qualquer momento.", hora: "10:31" };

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

export default async function Grupos() {
  // ordem e grupos ocultos vêm do painel (/admin/landings)
  const { todos: grupos } = await nichosDoSite();
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <SmoothScroll />
      <GrupoTopo
        links={[
          { href: "#grupo-tudo", nome: "Grupo principal" },
          { href: "#hub-todos", nome: "Todos os grupos" },
          { href: "/promocoes", nome: "Promoções" },
          { href: "/sorteio", nome: "Premiações" },
        ]}
      />

      <main className="hub">
        {/* HERO: texto + mosaico 3D dos grupos */}
        <section className="hubsec hubsec--hero">
          <div className="hubsec__in hub__heroin">
            <div>
              <h1 className="mega">
                Cada
                <br />
                coisa
                <br />
                <span className="lime">
                  no&nbsp;seu
                  <br />
                  lugar.
                </span>
              </h1>
              <p className="hub__sub">
                Grupo que manda de tudo vira bagunça. Aqui cada assunto tem o seu: entrou no grupo de casa, só recebe
                promoções de itens de casa. Simples assim!
              </p>
            </div>

            {/* como a oferta chega no grupo: dois posts de verdade, um de cada grupo */}
            <Leque label="Exemplos de posts nos grupos">
              <PostTelegram cabecalho grupo={nichoPorId("games")} o={POST_TECH} />
              <PostTelegram cabecalho grupo={nichoPorId("casa")} o={POST_CASA} />
              <PostTelegram cabecalho grupo={nichoPorId("esportes")} o={POST_ESPORTES} />
            </Leque>
          </div>
        </section>

        {/* faixa com todos os grupos (igual ao ticker da home) */}
        <nav className="ticker ticker--grupos" aria-label="Todos os grupos">
          <div className="ticker__track">
            {[0, 1].map((c) => (
              <div key={c} className="ticker__set">
                {grupos.map((n) => (
                  <Link
                    key={`${n.id}-${c}`}
                    href={destinoDoNicho(n)}
                    {...(temLanding(n) ? {} : { target: "_blank", rel: "noopener" })}
                    className="ticker__item ticker__item--link"
                    tabIndex={c === 1 ? -1 : undefined}
                    aria-hidden={c === 1 ? true : undefined}
                  >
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
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </nav>

        {/* TODOS OS GRUPOS numa lista só: os que têm página abrem a landing, os outros vão direto pro Telegram */}
        <section className="hubsec hubsec--todos" aria-labelledby="hub-todos" id="hub-todos">
          <div className="hubsec__in">
            <div className="hub__blockhead">
              <h2>Grupos oficiais da ACHOU!</h2>
              <p>Entre em quantos quiser, cada grupo só posta do próprio assunto.</p>
            </div>
            <div className="mais">
              {/* grupo principal do WhatsApp: recebe as ofertas de todos os grupos */}
              <div className="feat feat--grupo feat--tudo" id="grupo-tudo">
                <span className="feat__emoji--logo" aria-hidden="true"><Bolt size={64} /></span>
                <span className="feat__selo">Grupo principal da ACHOU</span>
                <span className="feat__marca">ACHOU</span>
                <span className="feat__nome">Tudo!</span>
                <span className="feat__frase">Aqui você recebe todas as ofertas!</span>
                <span className="feat__cta feat__cta--div feat__ctas">
                  <GateLink canal="whatsapp" origem="grupos-tudo" direto={LINKS.whatsapp} className="tudo__btn tudo__btn--wa">
                    <WhatsIcon size={15} /> WhatsApp ↗
                  </GateLink>
                  <GateLink canal="telegram" origem="grupos-tudo" direto={LINKS.telegram} className="tudo__btn tudo__btn--tg">
                    <TelegramIcon size={15} /> Telegram ↗
                  </GateLink>
                </span>
              </div>
              {grupos.map((n) => {
                const seg = n.nome.replace(/^ACHOU\s+/i, "");
                const conteudo = (
                  <>
                    <NichoMedia n={n} />
                    <span className="feat__marca">ACHOU</span>
                    <span className="feat__nome">{seg}</span>
                    <span className="feat__frase">{temLanding(n) && n.hero ? fraseLimpa(n.hero.frase) : n.desc}</span>
                    <span className="feat__cta feat__cta--div">{temLanding(n) ? "Ver a página →" : "Entrar no grupo ↗"}</span>
                  </>
                );
                return temLanding(n) ? (
                  <Link key={n.id} href={`/grupos/${n.id}`} className="feat feat--grupo" style={cor(n.cor)}>
                    {conteudo}
                  </Link>
                ) : (
                  <a key={n.id} href={n.href} target="_blank" rel="noopener" className="feat feat--grupo" style={cor(n.cor)}>
                    {conteudo}
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="hubsec hubsec--final">
          <div className="hubsec__in hubsec__in--center">
            <h2 className="mega">
              Achou o seu <span className="lime">ACHOU?</span> Entra!
            </h2>
            <p>É de graça e você sai quando quiser.</p>
            <BtnTxt href="#hub-todos">Escolher meu grupo</BtnTxt>
          </div>
        </section>
      </main>

      <GrupoRodape />
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GrupoTopo, GrupoRodape, BtnTxt } from "@/components/GruposUI";
import { LINKS, temLanding, destinoDoNicho, whatsDoNicho } from "@/lib/config";
import { nichosDoSite } from "@/lib/landings";
import { Bolt } from "@/components/Logo";
import { EntrarNicho } from "@/components/EntrarNicho";

export const metadata: Metadata = {
  title: "Grupos da ACHOU · um pra cada coisa",
  description:
    "Outros grupos jogam tudo junto e vira bagunça. Na ACHOU é um grupo por segmento — você entra só no que te interessa e recebe só o que importa.",
};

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
        {/* faixa com todos os grupos rodando: a primeira coisa da página */}
        <nav className="ticker ticker--grupos ticker--topo" aria-label="Todos os grupos">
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

        <section className="hubsec hubsec--hero hubsec--curto">
          <div className="hubsec__in">
            <h1 className="mega hub__titulo">
              Cada coisa <span className="lime">no&nbsp;seu&nbsp;lugar.</span>
            </h1>
            <p className="hub__sub">
              Grupo que manda tudo junto vira bagunça, né?
              <br />
              Aqui cada produto tem o grupo separado pra você!
            </p>
          </div>
        </section>

        {/* TODOS OS GRUPOS em quadradinhos: o toque já abre a escolha WhatsApp ou Telegram, sem passar pela landing */}
        <section className="hubsec hubsec--todos" aria-labelledby="hub-todos" id="hub-todos">
          <div className="hubsec__in">
            <div className="hub__blockhead">
              <h2>ESCOLHA O SEU GRUPO</h2>
              <p>Entre em quantos quiser, cada grupo só posta do próprio assunto.</p>
            </div>
            <div className="quadros">
              {/* grupo principal: recebe as ofertas de todos os grupos */}
              <EntrarNicho
                id="grupo-tudo"
                variante="quadro"
                nome="ACHOU Ofertas"
                rotulo="Todas as ofertas"
                cor="var(--lime)"
                telegram={LINKS.telegram}
                whats={LINKS.whatsapp}
                origem="grupos-tudo"
                icone={<Bolt size={52} />}
              />
              {grupos.map((n) => (
                <EntrarNicho
                  key={n.id}
                  variante="quadro"
                  nome={n.nome}
                  cor={n.cor}
                  telegram={n.href}
                  whats={whatsDoNicho(n)}
                  icone={n.img ? <Image src={n.img} alt="" width={n.w ?? 512} height={n.h ?? 512} sizes="110px" /> : n.emoji}
                />
              ))}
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

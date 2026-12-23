import type { Metadata } from "next";
import Image from "next/image";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GrupoTopo, GrupoRodape, BtnTxt } from "@/components/GruposUI";
import { LINKS, destinoDoNicho, temLanding, whatsDoNicho } from "@/lib/config";
import { nichosDoSite } from "@/lib/landings";
import { fraseLimpa } from "@/components/TituloCor";
import { EntrarNicho } from "@/components/EntrarNicho";

export const metadata: Metadata = {
  title: "Grupos da ACHOU · um pra cada coisa",
  description:
    "Outros grupos jogam tudo junto e vira bagunça. Na ACHOU é um grupo por segmento — você entra só no que te interessa e recebe só o que importa.",
};

/** mãozinha tocando */
function Toque() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 19V9.5a2.2 2.2 0 0 1 4.4 0V16l5.7 1.2a2.8 2.8 0 0 1 2.2 3.2l-.7 4.2A5.2 5.2 0 0 1 19.500 29h-2.600a5.600 5.600 0 0 1-4.500-2.300L8.300 21a2 2 0 0 1 3-2.600L13 20" />
      <path d="M15.200 1.500v2.300M8.300 4.300l1.600 1.600M22.100 4.300l-1.600 1.600M5.800 10.500h2.200" />
    </svg>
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
        <section className="hubsec hubsec--hero hubsec--curto">
          <div className="hubsec__in">
            <h1 className="hub__titulo">
              Quais ofertas <span className="lime">você quer receber?</span>
            </h1>
            <p className="hub__sub">Entre no grupo com todas as ofertas ou escolha só as categorias que te interessam.</p>
            <p className="hub__toque">
              <Toque />
              Toque em Entrar: WhatsApp ou Telegram.
            </p>
          </div>
        </section>

        {/* TODOS OS GRUPOS em lista (modelo do Barr4k, 23/12): o toque abre a escolha WhatsApp ou Telegram, sem passar pela landing */}
        <section className="hubsec hubsec--todos" aria-label="Todos os grupos" id="hub-todos">
          <div className="hubsec__in">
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
                selo="Grupo principal"
                frase="As melhores ofertas de todos os grupos num lugar só."
                icone={<Image src="/grupos/ofertas.webp" alt="" width={325} height={420} sizes="110px" loading="eager" />}
              />
              {grupos.map((n, i) => (
                <EntrarNicho
                  key={n.id}
                  variante="quadro"
                  nome={n.nome}
                  cor={n.cor}
                  telegram={n.href}
                  whats={whatsDoNicho(n)}
                  pagina={temLanding(n) ? destinoDoNicho(n) : undefined}
                  frase={n.hero ? fraseLimpa(n.hero.frase) : n.desc}
                  icone={n.img ? <Image src={n.img} alt="" width={n.w ?? 512} height={n.h ?? 512} sizes="110px" loading={i < 6 ? "eager" : "lazy"} /> : n.emoji}
                />
              ))}
            </div>
            <p className="hub__pe">
              Você pode entrar em mais de um grupo.
            </p>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="hubsec hubsec--final">
          <div className="hubsec__in hubsec__in--center">
            <h2 className="mega mega--normal">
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

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { EntrarNicho } from "@/components/EntrarNicho";
import { LINKS, whatsDoNicho, type Nicho } from "@/lib/config";

/** Botão pílula só com texto: centralizado, e no hover enche de preto com o texto em lima (igual à home). */
export function BtnTxt({
  href,
  children,
  size = "lg",
  externo = false,
}: {
  href: string;
  children: string;
  size?: "lg" | "sm";
  externo?: boolean;
}) {
  return (
    <a className={`btn btn--lime btn--${size} btn--txt`} href={href} {...(externo ? { target: "_blank", rel: "noopener" } : {})}>
      <span className="btn__fill" aria-hidden="true" />
      <span className="btn__label">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </a>
  );
}

/** Cabeçalho das páginas de grupo. Sem grupo geral: na landing o botão leva pro grupo do nicho. */
export function GrupoTopo({
  nicho,
  links,
  cta,
}: {
  nicho?: Nicho;
  links?: { href: string; nome: string }[];
  cta?: { href: string; nome: string };
}) {
  return (
    <header className="nav nav--sub">
      <Link className="nav__brand" href="/" aria-label="ACHOU, voltar para a home">
        <Logo size={26} />
      </Link>
      {links ? (
        // páginas de grupo: só coisas do grupo + voltar pro início
        <nav className="nav__links" aria-label="Seções">
          <Link href="/">Início</Link>
          {links.map((l) =>
            l.href.startsWith("#") ? (
              <a key={l.href} href={l.href}>
                {l.nome}
              </a>
            ) : (
              <Link key={l.href} href={l.href}>
                {l.nome}
              </Link>
            ),
          )}
        </nav>
      ) : (
        <>
          <nav className="nav__links" aria-label="Seções">
            <Link href="/">Início</Link>
            <Link href="/grupos">Todos os grupos</Link>
            <Link href="/#como-funciona">Como funciona</Link>
            <Link href="/promocoes" className="is-promo">
              Promoções
            </Link>
          </nav>
          <Link className="nav__promo" href="/promocoes" aria-label="Promoções">
            🔥 <span>Promoções</span>
          </Link>
        </>
      )}
      {nicho ? (
        <BotaoEntrarNicho nicho={nicho} variante="sm" />
      ) : (
        <BtnTxt href={cta?.href ?? "/grupos#hub-todos"} size="sm">
          {cta?.nome ?? "Escolher grupo"}
        </BtnTxt>
      )}
    </header>
  );
}

/** Botão "Entrar no ACHOU X": escolhe WhatsApp ou Telegram (ou vai direto pro Telegram se o nicho não tem WhatsApp). */
export function BotaoEntrarNicho({ nicho, variante = "lg" }: { nicho: Nicho; variante?: "lg" | "sm" | "bloco" }) {
  return <EntrarNicho nome={nicho.nome} cor={nicho.cor} telegram={nicho.href} whats={whatsDoNicho(nicho)} variante={variante} />;
}

/** Rodapé compartilhado. */
export function GrupoRodape() {
  return (
    <footer className="foot">
      <div className="foot__row">
        <div className="foot__brand">
          <Logo size={22} />
          <p>A gente acha. Você economiza.</p>
        </div>
        <nav className="foot__links" aria-label="Rodapé">
          <Link href="/grupos">Todos os grupos</Link>
          <Link href="/ranking">Ranking de compradores</Link>
          <Link href="/termos">Termos de uso</Link>
          <Link href="/privacidade">Privacidade</Link>
          <a href={LINKS.telegram} target="_blank" rel="noopener">
            Telegram
          </a>
        </nav>
      </div>
      <div className="foot__row foot__row--legal">
        <p>
          A ACHOU participa de programas de afiliados de lojas parceiras. Preços e estoque podem mudar a qualquer
          momento. Imagens meramente ilustrativas.
        </p>
        <p>© 2026 ACHOU · achou.io</p>
      </div>
    </footer>
  );
}

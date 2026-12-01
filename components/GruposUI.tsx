import Link from "next/link";
import { Logo } from "@/components/Logo";
import { TelegramIcon } from "@/components/Icons";
import { LINKS, type Nicho } from "@/lib/config";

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
export function GrupoTopo({ nicho }: { nicho?: Nicho }) {
  return (
    <header className="nav nav--sub">
      <Link className="nav__brand" href="/" aria-label="ACHOU, voltar para a home">
        <Logo size={26} />
      </Link>
      <nav className="nav__links" aria-label="Seções">
        <Link href="/">Início</Link>
        <Link href="/grupos">Todos os grupos</Link>
        <Link href="/#como-funciona">Como funciona</Link>
        <Link href="/#duvidas">Dúvidas</Link>
      </nav>
      {nicho ? (
        <BtnTxt href={nicho.href} size="sm" externo>
          Entrar no grupo
        </BtnTxt>
      ) : (
        <BtnTxt href="/grupos#hub-todos" size="sm">
          Escolher grupo
        </BtnTxt>
      )}
    </header>
  );
}

/** Botão que leva direto pro grupo do nicho no Telegram. */
export function BotaoEntrarNicho({ nicho }: { nicho: Nicho }) {
  return (
    <a
      className="btn btn--lime btn--lg btn--nicho"
      href={nicho.href}
      target="_blank"
      rel="noopener"
      style={{ "--cor": nicho.cor } as React.CSSProperties}
    >
      <span className="btn__fill" aria-hidden="true" />
      <span className="btn__ico" aria-hidden="true">
        <span className="btn__ico-a">
          <TelegramIcon size={18} />
        </span>
        <span className="btn__ico-b">
          <TelegramIcon size={18} />
        </span>
      </span>
      <span className="btn__label">
        <span>Entrar no {nicho.nome}</span>
        <span aria-hidden="true">Entrar no {nicho.nome}</span>
      </span>
    </a>
  );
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

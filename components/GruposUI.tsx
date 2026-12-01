import Link from "next/link";
import { Logo } from "@/components/Logo";
import { TelegramIcon } from "@/components/Icons";
import { GateLink } from "@/components/LeadGate";
import { LINKS, type Nicho } from "@/lib/config";

/** Cabeçalho das páginas de grupo (sem as âncoras da home). */
export function GrupoTopo() {
  return (
    <header className="nav nav--sub">
      <Link className="nav__brand" href="/" aria-label="ACHOU, voltar para a home">
        <Logo size={26} />
      </Link>
      <nav className="nav__links" aria-label="Seções">
        <Link href="/grupos">Todos os grupos</Link>
        <Link href="/#como-funciona">Como funciona</Link>
        <Link href="/#duvidas">Dúvidas</Link>
      </nav>
      <GateLink canal="telegram" origem="grupos-topo" className="btn btn--lime btn--sm">
        <span className="btn__label">
          <span>Entrar</span>
          <span aria-hidden="true">Entrar</span>
        </span>
      </GateLink>
    </header>
  );
}

/** Botão que leva direto pro grupo do nicho no Telegram. */
export function BotaoEntrarNicho({ nicho, origem }: { nicho: Nicho; origem: string }) {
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

/** Cena "3D": orbe de vidro com o emoji do nicho, aura na cor e chips flutuando. */
export function Cena3D({ nicho }: { nicho: Nicho }) {
  const chips = nicho.hero?.itens ?? [];
  return (
    <div className="cena" style={{ "--cor": nicho.cor } as React.CSSProperties} aria-hidden="true">
      <div className="cena__aura" />
      <div className="cena__anel" />
      <div className="cena__palco">
        <div className="cena__orbe">
          <span className="cena__brilho" />
          <span className="cena__emoji">{nicho.emoji}</span>
        </div>
        <div className="cena__piso" />
      </div>
      {chips.length > 0 && (
        <ul className="cena__chips">
          {chips.map((c, i) => (
            <li key={c} className="cena__chip" style={{ "--i": i } as React.CSSProperties}>
              {c}
            </li>
          ))}
        </ul>
      )}
    </div>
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

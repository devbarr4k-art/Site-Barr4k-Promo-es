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

/** Botão (gate) pro grupo principal no Telegram — mesma pegada da home. */
export function Btn({ origem, children = "Entrar no grupo do Telegram" }: { origem: string; children?: string }) {
  return (
    <GateLink canal="telegram" origem={origem} className="btn btn--lime btn--lg">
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
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </GateLink>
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

/** Modelo 3D real (embed do Sketchfab) dentro de um frame na cor do nicho. */
export function Sketchfab3D({ uid, nome, cor }: { uid: string; nome: string; cor: string }) {
  const src =
    `https://sketchfab.com/models/${uid}/embed` +
    "?autospin=0.2&autostart=1&preload=1&dnt=1&ui_theme=dark" +
    "&ui_infos=0&ui_hint=0&ui_stop=0&ui_ar=0&ui_help=0&ui_settings=0&ui_vr=0&ui_fullscreen=0&ui_annotations=0";
  return (
    <div className="sk" style={{ "--cor": cor } as React.CSSProperties}>
      <span className="sk__ring" aria-hidden="true" />
      <iframe
        title={`Modelo 3D — ${nome}`}
        src={src}
        allow="autoplay; fullscreen; xr-spatial-tracking"
        allowFullScreen
      />
    </div>
  );
}

/** Cena "3D" em CSS (fallback quando o nicho não tem modelo no Sketchfab). */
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

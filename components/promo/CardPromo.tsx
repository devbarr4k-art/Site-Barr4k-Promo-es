import Link from "next/link";
import { brl, nichoPorId } from "@/lib/config";
import { haQuanto, type Promo } from "@/lib/promocoes";
import { Compartilhar } from "./Compartilhar";

const cor = (c?: string) => ({ "--cor": c ?? "var(--lime)" }) as React.CSSProperties;

/** Card da vitrine de promoções: foto, desconto, loja, quando saiu, preço e cupom. */
export function CardPromo({ p, agora }: { p: Promo; agora: number }) {
  const n = nichoPorId(p.nichos[0] ?? "");
  return (
    <article className="pz-card" style={cor(n?.cor)}>
      <Link href={`/promocoes/${p.id}`} className="pz-card__foto" aria-label={`Detalhes: ${p.titulo}`}>
        {p.img ? (
          // foto do Mercado Livre direto (já vem otimizada de lá)
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.img} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="pz-card__semfoto" aria-hidden="true">
            {n?.emoji ?? "🛍️"}
          </span>
        )}
        {p.desconto ? <span className="pz-card__off">−{p.desconto}%</span> : null}
        <span className="pz-card__det">Detalhes</span>
      </Link>
      <Compartilhar titulo={p.titulo} caminho={`/promocoes/${p.id}`} className="pz-card__share" />
      <div className="pz-card__corpo">
        <div className="pz-card__meta">
          <span className="pz-loja">MELI</span>
          {n && <span className="pz-card__nicho">{n.nome.replace(/^ACHOU\s*/i, "")}</span>}
          <time dateTime={p.em}>{haQuanto(p.em, agora)}</time>
        </div>
        <Link href={`/promocoes/${p.id}`} className="pz-card__titulo">
          {p.titulo}
        </Link>
        {p.preco !== null && (
          <div className="pz-card__preco">
            <b>{brl(p.preco)}</b>
            {p.cupom ? <small>preço com cupom</small> : p.de ? <s>{brl(p.de)}</s> : null}
          </div>
        )}
        {p.cupom && (
          <span className="pz-cupom">
            <i aria-hidden="true">🎟️</i> CUPOM {p.cupom}
          </span>
        )}
      </div>
    </article>
  );
}

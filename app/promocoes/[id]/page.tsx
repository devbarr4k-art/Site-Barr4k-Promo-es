import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GrupoTopo, GrupoRodape, BotaoEntrarNicho } from "@/components/GruposUI";
import { CardPromo } from "@/components/promo/CardPromo";
import { Compartilhar } from "@/components/promo/Compartilhar";
import { brl, nichoPorId } from "@/lib/config";
import { haQuanto, promoPorId, todasPromos } from "@/lib/promocoes";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await promoPorId((await params).id);
  if (!p) return { title: "Promoção não encontrada · ACHOU" };
  const preco = p.preco !== null ? ` por ${brl(p.preco)}` : "";
  return {
    title: `${p.titulo}${preco} · ACHOU`,
    description: `${p.titulo}${preco}${p.desconto ? ` (${p.desconto}% OFF)` : ""}${p.cupom ? ` com o cupom ${p.cupom}` : ""}. Achado pela ACHOU.`,
    openGraph: p.img ? { images: [p.img] } : undefined,
  };
}

export default async function Promocao({ params }: Props) {
  const p = await promoPorId((await params).id);
  if (!p) notFound();
  const n = nichoPorId(p.nichos[0] ?? "");
  const agora = Date.now();
  // mais promoções da mesma categoria (ou as últimas, se não tiver categoria)
  const outras = (await todasPromos()).filter((x) => x.id !== p.id && (!n || x.nichos.includes(n.id))).slice(0, 4);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <GrupoTopo />

      <main className="pz pz--det" style={{ "--cor": n?.cor ?? "var(--lime)" } as React.CSSProperties}>
        <nav className="pz-migalha" aria-label="Você está em">
          <Link href="/promocoes">Promoções</Link>
          {n && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={`/promocoes?cat=${n.id}`}>{n.nome.replace(/^ACHOU\s*/i, "")}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="pz-migalha__atual">{p.titulo}</span>
        </nav>

        <article className="pz-det">
          <div className="pz-det__foto">
            {p.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.img} alt={p.titulo} />
            ) : (
              <span className="pz-card__semfoto" aria-hidden="true">
                {n?.emoji ?? "🛍️"}
              </span>
            )}
          </div>

          <div className="pz-det__info">
            <div className="pz-card__meta">
              <span className="pz-loja">MERCADO LIVRE</span>
              {p.oficial && <span className="pz-oficial">✓ Loja oficial</span>}
              <time dateTime={p.em}>{haQuanto(p.em, agora)}</time>
            </div>
            <h1 className="pz-det__titulo">{p.titulo}</h1>

            {p.preco !== null && (
              <div className="pz-det__preco">
                <b>{brl(p.preco)}</b>
                {p.de && <s>{brl(p.de)}</s>}
                {p.desconto ? <span className="pz-card__off">−{p.desconto}%</span> : null}
              </div>
            )}

            {p.cupom && (
              <>
                <div className="pz-det__cupom">
                  <span className="pz-cupom">
                    <i aria-hidden="true">🎟️</i> CUPOM {p.cupom}
                  </span>
                  <small>preço com cupom</small>
                </div>
                <p className="pz-aviso">Cupons costumam esgotar rápido. Se não aplicar na loja, a oferta pode ter mudado.</p>
              </>
            )}

            <div className="pz-det__acoes">
              <a href={p.link} target="_blank" rel="noopener nofollow sponsored" className="pz-ir">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                </svg>
                Ir para a oferta
              </a>
              <Compartilhar titulo={p.titulo} caminho={`/promocoes/${p.id}`} className="pz-compartilhar" rotulo="Compartilhar oferta" />
            </div>
            <p className="pz-nota">Preço e estoque podem mudar a qualquer momento. Confira na loja antes de comprar.</p>

            {n && (
              <div className="pz-det__grupo">
                <p>
                  Essa promoção saiu no <b>{n.nome}</b>. Entre no grupo pra receber as próximas na hora.
                </p>
                <BotaoEntrarNicho nicho={n} variante="sm" />
              </div>
            )}
          </div>
        </article>

        {outras.length > 0 && (
          <section className="pz-mais" aria-labelledby="pz-mais">
            <h2 id="pz-mais" className="pz-titulo">
              Mais promoções {n ? <span className="lime">de {n.nome.replace(/^ACHOU\s*/i, "")}</span> : null}
            </h2>
            <div className="pz-grade">
              {outras.map((x) => (
                <CardPromo key={x.id} p={x} agora={agora} />
              ))}
            </div>
            <Link href={n ? `/promocoes?cat=${n.id}` : "/promocoes"} className="pz-limpar">
              Ver todas →
            </Link>
          </section>
        )}
      </main>

      <GrupoRodape />
    </>
  );
}

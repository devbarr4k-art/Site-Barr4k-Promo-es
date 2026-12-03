import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GrupoTopo, GrupoRodape } from "@/components/GruposUI";
import { CardPromo } from "@/components/promo/CardPromo";
import { Ordenar } from "@/components/promo/Ordenar";
import { Paginacao } from "@/app/admin/Paginacao";
import { NICHOS } from "@/lib/config";
import { buscarPromos, todasPromos } from "@/lib/promocoes";
import { ehOrdem } from "@/lib/promo-ordem";
import { nichosDoSite } from "@/lib/landings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Promoções da ACHOU · as ofertas que saíram nos grupos",
  description: "Todas as promoções que a ACHOU mandou nos grupos, com preço, desconto e cupom. Pesquise o produto e vá direto pra oferta.",
};

// termos que o pessoal mais procura (atalho na barra de cima)
const MAIS_BUSCADOS = ["Air fryer", "Fone", "Whey", "Perfume", "Tênis", "Smart TV", "Lego", "Ração", "Cafeteira", "Furadeira"];

type Params = { q?: string; cat?: string; min?: string; max?: string; ordem?: string; p?: string };
const numero = (v?: string) => {
  const n = Math.round(Number((v ?? "").replace(",", ".")));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export default async function Promocoes({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const cat = NICHOS.some((n) => n.id === sp.cat) ? sp.cat : undefined;
  const min = numero(sp.min);
  const max = numero(sp.max);
  const ordem = ehOrdem(sp.ordem) ? sp.ordem : "recente";
  const r = await buscarPromos({ q, cat, min, max, ordem, pagina: numero(sp.p) });
  // quantas promoções tem em cada categoria (na lista inteira)
  const todas = await todasPromos();
  const conta = (id: string) => todas.filter((p) => p.nichos.includes(id)).length;
  const agora = Date.now();
  // categorias na ordem do painel, com o ícone 3D de cada grupo (e o que foi trocado em Landing Pages)
  const { todos: doSite } = await nichosDoSite();
  const cats = [...doSite, ...NICHOS.filter((n) => !doSite.some((x) => x.id === n.id))];

  // monta o link mantendo os filtros (paginação, chips, categoria)
  const link = (mudar: Partial<Params>) => {
    const u = new URLSearchParams();
    const tudo: Params = { q: q || undefined, cat, min: min?.toString(), max: max?.toString(), ordem: ordem === "recente" ? undefined : ordem, ...mudar };
    for (const [k, v] of Object.entries(tudo)) if (v) u.set(k, v);
    const s = u.toString();
    return `/promocoes${s ? `?${s}` : ""}`;
  };
  const filtrando = !!(q || cat || min || max);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <GrupoTopo />

      <main className="pz">
        {/* busca */}
        <section className="pz-topo">
          <form action="/promocoes" className="pz-busca" role="search">
            {cat && <input type="hidden" name="cat" value={cat} />}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input name="q" defaultValue={q} placeholder="Busque seu produto" aria-label="Buscar promoção" autoComplete="off" />
            <button type="submit">Buscar</button>
          </form>
          <div className="pz-chips">
            <span className="pz-chips__rot">Mais buscados:</span>
            {MAIS_BUSCADOS.map((t) => (
              <Link key={t} href={link({ q: t, p: undefined })} className={`pz-chip${q.toLowerCase() === t.toLowerCase() ? " is-on" : ""}`}>
                {t}
              </Link>
            ))}
          </div>
        </section>

        <div className="pz-corpo">
          {/* filtros: barra lateral no computador, gaveta no celular */}
          <input type="checkbox" id="pz-filtros" className="pz-filtros__toggle" />
          <label htmlFor="pz-filtros" className="pz-filtros__abrir">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 5h18M6 12h12M10 19h4" />
            </svg>
            Filtros{filtrando ? " · ativos" : ""}
          </label>
          <aside className="pz-filtros" aria-label="Filtros">
            <form action="/promocoes">
              {q && <input type="hidden" name="q" value={q} />}
              {ordem !== "recente" && <input type="hidden" name="ordem" value={ordem} />}
              <h2>Filtros</h2>
              <fieldset>
                <legend>Preço</legend>
                <div className="pz-preco">
                  <label>
                    <span>Mínimo</span>
                    <input name="min" inputMode="numeric" placeholder="R$ 0" defaultValue={min ?? ""} />
                  </label>
                  <label>
                    <span>Máximo</span>
                    <input name="max" inputMode="numeric" placeholder="R$ 999" defaultValue={max ?? ""} />
                  </label>
                </div>
              </fieldset>
              <fieldset>
                <legend>Categoria</legend>
                <label className="pz-cat">
                  <input type="radio" name="cat" value="" defaultChecked={!cat} />
                  <span>
                    <i aria-hidden="true">✨</i> Todas <small>{todas.length}</small>
                  </span>
                </label>
                {cats.map((n) => (
                  <label key={n.id} className="pz-cat" style={{ "--cor": n.cor } as React.CSSProperties}>
                    <input type="radio" name="cat" value={n.id} defaultChecked={cat === n.id} />
                    <span>
                      {n.img ? (
                        <Image className="pz-cat__ico" src={n.img} alt="" width={n.w ?? 512} height={n.h ?? 512} sizes="28px" />
                      ) : (
                        <i aria-hidden="true">{n.emoji}</i>
                      )} {n.nome.replace(/^ACHOU\s*/i, "")} <small>{conta(n.id)}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>Loja</legend>
                <label className="pz-cat">
                  <input type="checkbox" checked readOnly />
                  <span>
                    <i aria-hidden="true">🛒</i> Mercado Livre
                  </span>
                </label>
              </fieldset>
              <button type="submit" className="pz-filtrar">
                Filtrar
              </button>
              {filtrando && (
                <Link href="/promocoes" className="pz-limpar">
                  Limpar filtros
                </Link>
              )}
            </form>
          </aside>

          <section className="pz-lista" aria-labelledby="pz-titulo">
            <div className="pz-lista__topo">
              <h1 id="pz-titulo" className="pz-titulo">
                {q ? (
                  <>
                    Promoções de <span className="lime">“{q}”</span>
                  </>
                ) : (
                  <>
                    Promoções mais quentes <span className="lime">das últimas horas</span>
                  </>
                )}
              </h1>
              <form action="/promocoes" className="pz-lista__ordem">
                {q && <input type="hidden" name="q" value={q} />}
                {cat && <input type="hidden" name="cat" value={cat} />}
                {min && <input type="hidden" name="min" value={min} />}
                {max && <input type="hidden" name="max" value={max} />}
                <Ordenar atual={ordem} />
                <noscript>
                  <button type="submit">Ordenar</button>
                </noscript>
              </form>
            </div>

            {r.itens.length ? (
              <>
                <div className="pz-grade">
                  {r.itens.map((p) => (
                    <CardPromo key={p.id} p={p} agora={agora} />
                  ))}
                </div>
                <Paginacao pagina={r.pagina} paginas={r.paginas} total={r.total} link={(n) => link({ p: n > 1 ? String(n) : undefined })} />
              </>
            ) : (
              <div className="pz-vazio">
                <p>Nenhuma promoção encontrada{q ? ` pra “${q}”` : ""}.</p>
                <p>Ela pode não ter saído ainda. Entre no grupo da categoria pra receber assim que aparecer.</p>
                <Link href="/grupos" className="pz-filtrar">
                  Ver os grupos
                </Link>
              </div>
            )}
          </section>
        </div>
      </main>

      <GrupoRodape />
    </>
  );
}

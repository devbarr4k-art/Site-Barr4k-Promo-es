import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bolt } from "@/components/Logo";
import { Check, Cross } from "@/components/Icons";
import { PostsNicho } from "@/components/PostsNicho";
import { Depoimentos } from "@/components/Depoimentos";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GrupoTopo, GrupoRodape, BotaoEntrarNicho } from "@/components/GruposUI";
import { NICHOS_LANDING, brl, desconto, nichoPorId, temLanding } from "@/lib/config";


// Título em duas partes: a segunda vai na cor do nicho (como o "NO SEU LUGAR" do /grupos).
// Corta na vírgula/ponto do meio; sem isso, pinta a metade final das palavras.
function TituloCor({ frase }: { frase: string }) {
  const p = frase.split(" ");
  // depois da vírgula/ponto do meio (até 3 palavras); senão as 2 últimas (3 se a penúltima for "o", "de"...)
  const m = frase.match(/^(.+?[,.])\s+(.+)$/);
  const depois = m && m[1].split(" ").length >= 2 ? m[2].split(" ").length : 0;
  let n = depois >= 2 && depois <= 3 ? depois : p.length >= 3 && p[p.length - 2].length <= 2 ? 3 : 2;
  n = Math.min(n, p.length - 1);
  return (
    <>
      {p.slice(0, -n).join(" ")} <span className="land__hl">{p.slice(-n).join(" ")}</span>
    </>
  );
}

type Props = { params: Promise<{ nicho: string }> };

export function generateStaticParams() {
  return NICHOS_LANDING.map((n) => ({ nicho: n.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nicho } = await params;
  const n = nichoPorId(nicho);
  if (!n || !temLanding(n)) return { title: "Grupo não encontrado · ACHOU" };
  return { title: `${n.nome} · Ofertas`, description: n.hero!.sub };
}

export default async function Landing({ params }: Props) {
  const { nicho } = await params;
  const n = nichoPorId(nicho);
  if (!n || !temLanding(n)) notFound();

  const h = n.hero!;
  const seg = n.nome.replace("ACHOU ", "");
  const destaque = h.vitrine[0];
  const i = NICHOS_LANDING.findIndex((x) => x.id === n.id);
  // todos os outros grupos, começando pelo seguinte a este
  const outros = NICHOS_LANDING.map((_, k) => NICHOS_LANDING[(i + 1 + k) % NICHOS_LANDING.length]).filter((o) => o.id !== n.id);

  // o grupo bagunçado: o mesmo produto mais caro, link quebrado e spam no meio
  const spam = [
    { t: "🚨🚨🚨 CORREEEEE PESSOAL", h: "10:41" },
    { t: `${destaque.nome.toUpperCase()} ${brl(Math.round(destaque.por * 1.28))} 👉 bit.ly/3xK9q…`, h: "10:41", preco: true },
    { t: "alguém comprou? o link deu erro aqui", h: "10:43", user: "Marcos" },
    { t: "PROMOÇÃO RELÂMPAGO!!! SÓ HOJE!!! 🔥🔥", h: "10:44" },
    { t: "📢 ENTRE NO NOSSO GRUPO VIP POR R$ 19,90", h: "10:44" },
    { t: "esse preço tava menor semana passada kkkk", h: "10:46", user: "Bia" },
    { t: `${h.cats[1].nome.toUpperCase()} 🔥 👉 encurta.do/9fa…`, h: "10:47" },
    { t: "cupom inválido aqui 😭", h: "10:48", user: "Carla" },
  ];

  const faq = [
    {
      q: `Vou receber oferta de outros assuntos?`,
      a: `Não. No ${n.nome} só entra oferta de ${seg.toLowerCase()}. Quer outros segmentos? Entre também nos outros grupos da ACHOU.`,
    },
    {
      q: `Como vocês escolhem as ofertas de ${seg.toLowerCase()}?`,
      a: "O robô acompanha as lojas o dia todo e a gente confere histórico de preço, frete, vendedor e cupom antes de postar. Desconto de mentira fica de fora.",
    },
    { q: "Precisa pagar alguma coisa?", a: "Não. Os grupos são gratuitos e vão continuar assim. A ACHOU ganha uma comissão da loja e o preço pra você não muda." },
    { q: "Vou receber mensagem demais?", a: "Não. Só o que vale a pena, nos horários em que as lojas mais baixam preço. Ninguém do grupo manda mensagem, então não tem conversa paralela." },
    { q: "A compra é feita com vocês?", a: "Não. Você compra direto na loja, com a garantia e a política de troca dela." },
  ];

  return (
    <div className="land" style={{ "--cor": n.cor } as React.CSSProperties}>
      <div className="grain" aria-hidden="true" />
      <SmoothScroll />
      <GrupoTopo nicho={n} />

      <main>
        {/* HERO */}
        <section className="landsec landsec--hero">
          <div className="land__hero">
            <div className="land__copy">
              <Link href="/grupos" className="land__voltar">
                ← Todos os grupos
              </Link>
              <span className="land__eyebrow">
                {n.img ? (
                  <Image
                    src={n.img}
                    alt=""
                    width={n.w ?? 512}
                    height={n.h ?? 512}
                    sizes="28px"
                    className="land__eyebrowimg"
                  />
                ) : (
                  <span className="land__emoji" aria-hidden="true">
                    {n.emoji}
                  </span>
                )}
                {n.nome}
              </span>
              <h1 className="land__titulo">
                <TituloCor frase={h.frase} />
              </h1>
              <p className="land__sub">{h.sub}</p>
              <ul className="land__bullets">
                {h.cats.map((c) => (
                  <li key={c.nome}>
                    <Check /> {c.nome}
                  </li>
                ))}
              </ul>
              <div className="land__ctas">
                <BotaoEntrarNicho nicho={n} />
                <span className="land__free">Grátis, sem spam, e você sai quando quiser.</span>
              </div>
            </div>
            <div className="land__arte">
              <PostsNicho nicho={n} />
            </div>
          </div>
        </section>

        {/* FAIXA DE OFERTAS (igual à da home, na cor do nicho) */}
        <div className="ticker ticker--nicho" aria-label={`Ofertas de ${seg}`}>
          <div className="ticker__track">
            {[0, 1].map((c) => (
              <div key={c} className="ticker__set" aria-hidden={c === 1 ? true : undefined}>
                {[...h.vitrine, ...h.vitrine].map((o, i) => (
                  <span key={`${o.nome}-${i}`} className="ticker__item">
                    <Bolt size={22} />
                    <span>{o.nome}</span>
                    <s>{brl(o.de)}</s>
                    <b>{brl(o.por)}</b>
                    <em>-{desconto(o)}%</em>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* COMPARAÇÃO: o grupo bagunçado × o grupo do nicho */}
        <section className="compare landcmp" aria-labelledby="land-cmp">
          <h2 id="land-cmp" className="mega">
            O mesmo produto,
            <br />
            <span className="land__cor">outro grupo.</span>
          </h2>
          <div className="landcmp__grid">
            <div className="chat chat--spam">
              <header className="chat__head">
                <span className="chat__avatar">O</span>
                <span>
                  <strong>Ofertas do Zé</strong>
                  <small>grupo · 4.812 membros · de tudo um pouco</small>
                </span>
                <span className="chat__unread">+99</span>
              </header>
              <div className="chat__window">
                <div className="chat__scroll">
                  {[...spam, ...spam].map((m, i) => (
                    <p key={i} className={`chat__bubble ${m.user ? "is-user" : ""} ${m.preco ? "is-price" : ""}`}>
                      {m.user && <b>{m.user}</b>}
                      {m.t}
                      <time>{m.h}</time>
                    </p>
                  ))}
                </div>
              </div>
              <ul className="chat__verdict">
                <li>
                  <Cross /> link quebrado
                </li>
                <li>
                  <Cross /> preço mais alto
                </li>
                <li>
                  <Cross /> 214 mensagens de tudo
                </li>
              </ul>
            </div>

            <div className="chat chat--achou">
              <header className="chat__head">
                <span className="chat__avatar chat__avatar--achou">
                  <Bolt size={40} round />
                </span>
                <span>
                  <strong>{n.nome}</strong>
                  <small>canal · só {seg.toLowerCase()}</small>
                </span>
              </header>
              <div className="chat__window chat__window--calm">
                <article className="chat__deal">
                  <div className="chat__dealimg">
                    {destaque.img ? (
                      <Image src={destaque.img} alt={destaque.nome} width={destaque.w ?? 512} height={destaque.h ?? 512} sizes="200px" />
                    ) : (
                      <span className="landcmp__ico" aria-hidden="true">
                        {destaque.ico}
                      </span>
                    )}
                    <span className="chat__badge">-{desconto(destaque)}%</span>
                  </div>
                  <p className="chat__dealname">{destaque.nome}</p>
                  <p className="chat__dealprice">
                    <s>{brl(destaque.de)}</s>
                    <strong>{brl(destaque.por)}</strong>
                  </p>
                  <p className="chat__note">Menor preço dos últimos 90 dias · conferido às 10:47</p>
                  <BotaoEntrarNicho nicho={n} variante="bloco" />
                </article>
              </div>
              <ul className="chat__verdict chat__verdict--good">
                <li>
                  <Check /> link conferido
                </li>
                <li>
                  <Check /> menor preço
                </li>
                <li>
                  <Check /> só {seg.toLowerCase()}, nada de bagunça
                </li>
              </ul>
            </div>
          </div>
          <p className="compare__foot">O mesmo produto. A diferença é quem filtrou.</p>
        </section>

        {/* O QUE ROLA NO GRUPO */}
        <section className="landsec landsec--oque" aria-labelledby="land-oque">
          <div className="landsec__in">
            <span className="land__tag">O que cai no grupo</span>
            <h2 id="land-oque" className="mega">
              Só <span className="land__cor">{seg.toLowerCase()}</span>.
            </h2>
            <div className="landcats">
              {h.cats.map((c, i) => (
                <article key={c.nome} className="landcat">
                  <span className="landcat__num">{String(i + 1).padStart(2, "0")}</span>
                  {c.img && (
                    <span className="landcat__ico" aria-hidden="true">
                      <Image src={c.img} alt="" width={c.w ?? 512} height={c.h ?? 512} sizes="74px" />
                    </span>
                  )}
                  <h3>{c.nome}</h3>
                  <p>{c.ex}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA (no formato dos números da home) */}
        <section className="stats landstats" aria-label="Como funciona">
          <div className="stat">
            <p className="stat__num">01</p>
            <h3>O robô acha</h3>
            <p>Ele olha as lojas o dia inteiro e separa o que é de {seg.toLowerCase()}.</p>
          </div>
          <div className="stat">
            <p className="stat__num">02</p>
            <h3>A gente confere</h3>
            <p>Antes de postar, a gente vê se o preço caiu mesmo e se o cupom funciona.</p>
          </div>
          <div className="stat">
            <p className="stat__num">03</p>
            <h3>Cai no grupo</h3>
            <p>Sai no {n.nome} com o link certo. Viu, gostou, comprou.</p>
          </div>
        </section>

        <Depoimentos
          itens={h.provas}
          titulo={
            <>
              Quem entrou, <span className="land__cor">comprou.</span>
            </>
          }
        />

        {/* DÚVIDAS DO NICHO */}
        <section className="faq" aria-labelledby="land-faq">
          <h2 id="land-faq" className="mega">
            Dúvidas
          </h2>
          <div className="faq__list">
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA FINAL + outros grupos */}
        <section className="landsec landsec--final">
          <div className="landsec__in landsec__in--center">
            {n.img ? (
              <span className="land__media--grande" aria-hidden="true">
                <Image
                  src={n.img}
                  alt=""
                  width={n.w ?? 512}
                  height={n.h ?? 512}
                  sizes="180px"
                  className="land__img--grande"
                />
              </span>
            ) : (
              <span className="land__emoji land__emoji--grande" aria-hidden="true">
                {n.emoji}
              </span>
            )}
            <h2 className="mega land__finaltitulo">
              <TituloCor frase={h.frase} />
            </h2>
            <p>É de graça e você sai quando quiser.</p>
            <BotaoEntrarNicho nicho={n} />
          </div>
          <div className="landsec__in land__outros">
            <span className="land__tag">Conheça também</span>
            {/* letreiro: os outros grupos passam sozinhos; pausa quando o mouse encosta */}
            <div className="gmarq" aria-label="Outros grupos da ACHOU">
              <div className="gmarq__track">
                {[0, 1].map((set) => (
                  <div key={set} className="gmarq__set" aria-hidden={set === 1 ? true : undefined}>
              {outros.map((o) => {
                const segO = o.nome.replace(/^ACHOU\s+/i, "");
                return (
                  <Link key={`${set}-${o.id}`} tabIndex={set === 1 ? -1 : undefined} href={`/grupos/${o.id}`} className="feat" style={{ "--cor": o.cor } as React.CSSProperties}>
                    {o.img ? (
                      <span className="feat__media" aria-hidden="true">
                        <Image
                          src={o.img}
                          alt=""
                          width={o.w ?? 512}
                          height={o.h ?? 512}
                          sizes="160px"
                          className="feat__img"
                        />
                      </span>
                    ) : (
                      <span className="feat__emoji" aria-hidden="true">
                        {o.emoji}
                      </span>
                    )}
                    <span className="feat__marca">ACHOU</span>
                    <span className="feat__nome">{segO}</span>
                    <span className="feat__frase">{o.hero?.frase}</span>
                    <span className="feat__cta feat__cta--div">Ver a página →</span>
                  </Link>
                );
              })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <GrupoRodape />
    </div>
  );
}

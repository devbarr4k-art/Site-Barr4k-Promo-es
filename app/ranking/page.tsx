import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { after } from "next/server";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GrupoTopo, GrupoRodape } from "@/components/GruposUI";
import { Paginacao } from "@/app/admin/Paginacao";
import { dbPronto } from "@/lib/automacao/db";
import { nomeCurto, ranking, sincronizarVendas, sorteioAtual, type Sorteio } from "@/lib/ranking/servidor";
import { FormRanking } from "@/components/ranking/FormRanking";
import { MinhasChances } from "@/components/ranking/MinhasChances";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Ranking de compradores · ACHOU",
  description: "Compre e ganhe prêmios: comprou no Mercado Livre pelos links da ACHOU, cada R$ 1 vira 1 ponto. Top 3 do ranking leva prêmio.",
};

const POR_PAGINA = 10;
const dia = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" });
const num = (n: number) => n.toLocaleString("pt-BR");

export default async function Ranking({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const sp = await searchParams;
  let s: Sorteio | null = null;
  let linhas: Awaited<ReturnType<typeof ranking>> = [];
  if (dbPronto()) {
    s = await sorteioAtual().catch(() => null);
    if (s) linhas = await ranking(s.id).catch(() => []);
    // depois de responder, confere os pedidos pendentes com o ML (no máximo a cada 10 min)
    after(() => sincronizarVendas(600).catch(() => null));
  }
  const total = linhas.reduce((t, l) => t + l.chances, 0);
  const paginas = Math.max(1, Math.ceil(linhas.length / POR_PAGINA));
  const pagina = Math.min(paginas, Math.max(1, Number(sp.p) || 1));
  const pedaco = linhas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const aberto = s?.status === "aberto";
  const premios = s ? [s.premio, s.premio2, s.premio3] : ["", "", ""];

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <SmoothScroll />
      <GrupoTopo
        links={[
          { href: "#premios", nome: "Prêmios" },
          { href: "#ranking", nome: "Ranking" },
          { href: "#participar", nome: "Participar" },
          { href: "#meus-pontos", nome: "Meus pontos" },
        ]}
        cta={aberto ? { href: "#participar", nome: "Quero participar" } : undefined}
      />

      <main className="rk">
        {/* TOPO */}
        <section className="rk-hero">
          <div className="rk-in rk-hero__in">
            <div className="rk-hero__txt">
              <h1 className="mega rk-hero__tit">
                Compre e
                <br />
                <span className="hl">ganhe prêmios!</span>
              </h1>
              <p className="rk-hero__sub">
                Comprou no Mercado Livre pelos links da ACHOU?
                <br />
                Participe agora mesmo: <b>cada R$ 1 vira 1 ponto</b>. Quem fechar no <b>top 3</b> do ranking leva prêmio.
              </p>
              {s && (
                <p className="rk-hero__periodo">
                  📅 {aberto ? "Valem compras de " : "Valeram compras de "}
                  <b>
                    {dia(s.inicio)} a {dia(s.fim)}
                  </b>
                </p>
              )}
              <div className="rk-hero__ctas">
                {aberto ? (
                  <a className="rk-btn rk-btn--chama" href="#participar">
                    Quero participar
                  </a>
                ) : (
                  <Link className="rk-btn rk-btn--chama" href="/grupos">
                    Entrar nos grupos
                  </Link>
                )}
                <a className="rk-btn rk-btn--ghost" href="#ranking">
                  Ver o ranking
                </a>
              </div>
            </div>

            {/* PRÊMIOS DO TOP 3 */}
            <div className="rk-premios" id="premios">
              <div className="rk-trofeu" aria-hidden="true">
                <Image src="/ranking-trofeu.webp" alt="" width={531} height={575} priority sizes="220px" />
              </div>
              {s?.imagem && (
                <div className="rk-premios__foto">
                  <Image src={s.imagem} alt={s.premio || "Prêmios"} width={900} height={900} sizes="(max-width: 900px) 90vw, 460px" />
                </div>
              )}
              <div className="rk-premios__topo">
                <Image className="rk-premios__ico" src="/ranking-presente.webp" alt="" width={611} height={613} sizes="56px" />
                <div>
                  <span className="rk-premios__sup">Prêmios do top 3</span>
                  <p className="rk-premios__tit">{s ? s.titulo : "Ranking chegando"}</p>
                </div>
              </div>
              <ol className="rk-podio">
                {[0, 1, 2].map((i) => {
                  const quem = s ? linhas[i] : undefined;
                  return (
                    <li key={i} className={`rk-podio__item rk-podio__item--${i + 1} ${quem ? "" : "rk-podio__item--vago"}`}>
                      <span className="rk-podio__med" aria-hidden="true">
                        {["🥇", "🥈", "🥉"][i]}
                      </span>
                      <span className="rk-podio__pos">{i + 1}º lugar</span>
                      <span className="rk-podio__premio">{premios[i] || "Prêmio surpresa"}</span>
                      <span className="rk-podio__quem">{quem ? `${nomeCurto(quem.pessoa.nome)} · ${num(quem.chances)} pts` : "Vaga aberta: pode ser você"}</span>
                    </li>
                  );
                })}
              </ol>
              <div className="rk-premios__rodape">
                {s ? (
                  <span className={`rk-status rk-status--${s.status}`}>{aberto ? "● Ranking aberto" : "Ranking encerrado"}</span>
                ) : (
                  <span className="rk-status">Fica de olho nos grupos e na live</span>
                )}
                {aberto && <a href="#participar">Mandar meu pedido →</a>}
              </div>
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section className="rk-sec" aria-labelledby="rk-como">
          <div className="rk-in">
            <h2 id="rk-como" className="rk-h2">
              Como funciona
            </h2>
            <ol className="rk-passos">
              <li>
                <b>01</b>
                <p className="rk-passos__t">Compre pelos links da ACHOU</p>
                <p>
                  Qualquer produto do Mercado Livre que a ACHOU postar nos <Link href="/grupos">grupos</Link>.
                </p>
              </li>
              <li>
                <b>02</b>
                <p className="rk-passos__t">Mande o ID do pedido</p>
                <p>Com nome, e-mail e telefone, no formulário aqui embaixo. Só isso, sem print.</p>
              </li>
              <li>
                <b>03</b>
                <p className="rk-passos__t">A gente confere</p>
                <p>O pedido é conferido no Mercado Livre. Bateu? Cada R$ 1 da compra vira 1 ponto.</p>
              </li>
              <li>
                <b>04</b>
                <p className="rk-passos__t">Top 3 leva prêmio</p>
                <p>No fim do período, quem estiver em 1º, 2º e 3º no ranking recebe o prêmio.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* RANKING */}
        <section className="rk-sec" id="ranking" aria-labelledby="rk-rank">
          <div className="rk-in">
            <div className="rk-sec__topo">
              <h2 id="rk-rank" className="rk-h2">
                Ranking
              </h2>
              {s && <p className="rk-sec__info">{linhas.length ? `${num(linhas.length)} participantes · ${num(total)} pontos` : "Ninguém ainda: seja o primeiro!"}</p>}
            </div>
            {pedaco.length ? (
              <>
                <ol className="rk-lista">
                  {pedaco.map((l, i) => {
                    const pos = (pagina - 1) * POR_PAGINA + i + 1;
                    return (
                      <li key={l.pessoa.id} className={`rk-linha ${pos <= 3 ? `rk-linha--top rk-linha--${pos}` : ""}`}>
                        <span className="rk-linha__pos">{pos <= 3 ? ["🥇", "🥈", "🥉"][pos - 1] : `${pos}º`}</span>
                        <span className="rk-linha__nome">{nomeCurto(l.pessoa.nome)}</span>
                        <span className="rk-linha__ped">
                          {l.pedidos} {l.pedidos === 1 ? "pedido" : "pedidos"}
                        </span>
                        <span className="rk-linha__ch">
                          <b>{num(l.chances)}</b> pts
                        </span>
                      </li>
                    );
                  })}
                </ol>
                {paginas > 1 && <Paginacao pagina={pagina} paginas={paginas} total={linhas.length} link={(p) => `/ranking?p=${p}#ranking`} />}
              </>
            ) : (
              <>
                <ol className="rk-lista rk-lista--fantasma" aria-hidden="true">
                  {["🥇", "🥈", "🥉"].map((m) => (
                    <li key={m} className="rk-linha">
                      <span className="rk-linha__pos">{m}</span>
                      <span className="rk-linha__nome">Seu nome aqui</span>
                      <span className="rk-linha__ped">— pedidos</span>
                      <span className="rk-linha__ch">
                        <b>0</b> pts
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="rk-lista__chamada">
                  {aberto ? (
                    <>
                      Ninguém pontuou ainda. <a href="#participar">Mande seu pedido e saia na frente →</a>
                    </>
                  ) : (
                    "O próximo ranking aparece aqui. Fica de olho nos grupos e na live!"
                  )}
                </p>
              </>
            )}
          </div>
        </section>

        {/* PARTICIPAR + MEUS PONTOS */}
        {s && (
          <section className="rk-sec" id="participar" aria-labelledby="rk-part">
            <div className="rk-in rk-part">
              <div className="rk-part__form">
                <h2 id="rk-part" className="rk-h2">
                  Mandar meu pedido
                </h2>
                {aberto ? <FormRanking sorteio={s.id} /> : <p className="rk-vazio">Os envios deste ranking já fecharam. Fica ligado nos grupos que o próximo vem aí!</p>}
              </div>
              <aside className="rk-part__minhas" id="meus-pontos">
                <h2 className="rk-h2 rk-h2--sm">Meus pontos</h2>
                <MinhasChances sorteio={s.id} />
              </aside>
            </div>
          </section>
        )}

        {s && (
          <section className="rk-sec" aria-labelledby="rk-regras">
            <div className="rk-in">
              <h2 id="rk-regras" className="rk-h2 rk-h2--sm">
                Regras
              </h2>
              <ul className="rk-regras">
                {(
                  [
                    ["🛒", "Compra pelos links da ACHOU", `Vale compra no Mercado Livre feita pelos links da ACHOU, de ${dia(s.inicio)} a ${dia(s.fim)}.`],
                    ["💰", "R$ 1 = 1 ponto", "Centavos não contam, menos o ,99, que arredonda pra cima (R$ 34,99 = 35 pontos). Vale o valor que aparece no Mercado Livre."],
                    ["🧾", "Cada pedido vale uma vez", "Pedido cancelado, devolvido ou não efetivado sai do ranking."],
                    ["📱", "Seu telefone é sua conta", "Use sempre o mesmo número pra somar todos os seus pedidos."],
                    ["⏱️", "Empate", "Fica na frente quem chegou primeiro ao ranking."],
                    ["🏆", "Top 3 leva prêmio", "Os 3 primeiros no fim do período levam os prêmios e são avisados pelo telefone ou e-mail cadastrado."],
                  ] as const
                ).map(([ico, tit, txt]) => (
                  <li key={tit}>
                    <span className="rk-regras__ico" aria-hidden="true">
                      {ico}
                    </span>
                    <div>
                      <b>{tit}</b>
                      <p>{txt}</p>
                    </div>
                  </li>
                ))}
              </ul>
              {s.descricao && <p className="rk-regras__extra">{s.descricao}</p>}
            </div>
          </section>
        )}
      </main>
      <GrupoRodape />
    </>
  );
}

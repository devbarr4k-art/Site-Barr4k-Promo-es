import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { after } from "next/server";
import { Fragment, type ReactNode } from "react";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GrupoTopo, GrupoRodape } from "@/components/GruposUI";
import { dbPronto } from "@/lib/automacao/db";
import {
  avatares,
  fotosPremios,
  ganhadores,
  ganhadoresAnteriores,
  giros,
  premiosDe,
  sincronizarVendas,
  sorteioAtual,
  textosSite,
  type GanhadorAnterior,
  type Giro,
  type Sorteio,
} from "@/lib/ranking/servidor";
import { partesDestaque, preencher, textosDe } from "@/lib/ranking/textos";
import { FormRanking } from "@/components/ranking/FormRanking";
import { MinhasChances } from "@/components/ranking/MinhasChances";
import { Contagem } from "@/components/ranking/Contagem";
import { Conferir } from "@/components/ranking/Conferir";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Sorteio · ACHOU",
  description: "Participe do sorteio da ACHOU: comprou no Mercado Livre pelos links da ACHOU, cada R$ 1 vira 1 entrada. Quanto mais você compra, mais chances de ganhar.",
};

const TZ = "America/Sao_Paulo";
const dia = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" });
const diaHora = (iso: string) => {
  const d = new Date(iso);
  const h = d.toLocaleTimeString("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).replace(":00", "h").replace(":", "h");
  return `${dia(iso)} às ${h}`;
};
const num = (n: number) => n.toLocaleString("pt-BR");

/** "**negrito**" e quebras de linha dos textos editados no painel. */
function Rico({ t }: { t: string }) {
  return (
    <>
      {t.split("\n").map((linha, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {linha.split(/(\*\*[^*]+\*\*)/g).map((p, j): ReactNode => (/^\*\*[^*]+\*\*$/.test(p) ? <b key={j}>{p.slice(2, -2)}</b> : p))}
        </Fragment>
      ))}
    </>
  );
}

export default async function SorteioPage() {
  let s: Sorteio | null = null;
  let fotos = new Map<string, string>();
  let fotosP: (string | null)[] = [null, null, null];
  let gs: Giro[] = [];
  let anteriores: GanhadorAnterior[] = [];
  let site: Awaited<ReturnType<typeof textosSite>> = null;
  if (dbPronto()) {
    s = await sorteioAtual().catch(() => null);
    const atual = s;
    [fotos, anteriores, site, [fotosP, gs]] = await Promise.all([
      avatares().catch(() => new Map<string, string>()),
      // os ganhadores do sorteio atual já aparecem em "Resultado", aqui ficam só os anteriores
      ganhadoresAnteriores(atual?.id).catch(() => []),
      textosSite().catch(() => null),
      atual
        ? Promise.all([fotosPremios(atual.id).catch(() => [null, null, null]), giros(atual.id).catch(() => [])])
        : Promise.resolve([[null, null, null], []] as [(string | null)[], Giro[]]),
    ]);
    // depois de responder, confere os pedidos pendentes com o ML (no máximo a cada 10 min)
    after(() => sincronizarVendas(600).catch(() => null));
  }
  const aberto = s?.status === "aberto";
  const premios = s ? premiosDe(s) : [{ n: 1 as const, nome: "" }];
  const venc = ganhadores(gs);
  const dataSorteio = s?.sorteio_em ?? s?.fim ?? null;
  // textos de "Editar site" valem pra qualquer sorteio; quem nunca salvou lá usa os que ficaram no sorteio
  const T = textosDe(site ?? s?.textos);
  const vars = {
    inicio: s ? dia(s.inicio) : "",
    fim: s ? dia(s.fim) : "",
    sorteio: dataSorteio ? diaHora(dataSorteio) : "a definir",
  };
  const tx = (t: string) => preencher(t, vars);
  const regrasExtras = site
    ? Array.isArray(site.extras)
      ? site.extras.map(String)
      : []
    : (s?.descricao ?? "").split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  // sem sorteio cadastrado as dúvidas aparecem do mesmo jeito; só some a que depende das datas
  const duvidas = s ? T.regras : T.regras.filter((x) => !/\{(inicio|fim|sorteio)\}/.test(x.p + x.r));
  const nomeDe = (g: Giro) => g.ganhador_label?.replace(/\s+#\w+$/, "") ?? "Ganhador";

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <SmoothScroll />
      <GrupoTopo
        links={[
          { href: "#premios", nome: "Prêmios" },
          { href: "#ganhadores", nome: "Ganhadores" },
          // sem sorteio cadastrado essas seções não existem: os links levariam a lugar nenhum
          ...(s
            ? [
                { href: "#participar", nome: "Participar" },
                { href: "#minhas-entradas", nome: "Minhas entradas" },
              ]
            : []),
          { href: "#duvidas", nome: "Dúvidas" },
        ]}
        cta={aberto ? { href: "#participar", nome: tx(T.botao) } : undefined}
      />

      <main className="rk">
        {/* TOPO */}
        <section className="rk-hero">
          <div className="rk-in rk-hero__in">
            <div className="rk-hero__txt">
              <h1 className="mega rk-hero__tit">
                {[T.chamada, T.destaque].map((linha, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    {/* o que foi marcado no painel (Editar site) ganha o fundo verde */}
                    {partesDestaque(tx(linha)).map((p, j) => (p.hl ? <span key={j} className="hl">{p.t}</span> : p.t))}
                  </Fragment>
                ))}
              </h1>
              <p className="rk-hero__sub">
                <Rico t={tx(T.subtitulo)} />
              </p>
              {s && (
                <p className="rk-hero__periodo">
                  📅 {aberto ? "Valem compras de " : "Valeram compras de "}
                  <b>
                    {dia(s.inicio)} a {dia(s.fim)}
                  </b>
                  {dataSorteio && (
                    <>
                      {" "}
                      · 🎰 Sorteio <b>{diaHora(dataSorteio)}</b>
                    </>
                  )}
                </p>
              )}
              {s && s.status !== "sorteado" && dataSorteio && <Contagem ate={dataSorteio} rotulo="O sorteio é em" />}
              <div className="rk-hero__ctas">
                {aberto ? (
                  <a className="rk-btn rk-btn--chama" href="#participar">
                    {tx(T.botao)}
                  </a>
                ) : (
                  <Link className="rk-btn rk-btn--chama" href="/grupos">
                    Entrar nos grupos
                  </Link>
                )}
                <a className="rk-btn rk-btn--ghost" href="#ganhadores">
                  Ver ganhadores
                </a>
              </div>
            </div>

            {/* PRÊMIOS */}
            <div className="rk-premios" id="premios">
              <div className="rk-trofeu" aria-hidden="true">
                <Image src="/ranking-presente.webp" alt="" width={611} height={613} priority sizes="220px" />
              </div>
              <div className="rk-premios__topo">
                <Image className="rk-premios__ico" src="/ranking-trofeu.webp" alt="" width={531} height={575} sizes="56px" />
                <div>
                  <span className="rk-premios__sup">{premios.length > 1 ? `${premios.length} prêmios no sorteio` : "Prêmio do sorteio"}</span>
                  <p className="rk-premios__tit">{s ? s.titulo : "Sorteio chegando"}</p>
                </div>
              </div>
              <ol className="rk-podio">
                {premios.map(({ n, nome }) => {
                  const g = venc.get(n);
                  const i = n - 1;
                  return (
                    <li key={n} className={`rk-podio__item rk-podio__item--${n} ${g ? "rk-podio__item--ganhou" : "rk-podio__item--vago"}`}>
                      {fotosP[i] ? (
                        <span className={`rk-podio__med rk-podio__med--foto rk-podio__med--${n}`}>
                          <Image src={fotosP[i]!} alt={nome || `${n}º prêmio`} width={160} height={160} sizes="72px" />
                          {premios.length > 1 && <b aria-hidden="true">{n}</b>}
                        </span>
                      ) : (
                        <span className="rk-podio__med" aria-hidden="true">
                          🎁
                        </span>
                      )}
                      <span className="rk-podio__pos">{premios.length > 1 ? `${n}º prêmio` : "Prêmio"}</span>
                      <span className="rk-podio__premio">{nome || "Prêmio surpresa"}</span>
                      <span className="rk-podio__quem">{g ? `🏆 Ganhou: ${nomeDe(g)}` : "Pode ser você!"}</span>
                    </li>
                  );
                })}
              </ol>
              <div className="rk-premios__rodape">
                {s ? (
                  <span className={`rk-status rk-status--${s.status}`}>
                    {aberto ? "● Sorteio aberto" : s.status === "sorteado" ? "🎉 Sorteio realizado" : "Envios encerrados"}
                  </span>
                ) : (
                  <span className="rk-status">Fica de olho nos grupos e na live</span>
                )}
                {aberto && <a href="#participar">Mandar meu pedido →</a>}
              </div>
            </div>
          </div>
        </section>

        {/* RESULTADO (quando já tem ganhador) */}
        {venc.size > 0 && (
          <section className="rk-sec" id="resultado" aria-labelledby="rk-res">
            <div className="rk-in">
              <h2 id="rk-res" className="rk-h2">
                Resultado
              </h2>
              <ul className="rk-venc">
                {premios
                  .filter((p) => venc.has(p.n))
                  .map(({ n, nome }) => {
                    const g = venc.get(n)!;
                    const entradas = g.lista.find((e) => e.label === g.ganhador_label)?.weight ?? 0;
                    return (
                      <li key={n} className="rk-venc__item">
                        <div className="rk-venc__cab">
                          <span className="rk-venc__ico" aria-hidden="true">
                            🏆
                          </span>
                          <div>
                            <span className="rk-venc__premio">
                              {premios.length > 1 ? `${n}º prêmio · ` : ""}
                              {nome || "Prêmio surpresa"}
                            </span>
                            <p className="rk-venc__nome">{nomeDe(g)}</p>
                            <small>
                              {num(entradas)} {entradas === 1 ? "entrada" : "entradas"} de {num(g.total)} · sorteado {g.sorteado_em ? diaHora(g.sorteado_em) : ""}
                            </small>
                          </div>
                        </div>
                        {g.bilhete && g.ganhador_label && (
                          <Conferir lista={g.lista} hash={g.hash_lista} rodada={g.drand_rodada} ganhador={g.ganhador_label} bilhete={g.bilhete} />
                        )}
                      </li>
                    );
                  })}
              </ul>
            </div>
          </section>
        )}

        {/* COMO FUNCIONA */}
        <section className="rk-sec rk-como" aria-labelledby="rk-como">
          <div className="rk-in">
            <h2 id="rk-como" className="rk-h2">
              Como funciona
            </h2>
            <ol className="rk-passos" style={{ "--n": T.passos.length } as React.CSSProperties}>
              {T.passos.map((p, i) => (
                <li key={i}>
                  <b>
                    {String(i + 1).padStart(2, "0")}
                    <span>/{String(T.passos.length).padStart(2, "0")}</span>
                  </b>
                  <p className="rk-passos__t">{tx(p.t)}</p>
                  <p>
                    <Rico t={tx(p.d)} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* GANHADORES ANTERIORES (no lugar da lista de participantes: ninguém fica exposto) */}
        <section className="rk-sec" id="ganhadores" aria-labelledby="rk-ganh">
          <div className="rk-in">
            <div className="rk-sec__topo">
              <h2 id="rk-ganh" className="rk-h2">
                Ganhadores anteriores
              </h2>
              {anteriores.length > 0 && <p className="rk-sec__info">Sorteio verificável: confira qualquer resultado.</p>}
            </div>
            {anteriores.length ? (
              <ul className="rk-mural">
                {anteriores.map((g) => (
                  <li key={g.id} className="rk-mural__item">
                    <div className="rk-mural__fotos">
                      <span className="rk-mural__premio">
                        {g.foto ? <Image src={g.foto} alt={g.premioNome} width={240} height={240} sizes="120px" /> : <span aria-hidden="true">🎁</span>}
                      </span>
                      {g.ganhador_id && fotos.get(g.ganhador_id) && (
                        <span className="rk-av rk-mural__av" aria-hidden="true">
                          <Image src={fotos.get(g.ganhador_id)!} alt="" width={96} height={96} sizes="52px" />
                        </span>
                      )}
                    </div>
                    <div className="rk-mural__txt">
                      <span className="rk-mural__quando">{g.sorteado_em ? dia(g.sorteado_em) : ""}{g.sorteio ? ` · ${g.sorteio.titulo}` : ""}</span>
                      <p className="rk-mural__nome">🏆 {nomeDe(g)}</p>
                      <p className="rk-mural__levou">
                        Levou: <b>{g.premioNome}</b>
                      </p>
                    </div>
                    {g.bilhete && g.ganhador_label && <Conferir lista={g.lista} hash={g.hash_lista} rodada={g.drand_rodada} ganhador={g.ganhador_label} bilhete={g.bilhete} />}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rk-vazio">O primeiro ganhador aparece aqui. Pode ser você! 🍀</p>
            )}
            {aberto && (
              <p className="rk-lista__chamada">
                Quanto mais você compra, mais chances de ganhar. <a href="#participar">Mande seu pedido →</a>
              </p>
            )}
          </div>
        </section>

        {/* PARTICIPAR + MINHAS ENTRADAS */}
        {s && (
          <section className="rk-sec" id="participar" aria-labelledby="rk-part">
            <div className="rk-in rk-part">
              <div className="rk-part__form">
                <h2 id="rk-part" className="rk-h2">
                  Mandar meu pedido
                </h2>
                {aberto ? <FormRanking sorteio={s.id} /> : <p className="rk-vazio">Os envios deste sorteio já fecharam. Fica ligado nos grupos que o próximo vem aí!</p>}
              </div>
              <aside className="rk-part__minhas" id="minhas-entradas">
                <h2 className="rk-h2 rk-h2--sm">Minhas entradas</h2>
                <MinhasChances sorteio={s.id} />
              </aside>
            </div>
          </section>
        )}

        {(duvidas.length > 0 || regrasExtras.length > 0) && (
          <section className="rk-sec" id="duvidas" aria-labelledby="rk-regras">
            <div className="rk-in">
              <h2 id="rk-regras" className="rk-h2">
                Dúvidas
              </h2>
              {duvidas.length > 0 && (
                <div className="rk-faq">
                  {duvidas.map(({ p, r }, i) => (
                    <details key={i} open={i === 0}>
                      <summary>{tx(p)}</summary>
                      <p>
                        <Rico t={tx(r)} />
                      </p>
                    </details>
                  ))}
                </div>
              )}
              {regrasExtras.length > 0 && (
                <ul className="rk-regras__extras">
                  {regrasExtras.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </main>
      <GrupoRodape />
    </>
  );
}

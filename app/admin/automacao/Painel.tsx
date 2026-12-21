import Link from "next/link";
import Form from "next/form";
import type { lerConfig } from "@/lib/automacao/db";
import { TEMPLATE_PADRAO } from "@/lib/automacao/oferta";
import { NICHOS } from "@/lib/config";
import { TelegramIcon, WhatsIcon } from "@/components/Icons";
import { BotaoEnviar } from "./BotaoEnviar";
import { BotaoGerarMeli } from "./BotaoGerarMeli";
import { BotaoResetar } from "./BotaoResetar";
import { Paginacao } from "../Paginacao";
import { Abas } from "./Abas";
import { AutoAtualizar } from "./AutoAtualizar";
import { GruposWhats } from "./GruposWhats";
import { Ensinar } from "./Ensinar";
import type { Ensino } from "@/lib/automacao/nicho";
import { WhatsConexao } from "./WhatsConexao";
import { nichosDe } from "@/lib/automacao/nicho";
import { Interruptor, Menu, NichosMulti, SelectAuto } from "./Controles";
import {
  definirGeral,
  definirGeralTg,
  addCanal,
  addOferta,
  alternarAprovacaoAuto,
  alternarAtivo,
  alternarLinkAuto,
  criarDestinosNichos,
  definirNichoCanal,
  definirRitmoCanal,
  dispararOferta,
  enviarAgora,
  limparEnviadas,
  mostrarPromocoesAntigas,
  mudarNicho,
  mudarStatus,
  reclassificar,
  removerCanal,
  resetarTudo,
  zerarPromocoes,
  rodarAgora,
  salvarBot,
  salvarConfig,
} from "./acoes";

export type Config = Awaited<ReturnType<typeof lerConfig>>;
export type Canal = { id: string; chat: string; tipo: string; ultimo_post: number; nicho?: string | null; a_cada?: number | null };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Oferta = Record<string, any>;

export const ABAS = ["fila", "ensinar", "telegram", "whatsapp", "config"] as const;
export const STATUS = [
  ["pendente", "Esperando"],
  ["aprovada", "Na fila"],
  ["enviada", "Enviadas"],
  ["erro", "Com erro"],
  ["descartada", "Descartadas"],
] as const;
export const POR_PAGINA = 10;

export type Filtro = { aba: string; s: string; p: number; n: string; q: string };

const hora = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "—";
const cssCor = (cor: string) => ({ "--cor": cor }) as React.CSSProperties;
const nomeCurto = (nome: string) => nome.replace("ACHOU ", "");
export const ehWhats = (c: Pick<Canal, "chat">) => /@(g\.us|newsletter)$/i.test(c.chat);

/** O agendador chamou nos últimos 3 minutos? */
const recente = (iso: string | null) => !!iso && Date.now() - new Date(iso).getTime() < 3 * 60_000;

/** monta o link da fila mantendo os filtros */
function linkFila(f: Filtro, mudar: Partial<Filtro> = {}) {
  const x = { ...f, p: 1, ...mudar };
  const q = new URLSearchParams({ aba: "fila", s: x.s });
  if (x.n) q.set("n", x.n);
  if (x.q) q.set("q", x.q);
  if (x.p > 1) q.set("p", String(x.p));
  return `/admin/automacao?${q}`;
}

export function Painel({
  topo,
  msg,
  cfg,
  canais,
  ofertas,
  total,
  naFila,
  filtro,
  whats,
  ensino,
  promosDesde,
}: {
  topo: React.ReactNode;
  msg: { ok?: string; erro?: string };
  cfg: Config;
  canais: Canal[];
  ofertas: Oferta[];
  total: Record<string, number>;
  naFila: Record<string, number>;
  filtro: Filtro;
  whats: boolean;
  ensino: Ensino;
  promosDesde: string | null;
}) {
  const origens = canais.filter((c) => c.tipo === "origem");
  const destinos = canais.filter((c) => c.tipo === "destino");
  const destTg = destinos.filter((c) => !ehWhats(c));
  const destWa = destinos.filter(ehWhats);
  const cicloRecente = recente(cfg.ultimo_ciclo);

  const faltando = [
    !cfg.ml_matt_tool && ["link de afiliado do Mercado Livre", "config"],
    !cfg.bot_token && ["token do bot do Telegram", "telegram"],
    !destinos.some((d) => d.nicho) && ["grupos de destino por nicho", "telegram"],
    !origens.length && ["canal pra monitorar", "telegram"],
  ].filter(Boolean) as [string, string][];

  return (
    <main className="adm apainel">
      {topo}

      {msg.ok && <p className="auto__msg">{msg.ok}</p>}
      {msg.erro && <p className="adm__aviso">{msg.erro}</p>}

      {/* controle do robô: status, os três interruptores e as ações gerais num menu */}
      <section className="actl">
        <div className="actl__robo">
          <span className={`auto__dot ${cicloRecente ? "is-on" : ""}`} />
          <div>
            <b>{cicloRecente ? "Robô rodando" : "Robô parado"}</b>
            <small>{cicloRecente ? `verificou às ${hora(cfg.ultimo_ciclo)}` : "o agendador do Supabase não chamou o site ainda"}</small>
          </div>
        </div>
        <div className="actl__sws">
          <form action={alternarAtivo}>
            <input type="hidden" name="ativo" value={cfg.ativo ? "0" : "1"} />
            <Interruptor ligado={cfg.ativo} rotulo="Disparo" dica="Liga/desliga o envio das ofertas aprovadas pros grupos" />
          </form>
          <form action={alternarAprovacaoAuto}>
            <input type="hidden" name="aprovar_auto" value={cfg.aprovacao_manual ? "1" : "0"} />
            <Interruptor
              ligado={!cfg.aprovacao_manual}
              rotulo="Aprovar sozinho"
              dica="Ligado: tudo que chega já é aprovado e entra na fila de envio. Desligado: espera você aprovar."
            />
          </form>
          <form action={alternarLinkAuto}>
            <input type="hidden" name="link_auto" value={cfg.link_automatico ? "0" : "1"} />
            <Interruptor
              ligado={!!cfg.link_automatico}
              rotulo="meli.la automático"
              dica="Ligado: gera o meli.la pela extensão em todas as ofertas. O post mostra sempre achou.io/o/… (que conta o clique) e ele leva pro meli.la."
            />
          </form>
        </div>
        <div className="actl__fim">
          <AutoAtualizar />
          <Menu rotulo="Ações ▾" className="amenu--btn">
            <form action={rodarAgora}>
              <BotaoEnviar className="amenu__item" carregando="Verificando…">
                Verificar canais agora
              </BotaoEnviar>
            </form>
            <form action={enviarAgora}>
              <BotaoEnviar className="amenu__item" carregando="Enviando…">
                Enviar a próxima agora
              </BotaoEnviar>
            </form>
            <hr />
            <form action={resetarTudo}>
              <BotaoResetar className="amenu__item amenu__item--perigo" />
            </form>
            <hr />
            <form action={zerarPromocoes}>
              <BotaoResetar
                className="amenu__item amenu__item--perigo"
                rotulo="Zerar página de Promoções"
                carregando="Zerando…"
                confirmacao={"Zerar a página achou.io/promocoes?\n\nEla fica vazia e passa a mostrar só as ofertas enviadas a partir de agora. Nada é apagado: os links, as métricas e as ofertas enviadas continuam, e dá pra desfazer aqui mesmo."}
              />
            </form>
            {promosDesde && (
              <form action={mostrarPromocoesAntigas}>
                <BotaoEnviar className="amenu__item" carregando="Voltando…">
                  Promoções zeradas em {new Date(promosDesde).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} · desfazer
                </BotaoEnviar>
              </form>
            )}
          </Menu>
        </div>
      </section>

      {faltando.length > 0 && (
        <p className="adm__aviso">
          Pra funcionar, falta:{" "}
          {faltando.map(([o, aba], i) => (
            <span key={o}>
              {i > 0 && ", "}
              <Link href={`/admin/automacao?aba=${aba}`}>{o}</Link>
            </span>
          ))}
          .
        </p>
      )}
      {cfg.ultimo_erro && <p className="adm__aviso">Último erro do envio: {cfg.ultimo_erro}</p>}

      <section className="astats">
        {(["pendente", "aprovada", "enviada"] as const).map((x) => (
          <Link key={x} href={linkFila(filtro, { s: x, n: "", q: "" })} aria-current={filtro.aba === "fila" && filtro.s === x ? "true" : undefined}>
            <b>{total[x] ?? 0}</b>
            <span>{x === "pendente" ? "esperando aprovação" : x === "aprovada" ? "na fila de envio" : "enviadas"}</span>
          </Link>
        ))}
        <div>
          <b>{cfg.ativo && cfg.proximo_envio ? hora(cfg.proximo_envio).slice(-5) : "—"}</b>
          <span>próximo envio</span>
        </div>
      </section>

      <Abas
        inicial={filtro.aba}
        abas={[
          { id: "fila", nome: "Fila de ofertas", conteudo: <Fila f={filtro} data={ofertas} total={total} naFila={naFila} destinos={destinos} /> },
          { id: "ensinar", nome: "🧠 Ensinar o filtro", conteudo: <Ensinar inicial={ensino} /> },
          {
            id: "telegram",
            nome: (
              <>
                <TelegramIcon size={15} /> Telegram
              </>
            ),
            conteudo: <AbaTelegram cfg={cfg} origens={origens} destinos={destTg} />,
          },
          {
            id: "whatsapp",
            nome: (
              <>
                <WhatsIcon size={15} /> WhatsApp
              </>
            ),
            conteudo: <AbaWhats destinos={destWa} ligado={whats} />,
          },
          { id: "config", nome: "Configurar", conteudo: <AbaConfig cfg={cfg} /> },
        ]}
      />
    </main>
  );
}

/* ───────────────────────── Fila ───────────────────────── */

function Fila({
  f,
  data,
  total,
  naFila,
  destinos,
}: {
  f: Filtro;
  data: Oferta[];
  total: Record<string, number>;
  naFila: Record<string, number>;
  destinos: Canal[];
}) {
  const paginas = Math.max(1, Math.ceil((total[f.s] ?? 0) / POR_PAGINA));
  const editavel = f.s !== "enviada";
  const atual = NICHOS.find((x) => x.id === f.n);
  const gruposDoNicho = atual ? destinos.filter((d) => d.nicho === atual.id) : [];
  const volta = new URLSearchParams({ s: f.s, ...(f.n ? { n: f.n } : {}), ...(f.q ? { q: f.q } : {}), ...(f.p > 1 ? { p: String(f.p) } : {}) }).toString();
  const todosNaFila = Object.values(naFila).reduce((a, b) => a + b, 0);

  return (
    <section className="auto__secao">
      {/* filtros: status, grupo e busca */}
      <div className="afiltro">
        <nav className="aseg" aria-label="Status">
          {STATUS.map(([x, nome]) => (
            <Link key={x} href={linkFila(f, { s: x })} aria-current={x === f.s ? "page" : undefined}>
              {nome} <span>{total[x] ?? 0}</span>
            </Link>
          ))}
        </nav>
        <Form action="/admin/automacao" className="afiltro__form">
          <input type="hidden" name="aba" value="fila" />
          <input type="hidden" name="s" value={f.s} />
          <label className="afiltro__campo">
            <span>Grupo</span>
            <SelectAuto name="n" defaultValue={f.n} className="auto__campo" aria-label="Filtrar por grupo">
              <option value="">Todos os grupos{todosNaFila ? ` (${todosNaFila})` : ""}</option>
              {NICHOS.map((x) => {
                const q = naFila[x.id] ?? 0;
                const sem = !destinos.some((d) => d.nicho === x.id);
                return (
                  <option key={x.id} value={x.id}>
                    {x.emoji} {nomeCurto(x.nome)}
                    {q ? ` (${q})` : ""}
                    {sem ? " · sem grupo" : ""}
                  </option>
                );
              })}
              <option value="sem">❔ Sem nicho{naFila.sem ? ` (${naFila.sem})` : ""}</option>
            </SelectAuto>
          </label>
          <label className="afiltro__campo afiltro__busca">
            <span>Buscar</span>
            <input name="q" type="search" defaultValue={f.q} className="auto__campo" placeholder="nome do produto ou loja" aria-label="Buscar oferta" />
          </label>
          <button className="adm__btn adm__btn--ghost">Filtrar</button>
          {(f.n || f.q) && (
            <Link href={linkFila(f, { n: "", q: "" })} className="afiltro__limpar">
              limpar filtros
            </Link>
          )}
        </Form>
      </div>

      {/* faixa do grupo escolhido */}
      {atual && (
        <header className="nsec" style={cssCor(atual.cor)}>
          <span className="nsec__emoji" aria-hidden="true">
            {atual.emoji}
          </span>
          <div className="nsec__txt">
            <h2>{atual.nome}</h2>
            {gruposDoNicho.length ? (
              <p className="nsec__destinos">
                Posta em:{" "}
                {gruposDoNicho.map((g) => (
                  <span key={g.id} className={`achip ${ehWhats(g) ? "achip--wa" : "achip--tg"}`}>
                    {ehWhats(g) ? <WhatsIcon size={12} /> : <TelegramIcon size={12} />}
                    {nomeChat(g)}
                  </span>
                ))}
              </p>
            ) : (
              <p className="nsec__alerta">
                Sem grupo de destino: as ofertas daqui não saem. <Link href="/admin/automacao?aba=telegram">Configurar</Link>
              </p>
            )}
          </div>
        </header>
      )}
      {f.n === "sem" && (
        <header className="nsec nsec--sem">
          <div className="nsec__txt">
            <h2>Sem nicho</h2>
            <p>O robô não soube dizer de qual grupo é. Escolha o grupo em cada oferta ou peça pra ele tentar de novo.</p>
          </div>
          <form action={reclassificar}>
            <input type="hidden" name="volta" value={volta} />
            <BotaoEnviar className="adm__btn" carregando="Classificando…">
              Classificar de novo
            </BotaoEnviar>
          </form>
        </header>
      )}

      <div className="afila__barra">
        <details className="auto__nova">
          <summary className="adm__btn">+ Adicionar oferta</summary>
          <form action={addOferta} className="auto__form auto__novaform">
            {atual && <input type="hidden" name="nicho" value={atual.id} />}
            <input type="hidden" name="volta" value={volta} />
            <textarea
              name="mensagem"
              className="auto__campo"
              rows={6}
              placeholder={`Cole aqui a mensagem com o link meli.la ou do Mercado Livre${atual ? ` (entra em ${atual.nome})` : ""}`}
              required
            />
            <BotaoEnviar className="adm__btn" carregando="Convertendo…">
              Adicionar à fila
            </BotaoEnviar>
          </form>
        </details>
        <Menu rotulo="Mais ▾" className="amenu--btn">
          <form action={reclassificar}>
            <input type="hidden" name="volta" value={volta} />
            <input type="hidden" name="todas" value="1" />
            <BotaoEnviar className="amenu__item" carregando="Reclassificando…">
              Reclassificar toda a fila
            </BotaoEnviar>
          </form>
          {f.s === "enviada" && (total.enviada ?? 0) > 0 && (
            <form action={limparEnviadas}>
              <BotaoResetar
                className="amenu__item amenu__item--perigo"
                rotulo={`Apagar as ${total.enviada} enviadas`}
                carregando="Apagando…"
                confirmacao={`Apagar todas as ${total.enviada} ofertas já enviadas do histórico e liberar espaço no banco?\n\nAs ofertas esperando aprovação e na fila de envio não são afetadas.`}
              />
            </form>
          )}
        </Menu>
      </div>

      {!data.length ? (
        <p className="auto__vazio">
          {f.q
            ? `Nada com "${f.q}" aqui.`
            : f.s === "pendente"
              ? "Nada esperando aprovação. As ofertas dos canais monitorados aparecem aqui sozinhas."
              : "Nada por aqui."}
        </p>
      ) : (
        <ul className="auto__lista">
          {data.map((o) => (
            <CardOferta key={o.id} o={o} s={f.s} volta={volta} editavel={editavel} />
          ))}
        </ul>
      )}

      <Paginacao pagina={f.p} paginas={paginas} total={total[f.s] ?? 0} link={(p) => linkFila(f, { p })} />
    </section>
  );
}

function CardOferta({ o, s, volta, editavel }: { o: Oferta; s: string; volta: string; editavel: boolean }) {
  const ids = nichosDe(o.nicho);
  const ni = NICHOS.find((x) => x.id === ids[0]);
  const resumo = ids.length ? ids.map((id) => { const x = NICHOS.find((y) => y.id === id); return x ? `${x.emoji} ${nomeCurto(x.nome)}` : id; }).join(" + ") : "❔ Sem nicho";
  const temMeli = /\/meli\.la\//.test(o.link_afiliado ?? "");
  return (
    <li className={`aof ${ni ? "tem-nicho" : "sem-nicho"}`} style={ni ? cssCor(ni.cor) : undefined}>
      <div className="aof__lado">
        {o.imagem ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={o.imagem} alt="" className="aof__thumb" loading="lazy" />
        ) : (
          <div className="aof__thumb aof__thumb--vazia" aria-hidden="true">
            sem foto
          </div>
        )}
        {editavel ? (
          <form action={mudarNicho} className="aof__nicho">
            <input type="hidden" name="id" value={o.id} />
            <input type="hidden" name="volta" value={volta} />
            <NichosMulti opcoes={NICHOS.map((x) => ({ id: x.id, rotulo: `${x.emoji} ${nomeCurto(x.nome)}` }))} marcados={ids} resumo={resumo} />
          </form>
        ) : (
          <span className="auto__nichotag">{resumo}</span>
        )}
        <dl className="aof__meta">
          <div>
            <dt>de</dt>
            <dd>{o.origem ?? "manual"}</dd>
          </div>
          <div>
            <dt>{o.enviado_em ? "enviada" : "chegou"}</dt>
            <dd>{hora(o.enviado_em ?? o.criado_em)}</dd>
          </div>
          {temMeli && (
            <div>
              <dt>link</dt>
              <dd className="aof__ok">✓ meli.la</dd>
            </div>
          )}
        </dl>
        {o.link_afiliado && (
          <a href={o.link_afiliado} target="_blank" rel="noopener" className="aof__abrir">
            abrir link ↗
          </a>
        )}
      </div>

      <form action={mudarStatus} className="aof__corpo">
        <input type="hidden" name="id" value={o.id} />
        <input type="hidden" name="aba" value="fila" />
        <input type="hidden" name="volta" value={volta} />
        {o.motivo && <p className="auto__motivo">{o.motivo}</p>}
        <textarea
          key={o.texto_final || o.texto_original}
          name="texto"
          className="auto__campo auto__mono"
          rows={7}
          defaultValue={o.texto_final || o.texto_original}
          readOnly={!editavel}
          aria-label="Texto da postagem"
        />
        {editavel && (
          <div className="aof__acoes">
            {s !== "aprovada" && o.texto_final && (
              <button name="status" value="aprovada" className="adm__btn">
                ✓ Aprovar
              </button>
            )}
            {o.texto_final && (
              <BotaoEnviar formAction={dispararOferta} className="adm__btn adm__btn--ghost" carregando="Disparando…">
                🚀 Disparar agora
              </BotaoEnviar>
            )}
            {o.texto_final && !temMeli && <BotaoGerarMeli id={o.id} volta={volta} status={s} />}
            <span className="aof__espaco" />
            {s !== "descartada" && (
              <button name="status" value="descartada" className="aof__descartar" title="Descartar oferta">
                Descartar
              </button>
            )}
            <Menu rotulo="⋯" className="amenu--ico">
              {s === "aprovada" && (
                <button name="status" value="pendente" className="amenu__item">
                  Voltar pra aprovação
                </button>
              )}
              {o.texto_final && (
                <div className="amenu__campo">
                  <span>Colar meli.la na mão</span>
                  <input name="meli" type="url" inputMode="url" className="auto__campo" placeholder="https://meli.la/…" aria-label="Link meli.la do Barr4k" />
                  <button name="status" value={s === "aprovada" ? "aprovada" : "pendente"} className="adm__btn adm__btn--ghost">
                    Trocar o link
                  </button>
                </div>
              )}
            </Menu>
          </div>
        )}
      </form>
    </li>
  );
}

/* ───────────────────────── Canais ───────────────────────── */

const nomeChat = (c: Canal) => (/@newsletter$/i.test(c.chat) ? "📢 canal" : ehWhats(c) ? c.chat.replace(/@g\.us$/, "") : c.chat);

function Remover({ c, aba }: { c: Canal; aba: string }) {
  return (
    <form action={removerCanal}>
      <input type="hidden" name="id" value={c.id} />
      <input type="hidden" name="aba" value={aba} />
      <button className="achip__x" aria-label={`Remover ${c.chat}`} title="Remover">
        ×
      </button>
    </form>
  );
}

/** Tabela "nicho → grupos onde posta" de um app (Telegram ou WhatsApp). */
function MapaNichos({ destinos, aba }: { destinos: Canal[]; aba: "telegram" | "whatsapp" }) {
  const soltos = destinos.filter((d) => !d.nicho);
  const ligados = NICHOS.filter((x) => destinos.some((d) => d.nicho === x.id)).length;
  return (
    <>
      <p className="auto__ajuda">
        <b className="amapa__conta">
          {ligados} de {NICHOS.length}
        </b>{" "}
        grupos ligados. Cada oferta sai no grupo do nicho dela (ou em todos os que você marcar nela).
      </p>
      <ul className="amapa">
        {NICHOS.map((x) => {
          const gs = destinos.filter((d) => d.nicho === x.id);
          return (
            <li key={x.id} className={gs.length ? "" : "is-off"} style={cssCor(x.cor)}>
              <span className="amapa__nome">
                <i aria-hidden="true">{x.emoji}</i>
                {nomeCurto(x.nome)}
              </span>
              <span className="amapa__chats">
                {gs.length ? (
                  gs.map((g) => (
                    <span key={g.id} className={`achip ${aba === "whatsapp" ? "achip--wa" : "achip--tg"}`}>
                      {aba === "telegram" ? (
                        <a href={`https://t.me/${g.chat.replace(/^@/, "")}`} target="_blank" rel="noopener">
                          {g.chat}
                        </a>
                      ) : (
                        nomeChat(g)
                      )}
                      <Remover c={g} aba={aba} />
                    </span>
                  ))
                ) : (
                  <em>sem grupo</em>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {soltos.length > 0 && (
        <div className="amapa__soltos">
          <p className="auto__motivo">
            {soltos.length === 1 ? "1 grupo está" : `${soltos.length} grupos estão`} sem nicho e não recebe{soltos.length === 1 ? "" : "m"} nada:
          </p>
          <ul className="auto__canais">
            {soltos.map((c) => (
              <li key={c.id}>
                <span>{nomeChat(c)}</span>
                <form action={definirNichoCanal}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="aba" value={aba} />
                  <SelectAuto name="nicho" defaultValue="" className="auto__campo" aria-label={`Nicho de ${c.chat}`}>
                    <OpcoesNicho vazio="Escolha o nicho" />
                  </SelectAuto>
                </form>
                <Remover c={c} aba={aba} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function OpcoesNicho({ vazio }: { vazio: string }) {
  return (
    <>
      <option value="">{vazio}</option>
      {NICHOS.map((x) => (
        <option key={x.id} value={x.id}>
          {x.emoji} {x.nome}
        </option>
      ))}
    </>
  );
}

function AbaTelegram({ cfg, origens, destinos }: { cfg: Config; origens: Canal[]; destinos: Canal[] }) {
  return (
    <section className="auto__secao">
      <div className="auto__bloco">
        <div className="auto__blocohead">
          <div>
            <h2>Bot do Telegram</h2>
            <p className="auto__ajuda">Token que o @BotFather te deu. O bot precisa ser administrador de cada grupo onde vai postar.</p>
          </div>
          <span className={`apill ${cfg.bot_token ? "is-ok" : ""}`}>{cfg.bot_token ? "✓ token salvo" : "sem token"}</span>
        </div>
        <form action={salvarBot} className="auto__linha auto__linha--2">
          <input
            name="bot_token"
            type="password"
            autoComplete="off"
            className="auto__campo"
            placeholder={cfg.bot_token ? "Cole outro token só se quiser trocar" : "123456789:AA..."}
            aria-label="Token do bot"
            required
          />
          <BotaoEnviar className="adm__btn" carregando="Salvando…">
            Salvar token
          </BotaoEnviar>
        </form>
      </div>

      <div className="auto__bloco">
        <h2>Canal geral</h2>
        <p className="auto__ajuda">
          Recebe <b>tudo</b> o que for disparado nos grupos dos nichos, como <b>“Encaminhada”</b> do canal do nicho. O bot precisa ser administrador dele também.
        </p>
        {destinos.some((d) => d.nicho === "geral") ? (
          <p className="amapa__chats">
            {destinos
              .filter((d) => d.nicho === "geral")
              .map((g) => (
                <span key={g.id} className="achip achip--tg">
                  {g.chat}
                  <Remover c={g} aba="telegram" />
                </span>
              ))}
          </p>
        ) : (
          <p className="auto__ajuda">Nenhum canal geral ligado.</p>
        )}
        <form action={definirGeralTg} className="auto__linha">
          <input name="chat" className="auto__campo" placeholder="@achou_ofertas" required aria-label="Canal geral do Telegram" />
          <BotaoEnviar className="adm__btn" carregando="Salvando…">
            {destinos.some((d) => d.nicho === "geral") ? "Trocar canal geral" : "Ligar canal geral"}
          </BotaoEnviar>
        </form>
      </div>

      <div className="auto__bloco">
        <div className="auto__blocohead">
          <div>
            <h2>Grupos de destino</h2>
          </div>
          <form action={criarDestinosNichos}>
            <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Criando…">
              Criar os {NICHOS.length} grupos @achou_…
            </BotaoEnviar>
          </form>
        </div>
        <MapaNichos destinos={destinos.filter((d) => d.nicho !== "geral")} aba="telegram" />
        <form action={addCanal} className="auto__linha">
          <input type="hidden" name="tipo" value="destino" />
          <input name="chat" className="auto__campo" placeholder="@grupo ou t.me/grupo" required aria-label="Grupo de destino" />
          <select name="nicho" className="auto__campo" aria-label="Nicho do grupo" defaultValue="" required>
            <OpcoesNicho vazio="De qual nicho?" />
          </select>
          <BotaoEnviar className="adm__btn" carregando="Salvando…">
            Adicionar grupo
          </BotaoEnviar>
        </form>
      </div>

      <div className="auto__bloco">
        <h2>Canais monitorados</h2>
        <p className="auto__ajuda">
          Canais públicos de promoção de onde o robô pega as ofertas (a cada minuto). Se o canal é de um assunto só, escolha o nicho dele;
          tudo que vem de lá vai pra esse grupo, a não ser que o produto seja claramente de outro (webcam num canal de carro vai pro Games). Se o canal manda oferta demais, escolha “1 a cada 3” (ou outro número) pra não lotar os grupos.
        </p>
        {origens.length === 0 ? (
          <p className="auto__vazio">Nenhum canal ainda.</p>
        ) : (
          <ul className="auto__canais">
            {origens.map((c) => (
              <li key={c.id}>
                <a href={`https://t.me/${c.chat.replace(/^@/, "")}`} target="_blank" rel="noopener">
                  {c.chat}
                </a>
                <form action={definirNichoCanal}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="aba" value="telegram" />
                  <SelectAuto name="nicho" defaultValue={c.nicho ?? ""} className="auto__campo" aria-label={`Nicho padrão de ${c.chat}`}>
                    <OpcoesNicho vazio="Vários assuntos (pelo nome)" />
                  </SelectAuto>
                </form>
                {/* canal que faz spam: pega só 1 a cada N ofertas */}
                <form action={definirRitmoCanal}>
                  <input type="hidden" name="id" value={c.id} />
                  <SelectAuto name="a_cada" defaultValue={String(c.a_cada ?? 1)} className="auto__campo" aria-label={`Quantas ofertas pegar de ${c.chat}`}>
                    <option value="1">Pega todas</option>
                    {[2, 3, 4, 5, 10].map((n) => (
                      <option key={n} value={n}>
                        1 a cada {n}
                      </option>
                    ))}
                  </SelectAuto>
                </form>
                <Remover c={c} aba="telegram" />
              </li>
            ))}
          </ul>
        )}
        <form action={addCanal} className="auto__linha auto__linha--2">
          <input type="hidden" name="tipo" value="origem" />
          <input name="chat" className="auto__campo" placeholder="@canal ou t.me/canal" required aria-label="Canal pra monitorar" />
          <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Salvando…">
            Monitorar canal
          </BotaoEnviar>
        </form>
      </div>
    </section>
  );
}

function AbaWhats({ destinos, ligado }: { destinos: Canal[]; ligado: boolean }) {
  const geral = destinos.filter((d) => d.nicho === "geral");
  return (
    <section className="auto__secao">
      <WhatsConexao ligado={ligado} />
      <div className="auto__bloco">
        <h2>Grupos de destino</h2>
        <MapaNichos destinos={destinos.filter((d) => d.nicho !== "geral")} aba="whatsapp" />
      </div>
      <div className="auto__bloco">
        <h2>Canal geral</h2>
        <p className="auto__ajuda">
          Recebe todas as ofertas, como <b>“Encaminhada”</b> do canal do nicho (com o botão “Ver canal”). Quem segue o geral clica e cai no canal do nicho.
        </p>
        {geral.length ? (
          <p className="amapa__chats">
            {geral.map((g) => (
              <span key={g.id} className="achip achip--wa">
                {nomeChat(g)} <code>{g.chat}</code>
                <Remover c={g} aba="whatsapp" />
              </span>
            ))}
          </p>
        ) : (
          <p className="auto__ajuda">Nenhum canal geral ligado.</p>
        )}
        <form action={definirGeral} className="auto__linha">
          <input name="chat" className="auto__campo auto__mono" placeholder="120363…@newsletter" pattern="\d+@newsletter" required aria-label="ID do canal geral" />
          <BotaoEnviar className="adm__btn" carregando="Salvando…">
            {geral.length ? "Trocar canal geral" : "Ligar canal geral"}
          </BotaoEnviar>
        </form>
      </div>
      <GruposWhats ligado={ligado} jaLigados={destinos.map((d) => d.chat)} />
    </section>
  );
}

function AbaConfig({ cfg }: { cfg: Config }) {
  return (
    <form action={salvarConfig} className="auto__secao auto__config acfg">
      <div className="auto__bloco">
        <div className="auto__blocohead">
          <h2>Mercado Livre</h2>
          <span className={`apill ${cfg.ml_matt_tool ? "is-ok" : ""}`}>{cfg.ml_matt_tool ? "✓ configurado" : "falta configurar"}</span>
        </div>
        <p className="auto__ajuda">
          Cole um link de afiliado seu (do painel de afiliados, pode ser meli.la). O robô copia o seu código e usa em todas as ofertas.
          {cfg.ml_matt_tool && (
            <>
              {" "}
              Código atual: <b>{cfg.ml_matt_tool}</b>
              {cfg.ml_matt_word ? ` · etiqueta ${cfg.ml_matt_word}` : ""}.
            </>
          )}
        </p>
        <input name="link_ml" className="auto__campo" placeholder={cfg.ml_matt_tool ? "Cole outro link só se quiser trocar" : "https://meli.la/..."} />
      </div>

      <div className="auto__bloco">
        <div className="auto__blocohead">
          <h2>Extensão (meli.la)</h2>
          <span className={`apill ${cfg.ml_cookies ? "is-ok" : ""}`}>{cfg.ml_cookies ? "✓ conectada" : "não conectada"}</span>
        </div>
        <p className="auto__ajuda">
          Com a extensão da ACHOU conectada, o link <b>achou.io/o/…</b> dos posts leva pro <b>meli.la</b> da sua conta (e cada clique conta no
          painel). Sem ela, leva direto pro Mercado Livre com o mesmo código de afiliado.{cfg.ml_sessao_em ? ` Conectou em ${hora(cfg.ml_sessao_em)}.` : ""}
        </p>
        {cfg.ml_sessao_erro && <p className="auto__motivo">{cfg.ml_sessao_erro}</p>}
        {cfg.extensao_token ? (
          <div className="auto__linha auto__linha--2">
            <input className="auto__campo auto__mono" readOnly defaultValue={cfg.extensao_token} aria-label="Token da extensão" />
            <a className="adm__btn adm__btn--ghost" href="/extensao-achou.zip" download>
              Baixar extensão
            </a>
          </div>
        ) : (
          <p className="auto__motivo">
            Rode o arquivo <b>supabase/meli.sql</b> no Supabase pra liberar o token da extensão.
          </p>
        )}
      </div>

      <div className="auto__bloco">
        <h2>Horário dos envios</h2>
        <div className="auto__grade">
          <label>
            <span>Começa às (h)</span>
            <input name="hora_inicio" type="number" inputMode="numeric" min={0} max={23} defaultValue={cfg.hora_inicio} className="auto__campo" />
          </label>
          <label>
            <span>Para às (h)</span>
            <input name="hora_fim" type="number" inputMode="numeric" min={1} max={24} defaultValue={cfg.hora_fim} className="auto__campo" />
          </label>
          <label>
            <span>Intervalo mín. (min)</span>
            <input name="intervalo_min" type="number" inputMode="numeric" min={1} max={600} defaultValue={cfg.intervalo_min} className="auto__campo" />
          </label>
          <label>
            <span>Intervalo máx. (min)</span>
            <input name="intervalo_max" type="number" inputMode="numeric" min={1} max={600} defaultValue={cfg.intervalo_max} className="auto__campo" />
          </label>
        </div>
      </div>

      <div className="auto__bloco">
        <h2>Palavras bloqueadas</h2>
        <label>
          <span className="auto__ajuda">Uma por linha. Oferta com qualquer uma delas fica de fora.</span>
          <textarea name="palavras_bloqueadas" rows={4} className="auto__campo" defaultValue={cfg.palavras_bloqueadas.join("\n")} />
        </label>
      </div>

      <div className="auto__bloco acfg__largo">
        <h2>Modelo do post</h2>
        <label>
          <span className="auto__ajuda">
            Variáveis: {"{chamada} {titulo} {preco} {preco_antigo} {desconto} {economia} {cupom} {link} {fechamento}"} · trecho opcional:{" "}
            {"[[se cupom]] ... [[/se]]"} · {"~texto~"} fica riscado.
          </span>
          <textarea name="template" rows={10} className="auto__campo auto__mono" defaultValue={cfg.template || TEMPLATE_PADRAO} />
        </label>
      </div>

      <div className="auto__salvar acfg__largo">
        <BotaoEnviar className="adm__btn" carregando="Salvando…">
          Salvar configurações
        </BotaoEnviar>
      </div>
    </form>
  );
}

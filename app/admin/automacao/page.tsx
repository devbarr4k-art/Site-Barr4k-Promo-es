import type { Metadata } from "next";
import Link from "next/link";
import { isLoggedIn } from "@/lib/auth";
import { db, dbPronto, lerConfig } from "@/lib/automacao/db";
import { TEMPLATE_PADRAO } from "@/lib/automacao/oferta";
import { Logo } from "@/components/Logo";
import LoginForm from "../LoginForm";
import Sair from "../Sair";
import { BotaoEnviar } from "./BotaoEnviar";
import { BotaoGerarMeli } from "./BotaoGerarMeli";
import { Paginacao } from "../Paginacao";
import { Abas } from "./Abas";
import { AutoAtualizar } from "./AutoAtualizar";
import { BotaoResetar } from "./BotaoResetar";
import { GruposWhats } from "./GruposWhats";
import { WhatsConexao } from "./WhatsConexao";
import { whatsLigado } from "@/lib/automacao/whatsapp";
import { NICHOS } from "@/lib/config";
import {
  addCanal,
  addOferta,
  alternarAprovacaoAuto,
  alternarAtivo,
  alternarLinkAuto,
  criarDestinosNichos,
  definirNichoCanal,
  dispararOferta,
  enviarAgora,
  limparEnviadas,
  mudarNicho,
  mudarStatus,
  reclassificar,
  removerCanal,
  resetarTudo,
  rodarAgora,
  salvarConfig,
} from "./acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Automação · ACHOU", robots: { index: false, follow: false } };

const ABAS = [
  ["fila", "Fila"],
  ["canais", "Canais"],
  ["config", "Configurar"],
] as const;
const STATUS = [
  ["pendente", "Esperando aprovação"],
  ["aprovada", "Na fila de envio"],
  ["enviada", "Enviadas"],
  ["erro", "Com erro"],
  ["descartada", "Descartadas"],
] as const;
const POR_PAGINA = 10;

const hora = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "—";

/** O agendador chamou nos últimos 3 minutos? */
function recente(iso: string | null) {
  return !!iso && new Date().getTime() - new Date(iso).getTime() < 3 * 60_000;
}

type SP = { aba?: string; s?: string; p?: string; n?: string; ok?: string; erro?: string };

const cssCor = (cor: string) => ({ "--cor": cor }) as React.CSSProperties;
const nomeCurto = (nome: string) => nome.replace("ACHOU ", "");

export default async function Automacao({ searchParams }: { searchParams: Promise<SP> }) {
  if (!(await isLoggedIn())) return <LoginForm />;
  const sp = await searchParams;
  const aba = ABAS.some(([a]) => a === sp.aba) ? sp.aba! : "fila";

  const topo = (
    <header className="adm__top">
      <Logo size={24} />
      <nav className="auto__nav" aria-label="Painel">
        <Link href="/admin">Leads</Link>
        <Link href="/admin/automacao" aria-current="page">
          Automação
        </Link>
      </nav>
      <div className="adm__actions">
        <Sair />
      </div>
    </header>
  );

  if (!dbPronto()) {
    return (
      <main className="adm">
        {topo}
        <p className="adm__aviso">
          Falta ligar o banco: coloque <b>SUPABASE_URL</b> e <b>SUPABASE_SERVICE_ROLE_KEY</b> nas variáveis do projeto na Vercel e rode{" "}
          <b>supabase/automacao.sql</b> no Supabase.
        </p>
      </main>
    );
  }

  // tudo numa rodada só (config, canais, contagens e a página da fila)
  const sFila = STATUS.some(([x]) => x === sp.s) ? sp.s! : "pendente";
  const pFila = Math.max(1, Number(sp.p) || 1);
  // seção do grupo: "" = todos, id do nicho, ou "sem" (ofertas que o robô não encaixou)
  const nFila = sp.n === "sem" || NICHOS.some((x) => x.id === sp.n) ? sp.n! : "";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doNicho = (q: any) => (nFila === "sem" ? q.is("nicho", null) : nFila ? q.eq("nicho", nFila) : q);
  let cfg, canais, contagens, ofertas, fila;
  try {
    const r = await Promise.all([
      lerConfig(),
      db().from("auto_grupos").select("*").order("criado_em"),
      doNicho(db().from("auto_ofertas").select("*").eq("status", sFila))
        .order(sFila === "enviada" ? "enviado_em" : "criado_em", { ascending: sFila === "aprovada" })
        .range((pFila - 1) * POR_PAGINA, pFila * POR_PAGINA - 1),
      // o que está esperando ou na fila, por nicho (contadores da barra de grupos)
      db().from("auto_ofertas").select("nicho").in("status", ["pendente", "aprovada"]).limit(5000),
      ...STATUS.map(([s]) => doNicho(db().from("auto_ofertas").select("id", { count: "exact", head: true }).eq("status", s))),
    ]);
    [cfg, { data: canais }, { data: ofertas }, { data: fila }, ...contagens] = r;
    const erro = [r[1], r[2], r[3]].find((x) => x && "error" in x && x.error)?.error;
    if (erro) throw new Error(erro.message);
  } catch (e) {
    const msg = (e as Error).message;
    return (
      <main className="adm">
        {topo}
        <p className="adm__aviso">
          {msg}. Rode o arquivo <b>{/nicho/.test(msg) ? "supabase/nichos.sql" : "supabase/automacao.sql"}</b> no SQL Editor do Supabase.
        </p>
      </main>
    );
  }
  const total = Object.fromEntries(STATUS.map(([s], i) => [s, (contagens[i] as { count: number | null }).count ?? 0]));
  const origens = ((canais ?? []) as Canal[]).filter((c) => c.tipo === "origem");
  const destinos = ((canais ?? []) as Canal[]).filter((c) => c.tipo === "destino");
  const cicloRecente = recente(cfg.ultimo_ciclo);
  const naFila: Record<string, number> = {};
  for (const o of (fila ?? []) as { nicho: string | null }[]) naFila[o.nicho ?? "sem"] = (naFila[o.nicho ?? "sem"] ?? 0) + 1;

  const faltando = [
    !cfg.ml_matt_tool && "link de afiliado do Mercado Livre",
    !cfg.bot_token && "token do bot",
    !destinos.some((d) => d.nicho) && "grupos de destino por nicho",
    !origens.length && "canal pra monitorar",
  ].filter(Boolean) as string[];

  return (
    <main className="adm">
      {topo}

      {sp.ok && <p className="auto__msg">{sp.ok}</p>}
      {sp.erro && <p className="adm__aviso">{sp.erro}</p>}

      <section className="auto__status">
        <div className="auto__robo">
          <span className={`auto__dot ${cicloRecente ? "is-on" : ""}`} />
          <div>
            <b>{cicloRecente ? "Robô rodando na nuvem" : "Robô parado"}</b>
            <small>
              {cicloRecente
                ? `última verificação ${hora(cfg.ultimo_ciclo)}`
                : "o agendador do Supabase ainda não chamou o site (rode o supabase/automacao.sql)"}
            </small>
          </div>
        </div>
        <div className="auto__toggles">
          <form action={alternarLinkAuto}>
            <input type="hidden" name="link_auto" value={cfg.link_automatico ? "0" : "1"} />
            <button
              className={`auto__toggle ${cfg.link_automatico ? "is-on" : ""}`}
              title={cfg.link_automatico ? "Gera o link meli.la pela extensão automaticamente em todas as ofertas" : "As ofertas saem com o link achou.io; use 'Gerar link meli.la' nas que quiser"}
            >
              {cfg.link_automatico ? "Link automático ligado" : "Link automático desligado"}
            </button>
          </form>
          <form action={alternarAprovacaoAuto}>
            <input type="hidden" name="aprovar_auto" value={cfg.aprovacao_manual ? "1" : "0"} />
            <button
              className={`auto__toggle ${!cfg.aprovacao_manual ? "is-on" : ""}`}
              title={!cfg.aprovacao_manual ? "Tudo que cai em esperando aprovação já é aprovado e enviado automaticamente" : "Novas ofertas esperam sua aprovação antes de entrar na fila de envio"}
            >
              {!cfg.aprovacao_manual ? "Aprovar/Enviar automático ligado" : "Aprovar/Enviar automático desligado"}
            </button>
          </form>
          <form action={alternarAtivo}>
            <input type="hidden" name="ativo" value={cfg.ativo ? "0" : "1"} />
            <button className={`auto__toggle ${cfg.ativo ? "is-on" : ""}`}>{cfg.ativo ? "Disparo ligado" : "Disparo desligado"}</button>
          </form>
        </div>
      </section>

      {faltando.length > 0 && (
        <p className="adm__aviso">
          Pra funcionar, falta: <b>{faltando.join(", ")}</b>.{" "}
          <Link href={`/admin/automacao?aba=${!cfg.ml_matt_tool || !cfg.bot_token ? "config" : "canais"}`}>Configurar agora</Link>
        </p>
      )}

      <section className="adm__stats">
        <div>
          <b>{total.pendente}</b>
          <span>esperando aprovação</span>
        </div>
        <div>
          <b>{total.aprovada}</b>
          <span>na fila de envio</span>
        </div>
        <div>
          <b>{total.enviada}</b>
          <span>enviadas</span>
        </div>
        <div>
          <b>{cfg.ativo && cfg.proximo_envio ? hora(cfg.proximo_envio) : "—"}</b>
          <span>próximo envio</span>
        </div>
      </section>

      <div className="auto__acoes">
        <form action={rodarAgora}>
          <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Verificando…">
            Verificar canais agora
          </BotaoEnviar>
        </form>
        <form action={enviarAgora}>
          <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Enviando…">
            Enviar próxima agora
          </BotaoEnviar>
        </form>
        <form action={resetarTudo}>
          <BotaoResetar />
        </form>
        <AutoAtualizar />
      </div>
      {cfg.ultimo_erro && <p className="adm__aviso">Último erro do envio: {cfg.ultimo_erro}</p>}

      <Abas
        inicial={aba}
        abas={[
          {
            id: "fila",
            nome: "Fila por grupo",
            conteudo: <Fila s={sFila} pagina={pFila} n={nFila} data={ofertas ?? []} total={total} naFila={naFila} destinos={destinos} />,
          },
          { id: "canais", nome: "Canais", conteudo: <Canais origens={origens} destinos={destinos} whats={whatsLigado()} /> },
          { id: "config", nome: "Configurar", conteudo: <Config cfg={cfg} /> },
        ]}
      />
    </main>
  );
}

/** Barra de grupos: cada nicho é uma seção da fila, na cor dele, com o que está esperando ou na fila. */
function BarraGrupos({ n, s, naFila, destinos }: { n: string; s: string; naFila: Record<string, number>; destinos: Canal[] }) {
  const link = (x: string) => `/admin/automacao?aba=fila&s=${s}${x ? `&n=${x}` : ""}`;
  const todos = Object.values(naFila).reduce((a, b) => a + b, 0);
  return (
    <nav className="nbar" aria-label="Grupos">
      <Link href={link("")} className="nbar__chip nbar__chip--todos" aria-current={!n ? "page" : undefined}>
        Todos os grupos {todos > 0 && <span>{todos}</span>}
      </Link>
      {NICHOS.map((x) => {
        const q = naFila[x.id] ?? 0;
        const semGrupo = !destinos.some((d) => d.nicho === x.id);
        return (
          <Link
            key={x.id}
            href={link(x.id)}
            className={`nbar__chip ${semGrupo ? "is-semgrupo" : ""}`}
            style={cssCor(x.cor)}
            aria-current={n === x.id ? "page" : undefined}
            title={semGrupo ? `${x.nome}: sem grupo de destino em Canais` : x.nome}
          >
            <i aria-hidden="true">{x.emoji}</i>
            {nomeCurto(x.nome)}
            {q > 0 && <span>{q}</span>}
          </Link>
        );
      })}
      <Link href={link("sem")} className="nbar__chip nbar__chip--sem" aria-current={n === "sem" ? "page" : undefined}>
        Sem nicho {(naFila.sem ?? 0) > 0 && <span>{naFila.sem}</span>}
      </Link>
    </nav>
  );
}

/** Refaz o nicho de toda a fila que ainda não saiu (pendentes, aprovadas e com erro). */
function Reclassificar({ volta }: { volta: string }) {
  return (
    <form action={reclassificar}>
      <input type="hidden" name="volta" value={volta} />
      <input type="hidden" name="todas" value="1" />
      <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Reclassificando…">
        Reclassificar toda a fila
      </BotaoEnviar>
    </form>
  );
}

function Fila({
  s,
  pagina,
  n,
  data,
  total,
  naFila,
  destinos,
}: {
  s: string;
  pagina: number;
  n: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  total: Record<string, number>;
  naFila: Record<string, number>;
  destinos: Canal[];
}) {
  const paginas = Math.max(1, Math.ceil((total[s] ?? 0) / POR_PAGINA));
  const editavel = s !== "enviada";
  const atual = NICHOS.find((x) => x.id === n);
  const gruposDoNicho = atual ? destinos.filter((d) => d.nicho === atual.id) : [];
  const volta = `${n ? `n=${n}&` : ""}s=${s}&p=${pagina}`;
  const base = `/admin/automacao?aba=fila${n ? `&n=${n}` : ""}`;

  return (
    <section className="auto__secao">
      <BarraGrupos n={n} s={s} naFila={naFila} destinos={destinos} />

      {/* cabeçalho da seção do grupo */}
      {atual ? (
        <header className="nsec" style={cssCor(atual.cor)}>
          <span className="nsec__emoji" aria-hidden="true">
            {atual.emoji}
          </span>
          <div className="nsec__txt">
            <h2>{atual.nome}</h2>
            {gruposDoNicho.length ? (
              <p>
                Posta em <b>{gruposDoNicho.map((g) => g.chat.replace(/@g\.us$/, " (WhatsApp)")).join(", ")}</b> · só ofertas desse nicho
              </p>
            ) : (
              <p className="nsec__alerta">
                Sem grupo de destino: as ofertas daqui não saem. <Link href="/admin/automacao?aba=canais">Configurar em Canais</Link>
              </p>
            )}
          </div>
          <dl className="nsec__nums">
            <div>
              <dt>esperando</dt>
              <dd>{total.pendente}</dd>
            </div>
            <div>
              <dt>na fila</dt>
              <dd>{total.aprovada}</dd>
            </div>
            <div>
              <dt>enviadas</dt>
              <dd>{total.enviada}</dd>
            </div>
          </dl>
        </header>
      ) : n === "sem" ? (
        <header className="nsec nsec--sem">
          <div className="nsec__txt">
            <h2>Sem nicho</h2>
            <p>O robô não conseguiu dizer de qual grupo é. Escolha o nicho em cada oferta (ela muda de seção) ou peça pra ele tentar de novo.</p>
          </div>
          <form action={reclassificar}>
            <input type="hidden" name="volta" value={volta} />
            <BotaoEnviar className="adm__btn" carregando="Classificando…">
              Classificar as sem nicho
            </BotaoEnviar>
          </form>
          <Reclassificar volta={volta} />
        </header>
      ) : (
        <div className="nsec nsec--todos">
          <p className="auto__ajuda">
            Todas as ofertas, de todos os grupos. Clique num grupo acima pra ver só a seção dele. Cada oferta sai só no grupo do nicho dela.
          </p>
          <Reclassificar volta={volta} />
        </div>
      )}

      <details className="auto__nova">
        <summary>+ Adicionar oferta colando a mensagem{atual ? ` em ${atual.nome}` : ""}</summary>
        <form action={addOferta} className="auto__form">
          {atual && <input type="hidden" name="nicho" value={atual.id} />}
          <input type="hidden" name="volta" value={volta} />
          <textarea name="mensagem" className="auto__campo" rows={6} placeholder="Cole aqui a mensagem com o link meli.la ou do Mercado Livre" required />
          <BotaoEnviar className="adm__btn" carregando="Convertendo…">
            Adicionar à fila
          </BotaoEnviar>
        </form>
      </details>

      <nav className="auto__filtros" aria-label="Status">
        {STATUS.map(([x, nome]) => (
          <Link key={x} href={`${base}&s=${x}`} aria-current={x === s ? "page" : undefined}>
            {nome} <span>{total[x] ?? 0}</span>
          </Link>
        ))}
      </nav>

      {s === "enviada" && (total.enviada ?? 0) > 0 && (
        <form action={limparEnviadas} className="auto__limpar">
          <BotaoResetar
            rotulo={`Apagar todas as enviadas (${total.enviada})`}
            carregando="Apagando…"
            confirmacao={`Apagar todas as ${total.enviada} ofertas já enviadas do histórico e liberar espaço no banco?\n\nAs ofertas esperando aprovação e na fila de envio não são afetadas.`}
          />
        </form>
      )}

      {!(data ?? []).length ? (
        <p className="auto__vazio">
          {s === "pendente" ? "Nada esperando aprovação. As ofertas dos canais monitorados aparecem aqui sozinhas." : "Nada por aqui."}
        </p>
      ) : (
        <ul className="auto__lista">
          {(data ?? []).map((o) => {
            const ni = NICHOS.find((x) => x.id === o.nicho);
            return (
            <li key={o.id} className={`auto__oferta ${ni ? "tem-nicho" : "sem-nicho"}`} style={ni ? cssCor(ni.cor) : undefined}>
              <div className="auto__meta">
                <span className="auto__nichotag">{ni ? `${ni.emoji} ${nomeCurto(ni.nome)}` : "Sem nicho"}</span>
                <span>{o.origem ?? "manual"}</span>
                <span>{hora(o.enviado_em ?? o.criado_em)}</span>
                {o.link_afiliado && (
                  <a href={o.link_afiliado} target="_blank" rel="noopener">
                    abrir link ↗
                  </a>
                )}
              </div>
              {editavel && (
                <form action={mudarNicho} className="auto__mover">
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="volta" value={volta} />
                  <label>
                    <span>Grupo</span>
                    <select name="nicho" defaultValue={o.nicho ?? ""} className="auto__campo" aria-label="Grupo (nicho) da oferta">
                      <option value="">Sem nicho</option>
                      {NICHOS.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.emoji} {x.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                  <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Movendo…">
                    Mover
                  </BotaoEnviar>
                </form>
              )}
              {o.imagem && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.imagem} alt="" className="auto__thumb" loading="lazy" />
              )}
              {o.motivo && <p className="auto__motivo">{o.motivo}</p>}
              <form action={mudarStatus} className="auto__form">
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="aba" value="fila" />
                <input type="hidden" name="volta" value={volta} />
                <textarea
                  key={o.texto_final || o.texto_original}
                  name="texto"
                  className="auto__campo auto__mono"
                  rows={8}
                  defaultValue={o.texto_final || o.texto_original}
                  readOnly={!editavel}
                  aria-label="Texto da postagem"
                />
                {editavel && o.texto_final && (
                  <div className="auto__meli">
                    {/\/meli\.la\//.test(o.link_afiliado ?? "") && <span className="auto__estado">✓ Com meli.la da sua conta</span>}
                    <details className="auto__melimanual">
                      <summary>colar na mão</summary>
                      <input
                        name="meli"
                        type="url"
                        inputMode="url"
                        className="auto__campo"
                        placeholder="Cole um meli.la gerado na conta do Barr4k"
                        aria-label="Link meli.la do Barr4k"
                      />
                    </details>
                  </div>
                )}
                {editavel && (
                  <div className="auto__botoes">
                    {o.texto_final && !/\/meli\.la\//.test(o.link_afiliado ?? "") && (
                      <BotaoGerarMeli id={o.id} volta={volta} status={s} />
                    )}
                    {s !== "aprovada" && o.texto_final && (
                      <button name="status" value="aprovada" className="adm__btn">
                        Aprovar
                      </button>
                    )}
                    {o.texto_final && (
                      <BotaoEnviar formAction={dispararOferta} className="adm__btn auto__disparar" carregando="Disparando…">
                        🚀 Disparar agora
                      </BotaoEnviar>
                    )}
                    {s === "aprovada" && (
                      <button name="status" value="pendente" className="adm__btn adm__btn--ghost">
                        Voltar pra aprovação
                      </button>
                    )}
                    {s !== "descartada" && (
                      <button name="status" value="descartada" className="adm__btn adm__btn--ghost">
                        Descartar
                      </button>
                    )}
                  </div>
                )}
              </form>
            </li>
            );
          })}
        </ul>
      )}

      <Paginacao pagina={pagina} paginas={paginas} total={total[s] ?? 0} link={(p) => `${base}&s=${s}&p=${p}`} />
    </section>
  );
}

type Canal = { id: string; chat: string; tipo: string; ultimo_post: number; nicho?: string | null };

function NomeCanal({ c }: { c: Canal }) {
  return c.chat.startsWith("@") ? (
    <a href={`https://t.me/${c.chat.replace(/^@/, "")}`} target="_blank" rel="noopener">
      {c.chat}
    </a>
  ) : (
    <span>📱 {c.chat.replace(/@g\.us$/, "")} (WhatsApp)</span>
  );
}

function OpcoesNicho({ vazio = "Sem nicho (não recebe nada)" }: { vazio?: string }) {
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

function Remover({ c }: { c: Canal }) {
  return (
    <form action={removerCanal}>
      <input type="hidden" name="id" value={c.id} />
      <button className="auto__remover" aria-label={`Remover ${c.chat}`}>
        Remover
      </button>
    </form>
  );
}

function Canais({ origens, destinos, whats }: { origens: Canal[]; destinos: Canal[]; whats: boolean }) {
  const semNicho = destinos.filter((d) => !d.nicho);
  return (
    <section className="auto__secao">
      {/* mapa: cada nicho e o grupo onde ele posta */}
      <div className="auto__bloco">
        <div className="auto__blocohead">
          <div>
            <h2>Grupos de destino por nicho</h2>
            <p className="auto__ajuda">
              Cada oferta sai só no grupo do nicho dela. Não tem grupo geral. O bot precisa ser administrador de cada grupo do Telegram.
            </p>
          </div>
          <form action={criarDestinosNichos}>
            <BotaoEnviar className="adm__btn" carregando="Criando…">
              Criar os {NICHOS.length} grupos (@achou_…)
            </BotaoEnviar>
          </form>
        </div>
        <ul className="ndest">
          {NICHOS.map((x) => {
            const gs = destinos.filter((d) => d.nicho === x.id);
            return (
              <li key={x.id} className={gs.length ? "" : "is-off"} style={cssCor(x.cor)}>
                <span className="ndest__nome">
                  <i aria-hidden="true">{x.emoji}</i>
                  {x.nome}
                </span>
                <span className="ndest__chats">
                  {gs.length ? gs.map((g) => <NomeCanal key={g.id} c={g} />) : <em>sem grupo, as ofertas daqui não saem</em>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <form action={addCanal} className="auto__linha auto__linha--4">
        <input name="chat" className="auto__campo" placeholder="@canal ou t.me/canal" required aria-label="Canal" />
        <select name="tipo" className="auto__campo" aria-label="Tipo">
          <option value="origem">Monitorar (pegar ofertas)</option>
          <option value="destino">Postar nele</option>
        </select>
        <select name="nicho" className="auto__campo" aria-label="Nicho do grupo de destino" defaultValue="">
          <option value="">Nicho (só pra &quot;Postar nele&quot;)</option>
          {NICHOS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.emoji} {x.nome}
            </option>
          ))}
        </select>
        <BotaoEnviar className="adm__btn" carregando="Salvando…">
          Adicionar
        </BotaoEnviar>
      </form>

      <div className="auto__bloco">
        <h2>Onde o robô posta</h2>
        <p className="auto__ajuda">Troque o nicho de um grupo aqui. Grupo sem nicho não recebe nada.</p>
        {semNicho.length > 0 && (
          <p className="auto__motivo">
            {semNicho.length === 1 ? "1 grupo está" : `${semNicho.length} grupos estão`} sem nicho e parado{semNicho.length === 1 ? "" : "s"}: escolha
            um nicho ou remova.
          </p>
        )}
        {destinos.length === 0 ? (
          <p className="auto__vazio">Nenhum ainda. Use &quot;Criar os {NICHOS.length} grupos&quot; acima.</p>
        ) : (
          <ul className="auto__canais">
            {destinos.map((c) => (
              <li key={c.id} className={c.nicho ? "" : "is-off"}>
                <NomeCanal c={c} />
                <form action={definirNichoCanal} className="auto__mover">
                  <input type="hidden" name="id" value={c.id} />
                  <select name="nicho" defaultValue={c.nicho ?? ""} className="auto__campo" aria-label={`Nicho de ${c.chat}`}>
                    <OpcoesNicho />
                  </select>
                  <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Salvando…">
                    Salvar
                  </BotaoEnviar>
                </form>
                <Remover c={c} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="auto__bloco">
        <h2>Canais monitorados</h2>
        <p className="auto__ajuda">
          Canais públicos de promoção. O robô lê os posts novos a cada minuto, pega os que têm link do Mercado Livre e descobre o nicho pelo nome do
          produto. Se o canal é de um assunto só (ex.: um canal de tech), escolha o nicho padrão dele: ele desempata e cobre quando o nome não diz
          nada.
        </p>
        {origens.length === 0 ? (
          <p className="auto__vazio">Nenhum ainda.</p>
        ) : (
          <ul className="auto__canais">
            {origens.map((c) => (
              <li key={c.id}>
                <NomeCanal c={c} />
                <form action={definirNichoCanal} className="auto__mover">
                  <input type="hidden" name="id" value={c.id} />
                  <select name="nicho" defaultValue={c.nicho ?? ""} className="auto__campo" aria-label={`Nicho padrão de ${c.chat}`}>
                    <OpcoesNicho vazio="Sem padrão (pelo nome do produto)" />
                  </select>
                  <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Salvando…">
                    Salvar
                  </BotaoEnviar>
                </form>
                <Remover c={c} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <WhatsConexao ligado={whats} />
      <GruposWhats ligado={whats} />
    </section>
  );
}

function Config({ cfg }: { cfg: Awaited<ReturnType<typeof lerConfig>> }) {
  return (
    <form action={salvarConfig} className="auto__secao auto__config">
      <div className="auto__bloco">
        <h2>Mercado Livre</h2>
        <p className="auto__ajuda">
          Cole um link de afiliado seu (gerado no painel de afiliados do Mercado Livre, pode ser o meli.la). O robô copia o seu código e usa
          em todas as ofertas.
        </p>
        <p className="auto__estado">
          {cfg.ml_matt_tool ? (
            <>
              ✓ Configurado (código <b>{cfg.ml_matt_tool}</b>
              {cfg.ml_matt_word ? (
                <>
                  , etiqueta <b>{cfg.ml_matt_word}</b>
                </>
              ) : null}
              )
            </>
          ) : (
            "Ainda não configurado"
          )}
        </p>
        <input name="link_ml" className="auto__campo" placeholder={cfg.ml_matt_tool ? "Cole outro link só se quiser trocar" : "https://meli.la/..."} />
      </div>

      <div className="auto__bloco">
        <h2>Link meli.la automático (extensão)</h2>
        <p className="auto__ajuda">
          Com a extensão da ACHOU instalada e conectada, os posts saem com o <b>meli.la</b> da sua conta. Sem ela, saem com o link
          achou.io (que leva o mesmo código de afiliado).
        </p>
        {cfg.ml_cookies ? (
          <p className="auto__estado">
            ✓ Conta conectada{cfg.ml_sessao_em ? ` em ${hora(cfg.ml_sessao_em)}` : ""}.
          </p>
        ) : (
          <p className="auto__estado">Ainda não conectada.</p>
        )}
        {cfg.ml_sessao_erro && <p className="auto__motivo">{cfg.ml_sessao_erro}</p>}
        {cfg.extensao_token ? (
          <>
            <p className="auto__ajuda">1) Baixe e instale a extensão. 2) Entre no Mercado Livre no Chrome. 3) Cole este token na extensão:</p>
            <input className="auto__campo auto__mono" readOnly defaultValue={cfg.extensao_token} aria-label="Token da extensão" />
            <a className="adm__btn adm__btn--ghost" href="/extensao-achou.zip" download style={{ marginTop: 8, display: "inline-flex" }}>
              Baixar a extensão
            </a>
          </>
        ) : (
          <p className="auto__motivo">Rode o arquivo <b>supabase/meli.sql</b> no Supabase pra liberar o token da extensão.</p>
        )}
      </div>

      <div className="auto__bloco">
        <h2>Bot do Telegram</h2>
        <p className="auto__ajuda">Token que o @BotFather te deu. Depois coloque o bot como administrador do canal onde ele vai postar.</p>
        <p className="auto__estado">{cfg.bot_token ? "✓ Token salvo" : "Ainda sem token"}</p>
        <input
          name="bot_token"
          type="password"
          autoComplete="off"
          className="auto__campo"
          placeholder={cfg.bot_token ? "Cole outro token só se quiser trocar" : "123456789:AA..."}
        />
      </div>

      <div className="auto__bloco">
        <h2>Quando postar</h2>
        <p className="auto__ajuda">Aprovação manual e disparo ligam e desligam nos botões lá em cima.</p>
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
        <h2>Filtro e texto</h2>
        <label>
          <span className="auto__ajuda">Palavras bloqueadas (uma por linha): oferta com elas fica de fora</span>
          <textarea name="palavras_bloqueadas" rows={3} className="auto__campo" defaultValue={cfg.palavras_bloqueadas.join("\n")} />
        </label>
        <label>
          <span className="auto__ajuda">
            Modelo do post. Variáveis: {"{chamada} {titulo} {preco} {preco_antigo} {desconto} {economia} {cupom} {link} {fechamento}"} · trecho opcional:{" "}
            {"[[se cupom]] ... [[/se]]"} · {"~texto~"} fica riscado.
          </span>
          <textarea name="template" rows={10} className="auto__campo auto__mono" defaultValue={cfg.template || TEMPLATE_PADRAO} />
        </label>
      </div>

      <div className="auto__salvar">
        <BotaoEnviar className="adm__btn" carregando="Salvando…">
          Salvar configurações
        </BotaoEnviar>
      </div>
    </form>
  );
}

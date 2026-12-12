import type { Metadata } from "next";
import Link from "next/link";
import { isLoggedIn } from "@/lib/auth";
import { db, dbPronto } from "@/lib/automacao/db";
import { Logo } from "@/components/Logo";
import { avatares, BUCKET, fotosPremios, giros, iniciais, nomeCurto, premiosDe, ranking, rotulo, textosSite, type Envio, type Pessoa, type Sorteio, type Venda } from "@/lib/ranking/servidor";
import { textosDe } from "@/lib/ranking/textos";
import { Roleta } from "@/components/ranking/Roleta";
import { PerguntasEditor } from "@/components/ranking/PerguntasEditor";
import LoginForm from "../LoginForm";
import Sair from "../Sair";
import { Paginacao } from "../Paginacao";
import { FotoPremio } from "@/components/ranking/FotoPremio";
import { RegrasExtras } from "@/components/ranking/RegrasExtras";
import { BotaoEnviar } from "../automacao/BotaoEnviar";
import { salvarAvatar, aprovarEnvio, editarEnvio, editarPessoa, excluirEnvio, excluirRanking, juntarPessoas, pendenteEnvio, puxarVendas, recusarEnvio, salvarRanking, salvarTextosSite } from "./acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sorteio · ACHOU", robots: { index: false, follow: false } };

/** 34.99 → "34,99" pro campo de valor (vazio se não tem) */
const reais = (v: number | string | null | undefined) => (v == null || v === "" ? "" : Number(v).toFixed(2).replace(".", ","));
type SP = { aba?: string; r?: string; s?: string; q?: string; p?: string; ok?: string; erro?: string; editar?: string };
const POR_PAGINA = 20;
const STATUS = [
  ["pendente", "Pendentes"],
  ["aprovado", "Aprovados"],
  ["recusado", "Recusados"],
  ["todos", "Todos"],
] as const;
const SIT = { aberto: "aberto", encerrado: "encerrado", sorteado: "sorteado" } as const;
const ML_STATUS: Record<string, string> = { IN_REVIEW: "Em revisão", APPROVED: "Aprovada", REJECTED: "Não efetivada", CANCELED: "Cancelada" };

const brl = (n: number | null | undefined) => (n == null ? "—" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }));
const quando = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const dia = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" });
/** ISO → "2026-12-01T10:00" no horário de Brasília (pro input datetime-local) */
const paraInput = (iso?: string | null) => {
  if (!iso) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
};
const telBonito = (t: string) => (t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t.length === 10 ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}` : t);
const limpaBusca = (q: string) => q.replace(/[^\p{L}\p{N} @.+-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);

export default async function AdminRanking({ searchParams }: { searchParams: Promise<SP> }) {
  if (!(await isLoggedIn())) return <LoginForm />;
  const sp = await searchParams;

  const topo = (
    <header className="adm__top">
      <Logo size={24} />
      <nav className="auto__nav" aria-label="Painel">
        <Link href="/admin">Leads</Link>
        <Link href="/admin/automacao">Automação</Link>
        <Link href="/admin/landings">Landing Pages</Link>
        <Link href="/admin/ranking" aria-current="page">
          Sorteio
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
        <p className="adm__aviso">Falta ligar o banco (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY na Vercel) e rodar supabase/ranking.sql.</p>
      </main>
    );
  }

  const [{ data: rks }, { data: cfg }] = await Promise.all([
    db().from("rk_sorteios").select("*").order("criado_em", { ascending: false }).limit(100),
    db().from("auto_config").select("rk_sync_em, rk_sync_erro, ml_sessao_em").eq("id", 1).maybeSingle(),
  ]);
  const rankings = (rks ?? []) as Sorteio[];
  const atual = rankings.find((x) => x.id === sp.r) ?? rankings.find((x) => x.status === "aberto") ?? rankings[0] ?? null;
  const aba = ["pessoas", "rankings", "sortear", "site"].includes(sp.aba ?? "") ? sp.aba! : "envios";
  const base = { aba, r: atual?.id ?? "", s: sp.s ?? "", q: sp.q ?? "", p: sp.p ?? "" };
  const link = (mud: Partial<typeof base>) => {
    const q = new URLSearchParams(Object.entries({ ...base, ...mud }).filter(([, v]) => v) as [string, string][]);
    return `/admin/ranking?${q}`;
  };
  const volta = link({}).replace("/admin/ranking", "");
  const sync = cfg as { rk_sync_em?: string | null; rk_sync_erro?: string | null; ml_sessao_em?: string | null } | null;

  return (
    <main className="adm rka">
      {topo}
      {sp.ok && <p className="auto__msg auto__msg--ok">{sp.ok}</p>}
      {sp.erro && <p className="auto__msg auto__msg--erro">{sp.erro}</p>}

      <section className="rka-cab">
        <div>
          <h1 className="rka-tit">Sorteio de compradores</h1>
          <p className="rka-sub">
            R$ 1 = 1 entrada · quanto mais entradas, mais chance ·{" "}
            <Link href="/sorteio" target="_blank">
              ver página pública ↗
            </Link>
          </p>
        </div>
        {rankings.length > 0 && (
          <form className="rka-escolhe" action="/admin/ranking">
            <input type="hidden" name="aba" value={aba} />
            <select name="r" defaultValue={atual?.id} className="auto__campo" aria-label="Sorteio">
              {rankings.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.titulo} · {SIT[x.status]}
                </option>
              ))}
            </select>
            <button className="adm__btn adm__btn--ghost">Ver</button>
          </form>
        )}
      </section>

      {/* conexão com o Mercado Livre */}
      <section className={`rka-ml ${sync?.rk_sync_erro ? "is-erro" : ""}`}>
        <div>
          <b>Vendas do Mercado Livre</b>
          <span>
            {sync?.rk_sync_erro
              ? `⚠️ ${sync.rk_sync_erro}`
              : sync?.rk_sync_em
                ? `Última conferida: ${quando(sync.rk_sync_em)}. Os pedidos enviados são conferidos sozinhos com o painel de afiliado.`
                : "Ainda não puxou as vendas."}
          </span>
        </div>
        <form action={puxarVendas}>
          <input type="hidden" name="volta" value={volta} />
          <BotaoEnviar className="adm__btn" carregando="Puxando…">
            Puxar vendas agora
          </BotaoEnviar>
        </form>
      </section>

      <nav className="rka-abas" aria-label="Seções">
        <Link href={link({ aba: "envios", p: "" })} aria-current={aba === "envios" ? "page" : undefined}>
          Pedidos
        </Link>
        <Link href={link({ aba: "pessoas", p: "", s: "" })} aria-current={aba === "pessoas" ? "page" : undefined}>
          Participantes
        </Link>
        <Link href={link({ aba: "sortear", p: "", s: "", q: "" })} aria-current={aba === "sortear" ? "page" : undefined}>
          🎰 Sortear
        </Link>
        <Link href={link({ aba: "rankings", p: "", s: "", q: "" })} aria-current={aba === "rankings" ? "page" : undefined}>
          Sorteios e prêmios
        </Link>
        <Link href={link({ aba: "site", p: "", s: "", q: "" })} aria-current={aba === "site" ? "page" : undefined}>
          ✏️ Editar site
        </Link>
      </nav>

      {aba === "envios" && atual && <AbaEnvios r={atual} sp={sp} link={link} volta={volta} />}
      {aba === "pessoas" && atual && <AbaPessoas r={atual} sp={sp} link={link} volta={volta} />}
      {aba === "sortear" && atual && <AbaSortear r={atual} />}
      {aba !== "rankings" && aba !== "site" && !atual && (
        <p className="rka-vazio">
          Nenhum sorteio criado ainda. <Link href={link({ aba: "rankings" })}>Crie o primeiro em “Sorteios e prêmios”</Link> pra liberar o formulário na página.
        </p>
      )}
      {aba === "site" && <AbaSite atual={atual} volta={volta} />}
      {aba === "rankings" && <AbaRankings rankings={rankings} editar={sp.editar} volta={volta} link={link} />}
    </main>
  );
}

type Link_ = (mud: Partial<{ aba: string; r: string; s: string; q: string; p: string }>) => string;

// ───────── pedidos enviados ─────────

async function AbaEnvios({ r, sp, link, volta }: { r: Sorteio; sp: SP; link: Link_; volta: string }) {
  const st = STATUS.some(([x]) => x === sp.s) ? sp.s! : "pendente";
  const pagina = Math.max(1, Number(sp.p) || 1);
  const q = limpaBusca(sp.q ?? "");

  // busca: pedido, nome, e-mail ou telefone
  let filtroPessoas: string[] | null = null;
  if (q) {
    const digitos = q.replace(/\D/g, "");
    const conds = [`nome.ilike.%${q}%`, `email.ilike.%${q}%`];
    if (digitos.length >= 4) conds.push(`telefone.ilike.%${digitos}%`);
    const { data: ps } = await db().from("rk_pessoas").select("id").or(conds.join(",")).limit(200);
    filtroPessoas = (ps ?? []).map((p) => p.id);
  }
  let consulta = db().from("rk_envios").select("*", { count: "exact" }).eq("sorteio_id", r.id);
  if (st !== "todos") consulta = consulta.eq("status", st);
  if (q) {
    const digitos = q.replace(/\D/g, "");
    const ors = [] as string[];
    if (digitos.length >= 4) ors.push(`pedido.ilike.%${digitos}%`);
    if (filtroPessoas?.length) ors.push(`pessoa_id.in.(${filtroPessoas.join(",")})`);
    consulta = ors.length ? consulta.or(ors.join(",")) : consulta.eq("id", "00000000-0000-0000-0000-000000000000");
  }
  const [{ data, count }, contagens] = await Promise.all([
    consulta.order("criado_em", { ascending: false }).range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1),
    Promise.all(
      (["pendente", "aprovado", "recusado"] as const).map((x) =>
        db().from("rk_envios").select("id", { count: "exact", head: true }).eq("sorteio_id", r.id).eq("status", x).then((z) => [x, z.count ?? 0] as const),
      ),
    ),
  ]);
  const envios = (data ?? []) as Envio[];
  const cont = Object.fromEntries(contagens) as Record<string, number>;
  cont.todos = (cont.pendente ?? 0) + (cont.aprovado ?? 0) + (cont.recusado ?? 0);
  const paginas = Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA));

  const [{ data: ps }, { data: vs }, assinadas] = await Promise.all([
    envios.length ? db().from("rk_pessoas").select("*").in("id", [...new Set(envios.map((e) => e.pessoa_id))]) : Promise.resolve({ data: [] }),
    envios.length ? db().from("rk_vendas").select("*").in("pedido", envios.map((e) => e.pedido)) : Promise.resolve({ data: [] }),
    envios.some((e) => e.comprovante)
      ? db()
          .storage.from(BUCKET)
          .createSignedUrls(envios.map((e) => e.comprovante).filter(Boolean) as string[], 3600)
          .then((x) => x.data ?? [])
      : Promise.resolve([]),
  ]);
  const pessoa = new Map(((ps ?? []) as Pessoa[]).map((p) => [p.id, p]));
  const venda = new Map(((vs ?? []) as Venda[]).map((v) => [v.pedido, v]));
  const url = new Map(assinadas.map((a) => [a.path, a.signedUrl]));

  return (
    <section className="rka-sec">
      <div className="rka-filtros">
        <div className="ld-seg" role="tablist" aria-label="Status">
          {STATUS.map(([x, nome]) => (
            <Link key={x} href={link({ s: x, p: "" })} aria-current={st === x ? "page" : undefined} className={x === "pendente" && cont.pendente ? "tem" : ""}>
              {nome} <b>{cont[x] ?? 0}</b>
            </Link>
          ))}
        </div>
        <form className="rka-busca" action="/admin/ranking">
          <input type="hidden" name="aba" value="envios" />
          <input type="hidden" name="r" value={r.id} />
          <input type="hidden" name="s" value={st} />
          <input name="q" defaultValue={q} className="auto__campo" placeholder="Buscar pedido, nome, e-mail ou telefone" aria-label="Buscar" />
          <button className="adm__btn adm__btn--ghost">Buscar</button>
        </form>
      </div>

      {!envios.length ? (
        <p className="rka-vazio">{q ? "Nada encontrado com essa busca." : st === "pendente" ? "Nenhum pedido esperando conferência. 🎉" : "Nenhum pedido aqui."}</p>
      ) : (
        <ul className="rka-envios">
          {envios.map((e) => {
            const p = pessoa.get(e.pessoa_id);
            const v = venda.get(e.pedido);
            const u = e.comprovante ? url.get(e.comprovante) : null;
            const pdf = e.comprovante?.endsWith(".pdf");
            return (
              <li key={e.id} className={`rka-envio is-${e.status}`}>
                <a className="rka-envio__print" href={u ?? undefined} target="_blank" rel="noopener" aria-label="Abrir comprovante">
                  {u && !pdf ? (
                    // eslint-disable-next-line @next/next/no-img-element -- link assinado do bucket privado
                    <img src={u} alt="Comprovante" loading="lazy" />
                  ) : (
                    <span>{u ? "📄 PDF" : "sem print"}</span>
                  )}
                </a>
                <div className="rka-envio__info">
                  <p className="rka-envio__quem">
                    <b>{p?.nome ?? "—"}</b>
                    {p && (
                      <>
                        <a href={`https://wa.me/55${p.telefone}`} target="_blank" rel="noopener">
                          {telBonito(p.telefone)}
                        </a>
                        {p.email && <span>{p.email}</span>}
                      </>
                    )}
                  </p>
                  <p className="rka-envio__ped">
                    Pedido <code>#{e.pedido}</code> · enviado {quando(e.criado_em)}
                  </p>
                  <p className={`rka-envio__ml ${v ? "is-achou" : "is-nao"}`}>
                    {v ? (
                      <>
                        ✓ No painel do ML: <b>{brl(v.valor)}</b> · {ML_STATUS[v.status ?? ""] ?? v.status} · {v.data ? dia(`${v.data}T12:00:00-03:00`) : ""}
                        {v.produto && <span className="rka-envio__prod"> · {v.produto}</span>}
                      </>
                    ) : (
                      "✗ Esse pedido não aparece nas vendas do afiliado (ainda)"
                    )}
                  </p>
                  <p className="rka-envio__st">
                    <span className={`rka-pill rka-pill--${e.status}`}>{e.status}</span>
                    {e.status === "aprovado" && (
                      <b>
                        {brl(e.valor)} = {e.chances.toLocaleString("pt-BR")} entradas
                      </b>
                    )}
                    {e.motivo && <span className="rka-envio__mot">{e.motivo}</span>}
                    {e.auto && e.status !== "pendente" && <span className="rka-envio__auto">automático</span>}
                  </p>
                </div>
                <div className="rka-envio__acoes">
                  {e.status !== "aprovado" && (
                    <form action={aprovarEnvio} className="rka-mini">
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="volta" value={volta} />
                      <input
                        name="valor"
                        defaultValue={reais(v?.valor ?? e.valor)}
                        inputMode="decimal"
                        className="auto__campo"
                        placeholder="Valor R$"
                        aria-label="Valor da compra"
                        required
                      />
                      <BotaoEnviar className="adm__btn rka-ok" carregando="…">
                        Aprovar
                      </BotaoEnviar>
                    </form>
                  )}
                  {e.status !== "recusado" && (
                    <form action={recusarEnvio} className="rka-mini">
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="volta" value={volta} />
                      <input name="motivo" className="auto__campo" placeholder="Motivo (opcional)" aria-label="Motivo da recusa" />
                      <BotaoEnviar className="adm__btn rka-nao" carregando="…">
                        Recusar
                      </BotaoEnviar>
                    </form>
                  )}
                  <details className="rka-mais">
                    <summary>Editar dados</summary>
                    {p && (
                      <form action={editarPessoa} className="rka-mini rka-mini--col">
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="volta" value={volta} />
                        <p className="rka-mini__tit">Participante</p>
                        <label>
                          Nome
                          <input name="nome" defaultValue={p.nome} className="auto__campo" required minLength={2} />
                        </label>
                        <label>
                          Telefone
                          <input name="telefone" defaultValue={p.telefone} className="auto__campo" inputMode="tel" required />
                        </label>
                        <label>
                          E-mail
                          <input name="email" type="email" defaultValue={p.email ?? ""} className="auto__campo" />
                        </label>
                        <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Salvando…">
                          Salvar participante
                        </BotaoEnviar>
                      </form>
                    )}
                    <form action={editarEnvio} className="rka-mini rka-mini--col">
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="volta" value={volta} />
                      <p className="rka-mini__tit">Pedido</p>
                      <label>
                        ID do pedido
                        <input name="pedido" defaultValue={e.pedido} className="auto__campo" inputMode="numeric" />
                      </label>
                      <label>
                        Valor (R$)
                        <input name="valor" defaultValue={reais(e.valor)} className="auto__campo" inputMode="decimal" />
                      </label>
                      <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Salvando…">
                        Salvar pedido
                      </BotaoEnviar>
                    </form>
                    {e.status !== "pendente" && (
                      <form action={pendenteEnvio}>
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="volta" value={volta} />
                        <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="…">
                          Voltar pra pendente
                        </BotaoEnviar>
                      </form>
                    )}
                    <form action={excluirEnvio}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="volta" value={volta} />
                      <BotaoEnviar className="adm__btn rka-nao" carregando="…">
                        Excluir envio
                      </BotaoEnviar>
                    </form>
                    {p && (
                      <Link className="rka-link" href={`${link({ aba: "pessoas", q: p.telefone, p: "" })}`}>
                        Juntar com outro cadastro →
                      </Link>
                    )}
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {paginas > 1 && <Paginacao pagina={pagina} paginas={paginas} total={count ?? 0} link={(n) => link({ p: String(n) })} />}
    </section>
  );
}

// ───────── participantes ─────────

async function AbaPessoas({ r, sp, link, volta }: { r: Sorteio; sp: SP; link: Link_; volta: string }) {
  const pagina = Math.max(1, Number(sp.p) || 1);
  const q = limpaBusca(sp.q ?? "").toLowerCase();
  const [linhas, fotos] = await Promise.all([ranking(r.id), avatares().catch(() => new Map<string, string>())]);
  const pontos = new Map(linhas.map((l, i) => [l.pessoa.id, { ...l, pos: i + 1 }]));
  const totalEntradas = linhas.reduce((t, l) => t + l.chances, 0);
  // todo mundo que mandou pedido neste sorteio (aprovado ou não)
  const { data: envs } = await db().from("rk_envios").select("pessoa_id, status").eq("sorteio_id", r.id).limit(20000);
  const ids = [...new Set((envs ?? []).map((e) => e.pessoa_id))];
  const { data: ps } = ids.length ? await db().from("rk_pessoas").select("*").in("id", ids) : { data: [] };
  const pessoas = ((ps ?? []) as Pessoa[]).sort((a, b) => (pontos.get(a.id)?.pos ?? 1e9) - (pontos.get(b.id)?.pos ?? 1e9) || a.nome.localeCompare(b.nome));
  const pend = new Map<string, number>();
  for (const e of envs ?? []) if (e.status === "pendente") pend.set(e.pessoa_id, (pend.get(e.pessoa_id) ?? 0) + 1);

  // possíveis cadastros repetidos: mesmo e-mail ou mesmo nome com telefones diferentes
  const chave = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
  const grupos = new Map<string, Pessoa[]>();
  for (const p of pessoas) {
    for (const k of [p.email ? `e:${p.email.toLowerCase()}` : "", `n:${chave(p.nome)}`]) {
      if (!k) continue;
      grupos.set(k, [...(grupos.get(k) ?? []), p]);
    }
  }
  const dup = new Set<string>();
  for (const g of grupos.values()) if (g.length > 1) g.forEach((p) => dup.add(p.id));

  const filtradas = q
    ? pessoas.filter((p) => chave(p.nome).includes(chave(q)) || (p.email ?? "").includes(q) || (q.replace(/\D/g, "").length >= 4 && p.telefone.includes(q.replace(/\D/g, ""))))
    : pessoas;
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const pedaco = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  return (
    <section className="rka-sec">
      <div className="rka-filtros">
        <p className="rka-info">
          {pessoas.length} {pessoas.length === 1 ? "pessoa" : "pessoas"} · {totalEntradas.toLocaleString("pt-BR")} entradas aprovadas · {dup.size ? `⚠️ ${dup.size} com cadastro possivelmente repetido` : "nenhum cadastro repetido"}
        </p>
        <form className="rka-busca" action="/admin/ranking">
          <input type="hidden" name="aba" value="pessoas" />
          <input type="hidden" name="r" value={r.id} />
          <input name="q" defaultValue={sp.q ?? ""} className="auto__campo" placeholder="Buscar nome, e-mail ou telefone" aria-label="Buscar" />
          <button className="adm__btn adm__btn--ghost">Buscar</button>
        </form>
      </div>

      {!pedaco.length ? (
        <p className="rka-vazio">{q ? "Ninguém com essa busca." : "Ninguém mandou pedido neste sorteio ainda."}</p>
      ) : (
        <ul className="rka-pessoas">
          {pedaco.map((p) => {
            const l = pontos.get(p.id);
            const outros = pessoas.filter((x) => x.id !== p.id);
            return (
              <li key={p.id} className={`rka-pessoa ${dup.has(p.id) ? "is-dup" : ""}`}>
                <div className="rka-pessoa__cab">
                  <span className="rka-pessoa__pos">{l && totalEntradas ? `${((l.chances / totalEntradas) * 100).toFixed(1).replace(".", ",")}%` : "—"}</span>
                  <span className="rk-av rk-av--sm" aria-hidden="true">
                    {fotos.get(p.id) ? (
                      // eslint-disable-next-line @next/next/no-img-element -- foto pequena do bucket público
                      <img src={fotos.get(p.id)} alt="" />
                    ) : (
                      iniciais(p.nome)
                    )}
                  </span>
                  <div className="rka-pessoa__id">
                    <b>{p.nome}</b>
                    <small>
                      {telBonito(p.telefone)} {p.email && `· ${p.email}`} · público: “{nomeCurto(p.nome)}”
                    </small>
                    {dup.has(p.id) && <small className="rka-pessoa__dup">⚠️ Pode ser a mesma pessoa de outro cadastro (mesmo nome ou e-mail)</small>}
                  </div>
                  <div className="rka-pessoa__pts">
                    <b>{(l?.chances ?? 0).toLocaleString("pt-BR")} entradas</b>
                    <small>
                      {l ? `${l.pedidos} aprovado${l.pedidos === 1 ? "" : "s"} · ${brl(l.valor)}` : "nenhum aprovado"}
                      {pend.get(p.id) ? ` · ${pend.get(p.id)} pendente${pend.get(p.id) === 1 ? "" : "s"}` : ""}
                    </small>
                  </div>
                </div>
                <details className="rka-mais">
                  <summary>Editar dados, foto / juntar cadastro</summary>
                  <form action={salvarAvatar} className="rka-avatar" encType="multipart/form-data">
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="volta" value={volta} />
                    <span className="rk-av rk-av--lg" aria-hidden="true">
                      {fotos.get(p.id) ? (
                        // eslint-disable-next-line @next/next/no-img-element -- prévia da foto atual
                        <img src={fotos.get(p.id)} alt="" />
                      ) : (
                        iniciais(p.nome)
                      )}
                    </span>
                    <label className="rka-avatar__campo">
                      Foto do avatar (aparece na lista do sorteio)
                      <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" />
                    </label>
                    {fotos.get(p.id) && (
                      <label className="rka-check">
                        <input type="checkbox" name="tirar" /> Tirar a foto
                      </label>
                    )}
                    <BotaoEnviar className="adm__btn" carregando="Salvando…">
                      Salvar foto
                    </BotaoEnviar>
                  </form>
                  <form action={editarPessoa} className="rka-mini rka-mini--grade">
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="volta" value={volta} />
                    <label>
                      Nome
                      <input name="nome" defaultValue={p.nome} className="auto__campo" required />
                    </label>
                    <label>
                      Telefone
                      <input name="telefone" defaultValue={p.telefone} className="auto__campo" inputMode="tel" required />
                    </label>
                    <label>
                      E-mail
                      <input name="email" defaultValue={p.email ?? ""} className="auto__campo" type="email" />
                    </label>
                    <BotaoEnviar className="adm__btn" carregando="Salvando…">
                      Salvar dados
                    </BotaoEnviar>
                  </form>
                  {outros.length > 0 && (
                    <form action={juntarPessoas} className="rka-mini">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="volta" value={volta} />
                      <select name="destino" className="auto__campo" defaultValue="" required aria-label="Juntar com">
                        <option value="" disabled>
                          Juntar os pedidos deste cadastro em…
                        </option>
                        {outros.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.nome} · {telBonito(o.telefone)}
                          </option>
                        ))}
                      </select>
                      <BotaoEnviar className="adm__btn adm__btn--ghost" carregando="Juntando…">
                        Juntar
                      </BotaoEnviar>
                    </form>
                  )}
                  <Link className="rka-link" href={link({ aba: "envios", s: "todos", q: p.telefone, p: "" })}>
                    Ver os pedidos desta pessoa →
                  </Link>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      {paginas > 1 && <Paginacao pagina={pagina} paginas={paginas} total={filtradas.length} link={(n) => link({ p: String(n) })} />}
    </section>
  );
}

// ───────── sortear ─────────

async function AbaSortear({ r }: { r: Sorteio }) {
  const [linhas, gs] = await Promise.all([ranking(r.id), giros(r.id).catch(() => null)]);
  if (!gs) return <p className="rka-vazio">Falta rodar a parte nova do supabase/ranking.sql (tabela rk_giros) no Supabase pra liberar a roleta.</p>;
  const ids = [...new Set(gs.map((g) => g.ganhador_id).filter(Boolean) as string[])];
  const { data: ps } = ids.length ? await db().from("rk_pessoas").select("id, nome, telefone, email").in("id", ids) : { data: [] };
  const contatos = Object.fromEntries(((ps ?? []) as Pessoa[]).map((p) => [p.id, { nome: p.nome, telefone: p.telefone, email: p.email }]));
  // quem já ganhou (ou está sorteado esperando confirmação) sai da prévia da fita
  const ja = new Set(gs.filter((g) => g.status === "confirmado" || g.status === "sorteado").map((g) => g.ganhador_id));
  const previa = linhas.filter((l) => !ja.has(l.pessoa.id)).map((l) => ({ label: rotulo(l.pessoa), weight: l.chances }));
  return (
    <section className="rka-sec">
      <p className="rka-info">
        {r.status === "aberto" && "⚠️ O sorteio ainda está aberto pra envios. O normal é sortear depois do fim das compras, com os pedidos conferidos. "}
        Cada prêmio é sorteado separado, entre todas as entradas aprovadas. Quem ganha um prêmio sai da roleta dos próximos. O resultado é verificável:
        a lista é gravada antes e o número que escolhe vem do drand (público). Confirmado, o ganhador aparece em /sorteio com o botão “Conferir”.
      </p>
      <Roleta
        sorteioId={r.id}
        premios={premiosDe(r)}
        giros={gs.map(({ id, premio, status, ganhador_label, ganhador_id, lista, total }) => ({ id, premio, status, ganhador_label, ganhador_id, lista, total }))}
        contatos={contatos}
        previa={previa}
      />
    </section>
  );
}

// ───────── Editar site: textos da página Premiações (valem pra qualquer sorteio) ─────────

async function AbaSite({ atual, volta }: { atual: Sorteio | null; volta: string }) {
  const site = await textosSite().catch(() => null);
  const T = textosDe(site ?? atual?.textos);
  const extras = site ? (Array.isArray(site.extras) ? site.extras.map(String) : []) : (atual?.descricao ?? "").split("\n").map((r) => r.trim()).filter(Boolean);
  return (
    <section className="rka-sec">
      <form action={salvarTextosSite} className="rka-form rka-novo rka-site">
        <div className="rka-novo__cab">
          <h2>Editar site</h2>
          <p>
            Textos da página{" "}
            <Link href="/sorteio" target="_blank">
              Premiações ↗
            </Link>
            . Valem pra qualquer sorteio: criar um sorteio novo não muda nada aqui.
          </p>
        </div>
        <input type="hidden" name="volta" value={volta} />
        <small className="rka-dica rka-site__dica">
          Já vem com o texto padrão: é só mudar o que quiser. Dá pra usar <code>{"{inicio}"}</code>, <code>{"{fim}"}</code> e <code>{"{sorteio}"}</code> (viram as datas do sorteio
          aberto) e <code>**negrito**</code>. Campo apagado volta pro padrão.
        </small>

        <fieldset className="rka-bloco">
          <legend>
            <b>1</b> Topo da página
          </legend>
          <div className="rka-tx">
            <label>
              Título (1ª linha)
              <input name="tx_chamada" defaultValue={T.chamada} className="auto__campo" maxLength={60} />
            </label>
            <label>
              Título (2ª linha, em verde)
              <input name="tx_destaque" defaultValue={T.destaque} className="auto__campo" maxLength={60} />
            </label>
            <label className="rka-tx__largo">
              Texto embaixo do título
              <textarea name="tx_subtitulo" defaultValue={T.subtitulo} className="auto__campo" rows={3} maxLength={600} />
            </label>
            <label>
              Botão principal
              <input name="tx_botao" defaultValue={T.botao} className="auto__campo" maxLength={40} />
            </label>
          </div>
        </fieldset>

        <fieldset className="rka-bloco">
          <legend>
            <b>2</b> Como funciona <i>(4 passos)</i>
          </legend>
          <div className="rka-tx rka-tx--passos">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rka-tx__passo">
                <span className="rka-regras__n">{i + 1}</span>
                <input name={`tx_passo${i}_t`} defaultValue={T.passos[i]?.t ?? ""} className="auto__campo" placeholder="Título do passo" aria-label={`Título do passo ${i + 1}`} maxLength={80} />
                <textarea name={`tx_passo${i}_d`} defaultValue={T.passos[i]?.d ?? ""} className="auto__campo" placeholder="Texto do passo" aria-label={`Texto do passo ${i + 1}`} rows={2} maxLength={300} />
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="rka-bloco">
          <legend>
            <b>3</b> Dúvidas <i>(perguntas e respostas)</i>
          </legend>
          <PerguntasEditor inicial={T.regras} />
        </fieldset>

        <fieldset className="rka-bloco">
          <legend>
            <b>4</b> Regras extras <i>(opcional)</i>
          </legend>
          <div className="rka-regras__rot">
            <span>Aparecem no fim da página, depois das Dúvidas.</span>
            <RegrasExtras inicial={extras.join("\n")} />
          </div>
        </fieldset>

        <div className="rka-form__acoes rka-novo__acoes">
          <BotaoEnviar className="adm__btn rka-novo__salvar" carregando="Salvando…">
            Salvar textos do site
          </BotaoEnviar>
        </div>
      </form>
    </section>
  );
}

// ───────── sorteios e prêmios ─────────

async function AbaRankings({ rankings, editar, volta, link }: { rankings: Sorteio[]; editar?: string; volta: string; link: Link_ }) {
  const ed = rankings.find((x) => x.id === editar) ?? null;
  const fotos = ed ? await fotosPremios(ed.id).catch(() => [null, null, null]) : [null, null, null];
  const agora = new Date();
  const fim = new Date(agora.getTime() + 30 * 864e5);
  return (
    <section className="rka-sec rka-rks">
      <form action={salvarRanking} className="rka-form rka-novo" encType="multipart/form-data">
        <div className="rka-novo__cab">
          <h2>{ed ? `Editar sorteio` : "Novo sorteio"}</h2>
          <p>{ed ? ed.titulo : "Monte o período e os prêmios. Ele aparece na hora em /sorteio."}</p>
        </div>
        <input type="hidden" name="volta" value={volta} />
        {ed && <input type="hidden" name="id" value={ed.id} />}

        <fieldset className="rka-bloco">
          <legend>
            <b>1</b> Nome
          </legend>
          <input name="titulo" defaultValue={ed?.titulo ?? ""} className="auto__campo" placeholder="Ex.: Sorteio de Natal" aria-label="Nome do sorteio" required />
        </fieldset>

        <fieldset className="rka-bloco">
          <legend>
            <b>2</b> Prêmios
          </legend>
          <div className="rka-premios">
            {(
              [
                ["premio", "🎁", "1º prêmio", ed?.premio, "Ex.: PS5"],
                ["premio2", "🎁", "2º prêmio (opcional)", ed?.premio2, "Ex.: Fone JBL"],
                ["premio3", "🎁", "3º prêmio (opcional)", ed?.premio3, "Ex.: Vale R$ 100"],
              ] as const
            ).map(([nome, med, pos, valor, ex], i) => (
              <div key={nome} className={`rka-premio rka-premio--${i + 1}`}>
                <FotoPremio n={i + 1} atual={fotos[i]} />
                <label className="rka-premio__txt">
                  <span className="rka-premio__pos">
                    <span aria-hidden="true">{med}</span> {pos}
                  </span>
                  <input name={nome} defaultValue={valor ?? ""} className="auto__campo" placeholder={ex} aria-label={pos} required={i === 0} />
                </label>
              </div>
            ))}
          </div>
          <small className="rka-dica">Toque no quadrado pra pôr a foto de cada prêmio. 2º e 3º em branco não aparecem na página. Cada prêmio é sorteado separado.</small>
        </fieldset>

        <fieldset className="rka-bloco">
          <legend>
            <b>3</b> Datas e situação
          </legend>
          <div className="rka-datas">
            <label>
              Valem compras de
              <input name="inicio" type="datetime-local" defaultValue={paraInput(ed?.inicio ?? agora.toISOString())} className="auto__campo" required />
            </label>
            <label>
              Até
              <input name="fim" type="datetime-local" defaultValue={paraInput(ed?.fim ?? fim.toISOString())} className="auto__campo" required />
            </label>
            <label>
              Dia do sorteio
              <input name="sorteio_em" type="datetime-local" defaultValue={paraInput(ed?.sorteio_em ?? null)} className="auto__campo" />
            </label>
          </div>
          <div className="rka-sit" role="radiogroup" aria-label="Situação">
            <label>
              <input type="radio" name="status" value="aberto" defaultChecked={!ed || ed.status === "aberto"} />
              <span>
                <b>● Aberto</b>
                <small>Recebendo pedidos</small>
              </span>
            </label>
            <label>
              <input type="radio" name="status" value="encerrado" defaultChecked={!!ed && ed.status === "encerrado"} />
              <span>
                <b>Encerrado</b>
                <small>Fechou os envios</small>
              </span>
            </label>
            <label>
              <input type="radio" name="status" value="sorteado" defaultChecked={!!ed && ed.status === "sorteado"} />
              <span>
                <b>🎉 Sorteado</b>
                <small>Mostra o resultado</small>
              </span>
            </label>
          </div>
          <small className="rka-dica">Só contam pedidos feitos entre o início e o fim (horário de Brasília). O dia do sorteio aparece com contagem regressiva na página; em branco, a contagem vai até o fim das compras. Vira “Sorteado” sozinho quando todos os prêmios têm ganhador confirmado.</small>
        </fieldset>

        <div className="rka-form__acoes rka-novo__acoes">
          <BotaoEnviar className="adm__btn rka-novo__salvar" carregando="Salvando…">
            {ed ? "Salvar alterações" : "Criar sorteio"}
          </BotaoEnviar>
          {ed && (
            <Link className="adm__btn adm__btn--ghost" href={link({ aba: "rankings" })}>
              Cancelar
            </Link>
          )}
        </div>
      </form>

      <div className="rka-lista">
        <h2>Sorteios</h2>
        {!rankings.length && <p className="rka-vazio">Nenhum sorteio ainda. Crie o primeiro ao lado.</p>}
        <ul>
          {rankings.map((x) => (
            <li key={x.id} className={x.status === "aberto" ? "is-aberto" : ""}>
              <div>
                <b>{x.titulo}</b>
                <small>
                  {dia(x.inicio)} a {dia(x.fim)}
                  {x.sorteio_em ? ` · sorteio ${dia(x.sorteio_em)}` : ""} · {SIT[x.status]}
                </small>
                <small>🎁 {premiosDe(x).map((p) => p.nome || "Prêmio surpresa").join(" · ")}</small>
              </div>
              <div className="rka-lista__acoes">
                <Link className="adm__btn adm__btn--ghost" href={`/admin/ranking?aba=rankings&editar=${x.id}&r=${x.id}`}>
                  Editar
                </Link>
                <Link className="adm__btn adm__btn--ghost" href={`/admin/ranking?aba=envios&r=${x.id}`}>
                  Pedidos
                </Link>
                <Link className="adm__btn adm__btn--ghost" href={`/admin/ranking?aba=sortear&r=${x.id}`}>
                  Sortear
                </Link>
                <details className="rka-mais rka-mais--perigo">
                  <summary>Excluir</summary>
                  <form action={excluirRanking}>
                    <input type="hidden" name="id" value={x.id} />
                    <input type="hidden" name="volta" value={volta} />
                    <p>Apaga o sorteio, todos os pedidos enviados, os prints e o resultado. Não dá pra desfazer.</p>
                    <BotaoEnviar className="adm__btn rka-nao" carregando="Excluindo…">
                      Excluir de vez
                    </BotaoEnviar>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

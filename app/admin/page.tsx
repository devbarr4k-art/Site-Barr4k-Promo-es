import type { Metadata } from "next";
import { isLoggedIn } from "@/lib/auth";
import { blobPronto, listarLeads } from "@/lib/leads";
import { Logo } from "@/components/Logo";
import { TelegramIcon, WhatsIcon } from "@/components/Icons";
import LoginForm from "./LoginForm";
import Sair from "./Sair";
import Excluir from "./Excluir";
import { Paginacao } from "./Paginacao";
import { Funil, NOME_FONTE } from "./Funil";
import { NICHOS } from "@/lib/config";
import { listarParceiros } from "@/lib/parceiros";
import { CATEGORIAS, lerInteresses, nomeCategoria } from "@/lib/interesses";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leads · ACHOU", robots: { index: false, follow: false } };

const POR_PAGINA = 20;
const fmtData = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
const fmtTel = (t: string) => {
  const d = t.replace(/^55/, "");
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
};

const num = (x: number) => x.toLocaleString("pt-BR");
const iniciais = (s: string) => s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
// cor do círculo de iniciais: sempre a mesma pra mesma pessoa
const matiz = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const haQuanto = (iso: string) => {
  const min = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
};
// "nicho:ACHOU Esportes" → "Landing Esportes"; "navbar" → "Menu do site"…
const ORIGENS: Record<string, string> = { navbar: "Menu do site", topo: "Topo da home", final: "Fim da home", indice: "Índice da home", hero: "Topo da home" };
const origemBonita = (o?: string | null) => {
  if (!o) return "—";
  if (o.startsWith("nicho:")) return `Landing ${o.slice(6).replace(/^ACHOU\s*/i, "")}`;
  const lp = o.match(/^lp-[\w-]*:(.+)$/); // "lp-final:perfumes"
  if (lp) return `Landing ${lp[1].charAt(0).toUpperCase()}${lp[1].slice(1)}`;
  return ORIGENS[o] ?? o;
};

// de onde a pessoa chegou no site e em que página se cadastrou (leads novos; os antigos não têm)
const PAGINAS: Record<string, string> = { "/": "Home", "/grupos": "Todos os grupos", "/sorteio": "Premiações", "/promocoes": "Promoções" };
const paginaBonita = (p?: string) => {
  if (!p) return null;
  if (PAGINAS[p]) return PAGINAS[p];
  const g = p.match(/^\/grupos\/([\w-]+)/)?.[1];
  if (g) return `Grupo ${NICHOS.find((n) => n.id === g)?.nome.replace(/^ACHOU\s*/i, "") ?? g}`;
  return p;
};
const fonteBonita = (f?: string) => (f === undefined ? null : f ? (NOME_FONTE[f] ?? f.charAt(0).toUpperCase() + f.slice(1)) : "Acesso direto");

/** Embaixo da etiqueta: de onde chegou no site, página e grupo (sem repetir o que a etiqueta já diz). */
function Via({ l }: { l: { origem: string; fonte?: string; pagina?: string; grupo?: string } }) {
  const etiqueta = origemBonita(l.origem);
  const pagina = paginaBonita(l.pagina);
  const grupo = l.grupo ? l.grupo.replace(/ACHOU\s*/gi, "") : "geral";
  const mostraPagina = pagina && !etiqueta.toLowerCase().includes(pagina.replace(/^Grupo /, "").toLowerCase());
  const mostraGrupo = !etiqueta.toLowerCase().includes(grupo.toLowerCase());
  return (
    <span className="ld-via">
      {l.fonte !== undefined && (
        <span title="De onde a pessoa chegou no site">
          {l.fonte ? "veio do" : "entrou"} <b>{l.fonte ? fonteBonita(l.fonte) : "direto no site"}</b>
        </span>
      )}
      {mostraPagina && (
        <span title="Página onde se cadastrou">
          na <b>{pagina}</b>
        </span>
      )}
      {mostraGrupo && (
        <span title="Grupo que escolheu">
          grupo <b>{grupo}</b>
        </span>
      )}
    </span>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; p?: string; canal?: string; f?: string; i?: string }>;
}) {
  if (!(await isLoggedIn())) return <LoginForm />;

  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const canal = sp.canal === "telegram" || sp.canal === "whatsapp" ? sp.canal : "";
  const interesse = CATEGORIAS.some(([k]) => k === sp.i) ? sp.i! : "";
  const [brutos, mapaInteresses, parceiros] = await Promise.all([
    listarLeads(),
    lerInteresses().catch(() => new Map<string, string[]>()),
    listarParceiros().catch(() => null),
  ]);
  const nomeParceiro = (slug?: string) => parceiros?.find((x) => x.slug === slug)?.nome ?? slug;
  const todos = brutos.map((l) => ({ ...l, interesses: mapaInteresses.get(l.email) ?? [] }));

  const hoje = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const deHoje = todos.filter((l) => new Date(l.em).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) === hoje).length;
  const tg = todos.filter((l) => l.canais?.includes("telegram")).length;
  const wa = todos.filter((l) => l.canais?.includes("whatsapp")).length;
  const diaSP = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const ontem = diaSP(new Date(Date.now() - 86_400_000));
  const deOntem = todos.filter((l) => diaSP(new Date(l.em)) === ontem).length;
  const semana = todos.filter((l) => Date.now() - new Date(l.em).getTime() < 7 * 86_400_000).length;
  const fatia = (x: number) => (todos.length ? Math.round((x / todos.length) * 100) : 0);
  const temInteresses = todos.some((l) => l.interesses.length);

  const qDigitos = q.replace(/\D/g, "");
  const filtrados = todos.filter(
    (l) => (!canal || !!l.canais?.includes(canal)) && (!interesse || l.interesses.includes(interesse)) && (!q || l.email.includes(q) || l.nome.toLowerCase().includes(q) || (qDigitos.length >= 3 && l.telefone.includes(qDigitos))),
  );
  const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const pagina = Math.min(paginas, Math.max(1, Number(sp.p) || 1));
  const lista = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const linkCanal = (c: string) => {
    const u = new URLSearchParams();
    if (c) u.set("canal", c);
    if (sp.f) u.set("f", sp.f);
    const s = u.toString();
    return s ? `/admin?${s}` : "/admin";
  };
  const link = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (canal) u.set("canal", canal);
    if (interesse) u.set("i", interesse);
    if (sp.f) u.set("f", sp.f);
    if (p > 1) u.set("p", String(p));
    const s = u.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  return (
    <main className="adm ld">
      <header className="adm__top">
        <Logo size={24} />
        <nav className="auto__nav" aria-label="Painel">
          <a href="/admin" aria-current="page">Leads</a>
          <a href="/admin/parceiros">Parceiros</a>
          <a href="/admin/cookies">Cookies</a>
          <a href="/admin/automacao">Automação</a>
          <a href="/admin/landings">Landing Pages</a>
          <a href="/admin/ranking">Sorteio</a>
        </nav>
        <div className="adm__actions">
          <a className="adm__btn" href="/api/admin/leads">Exportar CSV</a>
          <Sair />
        </div>
      </header>

      {!blobPronto() && (
        <p className="adm__aviso">
          Banco de leads não conectado: falta ligar um Blob <b>privado</b> ao projeto na Vercel. No PC os leads ficam só num
          arquivo temporário.
        </p>
      )}

      <section className="ld-kpis">
        <div className="ld-kpi">
          <span className="ld-kpi__rot"><i aria-hidden="true">👥</i> Leads no total</span>
          <b>{num(todos.length)}</b>
          <small>{semana ? <><em className="is-up">+{num(semana)}</em> nos últimos 7 dias</> : "nenhum nos últimos 7 dias"}</small>
        </div>
        <div className="ld-kpi">
          <span className="ld-kpi__rot"><i aria-hidden="true">📅</i> Hoje</span>
          <b>{num(deHoje)}</b>
          <small>ontem: {num(deOntem)}</small>
        </div>
        <div className="ld-kpi ld-kpi--tg">
          <span className="ld-kpi__rot"><TelegramIcon size={14} /> Telegram</span>
          <b>{num(tg)}</b>
          <span className="ld-kpi__barra"><i style={{ width: `${fatia(tg)}%` }} /></span>
          <small>{fatia(tg)}% dos leads</small>
        </div>
        <div className="ld-kpi ld-kpi--wa">
          <span className="ld-kpi__rot"><WhatsIcon size={14} /> WhatsApp</span>
          <b>{num(wa)}</b>
          <span className="ld-kpi__barra"><i style={{ width: `${fatia(wa)}%` }} /></span>
          <small>{fatia(wa)}% dos leads</small>
        </div>
      </section>

      <Funil periodo={sp.f ?? "7"} />

      <section className="ld-lista" aria-labelledby="ld-lista-tit">
        <div className="ld-lista__topo">
          <h2 id="ld-lista-tit">
            Cadastros <span>{num(filtrados.length)}{filtrados.length !== todos.length ? ` de ${num(todos.length)}` : ""}</span>
          </h2>
          <nav className="ld-seg" aria-label="Canal">
            {([["", "Todos", todos.length], ["telegram", "Telegram", tg], ["whatsapp", "WhatsApp", wa]] as const).map(([k, nome, qt]) => (
              <a key={k} href={linkCanal(k)} aria-current={canal === k ? "page" : undefined}>
                {nome} <small>{num(qt)}</small>
              </a>
            ))}
          </nav>
        </div>

        <form className="ld-busca" action="/admin" role="search">
          {canal && <input type="hidden" name="canal" value={canal} />}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input name="q" defaultValue={q} placeholder="Buscar por nome, e-mail ou telefone" aria-label="Buscar" />
          {temInteresses && (
            <select name="i" defaultValue={interesse} aria-label="Interesse">
              <option value="">Todos os interesses</option>
              {CATEGORIAS.map(([k, nome]) => (
                <option key={k} value={k}>{nome}</option>
              ))}
            </select>
          )}
          <button className="adm__btn" type="submit">Buscar</button>
          {(q || interesse) && <a className="ld-busca__limpar" href={linkCanal(canal)}>Limpar</a>}
        </form>

        <div className="ld-tabela">
          <table>
            <thead>
              <tr>
                <th>Pessoa</th>
                <th>Telefone</th>
                <th>Canal</th>
                <th>Veio de</th>
                {temInteresses && <th>Interesses</th>}
                <th>Quando</th>
                <th aria-label="Ações"></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((l, i) => (
                <tr key={l.em + i}>
                  <td data-rot="Pessoa">
                    <div className="ld-pessoa">
                      <span className="ld-pessoa__ini" aria-hidden="true" style={{ "--h": matiz(l.email) } as React.CSSProperties}>{iniciais(l.nome || l.email)}</span>
                      <span className="ld-pessoa__txt">
                        <b>{l.nome || "—"}</b>
                        <a href={`mailto:${l.email}`}>{l.email}</a>
                      </span>
                    </div>
                  </td>
                  <td data-rot="Telefone">
                    <a className="ld-tel" href={`https://wa.me/${l.telefone}`} target="_blank" rel="noopener" title="Abrir conversa no WhatsApp">
                      <WhatsIcon size={14} /> {fmtTel(l.telefone)}
                    </a>
                  </td>
                  <td data-rot="Canal">
                    <div className="adm__canais">
                      {(l.canais ?? [l.canal]).map((c) => (
                        <span key={c} className={`adm__tag adm__tag--${c}`}>{c === "telegram" ? "Telegram" : "WhatsApp"}</span>
                      ))}
                    </div>
                  </td>
                  <td data-rot="Veio de">
                    <span className="ld-origem">{origemBonita(l.origem)}</span>
                    {(l.fonte !== undefined || l.pagina || l.grupo) && <Via l={l} />}
                    {l.parceiro && <span className="pc-tag pc-tag--sm">🤝 {nomeParceiro(l.parceiro)}</span>}
                  </td>
                  {temInteresses && <td data-rot="Interesses" className="adm__muted">{l.interesses.length ? l.interesses.map(nomeCategoria).join(", ") : "—"}</td>}
                  <td data-rot="Quando" className="ld-quando">
                    <time dateTime={l.em} title={fmtData(l.em)}>{haQuanto(l.em)}</time>
                    <small>{fmtData(l.em)}</small>
                  </td>
                  <td className="ld-acao">{l.id && <Excluir id={l.id} quem={l.nome || l.email} />}</td>
                </tr>
              ))}
              {lista.length === 0 && (
                <tr>
                  <td colSpan={7} className="adm__vazio">
                    {todos.length === 0 ? "Nenhum lead ainda. Assim que alguém se cadastrar no site, aparece aqui." : "Nada encontrado com esse filtro."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Paginacao pagina={pagina} paginas={paginas} total={filtrados.length} link={link} />
    </main>
  );
}

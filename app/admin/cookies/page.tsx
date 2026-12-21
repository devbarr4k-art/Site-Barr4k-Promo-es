import type { Metadata } from "next";
import { isLoggedIn } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { CLARITY_PROJETO, DIMENSAO, campo, linkClarity, metrica, resumoClarity, rotulo, tokenClarity, type Resumo } from "@/lib/clarity";
import LoginForm from "../LoginForm";
import Sair from "../Sair";
import { atualizarClarity } from "./acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cookies · ACHOU", robots: { index: false, follow: false } };

// Painel › Cookies: o que o Microsoft Clarity mede de quem aceitou os cookies (últimos 3 dias)
// e os atalhos pras gravações e mapas de calor, que só abrem dentro do Clarity.

const num = (x: number | null) => (x === null ? "—" : Math.round(x).toLocaleString("pt-BR"));
const pct = (x: number | null) => (x === null ? "—" : `${(Math.round(x * 10) / 10).toLocaleString("pt-BR")}%`);
const dec = (x: number | null) => (x === null ? "—" : (Math.round(x * 10) / 10).toLocaleString("pt-BR"));
const tempo = (seg: number | null) => {
  if (seg === null) return "—";
  const s = Math.round(seg);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, "0")}s`;
};
const haQuanto = (iso: string) => {
  const min = Math.max(0, Math.round((new Date().getTime() - new Date(iso).getTime()) / 60000));
  return min < 1 ? "agora" : min < 60 ? `há ${min} min` : min < 48 * 60 ? `há ${Math.round(min / 60)} h` : `há ${Math.round(min / 1440)} dias`;
};

const APARELHO: Record<string, string> = { mobile: "Celular", pc: "Computador", desktop: "Computador", tablet: "Tablet", other: "Outros" };
const ORIGEM: Record<string, string> = { instagram: "Instagram", "l.instagram.com": "Instagram", google: "Google", facebook: "Facebook", "m.facebook.com": "Facebook", youtube: "YouTube", tiktok: "TikTok", direct: "Direto", "(direct)": "Direto", telegram: "Telegram", whatsapp: "WhatsApp" };
const bonito = (mapa: Record<string, string>, s: string) => mapa[s.toLowerCase()] ?? s;
const paginaCurta = (u: string) => {
  try {
    const p = new URL(u).pathname;
    return p === "/" ? "Home" : p.replace(/^\/grupos\/([\w-]+)$/, "Grupo $1").replace(/^\/sorteio$/, "Premiações").replace(/^\/promocoes$/, "Promoções");
  } catch {
    return u;
  }
};

// sinais de "a pessoa travou": cada um em % das visitas, com o que significa
const TRAVAS: [string[], string, string][] = [
  [["RageClickCount", "Rage Click Count"], "Cliques de raiva", "clicou várias vezes seguidas no mesmo lugar (algo não respondeu)"],
  [["DeadClickCount", "Dead Click Count"], "Cliques mortos", "clicou em algo que não é botão nem link"],
  [["QuickbackClick", "Quickback Click"], "Voltou na hora", "abriu um link e voltou logo (não era o que esperava)"],
  [["ExcessiveScroll", "Excessive Scroll"], "Rolou demais", "subiu e desceu procurando alguma coisa"],
  [["ErrorClickCount", "Error Click Count"], "Clique com erro", "clicou e deu erro na página"],
];

function Barras({ linhas, nome }: { linhas: { rot: string; v: number }[]; nome: string }) {
  if (!linhas.length) return <small>sem dados ainda</small>;
  const max = Math.max(1, ...linhas.map((l) => l.v));
  const tot = linhas.reduce((s, l) => s + l.v, 0) || 1;
  return (
    <ul className="ld-fontes" aria-label={nome}>
      {linhas.map((l) => (
        <li key={l.rot}>
          <span className="ld-fontes__nome" title={l.rot}>
            {l.rot}
          </span>
          <span className="ld-fontes__barra">
            <i style={{ width: `${(l.v / max) * 100}%` }} />
          </span>
          <b>{num(l.v)}</b>
          <em>{Math.round((l.v / tot) * 100)}%</em>
        </li>
      ))}
    </ul>
  );
}

/** Visitas por grupo (aparelho, origem ou página), somando linhas com o mesmo nome. */
function porGrupo(r: Resumo, visao: keyof typeof DIMENSAO, nomear: (s: string) => string, max = 8) {
  const soma = new Map<string, number>();
  for (const l of metrica(r.dados[visao], "Traffic")) {
    const v = campo(l, /^totalsessioncount$/i, /session/i);
    if (v === null) continue;
    const k = nomear(rotulo(l, DIMENSAO[visao]));
    soma.set(k, (soma.get(k) ?? 0) + v);
  }
  return [...soma.entries()]
    .map(([rot, v]) => ({ rot, v }))
    .sort((a, b) => b.v - a.v)
    .slice(0, max);
}

export default async function CookiesPage({ searchParams }: { searchParams: Promise<{ m?: string; e?: string }> }) {
  if (!(await isLoggedIn())) return <LoginForm />;
  const sp = await searchParams;
  const temToken = !!tokenClarity();
  const { resumo, aviso } = await resumoClarity().catch(() => ({ resumo: null, aviso: undefined }));

  const g = resumo?.dados.geral;
  const trafego = metrica(g, "Traffic")[0];
  const visitas = campo(trafego, /^totalsessioncount$/i);
  const robos = campo(trafego, /bot/i);
  const pessoas = campo(trafego, /usercount/i);
  const paginas = campo(trafego, /pagespersession/i);
  const rolagem = campo(metrica(g, "ScrollDepth", "Scroll Depth")[0], /average|scroll|depth/i, /./);
  const tempoAtivo = campo(metrica(g, "EngagementTime", "Engagement Time")[0], /active/i, /total|time/i, /./);
  const temDados = !!g?.length;

  const aparelhos = resumo ? porGrupo(resumo, "aparelho", (s) => bonito(APARELHO, s), 5) : [];
  const origens = resumo ? porGrupo(resumo, "origem", (s) => bonito(ORIGEM, s)) : [];
  const paginasTop = resumo ? porGrupo(resumo, "pagina", paginaCurta) : [];

  return (
    <main className="adm ld">
      <header className="adm__top">
        <Logo size={24} />
        <nav className="auto__nav" aria-label="Painel">
          <a href="/admin">Leads</a>
          <a href="/admin/parceiros">Parceiros</a>
          <a href="/admin/cookies" aria-current="page">
            Cookies
          </a>
          <a href="/admin/automacao">Automação</a>
          <a href="/admin/landings">Landing Pages</a>
          <a href="/admin/ranking">Sorteio</a>
        </nav>
        <div className="adm__actions">
          <Sair />
        </div>
      </header>

      <section className="ck-topo">
        <div>
          <h1>Como as pessoas usam o site</h1>
          <p>
            Dados do <b>Microsoft Clarity</b> de quem clicou em <b>Aceitar</b> no aviso de cookies.{" "}
            {resumo ? (
              <>
                Últimos 3 dias · atualizado <time dateTime={resumo.em}>{haQuanto(resumo.em)}</time> (atualiza sozinho a cada 12 h).
              </>
            ) : (
              "Os números aparecem aqui depois da primeira leitura."
            )}
          </p>
        </div>
        <div className="ck-topo__acoes">
          {temToken && (
            <form action={atualizarClarity}>
              <button type="submit" className="adm__btn adm__btn--ghost">
                ↻ Atualizar agora
              </button>
            </form>
          )}
          <a className="adm__btn" href={linkClarity()} target="_blank" rel="noopener">
            Abrir o Clarity ↗
          </a>
        </div>
      </section>

      {(sp.m || sp.e || aviso || resumo?.erro) && (
        <p className={`ck-msg ${sp.e || aviso || resumo?.erro ? "is-erro" : ""}`} role="status">
          {sp.m || sp.e || aviso || resumo?.erro}
        </p>
      )}

      {!temToken && (
        <section className="ck-passos">
          <h2>Falta um passo pra puxar os números pra cá</h2>
          <p>
            O Clarity já está gravando o site (projeto <code>{CLARITY_PROJETO}</code>). Pra os números aparecerem nesta aba, o painel precisa de
            uma chave de leitura do Clarity:
          </p>
          <ol>
            <li>
              No Clarity, abra <b>Settings › Data Export</b> e clique em <b>Generate new API token</b> (dê o nome <code>painel-achou</code>). Copie
              a chave: ela só aparece uma vez.
            </li>
            <li>
              Na Vercel, em <b>Settings › Environment Variables</b>, crie <code>CLARITY_API_TOKEN</code> com essa chave (marque Production).
            </li>
            <li>
              Faça um <b>Redeploy</b>. Pronto: esta aba passa a mostrar os números sozinha.
            </li>
          </ol>
          <p className="ck-obs">Enquanto isso, as gravações e os mapas de calor já podem ser vistos no Clarity, pelos atalhos abaixo.</p>
        </section>
      )}

      {temToken && !temDados && !resumo?.erro && (
        <p className="ck-msg">O Clarity ainda não tem visitas pra mostrar. Elas aparecem algumas horas depois que as pessoas aceitam os cookies.</p>
      )}

      {temDados && (
        <>
          <section className="ld-kpis ck-kpis">
            <div className="ld-kpi">
              <span className="ld-kpi__rot">
                <i aria-hidden="true">👀</i> Visitas
              </span>
              <b>{num(visitas)}</b>
              <small>{robos ? `${num(robos)} de robôs, separadas pelo Clarity` : "nos últimos 3 dias"}</small>
            </div>
            <div className="ld-kpi">
              <span className="ld-kpi__rot">
                <i aria-hidden="true">👥</i> Pessoas
              </span>
              <b>{num(pessoas)}</b>
              <small>pessoas diferentes</small>
            </div>
            <div className="ld-kpi">
              <span className="ld-kpi__rot">
                <i aria-hidden="true">📄</i> Páginas por visita
              </span>
              <b>{dec(paginas)}</b>
              <small>quantas páginas cada um abre</small>
            </div>
            <div className="ld-kpi">
              <span className="ld-kpi__rot">
                <i aria-hidden="true">⏱️</i> Tempo no site
              </span>
              <b>{tempo(tempoAtivo)}</b>
              <small>tempo ativo médio por visita</small>
            </div>
            <div className="ld-kpi">
              <span className="ld-kpi__rot">
                <i aria-hidden="true">🖱️</i> Até onde rolam
              </span>
              <b>{pct(rolagem)}</b>
              <small>da página, em média</small>
            </div>
          </section>

          <section className="ck-grade">
            <div className="ld-card">
              <span className="ld-card__rot">Celular ou computador</span>
              <Barras linhas={aparelhos} nome="Visitas por aparelho" />
            </div>
            <div className="ld-card">
              <span className="ld-card__rot">De onde vieram</span>
              <Barras linhas={origens} nome="Visitas por origem" />
            </div>
            <div className="ld-card">
              <span className="ld-card__rot">Páginas mais vistas</span>
              <Barras linhas={paginasTop} nome="Visitas por página" />
            </div>
          </section>

          <section className="ld-card ck-travas">
            <span className="ld-card__rot">
              Onde a pessoa trava <em>% das visitas em que aconteceu</em>
            </span>
            <ul>
              {TRAVAS.map(([nomes, titulo, explica]) => {
                const l = metrica(g, ...nomes)[0];
                const p = campo(l, /percent/i);
                const n = campo(l, /sessionscount|subtotal|count/i);
                const alto = p !== null && p >= 5;
                return (
                  <li key={titulo} className={alto ? "is-alto" : undefined}>
                    <b>{pct(p)}</b>
                    <span>
                      <strong>{titulo}</strong>
                      <small>{explica}</small>
                    </span>
                    <em>{n !== null ? `${num(n)} visitas` : ""}</em>
                  </li>
                );
              })}
            </ul>
            <small>Acima de 5% fica em destaque: vale abrir as gravações dessas visitas no Clarity pra ver o que aconteceu.</small>
          </section>
        </>
      )}

      <section className="ck-atalhos">
        <a className="ck-atalho" href={linkClarity()} target="_blank" rel="noopener">
          <i aria-hidden="true">🎬</i>
          <b>Gravações</b>
          <span>Assista como cada pessoa navegou: onde clicou, até onde rolou e onde desistiu. Nome, e-mail e telefone aparecem escondidos.</span>
          <em>No Clarity, aba “Gravações” ↗</em>
        </a>
        <a className="ck-atalho" href={linkClarity()} target="_blank" rel="noopener">
          <i aria-hidden="true">🔥</i>
          <b>Mapas de calor</b>
          <span>Veja em cada página onde mais clicam e até onde a maioria rola (ex.: se chegam no botão “Entrar no grupo”).</span>
          <em>No Clarity, aba “Mapas de calor” ↗</em>
        </a>
        <a className="ck-atalho" href={linkClarity()} target="_blank" rel="noopener">
          <i aria-hidden="true">🔎</i>
          <b>Filtrar</b>
          <span>Só quem veio do Instagram, só quem abriu a landing de Auto, só celular… use “Filtros” no topo do Clarity (Origem, URL, Aparelho).</span>
          <em>Abrir o Clarity ↗</em>
        </a>
        <a className="ck-atalho" href="/admin">
          <i aria-hidden="true">🙋</i>
          <b>Quem é cada lead</b>
          <span>O Clarity não mostra quem é a pessoa. Nome, telefone, de onde veio e em qual grupo entrou ficam na aba Leads.</span>
          <em>Ir pra Leads →</em>
        </a>
      </section>

      {resumo && (
        <details className="ck-bruto">
          <summary>Dados técnicos do Clarity</summary>
          <pre>{JSON.stringify(resumo.dados, null, 1).slice(0, 20000)}</pre>
        </details>
      )}
    </main>
  );
}

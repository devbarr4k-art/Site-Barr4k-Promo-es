import type { Metadata } from "next";
import { isLoggedIn } from "@/lib/auth";
import { listarLeads } from "@/lib/leads";
import { listarParceiros } from "@/lib/parceiros";
import { Logo } from "@/components/Logo";
import LoginForm from "../LoginForm";
import Sair from "../Sair";
import { Funil } from "../Funil";
import { Parceiros } from "../Parceiros";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Parceiros · ACHOU", robots: { index: false, follow: false } };

// Painel › Parceiros: links achou.io/r/… de cada parceiro, o funil filtrado por eles e quem se cadastrou por eles.

const num = (x: number) => x.toLocaleString("pt-BR");
const fmtData = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
const iniciais = (s: string) =>
  s
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("") || "?";
const matiz = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

export default async function ParceirosPage({ searchParams }: { searchParams: Promise<{ f?: string; parc?: string; pm?: string; pe?: string }> }) {
  if (!(await isLoggedIn())) return <LoginForm />;
  const sp = await searchParams;

  const [parceiros, leads] = await Promise.all([listarParceiros().catch(() => null), listarLeads().catch(() => [])]);
  const parc = parceiros?.some((x) => x.slug === sp.parc) ? sp.parc! : "";
  const nomeDe = (slug?: string) => parceiros?.find((x) => x.slug === slug)?.nome ?? slug ?? "";

  // cadastros que vieram por algum parceiro (ou só pelo escolhido no filtro)
  const viaParceiro = leads.filter((l) => l.parceiro);
  const lista = viaParceiro.filter((l) => !parc || l.parceiro === parc);
  const hojeSP = new Date().toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const deHoje = viaParceiro.filter((l) => new Date(l.em).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) === hojeSP).length;
  // quem mais trouxe cadastro
  const porParceiro = new Map<string, number>();
  for (const l of viaParceiro) porParceiro.set(l.parceiro!, (porParceiro.get(l.parceiro!) ?? 0) + 1);
  const top = [...porParceiro.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <main className="adm ld">
      <header className="adm__top">
        <Logo size={24} />
        <nav className="auto__nav" aria-label="Painel">
          <a href="/admin">Leads</a>
          <a href="/admin/parceiros" aria-current="page">
            Parceiros
          </a>
          <a href="/admin/cookies">Cookies</a>
          <a href="/admin/automacao">Automação</a>
          <a href="/admin/landings">Landing Pages</a>
          <a href="/admin/ranking">Sorteio</a>
        </nav>
        <div className="adm__actions">
          <Sair />
        </div>
      </header>

      <section className="ld-kpis">
        <div className="ld-kpi">
          <span className="ld-kpi__rot">
            <i aria-hidden="true">🤝</i> Parceiros
          </span>
          <b>{num(parceiros?.length ?? 0)}</b>
          <small>links criados</small>
        </div>
        <div className="ld-kpi">
          <span className="ld-kpi__rot">
            <i aria-hidden="true">👥</i> Cadastros por parceiro
          </span>
          <b>{num(viaParceiro.length)}</b>
          <small>{leads.length ? `${Math.round((viaParceiro.length / leads.length) * 100)}% de todos os leads` : "nenhum lead ainda"}</small>
        </div>
        <div className="ld-kpi">
          <span className="ld-kpi__rot">
            <i aria-hidden="true">📅</i> Hoje
          </span>
          <b>{num(deHoje)}</b>
          <small>cadastros por parceiro</small>
        </div>
        <div className="ld-kpi">
          <span className="ld-kpi__rot">
            <i aria-hidden="true">🏆</i> Quem mais trouxe
          </span>
          <b className="pc-kpi-nome">{top ? nomeDe(top[0]) : "—"}</b>
          <small>{top ? `${num(top[1])} cadastro${top[1] === 1 ? "" : "s"}` : "aparece com o primeiro cadastro"}</small>
        </div>
      </section>

      <Parceiros
        periodo={sp.f ?? "7"}
        parceiros={parceiros}
        atual={parc}
        volta={new URLSearchParams({ ...(sp.f ? { f: sp.f } : {}), ...(parc ? { parc } : {}) }).toString()}
        msg={sp.pm?.slice(0, 200)}
        erro={sp.pe?.slice(0, 200)}
      />

      <Funil periodo={sp.f ?? "7"} parceiro={parc} parceiros={parceiros ?? []} base="/admin/parceiros" />

      <section className="ld-lista" aria-labelledby="pc-cad">
        <div className="ld-lista__topo">
          <h2 id="pc-cad">
            Cadastros por parceiro {parc && <em className="pc-tag">só {nomeDe(parc)}</em>} <span>{num(lista.length)}</span>
          </h2>
        </div>
        <div className="ld-tabela">
          <table>
            <thead>
              <tr>
                <th>Pessoa</th>
                <th>Canal</th>
                <th>Parceiro</th>
                <th>Quando</th>
              </tr>
            </thead>
            <tbody>
              {lista.slice(0, 100).map((l, i) => (
                <tr key={l.em + i}>
                  <td data-rot="Pessoa">
                    <div className="ld-pessoa">
                      <span className="ld-pessoa__ini" aria-hidden="true" style={{ "--h": matiz(l.email) } as React.CSSProperties}>
                        {iniciais(l.nome || l.email)}
                      </span>
                      <span className="ld-pessoa__txt">
                        <b>{l.nome || "—"}</b>
                        <a href={`mailto:${l.email}`}>{l.email}</a>
                      </span>
                    </div>
                  </td>
                  <td data-rot="Canal">
                    <div className="adm__canais">
                      {(l.canais ?? [l.canal]).map((c) => (
                        <span key={c} className={`adm__tag adm__tag--${c}`}>
                          {c === "telegram" ? "Telegram" : "WhatsApp"}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td data-rot="Parceiro">
                    <span className="pc-tag pc-tag--sm">🤝 {nomeDe(l.parceiro)}</span>
                  </td>
                  <td data-rot="Quando" className="adm__muted">
                    {fmtData(l.em)}
                  </td>
                </tr>
              ))}
              {lista.length === 0 && (
                <tr>
                  <td colSpan={4} className="adm__vazio">
                    {parc ? `Ninguém se cadastrou pelo link de ${nomeDe(parc)} ainda.` : "Ninguém se cadastrou por link de parceiro ainda. Quando acontecer, aparece aqui."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {lista.length > 100 && <p className="adm__muted">Mostrando os 100 mais recentes. A lista completa está no Exportar CSV da aba Leads.</p>}
      </section>
    </main>
  );
}

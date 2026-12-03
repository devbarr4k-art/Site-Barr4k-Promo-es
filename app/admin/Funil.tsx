import { db, dbPronto } from "@/lib/automacao/db";

// Funil do site: visitaram → clicaram em entrar → cadastraram → abriram o grupo.
// Conta pessoas únicas (código anônimo do navegador). Dados de supabase/funil.sql.

const PERIODOS = [
  ["hoje", "Hoje"],
  ["7", "7 dias"],
  ["30", "30 dias"],
  ["90", "90 dias"],
  ["total", "Total"],
] as const;

function inicio(p: string) {
  if (p === "total") return new Date("2020-01-01T00:00:00Z");
  const hojeSP = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }); // AAAA-MM-DD
  const meiaNoite = new Date(`${hojeSP}T00:00:00-03:00`);
  const dias = p === "hoje" ? 0 : Number(p) - 1;
  return new Date(meiaNoite.getTime() - dias * 86_400_000);
}

const NOME_FONTE: Record<string, string> = { ig: "Instagram", fb: "Facebook", yt: "YouTube", tt: "TikTok", wa: "WhatsApp", tg: "Telegram" };
const n = (x: number) => x.toLocaleString("pt-BR");
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 1000) / 10}%` : "—");

export async function Funil({ periodo }: { periodo: string }) {
  const p = PERIODOS.some(([k]) => k === periodo) ? periodo : "7";
  const desde = inicio(p).toISOString();

  const topo = (
    <div className="ld-fun__topo">
      <h2>Funil do site</h2>
      <nav className="ld-seg" aria-label="Período">
        {PERIODOS.map(([k, nome]) => (
          <a key={k} href={`/admin?f=${k}`} aria-current={k === p ? "page" : undefined}>
            {nome}
          </a>
        ))}
      </nav>
    </div>
  );

  if (!dbPronto()) return null;
  const [tot, fon, dia] = await Promise.all([
    db().rpc("funil_totais", { desde }),
    db().rpc("funil_fontes", { desde }),
    db().rpc("funil_dias", { desde }),
  ]);
  if (tot.error) {
    return (
      <section className="ld-fun">
        {topo}
        <p className="adm__aviso">
          Falta ligar o contador: rode o arquivo <b>supabase/funil.sql</b> no SQL Editor do Supabase.
        </p>
      </section>
    );
  }

  const t = Object.fromEntries((tot.data as { tipo: string; total: number; unicos: number }[]).map((r) => [r.tipo, r]));
  const u = (k: string) => Number(t[k]?.unicos ?? 0);
  const visitas = u("visita");
  const etapas = [
    { nome: "Visitaram o site", v: visitas },
    { nome: "Clicaram em entrar", v: u("clique") },
    { nome: "Fizeram o cadastro", v: u("cadastro") },
    { nome: "Abriram o grupo", v: u("grupo") },
  ];
  const fontes = (fon.data ?? []) as { fonte: string; unicos: number }[];
  const porDia = new Map<string, number>();
  for (const r of (dia.data ?? []) as { dia: string; tipo: string; unicos: number }[]) if (r.tipo === "visita") porDia.set(r.dia, Number(r.unicos));
  const dias = [...porDia.entries()];
  const maxDia = Math.max(1, ...dias.map(([, v]) => v));

  const vazio = etapas.every((e) => e.v === 0);
  const nomePeriodo = PERIODOS.find(([k]) => k === p)?.[1].toLowerCase();
  const fim = etapas[etapas.length - 1].v;
  const totFontes = fontes.reduce((s, f) => s + Number(f.unicos), 0) || 1;
  const maxFonte = Math.max(1, ...fontes.map((f) => Number(f.unicos)));
  const totDias = dias.reduce((s, [, v]) => s + v, 0);
  const diaCurto = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
  const semana = (d: string) => new Date(`${d}T12:00:00-03:00`).toLocaleDateString("pt-BR", { weekday: "short", timeZone: "America/Sao_Paulo" }).replace(".", "");

  return (
    <section className="ld-fun">
      <div className="ld-fun__topo">
        <div>
          <h2>Funil do site</h2>
          <p>Pessoas únicas · {nomePeriodo}</p>
        </div>
        <nav className="ld-seg" aria-label="Período">
          {PERIODOS.map(([k, nome]) => (
            <a key={k} href={`/admin?f=${k}`} aria-current={k === p ? "page" : undefined}>
              {nome}
            </a>
          ))}
        </nav>
      </div>

      <div className="ld-fun__corpo">
        <ol className="ld-passos">
          {etapas.map((e, i) => (
            <li key={e.nome} className="ld-passo">
              <div className="ld-passo__lin">
                <span className="ld-passo__n">{i + 1}</span>
                <span className="ld-passo__nome">{e.nome}</span>
                <b className="ld-passo__v">{n(e.v)}</b>
              </div>
              <div className="ld-passo__trilho">
                <span style={{ width: `${visitas ? Math.max(1.5, (e.v / visitas) * 100) : 0}%` }} />
              </div>
              {i > 0 && (
                <small className="ld-passo__conv">
                  <i aria-hidden="true">↳</i> {pct(e.v, etapas[i - 1].v)} da etapa anterior · {pct(e.v, visitas)} das visitas
                </small>
              )}
            </li>
          ))}
        </ol>
        <div className="ld-taxa">
          <span>Conversão do funil</span>
          <b>{pct(fim, visitas)}</b>
          <small>
            de cada 100 visitas, {visitas ? Math.round((fim / visitas) * 100) : 0} terminam com o grupo aberto
          </small>
        </div>
      </div>
      {vazio && <p className="ld-fun__vazio">O contador começou agora. Visitas, cliques e cadastros aparecem aqui conforme as pessoas entram no site.</p>}

      <div className="ld-fun__cards">
        <div className="ld-card">
          <span className="ld-card__rot">Cliques nas ofertas</span>
          <b className="ld-card__num">{n(Number(t.oferta?.total ?? 0))}</b>
          <small>links achou.io/o/ abertos nos grupos</small>
        </div>
        <div className="ld-card">
          <span className="ld-card__rot">De onde vêm</span>
          {fontes.length ? (
            <ul className="ld-fontes">
              {fontes.slice(0, 6).map((f) => (
                <li key={f.fonte}>
                  <span className="ld-fontes__nome">{NOME_FONTE[f.fonte] ?? f.fonte}</span>
                  <span className="ld-fontes__barra">
                    <i style={{ width: `${(Number(f.unicos) / maxFonte) * 100}%` }} />
                  </span>
                  <b>{n(Number(f.unicos))}</b>
                  <em>{Math.round((Number(f.unicos) / totFontes) * 100)}%</em>
                </li>
              ))}
            </ul>
          ) : (
            <small>aparece quando chegarem visitas</small>
          )}
        </div>
        <div className="ld-card ld-card--dias">
          <span className="ld-card__rot">
            Visitas por dia <em>{n(totDias)} no período</em>
          </span>
          {dias.length ? (
            <div className="ld-dias" style={{ gridTemplateColumns: `repeat(${dias.length}, minmax(0, 1fr))` }}>
              {dias.map(([d, v]) => (
                <div key={d} className="ld-dias__col" title={`${diaCurto(d)}: ${n(v)} visitas`}>
                  <b>{n(v)}</b>
                  <span className="ld-dias__barra">
                    <i style={{ height: `${Math.max(4, (v / maxDia) * 100)}%` }} />
                  </span>
                  {dias.length <= 14 && <small>{dias.length <= 7 ? semana(d) : diaCurto(d)}</small>}
                </div>
              ))}
            </div>
          ) : (
            <small>aparece quando chegarem visitas</small>
          )}
        </div>
      </div>
    </section>
  );
}

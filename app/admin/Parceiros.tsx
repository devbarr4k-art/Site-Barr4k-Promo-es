import { db, dbPronto } from "@/lib/automacao/db";
import { destinos, type Parceiro } from "@/lib/parceiros";
import { inicio, periodoValido } from "./Funil";
import { criarParceiro, excluirParceiro, mudarDestino } from "./parceiros-acoes";
import { CopiarLink, DestinoSelect, ExcluirParceiroBtn } from "./CopiarLink";

// Painel › Leads: links de parceiro (achou.io/r/slug) com os números de cada um no período escolhido.

const n = (x: number) => x.toLocaleString("pt-BR");
const pct = (a: number, b: number) =>
  b ? `${Math.round((a / b) * 1000) / 10}%` : "—";

export async function Parceiros({
  periodo,
  parceiros,
  atual,
  volta,
  msg,
  erro,
}: {
  periodo: string;
  parceiros: Parceiro[] | null;
  atual: string;
  volta: string;
  msg?: string;
  erro?: string;
}) {
  const p = periodoValido(periodo);
  const nums = new Map<string, Record<string, number>>();
  if (parceiros?.length && dbPronto()) {
    const { data } = await db().rpc("funil_parceiros", {
      desde: inicio(p).toISOString(),
    });
    for (const r of (data ?? []) as {
      parceiro: string;
      tipo: string;
      unicos: number;
    }[]) {
      const m = nums.get(r.parceiro) ?? {};
      m[r.tipo] = Number(r.unicos);
      nums.set(r.parceiro, m);
    }
  }
  const de = (slug: string, tipo: string) => nums.get(slug)?.[tipo] ?? 0;

  return (
    <section className="pc" id="parceiros" aria-labelledby="pc-tit">
      <div className="pc__topo">
        <div>
          <h2 id="pc-tit">Links de parceiros</h2>
          <p>
            O parceiro divulga o link dele. Quem entra por ali fica marcado por
            30 dias, e o funil e os cadastros podem ser filtrados só por ele.
          </p>
        </div>
      </div>

      {msg && <p className="pc-aviso pc-aviso--ok">{msg}</p>}
      {erro && <p className="pc-aviso pc-aviso--erro">{erro}</p>}

      {parceiros === null ? (
        <p className="adm__aviso">
          Falta ligar os links de parceiro: rode o arquivo{" "}
          <b>supabase/parceiros.sql</b> no SQL Editor do Supabase.
        </p>
      ) : (
        <>
          <form action={criarParceiro} className="pc-criar" id="criar-link">
            <input type="hidden" name="volta" value={volta} />
            <label>
              <span>Nome do parceiro</span>
              <input
                name="nome"
                required
                maxLength={40}
                placeholder="Ex.: Gaules"
                className="auto__campo"
              />
            </label>
            <label>
              <span>
                Final do link <i>(opcional: sai do nome)</i>
              </span>
              <span className="pc-criar__url">
                <em>achou.io/r/</em>
                <input
                  name="slug"
                  maxLength={30}
                  placeholder="gaules"
                  pattern="[A-Za-z0-9\-]{2,30}"
                  title="De 2 a 30 letras, números ou hífen"
                  className="auto__campo"
                />
              </span>
            </label>
            <label>
              <span>Leva para</span>
              <select name="destino" defaultValue="/" className="auto__campo pc-destino">
                {destinos().map((d) => (
                  <option key={d.valor} value={d.valor}>
                    {d.nome}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="adm__btn pc-criar__btn">
              + Criar link
            </button>
          </form>

          {parceiros.length ? (
            <div className="ld-tabela pc-tabela">
              <table>
                <thead>
                  <tr>
                    <th>Parceiro</th>
                    <th>Link</th>
                    <th>Visitas</th>
                    <th>Cliques</th>
                    <th>Cadastros</th>
                    <th>Grupo</th>
                    <th>Conversão</th>
                    <th aria-label="Ações"></th>
                  </tr>
                </thead>
                <tbody>
                  {parceiros.map((x) => {
                    const url = `https://achou.io/r/${x.slug}`;
                    const v = de(x.slug, "visita");
                    return (
                      <tr
                        key={x.slug}
                        className={x.slug === atual ? "is-atual" : undefined}
                      >
                        <td data-rot="Parceiro">
                          <span className="pc-nome">
                            <i aria-hidden="true">
                              {x.nome.trim().charAt(0).toUpperCase()}
                            </i>
                            <b>{x.nome}</b>
                          </span>
                        </td>
                        <td data-rot="Link">
                          <span className="pc-link">
                            <code>
                              achou.io/r/<b>{x.slug}</b>
                            </code>
                            <CopiarLink url={url} />
                          </span>
                          {/* trocar pra onde o link leva (salva ao escolher) */}
                          <form action={mudarDestino} className="pc-leva">
                            <input type="hidden" name="volta" value={volta} />
                            <input type="hidden" name="slug" value={x.slug} />
                            <span aria-hidden="true">↳ leva pra</span>
                            <DestinoSelect atual={x.destino || "/"} opcoes={destinos()} nome={x.nome} />
                          </form>
                        </td>
                        <td data-rot="Visitas" className="pc-num">
                          {n(v)}
                        </td>
                        <td data-rot="Cliques" className="pc-num">
                          {n(de(x.slug, "clique"))}
                        </td>
                        <td data-rot="Cadastros" className="pc-num">
                          {n(de(x.slug, "cadastro"))}
                        </td>
                        <td data-rot="Grupo" className="pc-num">
                          {n(de(x.slug, "grupo"))}
                        </td>
                        <td data-rot="Conversão">
                          <span className="pc-conv">
                            {pct(de(x.slug, "grupo"), v)}
                          </span>
                        </td>
                        <td className="pc-acoes">
                          <div>
                            <a
                              className="pc-filtrar"
                              href={`/admin/parceiros?f=${p}&parc=${x.slug}`}
                            >
                              Filtrar
                            </a>
                            <form action={excluirParceiro}>
                              <input type="hidden" name="volta" value={volta} />
                              <input type="hidden" name="slug" value={x.slug} />
                              <ExcluirParceiroBtn nome={x.nome} />
                            </form>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="pc-vazio">
              Nenhum link ainda. Crie o primeiro acima e mande pro parceiro
              divulgar.
            </p>
          )}
        </>
      )}
    </section>
  );
}

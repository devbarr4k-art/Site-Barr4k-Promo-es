"use client";

import { useState } from "react";
import { addCanal, addVariosWhats } from "./acoes";
import { NICHOS, WHATS_NICHO } from "@/lib/config";

type Grupo = { id: string; nome: string; canal?: boolean; ultima?: string };
const POR_PAGINA = 10;

const limpar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

/** "ACHOU Moda Feminina 👗" → modafeminina (pelo nome do grupo do site). */
function nichoPeloNome(nome: string, exigirAchou = true) {
  const n = limpar(nome);
  if (!n || (exigirAchou && !n.includes("achou"))) return "";
  // nomes mais longos primeiro: "Moda Feminina" antes de "Moda"
  const lista = [...NICHOS].sort((a, b) => b.nome.length - a.nome.length);
  return lista.find((x) => n.includes(limpar(x.nome.replace(/^ACHOU\s*/i, ""))))?.id ?? "";
}

/** Canal: pelo nome, ou pela última mensagem postada nele ("casa", "ACHOU Casa"…). */
const nichoDo = (g: Grupo) => nichoPeloNome(g.nome) || (g.canal && g.ultima ? nichoPeloNome(g.ultima, false) : "");

// Busca os grupos e canais do WhatsApp do número conectado e deixa ligar como destino.
export function GruposWhats({ ligado, jaLigados }: { ligado: boolean; jaLigados: string[] }) {
  const [grupos, setGrupos] = useState<Grupo[] | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [pag, setPag] = useState(1);
  const [versao, setVersao] = useState<string | null>(null);

  const buscar = async () => {
    setErro("");
    setCarregando(true);
    try {
      const r = await fetch("/api/automacao/grupos-whats");
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || "Não deu pra buscar.");
      const lista = j.grupos as Grupo[];
      setGrupos(lista);
      setVersao(j.versao ?? null);
      // já liga sozinho tudo o que é da ACHOU e ainda não estava ligado (cada um no seu nicho)
      const novos = lista.map((g) => ({ id: g.id, nicho: nichoDo(g) })).filter((g) => g.nicho && !jaLigados.includes(g.id));
      if (novos.length) {
        const fd = new FormData();
        for (const g of novos) {
          fd.append("chat", g.id);
          fd.append("nicho", g.nicho);
        }
        await addVariosWhats(fd);
      }
      setPag(1);
    } catch (e) {
      // o "ligar" volta pra página com o aviso: deixa o Next seguir o redirecionamento
      if (/NEXT_REDIRECT/.test((e as { digest?: string }).digest ?? (e as Error).message ?? "")) throw e;
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  };

  const canaisSite = NICHOS.filter((x) => WHATS_NICHO[x.id]);

  // os da ACHOU que ainda não estão ligados, cada um no seu grupo do site
  const achou = (grupos ?? []).map((g) => ({ ...g, nicho: nichoDo(g) })).filter((g) => g.nicho && !jaLigados.includes(g.id));
  const paginas = Math.max(1, Math.ceil((grupos?.length ?? 0) / POR_PAGINA));
  const pagina = (grupos ?? []).slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);
  const nCanais = (grupos ?? []).filter((g) => g.canal).length;

  return (
    <>
      <div className="auto__bloco">
        <h2>Canais da ACHOU no WhatsApp</h2>
        <p className="auto__ajuda">
          Já estão nos botões do site (cada landing abre o canal dela). Pro robô postar neles:
        </p>
        <ol className="wpassos">
          <li>
            O número conectado aqui precisa ser <b>administrador de cada canal</b>.
          </li>
          <li>
            O WhatsApp não mostra a lista de canais pro robô: ele só enxerga um canal depois que passa uma mensagem nele. Então, pelo celular
            desse número, <b>poste em cada canal uma mensagem com o nome do grupo</b> (ex.: <i>casa</i> no ACHOU Casa, <i>perfumes</i> no ACHOU
            Perfumes). Pode apagar depois.
          </li>
          <li>
            Clique em <b>Buscar meus grupos e canais</b>: o painel já liga sozinho cada canal no grupo certo.
          </li>
        </ol>
        <details className="wcanais">
          <summary>Ver os {canaisSite.length} links</summary>
          <ul>
            {canaisSite.map((x) => (
              <li key={x.id}>
                <span>
                  {x.emoji} {x.nome}
                </span>
                <a href={WHATS_NICHO[x.id]} target="_blank" rel="noreferrer">
                  abrir canal ↗
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>

      {ligado && (
        <div className="auto__bloco">
          <h2>Grupos e canais do número conectado</h2>
          <p className="auto__ajuda">O número precisa ser administrador do grupo ou do canal pra postar.</p>
          <button type="button" className="adm__btn adm__btn--ghost" onClick={buscar} disabled={carregando}>
            {carregando ? "Buscando…" : "Buscar meus grupos e canais"}
          </button>
          {erro && <p className="auto__motivo">{erro}</p>}
          {grupos && (
            <p className="auto__ajuda">
              Achei <b>{nCanais}</b> {nCanais === 1 ? "canal" : "canais"} e <b>{grupos.length - nCanais}</b> grupos
              {versao ? ` · Evolution ${versao}` : ""}.
              {nCanais === 0 && " Nenhum canal ainda: poste uma mensagem em cada canal pelo celular do número conectado e busque de novo."}
            </p>
          )}

          {achou.length > 0 && (
            <form action={addVariosWhats} className="wtodos">
              {achou.map((g) => (
                <span key={g.id} hidden>
                  <input type="hidden" name="chat" value={g.id} />
                  <input type="hidden" name="nicho" value={g.nicho} />
                </span>
              ))}
              <p>
                Achei <b>{achou.length}</b> {achou.length === 1 ? "grupo/canal da ACHOU" : "grupos/canais da ACHOU"} ainda sem ligar, cada um já
                com o seu nicho.
              </p>
              <button className="adm__btn">Ligar todos</button>
            </form>
          )}

          {grupos && grupos.length === 0 && <p className="auto__vazio">Nenhum grupo ou canal encontrado nesse número.</p>}
          {grupos && grupos.length > 0 && (
            <>
              <ul className="auto__canais" style={{ marginTop: 10 }}>
                {pagina.map((g) => (
                  <li key={g.id}>
                    <span>
                      {g.canal ? "📢 " : "👥 "}
                      {g.nome}
                      {g.canal && g.ultima && <small className="wja"> · última: “{g.ultima}”</small>}
                      {jaLigados.includes(g.id) && <small className="wja"> · já ligado</small>}
                    </span>
                    <form action={addCanal} className="auto__mover">
                      <input type="hidden" name="chat" value={g.id} />
                      <input type="hidden" name="tipo" value="destino" />
                      <select name="nicho" className="auto__campo" defaultValue={nichoDo(g)} aria-label={`Nicho de ${g.nome}`}>
                        <option value="">Escolha o nicho</option>
                        {NICHOS.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.emoji} {x.nome}
                          </option>
                        ))}
                      </select>
                      <button className="adm__btn">Postar aqui</button>
                    </form>
                  </li>
                ))}
              </ul>
              {paginas > 1 && (
                <nav className="wpag" aria-label="Páginas">
                  <button type="button" className="adm__btn adm__btn--ghost" disabled={pag <= 1} onClick={() => setPag(pag - 1)}>
                    ← Anterior
                  </button>
                  <span>
                    {pag} de {paginas}
                  </span>
                  <button type="button" className="adm__btn adm__btn--ghost" disabled={pag >= paginas} onClick={() => setPag(pag + 1)}>
                    Próxima →
                  </button>
                </nav>
              )}
            </>
          )}

          <details className="wcanais wmanual">
            <summary>Tenho o ID do canal (…@newsletter)</summary>
            <form action={addCanal} className="auto__mover">
              <input type="hidden" name="tipo" value="destino" />
              <input name="chat" className="auto__campo auto__mono" placeholder="120363…@newsletter" pattern=".+@newsletter" required aria-label="ID do canal" />
              <select name="nicho" className="auto__campo" defaultValue="" required aria-label="Nicho do canal">
                <option value="">Escolha o nicho</option>
                {NICHOS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.emoji} {x.nome}
                  </option>
                ))}
              </select>
              <button className="adm__btn">Ligar</button>
            </form>
          </details>
        </div>
      )}
    </>
  );
}

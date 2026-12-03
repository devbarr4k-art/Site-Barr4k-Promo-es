"use client";

import { useState } from "react";
import { addCanal, addVariosWhats } from "./acoes";
import { NICHOS, WHATS_NICHO } from "@/lib/config";

type Grupo = { id: string; nome: string; canal?: boolean };
const POR_PAGINA = 10;

const limpar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

/** "ACHOU Moda Feminina 👗" → modafeminina (pelo nome do grupo do site). */
function nichoPeloNome(nome: string) {
  const n = limpar(nome);
  if (!n.includes("achou")) return "";
  // nomes mais longos primeiro: "Moda Feminina" antes de "Moda"
  const lista = [...NICHOS].sort((a, b) => b.nome.length - a.nome.length);
  return lista.find((x) => n.includes(limpar(x.nome.replace(/^ACHOU\s*/i, ""))))?.id ?? "";
}

// Busca os grupos e canais do WhatsApp do número conectado e deixa ligar como destino.
export function GruposWhats({ ligado, jaLigados }: { ligado: boolean; jaLigados: string[] }) {
  const [grupos, setGrupos] = useState<Grupo[] | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [pag, setPag] = useState(1);

  const buscar = async () => {
    setErro("");
    setCarregando(true);
    try {
      const r = await fetch("/api/automacao/grupos-whats");
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || "Não deu pra buscar.");
      setGrupos(j.grupos as Grupo[]);
      setPag(1);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setCarregando(false);
    }
  };

  const canaisSite = NICHOS.filter((x) => WHATS_NICHO[x.id]);

  // os da ACHOU que ainda não estão ligados, cada um no seu grupo do site
  const achou = (grupos ?? []).map((g) => ({ ...g, nicho: nichoPeloNome(g.nome) })).filter((g) => g.nicho && !jaLigados.includes(g.id));
  const paginas = Math.max(1, Math.ceil((grupos?.length ?? 0) / POR_PAGINA));
  const pagina = (grupos ?? []).slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);

  return (
    <>
      <div className="auto__bloco">
        <h2>Canais da ACHOU no WhatsApp</h2>
        <p className="auto__ajuda">
          Já estão nos botões do site (cada landing abre o canal dela). Pro robô postar neles: o número conectado aqui precisa ser{" "}
          <b>administrador de cada canal</b>; depois clique em <b>Buscar</b> abaixo e em <b>Ligar todos</b>.
        </p>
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
                      {jaLigados.includes(g.id) && <small className="wja"> · já ligado</small>}
                    </span>
                    <form action={addCanal} className="auto__mover">
                      <input type="hidden" name="chat" value={g.id} />
                      <input type="hidden" name="tipo" value="destino" />
                      <select name="nicho" className="auto__campo" defaultValue={nichoPeloNome(g.nome)} aria-label={`Nicho de ${g.nome}`}>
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
        </div>
      )}
    </>
  );
}

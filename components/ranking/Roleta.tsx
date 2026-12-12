"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Entrada } from "@/lib/ranking/justo";
import { decidirGanhador, sortearPremio } from "@/app/admin/ranking/acoes";

// Roleta do painel (mesma ideia do site do Barr4k): o servidor sorteia com o número público do drand
// e a fita de nomes só desacelera até parar no ganhador que veio de lá.

type GiroPainel = {
  id: string;
  premio: 1 | 2 | 3;
  status: "esperando" | "sorteado" | "confirmado" | "descartado";
  ganhador_label: string | null;
  ganhador_id: string | null;
  lista: Entrada[];
  total: number;
};
type Contato = { nome: string; telefone: string; email: string | null };
type Props = {
  sorteioId: string;
  premios: { n: 1 | 2 | 3; nome: string }[];
  giros: GiroPainel[];
  contatos: Record<string, Contato>;
  previa: Entrada[]; // quem está concorrendo agora (pra fita girar enquanto espera o drand)
};

const CARD = 168;
const GAP = 10;
const PASSO = CARD + GAP;
const TAM = 64;
const VENCE = 54;
const GIRO_MS = 6500;

const telBonito = (t: string) => (t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t);
const nome = (label: string | null) => label?.replace(/\s+#\w+$/, "") ?? "—";

/** Fita com nomes repetidos conforme as entradas (quem tem mais entradas aparece mais). */
function fita(lista: Entrada[], vencedor?: string) {
  const bilhetes: string[] = [];
  const total = lista.reduce((t, e) => t + e.weight, 0) || 1;
  for (const e of lista) for (let i = 0; i < Math.max(1, Math.round((e.weight / total) * 200)); i++) bilhetes.push(e.label);
  const itens = Array.from({ length: TAM }, () => bilhetes[Math.floor(Math.random() * bilhetes.length)] ?? "?");
  if (vencedor) itens[VENCE] = vencedor;
  return itens;
}

export function Roleta({ sorteioId, premios, giros, contatos, previa }: Props) {
  const router = useRouter();
  const [rodando, setRodando] = useState<number | null>(null);
  const [fase, setFase] = useState<"" | "esperando" | "girando">("");
  const [itens, setItens] = useState<string[]>([]);
  const [erro, setErro] = useState("");
  const [, start] = useTransition();
  const trilho = useRef<HTMLDivElement>(null);
  const janela = useRef<HTMLDivElement>(null);
  const espera = useRef<number | null>(null);

  const girarDevagar = () => {
    const el = trilho.current;
    if (!el) return;
    let x = 0;
    const tic = () => {
      x = (x + 9) % (PASSO * 20);
      el.style.transform = `translateX(${-x}px)`;
      espera.current = requestAnimationFrame(tic);
    };
    espera.current = requestAnimationFrame(tic);
  };

  const pararNo = (vencedor: string, lista: Entrada[]) =>
    new Promise<void>((pronto) => {
      if (espera.current) cancelAnimationFrame(espera.current);
      setItens(fita(lista, vencedor));
      setFase("girando");
      setTimeout(() => {
        const el = trilho.current;
        const w = janela.current?.clientWidth ?? 600;
        if (!el) return pronto();
        const alvo = VENCE * PASSO + CARD / 2 - w / 2 + (Math.random() - 0.5) * CARD * 0.6;
        const ini = performance.now();
        const quadro = (t0: number) => {
          const t = Math.min(1, (t0 - ini) / GIRO_MS);
          el.style.transform = `translateX(${-alvo * (1 - Math.pow(1 - t, 5))}px)`;
          if (t < 1) requestAnimationFrame(quadro);
        };
        requestAnimationFrame(quadro);
        setTimeout(() => {
          el.style.transform = `translateX(${-alvo}px)`;
          pronto();
        }, GIRO_MS + 100);
      }, 60);
    });

  const sortearUm = async (n: 1 | 2 | 3) => {
    if (rodando) return;
    setErro("");
    setRodando(n);
    setFase("esperando");
    setItens(fita(previa));
    setTimeout(girarDevagar, 30);
    const r = await sortearPremio(sorteioId, n).catch(() => ({ erro: "Sem conexão com o servidor." }) as { erro: string; giro?: undefined });
    if (!r.giro?.ganhador_label) {
      if (espera.current) cancelAnimationFrame(espera.current);
      setErro(r.erro ?? "Não deu pra sortear.");
      setRodando(null);
      setFase("");
      return;
    }
    await pararNo(r.giro.ganhador_label, r.giro.lista);
    setRodando(null);
    setFase("");
    start(() => router.refresh());
  };

  const decidir = async (id: string, status: "confirmado" | "descartado") => {
    if (status === "descartado" && !confirm("Descartar esse ganhador? Ele fica de fora quando esse prêmio for sorteado de novo.")) return;
    const r = await decidirGanhador(id, status);
    if (r.erro) setErro(r.erro);
    start(() => router.refresh());
  };

  return (
    <div className="rka-roleta">
      <div className={`rka-roleta__janela ${fase ? "is-on" : ""}`} ref={janela} aria-hidden={!fase}>
        <div className="rka-roleta__seta" aria-hidden="true" />
        <div className="rka-roleta__trilho" ref={trilho}>
          {(fase ? itens : previa.slice(0, 12).map((e) => e.label)).map((l, i) => (
            <span key={i} className="rka-roleta__card" style={{ width: CARD, marginRight: GAP }}>
              {nome(l)}
            </span>
          ))}
        </div>
        {fase === "esperando" && <p className="rka-roleta__msg">Gravando a lista e esperando o número público do drand…</p>}
      </div>
      {erro && <p className="auto__msg auto__msg--erro">{erro}</p>}

      <ul className="rka-roleta__premios">
        {premios.map(({ n, nome: premio }) => {
          const desteP = giros.filter((g) => g.premio === n);
          const conf = desteP.find((g) => g.status === "confirmado");
          const pend = desteP.find((g) => g.status === "sorteado");
          const desc = desteP.filter((g) => g.status === "descartado" && g.ganhador_label);
          const atual = conf ?? pend;
          const c = atual?.ganhador_id ? contatos[atual.ganhador_id] : undefined;
          const entradas = atual ? (atual.lista.find((e) => e.label === atual.ganhador_label)?.weight ?? 0) : 0;
          return (
            <li key={n} className={`rka-roleta__p ${conf ? "is-ok" : pend ? "is-pend" : ""}`}>
              <div className="rka-roleta__pcab">
                <span className="rka-roleta__n">{n}º</span>
                <div>
                  <b>{premio || "Prêmio surpresa"}</b>
                  <small>{conf ? "✅ Ganhador confirmado" : pend ? "⏳ Sorteado: confirme ou descarte" : "Ainda não sorteado"}</small>
                </div>
              </div>
              {atual && (
                <div className="rka-roleta__ganhou">
                  <p className="rka-roleta__nome">🏆 {c?.nome ?? nome(atual.ganhador_label)}</p>
                  <small>
                    {c && (
                      <>
                        <a href={`https://wa.me/55${c.telefone}`} target="_blank" rel="noopener">
                          {telBonito(c.telefone)}
                        </a>
                        {c.email && ` · ${c.email}`} ·{" "}
                      </>
                    )}
                    {entradas.toLocaleString("pt-BR")} de {atual.total.toLocaleString("pt-BR")} entradas
                  </small>
                </div>
              )}
              {desc.length > 0 && <small className="rka-roleta__desc">Descartados: {desc.map((g) => nome(g.ganhador_label)).join(", ")}</small>}
              <div className="rka-roleta__acoes">
                {pend && (
                  <>
                    <button type="button" className="adm__btn rka-ok" onClick={() => decidir(pend.id, "confirmado")}>
                      Confirmar ganhador
                    </button>
                    <button type="button" className="adm__btn rka-nao" onClick={() => decidir(pend.id, "descartado")}>
                      Descartar e sortear de novo
                    </button>
                  </>
                )}
                {!conf && !pend && (
                  <button type="button" className="adm__btn" onClick={() => sortearUm(n)} disabled={rodando !== null || !previa.length}>
                    {rodando === n ? "Sorteando…" : `🎰 Sortear ${premios.length > 1 ? `o ${n}º prêmio` : "o prêmio"}`}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {!previa.length && <p className="rka-vazio">Ninguém com entrada aprovada ainda: a roleta libera quando tiver participante.</p>}
    </div>
  );
}

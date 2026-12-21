"use client";

import { useEffect, useRef, useState } from "react";
import { TelegramIcon, WhatsIcon } from "./Icons";
import { rastrear, visitante, lerFonte } from "@/lib/rastrear";

// Antes de liberar o grupo, a pessoa deixa nome, e-mail e telefone.
// Quem já se cadastrou neste navegador vai direto (o link fica guardado no localStorage),
// a não ser que o cadastro tenha sido excluído no painel.

type Canal = "telegram" | "whatsapp";
const EVENTO = "achou:entrar";
// { telegram: { url, k }, whatsapp: { url, k } } — k é a chave do cadastro no servidor.
// (v3: os acessos guardados antes disso não tinham a chave e pedem o cadastro mais uma vez)
const GUARDADO = "achou_lead_v3";
type Guardado = Partial<Record<Canal, { url: string; k?: string | null }>>;

function lerGuardado(): Guardado {
  try {
    const o = JSON.parse(localStorage.getItem(GUARDADO) || "{}");
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

function linkGuardado(canal: Canal): string | null {
  const u = lerGuardado()[canal]?.url;
  return typeof u === "string" ? u : null;
}

function guardarLink(canal: Canal, url: string, k: string | null) {
  try {
    const o = lerGuardado();
    o[canal] = { url, k };
    localStorage.setItem(GUARDADO, JSON.stringify(o));
  } catch {}
}

/** Se o cadastro foi excluído no painel, esquece o acesso: o formulário volta a aparecer. */
async function conferirCadastro() {
  const o = lerGuardado();
  let mudou = false;
  for (const c of Object.keys(o) as Canal[]) {
    const k = o[c]?.k;
    if (!k) continue;
    const r = await fetch("/api/lead/existe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k }) })
      .then((x) => x.json())
      .catch(() => ({ existe: true }));
    if (r.existe === false) {
      delete o[c];
      mudou = true;
    }
  }
  if (mudou) {
    try {
      localStorage.setItem(GUARDADO, JSON.stringify(o));
    } catch {}
  }
}

// destino: link do grupo do nicho (landing). Só aceita link de convite do Telegram/WhatsApp.
const destinoOk = (u?: string) => (u && /^https:\/\/(t\.me|whatsapp\.com|chat\.whatsapp\.com)\//.test(u) ? u : null);

/** Já se cadastrou neste navegador (em qualquer grupo ou canal)? */
const jaCadastrado = () => Object.values(lerGuardado()).some((x) => typeof x?.url === "string");

export function abrirCadastro(canal: Canal, origem: string, destino?: string, grupo?: string) {
  const ok = destinoOk(destino);
  // quem já se cadastrou vai direto pro grupo do nicho (o cadastro é um só por pessoa)
  const direto = SEMPRE_PEDIR || !jaCadastrado() ? null : ok ?? linkGuardado(canal);
  if (direto) {
    rastrear("grupo", { c: canal, o: origem });
    window.open(direto, "_blank", "noopener");
    return;
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { canal, origem, destino: ok, grupo } }));
}

/** Quem já se cadastrou vai direto pro grupo; quem não, vê o cadastro */
// O formulário aparece uma vez por pessoa: depois do cadastro, os botões levam direto pro grupo.
// (Se o cadastro for excluído no painel, o formulário volta a aparecer.) true = pede em todo clique.
const SEMPRE_PEDIR = false;

/** Link direto pro grupo (sem passar pelo link guardado): quem nunca se cadastrou vê o formulário antes.
 *  Chame no onClick do <a href={url}>; devolve true se abriu o cadastro (e cancelou o link). */
export function cadastroAntes(e: React.MouseEvent, canal: Canal, origem: string, url: string) {
  rastrear("clique", { c: canal, o: origem });
  if (!SEMPRE_PEDIR && jaCadastrado()) {
    rastrear("grupo", { c: canal, o: origem });
    return false;
  }
  e.preventDefault();
  abrirCadastro(canal, origem, url);
  return true;
}

export function entrar(canal: Canal, origem: string) {
  const url = SEMPRE_PEDIR ? null : linkGuardado(canal);
  rastrear("clique", { c: canal, o: origem });
  if (url) {
    rastrear("grupo", { c: canal, o: origem });
    window.open(url, "_blank", "noopener");
  } else abrirCadastro(canal, origem);
}

/** Link/botão que passa pelo cadastro antes de abrir o grupo */
export function GateLink({
  canal = "telegram",
  origem,
  className,
  style,
  children,
  direto,
}: {
  canal?: Canal;
  origem: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
  /** link do grupo: quem já se cadastrou abre direto; quem nunca, vê o formulário antes */
  direto?: string;
}) {
  if (direto)
    return (
      <a
        href={direto}
        target="_blank"
        rel="noopener"
        className={className}
        style={style}
        onClick={(e) => cadastroAntes(e, canal, origem, direto)}
      >
        {children}
      </a>
    );
  return (
    <a
      href="#entrar"
      className={className}
      style={style}
      onClick={(e) => {
        e.preventDefault();
        entrar(canal, origem);
      }}
    >
      {children}
    </a>
  );
}

const mascara = (v: string) => {
  const d = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

export function LeadModal() {
  const [aberto, setAberto] = useState(false);
  const [canal, setCanal] = useState<Canal>("telegram");
  const [origem, setOrigem] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [ok, setOk] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [destino, setDestino] = useState<string | null>(null);
  const [grupo, setGrupo] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const primeiro = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!SEMPRE_PEDIR) conferirCadastro();
  }, []);

  useEffect(() => {
    const abrir = (e: Event) => {
      const d = (e as CustomEvent).detail as { canal: Canal; origem: string; destino?: string | null; grupo?: string };
      setCanal(d.canal);
      setDestino(d.destino ?? null);
      setGrupo(d.grupo ?? "");
      setOrigem(d.origem);
      setErro("");
      setUrl(null);
      setAberto(true);
    };
    window.addEventListener(EVENTO, abrir);
    return () => window.removeEventListener(EVENTO, abrir);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (aberto && !d.open) {
      d.showModal();
      setTimeout(() => primeiro.current?.focus(), 50);
    }
    if (!aberto && d.open) d.close();
  }, [aberto]);

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const site = (new FormData(e.currentTarget).get("site") as string) || "";
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, telefone: tel, canal, consentimento: ok, origem, site, v: visitante(), fonte: lerFonte(), pagina: location.pathname, grupo }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Não deu pra enviar. Tente de novo.");
      const final = destino ?? j.url;
      // marca o cadastro mesmo quando veio pela landing de um grupo (o link guardado é o geral do canal)
      guardarLink(canal, j.url, typeof j.k === "string" ? j.k : null);
      setUrl(final);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  const nomeCanal = grupo ? `${grupo} no ${canal === "whatsapp" ? "WhatsApp" : "Telegram"}` : canal === "whatsapp" ? "comunidade do WhatsApp" : "grupo do Telegram";


  return (
    <dialog ref={dialog} className="gate" onClose={() => setAberto(false)} onClick={(e) => e.target === dialog.current && setAberto(false)}>
      <div className="gate__box">
        <button type="button" className="gate__x" aria-label="Fechar" onClick={() => setAberto(false)}>
          ×
        </button>

        {url ? (
          <div className="gate__done">
            <span className="gate__selo">Acesso liberado</span>
            <h2>Tudo certo!</h2>
            <p>Seu acesso {grupo ? "ao" : canal === "whatsapp" ? "à" : "ao"} {nomeCanal} está liberado.</p>
            <a className="gate__go" href={url} target="_blank" rel="noopener" onClick={() => rastrear("grupo", { c: canal, o: origem })}>
              {canal === "whatsapp" ? <WhatsIcon size={18} /> : <TelegramIcon size={18} />}
              Abrir {canal === "whatsapp" ? "o WhatsApp" : "o Telegram"}
            </a>

            {/* os outros grupos da ACHOU: cada um leva pra landing dele */}
            <OutrosGrupos atual={grupo} />
          </div>
        ) : (
          <form onSubmit={enviar} noValidate data-clarity-mask="true">
            <span className="gate__selo">Acesso gratuito</span>
            <h2>Entre para a ACHOU!</h2>
            <p className="gate__lema">As melhores ofertas, direto no seu celular.</p>
            <p>Cadastre-se gratuitamente e desbloqueie {grupo ? "o" : canal === "whatsapp" ? "a nossa" : "o nosso"} {nomeCanal}.</p>

            <label className="gate__field">
              <span>Nome</span>
              <input
                ref={primeiro}
                type="text"
                autoComplete="name"
                placeholder="Seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </label>
            <label className="gate__field">
              <span>E-mail</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="gate__field">
              <span>WhatsApp</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="(11) 99999-9999"
                value={tel}
                onChange={(e) => setTel(mascara(e.target.value))}
                required
              />
            </label>
            {/* isca para robôs: invisível para pessoas */}
            <input className="gate__hp" type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <label className="gate__check">
              <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
              <span>
                Aceito receber ofertas da ACHOU e concordo com os{" "}
                <a href="/termos" target="_blank">Termos de Uso</a> e a{" "}
                <a href="/privacidade" target="_blank">Política de Privacidade</a>.
              </span>
            </label>

            {erro && <p className="gate__erro" role="alert">{erro}</p>}

            <button className="gate__go gate__go--grande" type="submit" disabled={enviando}>
              {enviando ? "Liberando…" : "Liberar meu acesso gratuito →"}
            </button>
            <p className="gate__nota">Seus dados ficam protegidos. Você pode parar de receber as ofertas quando quiser.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}

type GrupoSite = { id: string; nome: string; cor: string; emoji: string; img: string | null; w: number; h: number };
const POR_PAGINA_GRUPOS = 6;
let gruposMemo: GrupoSite[] | null = null;

/** "Faça parte de outros grupos da ACHOU!": os outros grupos, cada um levando pra landing dele. */
function OutrosGrupos({ atual }: { atual: string }) {
  const [lista, setLista] = useState<GrupoSite[] | null>(gruposMemo);
  const [pagina, setPagina] = useState(0);
  useEffect(() => {
    if (gruposMemo) return;
    fetch("/api/grupos")
      .then((r) => (r.ok ? r.json() : []))
      .then((g: GrupoSite[]) => {
        gruposMemo = Array.isArray(g) ? g : [];
        setLista(gruposMemo);
      })
      .catch(() => setLista([]));
  }, []);
  const outros = (lista ?? []).filter((g) => g.nome.toLowerCase() !== atual.toLowerCase());
  if (lista && !outros.length) return null;
  const paginas = Math.max(1, Math.ceil(outros.length / POR_PAGINA_GRUPOS));
  const p = Math.min(pagina, paginas - 1);
  const daPagina = outros.slice(p * POR_PAGINA_GRUPOS, (p + 1) * POR_PAGINA_GRUPOS);
  return (
    <div className="gate__extra">
      <h3>Faça parte de outros grupos da ACHOU!</h3>
      <p>Quais outros grupos da ACHOU combinam com você?</p>
      {!lista ? (
        <p className="gate__carregando">Carregando os grupos…</p>
      ) : (
        <>
          <div className="gate__grupos">
            {daPagina.map((g) => (
              <a key={g.id} href={`/grupos/${g.id}`} className="gate__grupo" style={{ "--cor": g.cor } as React.CSSProperties} onClick={() => rastrear("clique", { c: "telegram", o: `popup-outros:${g.id}` })}>
                {g.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.img} alt="" width={36} height={36} loading="lazy" />
                ) : (
                  <i aria-hidden="true">{g.emoji}</i>
                )}
                <span>{g.nome.replace(/^ACHOU\s*/i, "")}</span>
                <b aria-hidden="true">→</b>
              </a>
            ))}
          </div>
          {paginas > 1 && (
            <div className="gate__pag">
              <button type="button" onClick={() => setPagina(p - 1)} disabled={p === 0} aria-label="Grupos anteriores">
                ‹
              </button>
              <span>
                {p + 1} de {paginas}
              </span>
              <button type="button" onClick={() => setPagina(p + 1)} disabled={p >= paginas - 1} aria-label="Mais grupos">
                ›
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

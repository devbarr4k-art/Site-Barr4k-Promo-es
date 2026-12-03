"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { CardDepoimento } from "@/components/Depoimentos";
import { Bolt } from "@/components/Logo";
import { NICHOS_LANDING, brl, perfilDoNicho, type Nicho } from "@/lib/config";
import { aplicarLanding, organizar, type CatEdit, type ConfigLandings, type DestaqueEdit, type IconeEdit, type LandingEdit, type PostEdit, type ProvaEdit } from "@/lib/landing-edit";
import { postsDoNicho, CHAMADAS_PADRAO, FECHAMENTOS_PADRAO } from "@/components/PostsNicho";
import { PostTelegram } from "@/components/PostTelegram";
import { Leque } from "@/components/Leque";
import { TituloCor } from "@/components/TituloCor";
import { definirOculta, enviarFoto, restaurarLanding, salvarLanding, salvarOrdem } from "./acoes";

const NOMES_POST = ["Post da frente", "Post de trás", "Post da direita"];

type Form = { icone?: IconeEdit; frase: string; final: string; posts: PostEdit[]; cats: CatEdit[]; destaque: DestaqueEdit; provas: ProvaEdit[] };
type Secao = "titulos" | "topicos" | "card" | "leque" | "provas";
const POR_PAGINA_PROVAS = 6;

// O formulário parte do que está no ar: edição salva, senão o padrão do lib/config.ts.
function formDe(n: Nicho, e?: LandingEdit): Form {
  const h = n.hero!;
  const d0 = h.destaque ?? h.vitrine[0];
  const d = e?.destaque;
  return {
    icone: e?.icone ?? { img: n.img ?? "", w: n.w ?? 512, h: n.h ?? 512 },
    frase: e?.frase ?? h.frase,
    final: e?.final ?? h.final ?? "",
    posts: h.vitrine.slice(0, 3).map((x, i) => {
      const p = e?.posts?.[i];
      return {
        nome: p?.nome ?? x.nome,
        img: p?.img ?? x.img ?? "",
        w: p?.w ?? x.w ?? 512,
        h: p?.h ?? x.h ?? 512,
        de: p?.de ?? x.de,
        por: p?.por ?? x.por,
        chamada: p?.chamada || `${x.ico} ${CHAMADAS_PADRAO[i]}`,
        fechamento: p?.fechamento || FECHAMENTOS_PADRAO[i],
      };
    }),
    cats: h.cats.slice(0, 4).map((c, i) => {
      const x = e?.cats?.[i];
      return { nome: x?.nome ?? c.nome, ex: x?.ex ?? c.ex, img: x?.img ?? c.img ?? "", w: x?.w ?? c.w ?? 512, h: x?.h ?? c.h ?? 512 };
    }),
    destaque: {
      nome: d?.nome ?? d0.nome,
      img: d?.img ?? d0.img ?? "",
      w: d?.w ?? d0.w ?? 512,
      h: d?.h ?? d0.h ?? 512,
      de: d?.de ?? d0.de,
      por: d?.por ?? d0.por,
    },
    provas: (e?.provas?.length ? e.provas : h.provas ?? []).map((x) => ({
      nome: x.nome,
      cidade: x.cidade ?? "",
      produto: x.produto,
      texto: x.texto,
      avatar: x.avatar ?? "",
      foto: x.foto ?? "",
      foco: x.foco ?? "",
      economia: x.economia ?? 0,
    })),
  };
}

// rascunho no navegador: se o salvar falhar (site atualizado, internet caiu), nada do que foi digitado se perde
const RASCUNHO = (id: string) => `lped_rascunho_${id}`;
function lerRascunho(id: string): Form | null {
  try {
    const o = JSON.parse(localStorage.getItem(RASCUNHO(id)) || "null");
    return o && typeof o === "object" && Array.isArray(o.provas) ? (o as Form) : null;
  } catch {
    return null;
  }
}
function gravarRascunho(id: string, f: Form | null) {
  try {
    if (f) localStorage.setItem(RASCUNHO(id), JSON.stringify(f));
    else localStorage.removeItem(RASCUNHO(id));
  } catch {}
}

// fotos subindo agora: o "Salvar" espera, senão a landing salva sem a foto nova e pede pra salvar de novo
const SUBIDA = "lped:subida";
const avisarSubida = (d: number) => window.dispatchEvent(new CustomEvent(SUBIDA, { detail: d }));

/** Reduz a foto no navegador (lado maior 900px, webp) antes de subir: envio rápido e leve. */
async function reduzir(f: File): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(f);
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k);
  const h = Math.round(bmp.height * k);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.88));
  if (!blob) throw new Error("Não deu pra ler essa imagem.");
  return { blob, w, h };
}

/** Avatar redondo da avaliação: troca (sobe pro Storage) ou tira (volta pras iniciais). */
function Avatar({ nicho, src, nome, onFoto, onErro }: { nicho: string; src: string; nome: string; onFoto: (url: string) => void; onErro: (m: string) => void }) {
  const [subindo, setSubindo] = useState(false);
  const [recortando, setRecortando] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const iniciais = (nome || "?").split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");
  const subir = async (f?: File | null) => {
    if (!f) return;
    setSubindo(true);
    avisarSubida(1);
    try {
      const r0 = await reduzir(f);
      const fd = new FormData();
      fd.set("nicho", nicho);
      fd.set("foto", new File([r0.blob], "avatar.webp", { type: "image/webp" }));
      const r = await enviarFoto(fd);
      if (!r.ok) throw new Error(r.erro);
      onFoto(r.url);
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Não deu pra enviar o avatar.");
    } finally {
      setSubindo(false);
      avisarSubida(-1);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div
      className="lped__avatar"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        subir(e.dataTransfer.files?.[0]);
      }}
    >
      <span className="lped__avatar-img">{src ? <Image src={src} alt="" width={104} height={104} sizes="52px" /> : <i>{iniciais}</i>}</span>
      <span className="lped__avatar-txt">
        <b>Avatar</b>
        <small>{src ? "Foto redonda ao lado do nome" : "Sem foto: mostra as iniciais"}</small>
      </span>
      <button type="button" onClick={() => input.current?.click()} disabled={subindo}>
        {subindo ? "Enviando…" : src ? "Trocar" : "Pôr foto"}
      </button>
      {src && (
        <button type="button" onClick={() => setRecortando(true)} disabled={subindo}>
          ✂ Recortar
        </button>
      )}
      {src && (
        <button type="button" className="is-fora" onClick={() => onFoto("")} disabled={subindo}>
          Tirar
        </button>
      )}
      {recortando && src && <Recorte nicho={nicho} src={src} aspectoAtual={1} formatoInicial="quadrado" onPronto={(url) => onFoto(url)} onFechar={() => setRecortando(false)} onErro={onErro} />}
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => subir(e.target.files?.[0])} />
    </div>
  );
}

const quando = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
const off = (de: number, por: number) => (de > 0 && por > 0 && por < de ? Math.round((1 - por / de) * 100) : null);
const soNumero = (v: string) => Number(v.replace(/\D/g, "")) || 0;

/** Caixa de foto: arrasta ou clica, reduz e sobe pro Storage. */
function Foto({ nicho, src, w, h, alto = 200, onFoto, onErro, recortarAoSubir, formatoRecorte }: { nicho: string; src: string; w: number; h: number; alto?: number; onFoto: (url: string, w: number, h: number) => void; onErro: (m: string) => void; recortarAoSubir?: boolean; formatoRecorte?: Formato }) {
  const [subindo, setSubindo] = useState(false);
  const [recortando, setRecortando] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const subir = async (f?: File | null) => {
    if (!f) return;
    setSubindo(true);
    avisarSubida(1);
    try {
      const r0 = await reduzir(f);
      const fd = new FormData();
      fd.set("nicho", nicho);
      fd.set("foto", new File([r0.blob], "foto.webp", { type: "image/webp" }));
      const r = await enviarFoto(fd);
      if (!r.ok) throw new Error(r.erro);
      onFoto(r.url, r0.w, r0.h);
      if (recortarAoSubir) setRecortando(true);
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Não deu pra enviar a foto.");
    } finally {
      setSubindo(false);
      avisarSubida(-1);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div
      className={`lped__foto${subindo ? " is-subindo" : ""}`}
      style={{ height: alto }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        subir(e.dataTransfer.files?.[0]);
      }}
    >
      {src && <Image src={src} alt="" width={w} height={h} sizes="320px" style={{ maxHeight: alto - 40 }} />}
      <button type="button" className="lped__trocar" onClick={() => input.current?.click()} disabled={subindo}>
        {subindo ? "Enviando…" : "Trocar imagem"}
      </button>
      {src && !subindo && (
        <button type="button" className="lped__trocar lped__trocar--recorte" onClick={() => setRecortando(true)} title="Recortar / aumentar">
          ✂ <span>Recortar</span>
        </button>
      )}
      {recortando && src && (
        <Recorte nicho={nicho} src={src} aspectoAtual={w && h ? w / h : 1} formatoInicial={formatoRecorte} onPronto={onFoto} onFechar={() => setRecortando(false)} onErro={onErro} />
      )}
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => subir(e.target.files?.[0])} />
    </div>
  );
}

/**
 * Recorte de qualquer foto do painel (ícone, tópicos, card, posts, avaliações, avatar), numa janela por cima.
 * Aumenta (zoom), arrasta pra posicionar, escolhe o formato e apara a sobra em volta.
 * Sai um WebP (fundo transparente preservado) com o lado maior de até 900 px.
 */
const CAIXA = 300; // lado maior da prévia, em px
const LADO_SAIDA = 900;

type Formato = "atual" | "quadrado" | "deitado" | "em-pe" | "justo";
const FORMATOS: { id: Formato; nome: string }[] = [
  { id: "atual", nome: "Como está" },
  { id: "quadrado", nome: "Quadrado" },
  { id: "deitado", nome: "Deitado" },
  { id: "em-pe", nome: "Em pé" },
  { id: "justo", nome: "Justo no objeto" },
];

async function carregarBitmap(src: string) {
  const r = await fetch(src, { cache: "no-store" });
  if (!r.ok) throw new Error("Não deu pra abrir a imagem atual.");
  return createImageBitmap(await r.blob());
}

/** Caixa do que é desenho (ignora transparente e branco quase puro), em pixels da imagem. */
function caixaDoDesenho(bmp: ImageBitmap) {
  const k = Math.min(1, 400 / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k));
  const h = Math.max(1, Math.round(bmp.height * k));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const fundo = d[i + 3] < 16 || (d[i] > 242 && d[i + 1] > 242 && d[i + 2] > 242);
      if (fundo) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  if (x1 < 0) return null;
  return { x: x0 / k, y: y0 / k, w: (x1 - x0 + 1) / k, h: (y1 - y0 + 1) / k };
}

function Recorte({ nicho, src, aspectoAtual, formatoInicial = "atual", onPronto, onFechar, onErro }: { nicho: string; src: string; aspectoAtual: number; formatoInicial?: Formato; onPronto: (url: string, w: number, h: number) => void; onFechar: () => void; onErro: (m: string) => void }) {
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [formato, setFormato] = useState<Formato>(formatoInicial);
  const [justo, setJusto] = useState(1); // proporção do objeto (formato "justo")
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [salvando, setSalvando] = useState(false);
  const arrasto = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);

  const aspecto = Math.min(4, Math.max(0.25, { atual: aspectoAtual || 1, quadrado: 1, deitado: 16 / 9, "em-pe": 4 / 5, justo }[formato]));
  const vw = aspecto >= 1 ? CAIXA : CAIXA * aspecto;
  const vh = aspecto >= 1 ? CAIXA / aspecto : CAIXA;
  const base = bmp ? Math.min(vw / bmp.width, vh / bmp.height) : 1;
  const escala = base * zoom;

  const desenhar = (ctx: CanvasRenderingContext2D, f: number) => {
    if (!bmp) return;
    const w = bmp.width * escala;
    const h = bmp.height * escala;
    ctx.clearRect(0, 0, vw * f, vh * f);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, (vw / 2 + pos.x - w / 2) * f, (vh / 2 + pos.y - h / 2) * f, w * f, h * f);
  };
  useEffect(() => {
    const c = tela.current;
    if (!c || !bmp) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(vw * dpr);
    c.height = Math.round(vh * dpr);
    desenhar(c.getContext("2d")!, dpr);
  });

  // encaixa o objeto (sem a sobra em volta) no quadro, com uma folguinha
  const aparar = (fmt: Formato = formato) => bmp && encaixar(bmp, fmt);
  function encaixar(bmp: ImageBitmap, fmt: Formato) {
    const cx = caixaDoDesenho(bmp);
    if (!cx) return onErro("A imagem parece vazia.");
    const a = Math.min(4, Math.max(0.25, { atual: aspectoAtual || 1, quadrado: 1, deitado: 16 / 9, "em-pe": 4 / 5, justo: cx.w / cx.h }[fmt]));
    const w = a >= 1 ? CAIXA : CAIXA * a;
    const h = a >= 1 ? CAIXA / a : CAIXA;
    const folga = fmt === "justo" ? 0.98 : 0.92;
    const s = Math.min((w * folga) / cx.w, (h * folga) / cx.h);
    const b0 = Math.min(w / bmp.width, h / bmp.height);
    setZoom(s / b0);
    setPos({ x: (bmp.width / 2 - (cx.x + cx.w / 2)) * s, y: (bmp.height / 2 - (cx.y + cx.h / 2)) * s });
  }

  const trocarFormato = (f: Formato) => {
    setFormato(f);
    if (f === "justo") aparar("justo");
    else {
      setZoom(1);
      setPos({ x: 0, y: 0 });
    }
  };

  useEffect(() => {
    dialogo.current?.showModal();
    let vivo = true;
    carregarBitmap(src)
      .then((b) => {
        if (!vivo) return;
        setBmp(b);
        const cx = caixaDoDesenho(b);
        if (cx) setJusto(cx.w / cx.h);
        if (formatoInicial === "justo") encaixar(b, "justo");
      })
      .catch((e) => {
        onErro(e instanceof Error ? e.message : "Não deu pra abrir a imagem.");
        onFechar();
      });
    return () => {
      vivo = false;
    };
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  const mexerZoom = (z: number) => {
    const k = z / zoom;
    setPos((p) => ({ x: p.x * k, y: p.y * k }));
    setZoom(z);
  };

  const salvar = async () => {
    if (!bmp) return;
    setSalvando(true);
    avisarSubida(1);
    try {
      const f = LADO_SAIDA / CAIXA;
      const c = document.createElement("canvas");
      c.width = Math.round(vw * f);
      c.height = Math.round(vh * f);
      desenhar(c.getContext("2d")!, f);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.9));
      if (!blob) throw new Error("Não deu pra gerar a imagem.");
      const fd = new FormData();
      fd.set("nicho", nicho);
      fd.set("foto", new File([blob], "recorte.webp", { type: "image/webp" }));
      const r = await enviarFoto(fd);
      if (!r.ok) throw new Error(r.erro);
      onPronto(r.url, c.width, c.height);
      onFechar();
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Não deu pra salvar o recorte.");
    } finally {
      setSalvando(false);
      avisarSubida(-1);
    }
  };

  const zoomMax = 8;
  return createPortal(
    <dialog ref={dialogo} className="lped__recorte" onClose={onFechar} onClick={(e) => e.target === dialogo.current && !salvando && onFechar()}>
      <div className="lped__recorte-box">
        <h3>Recortar imagem</h3>
        <div className="lped__recorte-fmt" role="group" aria-label="Formato">
          {FORMATOS.map((f) => (
            <button key={f.id} type="button" className={formato === f.id ? "is-on" : ""} aria-pressed={formato === f.id} onClick={() => trocarFormato(f.id)} disabled={!bmp}>
              {f.nome}
            </button>
          ))}
        </div>
        <div className="lped__recorte-palco">
          <div
            className="lped__recorte-area"
            style={{ width: vw, height: vh }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              arrasto.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y };
            }}
            onPointerMove={(e) => {
              const a = arrasto.current;
              // no celular a prévia encolhe: converte o movimento pra escala da prévia
              const f = vw / ((e.currentTarget as HTMLElement).clientWidth || vw);
              if (a) setPos({ x: a.x + (e.clientX - a.px) * f, y: a.y + (e.clientY - a.py) * f });
            }}
            onPointerUp={() => (arrasto.current = null)}
            onPointerCancel={() => (arrasto.current = null)}
            onWheel={(e) => mexerZoom(Math.min(zoomMax, Math.max(0.3, zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))))}
          >
            {bmp ? <canvas ref={tela} style={{ width: "100%", height: "100%" }} aria-label="Prévia do recorte (arraste pra posicionar)" /> : <span>Abrindo a imagem…</span>}
          </div>
        </div>
        <label className="lped__recorte-zoom">
          <span>Tamanho</span>
          <input type="range" min={0.3} max={zoomMax} step={0.01} value={zoom} onChange={(e) => mexerZoom(Number(e.target.value))} disabled={!bmp} />
        </label>
        <p className="lped__recorte-dica">Arraste a imagem pra posicionar. A rodinha do mouse também aumenta. “Aparar bordas” encaixa o objeto no quadro.</p>
        <div className="lped__recorte-bts">
          <button type="button" className="adm__btn adm__btn--ghost" onClick={() => aparar()} disabled={!bmp}>
            ✂ Aparar bordas
          </button>
          <button
            type="button"
            className="adm__btn adm__btn--ghost"
            onClick={() => {
              setZoom(1);
              setPos({ x: 0, y: 0 });
            }}
            disabled={!bmp}
          >
            Desfazer
          </button>
          <span className="lped__recorte-esp" />
          <button type="button" className="adm__btn adm__btn--ghost" onClick={onFechar} disabled={salvando}>
            Cancelar
          </button>
          <button type="button" className="adm__btn" onClick={salvar} disabled={!bmp || salvando}>
            {salvando ? "Salvando…" : "Usar este recorte"}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

function Campo({ rotulo, valor, max, onChange, todo, extra, numero }: { rotulo: string; valor: string | number; max?: number; onChange: (v: string) => void; todo?: boolean; extra?: React.ReactNode; numero?: boolean }) {
  return (
    <label className={`lped__campo${todo ? " lped__campo--todo" : ""}`}>
      <span>
        {rotulo} {extra}
      </span>
      <input value={valor || (numero ? "" : valor)} maxLength={max} inputMode={numero ? "numeric" : undefined} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** Título com ferramentas: colorir a parte selecionada, quebrar linha e limpar. */
function CampoTitulo({ rotulo, valor, onChange, extra }: { rotulo: string; valor: string; onChange: (v: string) => void; extra?: React.ReactNode }) {
  const ref = useRef<HTMLInputElement>(null);
  const aplicar = (fn: (v: string, a: number, b: number) => [string, number]) => {
    const el = ref.current;
    if (!el) return;
    const a = el.selectionStart ?? valor.length;
    const b = el.selectionEnd ?? a;
    const [novo, cursor] = fn(valor, a, b);
    onChange(novo.slice(0, 80));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };
  const colorir = () =>
    aplicar((v, a, b) => {
      if (a === b) return [v, a];
      // tira marcação antiga de dentro da seleção e pinta só o que foi escolhido
      const meio = v.slice(a, b).replace(/\*/g, "").trim();
      const antes = v.slice(0, a).replace(/\*/g, "");
      const depois = v.slice(b).replace(/\*/g, "");
      return [`${antes}*${meio}*${depois}`, antes.length + meio.length + 2];
    });
  const quebrar = () => aplicar((v, a) => [`${v.slice(0, a).trimEnd()}|${v.slice(a).trimStart()}`, v.slice(0, a).trimEnd().length + 1]);
  const limpar = () => aplicar((v) => [v.replace(/\*/g, "").replace(/\s*\|\s*/g, " ").replace(/\s+/g, " "), 0]);
  return (
    <div className="lped__campo lped__campo--todo">
      <span>
        {rotulo} {extra}
      </span>
      <input ref={ref} value={valor} maxLength={80} onChange={(e) => onChange(e.target.value)} />
      <div className="lped__ferr">
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={colorir}>
          <i className="lped__ferr-cor" /> Colorir seleção
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={quebrar}>
          ↵ Quebrar linha aqui
        </button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={limpar}>
          Limpar marcação
        </button>
        <small>Selecione as palavras no campo e clique em “Colorir seleção”.</small>
      </div>
    </div>
  );
}

function Bloco({ titulo, dica, children, aberto = true, ativo, onAtivar }: { titulo: string; dica?: string; children: React.ReactNode; aberto?: boolean; ativo?: boolean; onAtivar?: () => void }) {
  return (
    <details
      className={`lped__card${ativo ? " is-ativo" : ""}`}
      open={aberto}
      onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && onAtivar?.()}
      onFocusCapture={onAtivar}
      onPointerDown={onAtivar}
    >
      <summary>
        <b>{titulo}</b>
        {dica && <small>{dica}</small>}
      </summary>
      <div className="lped__corpo">{children}</div>
    </details>
  );
}

export function Editor({ inicial, cfg: cfgInicial }: { inicial: string; cfg: ConfigLandings }) {
  const [cfg, setCfg] = useState(cfgInicial);
  const salvos = cfg.landings;
  const [id, setId] = useState(inicial);
  const nicho = NICHOS_LANDING.find((x) => x.id === id)!;
  const [form, setForm] = useState(() => formDe(nicho, salvos[id]));
  const [aba, setAba] = useState(0);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; t: string } | null>(null);
  const [salvando, comecar] = useTransition();
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [secao, setSecao] = useState<Secao>("leque");
  const [prova, setProva] = useState(0);
  const [pagProvas, setPagProvas] = useState(0);
  const [subindo, setSubindo] = useState(0);
  useEffect(() => {
    const f = (e: Event) => setSubindo((n) => Math.max(0, n + ((e as CustomEvent).detail as number)));
    window.addEventListener(SUBIDA, f);
    return () => window.removeEventListener(SUBIDA, f);
  }, []);

  const lista = useMemo(() => organizar(NICHOS_LANDING, cfg, true), [cfg]);
  const original = useMemo(() => JSON.stringify(formDe(nicho, salvos[id])), [nicho, salvos, id]);
  const mudou = JSON.stringify(form) !== original;

  // ao abrir a landing, recupera o que ficou sem salvar
  useEffect(() => {
    const r = lerRascunho(id);
    if (r && JSON.stringify(r) !== original) {
      setForm(r);
      setMsg({ tipo: "ok", t: "Recuperei as alterações que não tinham sido salvas. Confira e clique em Salvar." });
    }
    // só ao abrir a landing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  // guarda o que não foi salvo (depois do efeito acima, que recupera ao abrir)
  useEffect(() => {
    gravarRascunho(id, mudou ? form : null);
  }, [id, form, mudou]);
  const erro = (t: string) => setMsg({ tipo: "erro", t });

  const trocarNicho = (novo: string) => {
    if (novo === id) return;
    if (mudou && !confirm("Tem alteração sem salvar nessa landing. Trocar mesmo assim?")) return;
    const n = NICHOS_LANDING.find((x) => x.id === novo)!;
    setId(novo);
    setForm(formDe(n, salvos[novo]));
    setAba(0);
    setProva(0);
    setPagProvas(0);
    setMsg(null);
    const u = new URL(location.href);
    u.searchParams.set("n", novo);
    history.replaceState(null, "", u);
  };

  const post = form.posts[aba];
  const mudarPost = (campo: keyof PostEdit, valor: string | number, i = aba) =>
    setForm((f) => ({ ...f, posts: f.posts.map((p, k) => (k === i ? { ...p, [campo]: valor } : p)) }));
  const mudarCat = (i: number, campos: Partial<CatEdit>) => setForm((f) => ({ ...f, cats: f.cats.map((c, k) => (k === i ? { ...c, ...campos } : c)) }));
  const mudarDestaque = (campos: Partial<DestaqueEdit>) => setForm((f) => ({ ...f, destaque: { ...f.destaque, ...campos } }));
  const mudarProva = (i: number, campos: Partial<ProvaEdit>) => setForm((f) => ({ ...f, provas: f.provas.map((p, k) => (k === i ? { ...p, ...campos } : p)) }));
  const novaProva = () => {
    setForm((f) => ({ ...f, provas: [...f.provas, { nome: "", cidade: "", produto: "", texto: "", avatar: "", foto: "", foco: "", economia: 0 }] }));
    setProva(form.provas.length);
    setPagProvas(Math.floor(form.provas.length / POR_PAGINA_PROVAS));
  };
  const apagarProva = (i: number) => {
    if (!confirm(`Apagar a avaliação de ${form.provas[i].nome || "sem nome"}? Só some do site depois de salvar.`)) return;
    setForm((f) => ({ ...f, provas: f.provas.filter((_, k) => k !== i) }));
    setProva((p) => Math.max(0, p >= i ? p - 1 : p));
  };
  const moverProva = (i: number, passo: number) => {
    const j = i + passo;
    if (j < 0 || j >= form.provas.length) return;
    setForm((f) => {
      const l = [...f.provas];
      [l[i], l[j]] = [l[j], l[i]];
      return { ...f, provas: l };
    });
    setProva(j);
    setPagProvas(Math.floor(j / POR_PAGINA_PROVAS));
  };

  const salvar = () =>
    comecar(async () => {
      setMsg(null);
      let r: Awaited<ReturnType<typeof salvarLanding>>;
      try {
        r = await salvarLanding(id, form, salvos[id]?.em ?? null);
      } catch {
        // o site ganhou versão nova enquanto o painel estava aberto: o botão antigo não acha mais o servidor
        return erro("O painel foi atualizado enquanto você editava. Suas alterações estão guardadas: recarregue a página (F5) e clique em Salvar de novo.");
      }
      if (!r.ok) return erro(r.erro);
      gravarRascunho(id, null);
      setCfg((c) => ({ ...c, landings: { ...c.landings, [id]: { ...form, oculta: c.landings[id]?.oculta, em: r.em } } }));
      setMsg({ tipo: "ok", t: "Salvo! A landing já está atualizada no site." });
    });

  const restaurar = () => {
    if (!confirm(`Voltar a landing do ${nicho.nome} pro texto e fotos originais?`)) return;
    comecar(async () => {
      const r = await restaurarLanding(id);
      if (!r.ok) return erro(r.erro);
      setCfg((c) => {
        const l = { ...c.landings };
        if (l[id]?.oculta) l[id] = { oculta: true };
        else delete l[id];
        return { ...c, landings: l };
      });
      setForm(formDe(nicho));
      setMsg({ tipo: "ok", t: "Pronto, a landing voltou pro padrão." });
    });
  };

  const alternarOculta = (alvo: Nicho) => {
    const oculta = !cfg.landings[alvo.id]?.oculta;
    if (oculta && !confirm(`Ocultar o ${alvo.nome}? Ele some da home, do /grupos e a página dele sai do ar até você mostrar de novo.`)) return;
    const antes = cfg;
    setCfg((c) => ({ ...c, landings: { ...c.landings, [alvo.id]: { ...c.landings[alvo.id], oculta } } }));
    comecar(async () => {
      const r = await definirOculta(alvo.id, oculta);
      if (!r.ok) {
        setCfg(antes);
        return erro(r.erro);
      }
      setMsg({ tipo: "ok", t: oculta ? `${alvo.nome} oculto no site.` : `${alvo.nome} voltou pro site.` });
    });
  };

  const mover = (de: string, para: string) => {
    if (de === para) return;
    const ids = lista.map((x) => x.id);
    ids.splice(ids.indexOf(de), 1);
    ids.splice(ids.indexOf(para), 0, de);
    const antes = cfg;
    setCfg((c) => ({ ...c, ordem: ids }));
    comecar(async () => {
      const r = await salvarOrdem(ids);
      if (!r.ok) {
        setCfg(antes);
        return erro(r.erro);
      }
      setMsg({ tipo: "ok", t: "Ordem dos grupos salva." });
    });
  };
  const subirDescer = (alvo: string, passo: number) => {
    const i = lista.findIndex((x) => x.id === alvo);
    const j = i + passo;
    if (j < 0 || j >= lista.length) return;
    mover(alvo, lista[j].id);
  };

  // a prévia usa exatamente o mesmo leque e o mesmo título da landing
  const previa = useMemo(() => {
    const n = aplicarLanding(nicho, form);
    return { n, posts: postsDoNicho(n) };
  }, [nicho, form]);

  const descPost = post ? off(post.de, post.por) : null;
  const descDest = off(form.destaque.de, form.destaque.por);
  const oculta = !!salvos[id]?.oculta;

  return (
    <div className="lped">
      {/* grupos: ordem (arrastar ou setas) e olho pra ocultar */}
      <aside className="lped__lista" aria-label="Landings">
        <p className="lped__rot">
          Grupos · {lista.length} <small>arraste pra ordenar</small>
        </p>
        {lista.map((n, i) => {
          const esc = !!cfg.landings[n.id]?.oculta;
          return (
            <div
              key={n.id}
              className={`lped__item${n.id === id ? " is-atual" : ""}${esc ? " is-oculta" : ""}${arrastando === n.id ? " is-arrastando" : ""}`}
              style={{ "--cor": n.cor } as React.CSSProperties}
              draggable
              onDragStart={(e) => {
                setArrastando(n.id);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragEnd={() => setArrastando(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (arrastando) mover(arrastando, n.id);
                setArrastando(null);
              }}
            >
              <span className="lped__alca" aria-hidden="true">
                ⋮⋮
              </span>
              <button type="button" className="lped__nome" onClick={() => trocarNicho(n.id)} aria-current={n.id === id ? "true" : undefined}>
                <Image src={perfilDoNicho(n)} alt="" width={64} height={64} />
                <span>{n.nome.replace("ACHOU ", "")}</span>
                {esc ? <i className="lped__tag lped__tag--off">oculta</i> : cfg.landings[n.id]?.em ? <i className="lped__tag" title="Editada" /> : null}
              </button>
              <span className="lped__setas">
                <button type="button" aria-label={`Subir ${n.nome}`} disabled={i === 0 || salvando} onClick={() => subirDescer(n.id, -1)}>
                  ↑
                </button>
                <button type="button" aria-label={`Descer ${n.nome}`} disabled={i === lista.length - 1 || salvando} onClick={() => subirDescer(n.id, 1)}>
                  ↓
                </button>
              </span>
              <button
                type="button"
                className={`lped__olho${esc ? " is-off" : ""}`}
                aria-label={esc ? `Mostrar ${n.nome} no site` : `Ocultar ${n.nome} do site`}
                title={esc ? "Oculta: clique pra mostrar no site" : "Visível: clique pra ocultar do site"}
                onClick={() => alternarOculta(n)}
                disabled={salvando}
              >
                {esc ? (
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M3 3l18 18M10.6 5.1A9.9 9.9 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.6 6.6C4.4 8 2.9 10.1 2 12c1 2.5 5 7 10 7 1.9 0 3.6-.6 5-1.5M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          );
        })}
      </aside>

      {/* formulário */}
      <section className="lped__form" style={{ "--cor": nicho.cor } as React.CSSProperties}>
        <div className="lped__head">
          <div>
            <h1>{nicho.nome}</h1>
            <p>
              {oculta ? <b className="lped__ocultaaviso">Oculta no site · </b> : null}
              {salvos[id]?.em ? `Editada em ${quando(salvos[id].em)}` : "Usando o texto e as fotos originais"}
              {!oculta && (
                <>
                  {" · "}
                  <a href={`/grupos/${id}`} target="_blank" rel="noopener">
                    Ver landing ↗
                  </a>
                </>
              )}
            </p>
          </div>
          <div className="lped__acoes">
            {salvos[id]?.em && (
              <button type="button" className="adm__btn adm__btn--ghost" onClick={restaurar} disabled={salvando}>
                Restaurar padrão
              </button>
            )}
            <button type="button" className="adm__btn lped__salvar" onClick={salvar} disabled={salvando || subindo > 0 || !mudou}>
              {salvando ? "Salvando…" : subindo > 0 ? "Esperando a foto subir…" : mudou ? "Salvar alterações" : "Tudo salvo"}
            </button>
          </div>
        </div>

        {msg && (
          <p className={`lped__msg lped__msg--${msg.tipo}`} role="status">
            {msg.t}
          </p>
        )}

        <Bloco titulo="Ícone do grupo" dica="A imagem 3D do grupo nos cards de /grupos, na home e no filtro das Promoções. Use ✂ Recortar / aumentar pra o objeto ocupar o quadro." aberto={false}>
          <div className="lped__icone">
            <Foto
              nicho={id}
              src={form.icone?.img || nicho.img || ""}
              w={form.icone?.w || nicho.w || 512}
              h={form.icone?.h || nicho.h || 512}
              alto={170}
              onFoto={(img, w, h) => setForm((f) => ({ ...f, icone: { img, w, h } }))}
              onErro={erro}
              recortarAoSubir
              formatoRecorte="justo"
            />
              <div className="lped__icone-bts">
                {form.icone?.img && form.icone.img !== nicho.img && (
                  <button type="button" className="adm__btn adm__btn--ghost" onClick={() => setForm((f) => ({ ...f, icone: { img: nicho.img ?? "", w: nicho.w ?? 512, h: nicho.h ?? 512 } }))}>
                    Voltar pro ícone padrão
                  </button>
                )}
              </div>
          </div>
        </Bloco>

        <Bloco titulo="Títulos" dica="Escolha a parte colorida e onde quebra a linha" ativo={secao === "titulos"} onAtivar={() => setSecao("titulos")}>
          <CampoTitulo rotulo="Título do topo" valor={form.frase} onChange={(v) => setForm((f) => ({ ...f, frase: v }))} extra={<small>{form.frase.length}/80</small>} />
          <p className="lped__titulo" aria-label="Como o título do topo aparece">
            <TituloCor frase={form.frase || " "} />
          </p>
          <CampoTitulo rotulo="Título do fim da página" valor={form.final} onChange={(v) => setForm((f) => ({ ...f, final: v }))} extra={<small>vazio = repete o do topo</small>} />
          <p className="lped__titulo lped__titulo--fim" aria-label="Como o título do fim aparece">
            <TituloCor frase={form.final || form.frase || " "} />
          </p>
        </Bloco>

        <Bloco titulo="Tópicos" dica="A lista com ✓ do topo e os 4 cards do “O que cai no grupo”" ativo={secao === "topicos"} onAtivar={() => setSecao("topicos")}>
          <div className="lped__cats">
            {form.cats.map((c, i) => (
              <div key={i} className="lped__cat">
                <Foto nicho={id} src={c.img} w={c.w} h={c.h} alto={130} onFoto={(img, w, h) => mudarCat(i, { img, w, h })} onErro={erro} />
                <Campo rotulo={`Tópico ${i + 1}`} valor={c.nome} max={50} onChange={(v) => mudarCat(i, { nome: v })} />
                <Campo rotulo="Descrição do card" valor={c.ex} max={90} onChange={(v) => mudarCat(i, { ex: v })} />
              </div>
            ))}
          </div>
        </Bloco>

        <Bloco titulo="Card da comparação" dica="O produto do card “O mesmo produto, outro grupo”" ativo={secao === "card"} onAtivar={() => setSecao("card")}>
          <div className="lped__dest">
            <Foto nicho={id} src={form.destaque.img} w={form.destaque.w} h={form.destaque.h} alto={170} onFoto={(img, w, h) => mudarDestaque({ img, w, h })} onErro={erro} />
            <div className="lped__grade">
              <Campo rotulo="Produto" valor={form.destaque.nome} max={80} todo onChange={(v) => mudarDestaque({ nome: v })} />
              <Campo rotulo="De (R$)" numero valor={form.destaque.de} onChange={(v) => mudarDestaque({ de: soNumero(v) })} />
              <Campo
                rotulo="Por (R$)"
                numero
                valor={form.destaque.por}
                onChange={(v) => mudarDestaque({ por: soNumero(v) })}
                extra={descDest !== null && <small className="lped__off">-{descDest}%</small>}
              />
            </div>
          </div>
          {descDest === null && <p className="lped__msg lped__msg--erro">O preço &quot;Por&quot; tem que ser menor que o &quot;De&quot;.</p>}
        </Bloco>

        <Bloco titulo="Leque de posts" dica="Os 3 posts do Telegram no topo da landing" ativo={secao === "leque"} onAtivar={() => setSecao("leque")}>
          <div className="lped__abas" role="tablist" aria-label="Posts do leque">
            {form.posts.map((p, i) => (
              <button key={i} type="button" role="tab" aria-selected={i === aba} onClick={() => setAba(i)}>
                <span className="lped__mini">{p.img && <Image src={p.img} alt="" width={p.w} height={p.h} sizes="40px" />}</span>
                <span>
                  <b>{NOMES_POST[i]}</b>
                  <small>{p.nome || "sem nome"}</small>
                </span>
              </button>
            ))}
          </div>

          {post && (
            <div className="lped__post">
              <Foto
                key={aba}
                nicho={id}
                src={post.img}
                w={post.w}
                h={post.h}
                onFoto={(img, w, h) => {
                  const alvo = aba;
                  setForm((f) => ({ ...f, posts: f.posts.map((p, k) => (k === alvo ? { ...p, img, w, h } : p)) }));
                }}
                onErro={erro}
              />
              <small className="lped__dica">Arraste uma imagem ou clique. PNG com fundo transparente ou foto em fundo branco fica melhor.</small>
              <div className="lped__grade">
                <Campo rotulo="Chamada (1ª linha)" valor={post.chamada ?? ""} max={60} todo onChange={(v) => mudarPost("chamada", v)} />
                <Campo rotulo="Produto" valor={post.nome} max={80} todo onChange={(v) => mudarPost("nome", v)} />
                <Campo rotulo="De (R$)" numero valor={post.de} onChange={(v) => mudarPost("de", soNumero(v))} />
                <Campo rotulo="Por (R$)" numero valor={post.por} onChange={(v) => mudarPost("por", soNumero(v))} extra={descPost !== null && <small className="lped__off">-{descPost}%</small>} />
                <Campo rotulo="Frase do fim" valor={post.fechamento ?? ""} max={90} todo onChange={(v) => mudarPost("fechamento", v)} />
              </div>
              {descPost === null && <p className="lped__msg lped__msg--erro">O preço &quot;Por&quot; tem que ser menor que o &quot;De&quot;.</p>}
              {descPost !== null && <small className="lped__dica">Economia mostrada no post: {brl(post.de - post.por)}</small>}
            </div>
          )}
        </Bloco>

        <Bloco titulo={`Avaliações · ${form.provas.length}`} dica="“Quem entrou, comprou.”: edite, apague, reordene ou crie novas" ativo={secao === "provas"} onAtivar={() => setSecao("provas")}>
          <div className="lped__provas">
            {form.provas.slice(pagProvas * POR_PAGINA_PROVAS, (pagProvas + 1) * POR_PAGINA_PROVAS).map((d, k) => {
              const i = pagProvas * POR_PAGINA_PROVAS + k;
              return (
                <div key={i} className={`lped__prova${i === prova ? " is-atual" : ""}`}>
                  <button type="button" className="lped__prova-sel" onClick={() => setProva(i)}>
                    <span className="lped__prova-foto">{d.foto ? <Image src={d.foto} alt="" width={80} height={80} sizes="44px" /> : <i>sem foto</i>}</span>
                    <span>
                      <b>{d.nome || "Nova avaliação"}</b>
                      <small>{d.produto || "sem produto"}</small>
                    </span>
                  </button>
                  <span className="lped__setas lped__setas--sempre">
                    <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => moverProva(i, -1)}>
                      ↑
                    </button>
                    <button type="button" aria-label="Descer" disabled={i === form.provas.length - 1} onClick={() => moverProva(i, 1)}>
                      ↓
                    </button>
                    <button type="button" aria-label="Apagar" className="lped__apagar" onClick={() => apagarProva(i)}>
                      ✕
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
          {form.provas.length > POR_PAGINA_PROVAS && (
            <div className="lped__pag">
              <button type="button" disabled={pagProvas === 0} onClick={() => setPagProvas((p) => p - 1)}>
                ← Anterior
              </button>
              <span>
                Página {pagProvas + 1} de {Math.ceil(form.provas.length / POR_PAGINA_PROVAS)}
              </span>
              <button type="button" disabled={(pagProvas + 1) * POR_PAGINA_PROVAS >= form.provas.length} onClick={() => setPagProvas((p) => p + 1)}>
                Próxima →
              </button>
            </div>
          )}
          <button type="button" className="adm__btn adm__btn--ghost lped__nova" onClick={novaProva}>
            + Nova avaliação
          </button>

          {form.provas[prova] && (
            <div className="lped__provaed">
              <Foto
                key={`prova-${prova}`}
                nicho={id}
                src={form.provas[prova].foto ?? ""}
                w={400}
                h={300}
                alto={190}
                onFoto={(foto) => {
                  const alvo = prova;
                  mudarProva(alvo, { foto, foco: "" });
                }}
                onErro={erro}
              />
              <Avatar
                key={`av-${prova}`}
                nicho={id}
                src={form.provas[prova].avatar ?? ""}
                nome={form.provas[prova].nome}
                onFoto={(avatar) => {
                  const alvo = prova;
                  mudarProva(alvo, { avatar });
                }}
                onErro={erro}
              />
              <div className="lped__grade">
                <Campo rotulo="Nome" valor={form.provas[prova].nome} max={40} onChange={(v) => mudarProva(prova, { nome: v })} />
                <Campo rotulo="Cidade" valor={form.provas[prova].cidade ?? ""} max={40} onChange={(v) => mudarProva(prova, { cidade: v })} />
                <Campo rotulo="Produto (etiqueta “Comprou”)" valor={form.provas[prova].produto} max={60} todo onChange={(v) => mudarProva(prova, { produto: v })} />
                <label className="lped__campo lped__campo--todo">
                  <span>
                    O que a pessoa disse <small>{(form.provas[prova].texto ?? "").length}/400</small>
                  </span>
                  <textarea rows={4} maxLength={400} value={form.provas[prova].texto} onChange={(e) => mudarProva(prova, { texto: e.target.value })} />
                </label>
                <Campo rotulo="Economizou (R$)" numero valor={form.provas[prova].economia ?? 0} onChange={(v) => mudarProva(prova, { economia: soNumero(v) })} extra={<small>vazio = não mostra</small>} />
              </div>
            </div>
          )}
        </Bloco>
      </section>

      {/* prévia ao vivo */}
      <aside className="lped__previa" aria-label="Prévia">
        <p className="lped__rot">
          Prévia ao vivo <span className="lped__vivo" />
        </p>
        <div className="lped__palco land" style={{ "--cor": nicho.cor } as React.CSSProperties}>
          {secao === "titulos" && (
            <div className="lped__pv-titulos">
              <small>Topo da página</small>
              <p className="land__titulo">
                <TituloCor frase={form.frase || " "} />
              </p>
              <small>Fim da página</small>
              <p className="mega land__finaltitulo">
                <TituloCor frase={form.final || form.frase || " "} />
              </p>
            </div>
          )}
          {secao === "topicos" && (
            <>
              <ul className="land__bullets lped__pv-bullets">
                {form.cats.map((c, i) => (
                  <li key={i}>✓ {c.nome}</li>
                ))}
              </ul>
              <div className="landcats lped__pv-cats">
                {form.cats.map((c, i) => (
                  <article key={i} className="landcat">
                    <span className="landcat__num">{String(i + 1).padStart(2, "0")}</span>
                    {c.img && (
                      <span className="landcat__ico" aria-hidden="true">
                        <Image src={c.img} alt="" width={c.w} height={c.h} sizes="74px" />
                      </span>
                    )}
                    <h3>{c.nome}</h3>
                    <p>{c.ex}</p>
                  </article>
                ))}
              </div>
            </>
          )}
          {secao === "card" && (
            <div className="chat chat--achou lped__pv-card">
              <header className="chat__head">
                <span className="chat__avatar chat__avatar--achou">
                  <Bolt size={40} round />
                </span>
                <span>
                  <strong>{nicho.nome}</strong>
                  <small>canal · só {nicho.nome.replace("ACHOU ", "").toLowerCase()}</small>
                </span>
              </header>
              <div className="chat__window chat__window--calm">
                <article className="chat__deal">
                  <div className="chat__dealimg">
                    {form.destaque.img && <Image src={form.destaque.img} alt="" width={form.destaque.w} height={form.destaque.h} sizes="200px" />}
                    {descDest !== null && <span className="chat__badge">-{descDest}%</span>}
                  </div>
                  <p className="chat__dealname">{form.destaque.nome}</p>
                  <p className="chat__dealprice">
                    <s>{brl(form.destaque.de)}</s>
                    <strong>{brl(form.destaque.por)}</strong>
                  </p>
                  <p className="chat__note">Menor preço dos últimos 90 dias · conferido às 10:47</p>
                  <span className="btn btn--block btn--nicho">Entrar no grupo</span>
                </article>
              </div>
            </div>
          )}
          {secao === "leque" && (
            <>
              <p className="lped__ptitulo land__titulo">
                <TituloCor frase={form.frase || " "} />
              </p>
              <div className="land__arte">
                <Leque key={id} className="hubposts--land" label="Prévia do leque">
                  {previa.posts.map((o) => (
                    <PostTelegram key={o.hora} cabecalho grupo={previa.n} o={o} />
                  ))}
                </Leque>
              </div>
            </>
          )}
          {secao === "provas" &&
            (form.provas[prova] ? (
              <div className="lped__pv-prova">
                <CardDepoimento d={{ ...form.provas[prova], nome: form.provas[prova].nome || "Nome", produto: form.provas[prova].produto || "Produto", texto: form.provas[prova].texto || "O que a pessoa disse…", avatar: form.provas[prova].avatar || undefined, foto: form.provas[prova].foto || undefined, foco: form.provas[prova].foco || undefined, economia: form.provas[prova].economia || undefined }} />
              </div>
            ) : (
              <p className="lped__dica">Nenhuma avaliação. Clique em “+ Nova avaliação”.</p>
            ))}
        </div>
        <small className="lped__dica">{secao === "leque" ? "Passe o mouse no leque pra abrir, igual na landing." : "A prévia mostra a seção que você está editando."}</small>
      </aside>
    </div>
  );
}

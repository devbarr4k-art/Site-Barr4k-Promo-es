"use client";

import Image from "next/image";
import { useMemo, useRef, useState, useTransition } from "react";
import { NICHOS_LANDING, brl, perfilDoNicho, type Nicho } from "@/lib/config";
import { aplicarLanding, organizar, type CatEdit, type ConfigLandings, type DestaqueEdit, type LandingEdit, type PostEdit } from "@/lib/landing-edit";
import { postsDoNicho, CHAMADAS_PADRAO, FECHAMENTOS_PADRAO } from "@/components/PostsNicho";
import { PostTelegram } from "@/components/PostTelegram";
import { Leque } from "@/components/Leque";
import { TituloCor } from "@/components/TituloCor";
import { definirOculta, enviarFoto, restaurarLanding, salvarLanding, salvarOrdem } from "./acoes";

const NOMES_POST = ["Post da frente", "Post de trás", "Post da direita"];

type Form = { frase: string; final: string; posts: PostEdit[]; cats: CatEdit[]; destaque: DestaqueEdit };

// O formulário parte do que está no ar: edição salva, senão o padrão do lib/config.ts.
function formDe(n: Nicho, e?: LandingEdit): Form {
  const h = n.hero!;
  const d0 = h.destaque ?? h.vitrine[0];
  const d = e?.destaque;
  return {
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
  };
}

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

const quando = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
const off = (de: number, por: number) => (de > 0 && por > 0 && por < de ? Math.round((1 - por / de) * 100) : null);
const soNumero = (v: string) => Number(v.replace(/\D/g, "")) || 0;

/** Caixa de foto: arrasta ou clica, reduz e sobe pro Storage. */
function Foto({ nicho, src, w, h, alto = 200, onFoto, onErro }: { nicho: string; src: string; w: number; h: number; alto?: number; onFoto: (url: string, w: number, h: number) => void; onErro: (m: string) => void }) {
  const [subindo, setSubindo] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const subir = async (f?: File | null) => {
    if (!f) return;
    setSubindo(true);
    try {
      const r0 = await reduzir(f);
      const fd = new FormData();
      fd.set("nicho", nicho);
      fd.set("foto", new File([r0.blob], "foto.webp", { type: "image/webp" }));
      const r = await enviarFoto(fd);
      if (!r.ok) throw new Error(r.erro);
      onFoto(r.url, r0.w, r0.h);
    } catch (e) {
      onErro(e instanceof Error ? e.message : "Não deu pra enviar a foto.");
    } finally {
      setSubindo(false);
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
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => subir(e.target.files?.[0])} />
    </div>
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

function Bloco({ titulo, dica, children, aberto = true }: { titulo: string; dica?: string; children: React.ReactNode; aberto?: boolean }) {
  return (
    <details className="lped__card" open={aberto}>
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

  const lista = useMemo(() => organizar(NICHOS_LANDING, cfg, true), [cfg]);
  const original = useMemo(() => JSON.stringify(formDe(nicho, salvos[id])), [nicho, salvos, id]);
  const mudou = JSON.stringify(form) !== original;
  const erro = (t: string) => setMsg({ tipo: "erro", t });

  const trocarNicho = (novo: string) => {
    if (novo === id) return;
    if (mudou && !confirm("Tem alteração sem salvar nessa landing. Trocar mesmo assim?")) return;
    const n = NICHOS_LANDING.find((x) => x.id === novo)!;
    setId(novo);
    setForm(formDe(n, salvos[novo]));
    setAba(0);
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

  const salvar = () =>
    comecar(async () => {
      setMsg(null);
      const r = await salvarLanding(id, form);
      if (!r.ok) return erro(r.erro);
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
            <button type="button" className="adm__btn lped__salvar" onClick={salvar} disabled={salvando || !mudou}>
              {salvando ? "Salvando…" : mudou ? "Salvar alterações" : "Tudo salvo"}
            </button>
          </div>
        </div>

        {msg && (
          <p className={`lped__msg lped__msg--${msg.tipo}`} role="status">
            {msg.t}
          </p>
        )}

        <Bloco titulo="Títulos" dica="Use *asteriscos* pra escolher a parte colorida e | pra quebrar a linha">
          <Campo rotulo="Título do topo" valor={form.frase} max={80} todo onChange={(v) => setForm((f) => ({ ...f, frase: v }))} extra={<small>{form.frase.length}/80</small>} />
          <p className="lped__titulo" aria-label="Como o título do topo aparece">
            <TituloCor frase={form.frase || " "} />
          </p>
          <Campo
            rotulo="Título do fim da página"
            valor={form.final}
            max={80}
            todo
            onChange={(v) => setForm((f) => ({ ...f, final: v }))}
            extra={<small>vazio = repete o do topo</small>}
          />
          <p className="lped__titulo lped__titulo--fim" aria-label="Como o título do fim aparece">
            <TituloCor frase={form.final || form.frase || " "} />
          </p>
        </Bloco>

        <Bloco titulo="Tópicos" dica="A lista com ✓ do topo e os 4 cards do “O que cai no grupo”">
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

        <Bloco titulo="Card da comparação" dica="O produto do card “O mesmo produto, outro grupo”">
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

        <Bloco titulo="Leque de posts" dica="Os 3 posts do Telegram no topo da landing">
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
      </section>

      {/* prévia ao vivo */}
      <aside className="lped__previa" aria-label="Prévia">
        <p className="lped__rot">
          Prévia ao vivo <span className="lped__vivo" />
        </p>
        <div className="lped__palco land" style={{ "--cor": nicho.cor } as React.CSSProperties}>
          <p className="lped__ptitulo land__titulo">
            <TituloCor frase={form.frase || " "} />
          </p>
          <ul className="lped__pcats">
            {form.cats.map((c, i) => (
              <li key={i}>✓ {c.nome}</li>
            ))}
          </ul>
          <div className="land__arte">
            <Leque key={id} className="hubposts--land" label="Prévia do leque">
              {previa.posts.map((o) => (
                <PostTelegram key={o.hora} cabecalho grupo={previa.n} o={o} />
              ))}
            </Leque>
          </div>
        </div>
        <small className="lped__dica">Passe o mouse no leque pra abrir, igual na landing.</small>
      </aside>
    </div>
  );
}

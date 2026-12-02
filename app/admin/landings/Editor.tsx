"use client";

import Image from "next/image";
import { useMemo, useRef, useState, useTransition } from "react";
import { NICHOS_LANDING, brl, perfilDoNicho, type Nicho } from "@/lib/config";
import { aplicarLanding, type LandingEdit, type Landings, type PostEdit } from "@/lib/landing-edit";
import { postsDoNicho, CHAMADAS_PADRAO, FECHAMENTOS_PADRAO } from "@/components/PostsNicho";
import { PostTelegram } from "@/components/PostTelegram";
import { Leque } from "@/components/Leque";
import { TituloCor } from "@/components/TituloCor";
import { enviarFoto, restaurarLanding, salvarLanding } from "./acoes";

const NOMES_POST = ["Post da frente", "Post de trás", "Post da direita"];

// O formulário parte do que está no ar: edição salva, senão o padrão do lib/config.ts.
function formDe(n: Nicho, e?: LandingEdit): Required<Pick<LandingEdit, "frase" | "posts">> {
  const v = n.hero!.vitrine.slice(0, 3);
  return {
    frase: e?.frase ?? n.hero!.frase,
    posts: v.map((x, i) => {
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

export function Editor({ inicial, salvos: salvosIniciais }: { inicial: string; salvos: Landings }) {
  const [salvos, setSalvos] = useState(salvosIniciais);
  const [id, setId] = useState(inicial);
  const nicho = NICHOS_LANDING.find((x) => x.id === id)!;
  const [form, setForm] = useState(() => formDe(nicho, salvos[id]));
  const [aba, setAba] = useState(0);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; t: string } | null>(null);
  const [subindo, setSubindo] = useState<number | null>(null);
  const [salvando, comecar] = useTransition();
  const arquivo = useRef<HTMLInputElement>(null);

  const original = useMemo(() => JSON.stringify(formDe(nicho, salvos[id])), [nicho, salvos, id]);
  const mudou = JSON.stringify(form) !== original;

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
  const mudarPost = (campo: keyof PostEdit, valor: string | number) =>
    setForm((f) => ({ ...f, posts: f.posts.map((p, i) => (i === aba ? { ...p, [campo]: valor } : p)) }));

  const escolherFoto = async (f?: File | null) => {
    if (!f) return;
    setMsg(null);
    setSubindo(aba);
    try {
      const { blob, w, h } = await reduzir(f);
      const fd = new FormData();
      fd.set("nicho", id);
      fd.set("foto", new File([blob], "foto.webp", { type: "image/webp" }));
      const r = await enviarFoto(fd);
      if (!r.ok) throw new Error(r.erro);
      const alvo = aba;
      setForm((x) => ({ ...x, posts: x.posts.map((p, i) => (i === alvo ? { ...p, img: r.url, w, h } : p)) }));
    } catch (e) {
      setMsg({ tipo: "erro", t: e instanceof Error ? e.message : "Não deu pra enviar a foto." });
    } finally {
      setSubindo(null);
      if (arquivo.current) arquivo.current.value = "";
    }
  };

  const salvar = () =>
    comecar(async () => {
      setMsg(null);
      const r = await salvarLanding(id, form);
      if (!r.ok) return setMsg({ tipo: "erro", t: r.erro });
      setSalvos((s) => ({ ...s, [id]: { ...form, em: r.em } }));
      setMsg({ tipo: "ok", t: "Salvo! A landing já está atualizada no site." });
    });

  const restaurar = () => {
    if (!confirm(`Voltar a landing do ${nicho.nome} pro texto e fotos originais?`)) return;
    comecar(async () => {
      const r = await restaurarLanding(id);
      if (!r.ok) return setMsg({ tipo: "erro", t: r.erro });
      setSalvos((s) => {
        const { [id]: _fora, ...resto } = s;
        void _fora;
        return resto;
      });
      setForm(formDe(nicho));
      setMsg({ tipo: "ok", t: "Pronto, a landing voltou pro padrão." });
    });
  };

  // a prévia usa exatamente o mesmo leque da landing
  const previa = useMemo(() => {
    const n = aplicarLanding(nicho, form);
    return { n, posts: postsDoNicho(n) };
  }, [nicho, form]);

  const desconto = post && post.de > 0 && post.por > 0 && post.por < post.de ? Math.round((1 - post.por / post.de) * 100) : null;

  return (
    <div className="lped">
      {/* grupos */}
      <aside className="lped__lista" aria-label="Landings">
        <p className="lped__rot">Landings · {NICHOS_LANDING.length}</p>
        {NICHOS_LANDING.map((n) => (
          <button
            key={n.id}
            type="button"
            className="lped__item"
            aria-current={n.id === id ? "true" : undefined}
            style={{ "--cor": n.cor } as React.CSSProperties}
            onClick={() => trocarNicho(n.id)}
          >
            <Image src={perfilDoNicho(n)} alt="" width={64} height={64} />
            <span>{n.nome.replace("ACHOU ", "")}</span>
            {salvos[n.id] && <i title={`Editada em ${quando(salvos[n.id].em)}`}>editada</i>}
          </button>
        ))}
      </aside>

      {/* formulário */}
      <section className="lped__form" style={{ "--cor": nicho.cor } as React.CSSProperties}>
        <div className="lped__head">
          <div>
            <h1>{nicho.nome}</h1>
            <p>
              {salvos[id] ? `Editada em ${quando(salvos[id].em)}` : "Usando o texto e as fotos originais"}
              {" · "}
              <a href={`/grupos/${id}`} target="_blank" rel="noopener">
                Ver landing ↗
              </a>
            </p>
          </div>
          <div className="lped__acoes">
            {salvos[id] && (
              <button type="button" className="adm__btn adm__btn--ghost" onClick={restaurar} disabled={salvando}>
                Restaurar padrão
              </button>
            )}
            <button type="button" className="adm__btn lped__salvar" onClick={salvar} disabled={salvando || !mudou || subindo !== null}>
              {salvando ? "Salvando…" : mudou ? "Salvar alterações" : "Tudo salvo"}
            </button>
          </div>
        </div>

        {msg && (
          <p className={`lped__msg lped__msg--${msg.tipo}`} role="status">
            {msg.t}
          </p>
        )}

        <div className="lped__card">
          <label className="lped__campo">
            <span>
              Título do topo <small>{form.frase.length}/70</small>
            </span>
            <input value={form.frase} maxLength={70} onChange={(e) => setForm((f) => ({ ...f, frase: e.target.value }))} />
          </label>
          <p className="lped__titulo" aria-label="Como o título aparece">
            <TituloCor frase={form.frase || " "} />
          </p>
          <small className="lped__dica">As últimas palavras (ou o que vem depois do ponto/vírgula) ganham a faixa colorida.</small>
        </div>

        <div className="lped__card">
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
              <div
                className={`lped__foto${subindo === aba ? " is-subindo" : ""}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  escolherFoto(e.dataTransfer.files?.[0]);
                }}
              >
                {post.img && <Image src={post.img} alt="" width={post.w} height={post.h} sizes="320px" />}
                <button type="button" className="lped__trocar" onClick={() => arquivo.current?.click()} disabled={subindo !== null}>
                  {subindo === aba ? "Enviando…" : "Trocar imagem"}
                </button>
                <input ref={arquivo} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => escolherFoto(e.target.files?.[0])} />
              </div>
              <small className="lped__dica">Arraste uma imagem ou clique. PNG com fundo transparente ou foto em fundo branco fica melhor.</small>

              <div className="lped__grade">
                <label className="lped__campo lped__campo--todo">
                  <span>Chamada (1ª linha)</span>
                  <input value={post.chamada ?? ""} maxLength={60} onChange={(e) => mudarPost("chamada", e.target.value)} />
                </label>
                <label className="lped__campo lped__campo--todo">
                  <span>Produto</span>
                  <input value={post.nome} maxLength={80} onChange={(e) => mudarPost("nome", e.target.value)} />
                </label>
                <label className="lped__campo">
                  <span>De (R$)</span>
                  <input inputMode="numeric" value={post.de || ""} onChange={(e) => mudarPost("de", Number(e.target.value.replace(/\D/g, "")) || 0)} />
                </label>
                <label className="lped__campo">
                  <span>
                    Por (R$) {desconto !== null && <small className="lped__off">-{desconto}%</small>}
                  </span>
                  <input inputMode="numeric" value={post.por || ""} onChange={(e) => mudarPost("por", Number(e.target.value.replace(/\D/g, "")) || 0)} />
                </label>
                <label className="lped__campo lped__campo--todo">
                  <span>Frase do fim</span>
                  <input value={post.fechamento ?? ""} maxLength={90} onChange={(e) => mudarPost("fechamento", e.target.value)} />
                </label>
              </div>
              {desconto === null && <p className="lped__msg lped__msg--erro">O preço &quot;Por&quot; tem que ser menor que o &quot;De&quot;.</p>}
              {desconto !== null && <small className="lped__dica">Economia mostrada no post: {brl(post.de - post.por)}</small>}
            </div>
          )}
        </div>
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

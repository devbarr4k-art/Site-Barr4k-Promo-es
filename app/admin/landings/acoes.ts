"use server";

import { revalidatePath } from "next/cache";
import { isLoggedIn } from "@/lib/auth";
import { NICHOS, nichoPorId, temLanding } from "@/lib/config";
import { db } from "@/lib/automacao/db";
import {
  BUCKET,
  garantirBucket,
  gravarConfigLandings,
  lerConfigLandings,
  urlPublica,
  type CatEdit,
  type DestaqueEdit,
  type LandingEdit,
  type PostEdit,
  type ProvaEdit,
} from "@/lib/landings";

type Resp = { ok: true; em?: string } | { ok: false; erro: string };

async function logado() {
  if (!(await isLoggedIn())) throw new Error("Sessão expirada. Entre de novo no painel.");
}

async function nichoValido(id: string) {
  await logado();
  const n = nichoPorId(id);
  if (!n || !temLanding(n)) throw new Error("Grupo não encontrado.");
  return n;
}

// home, /grupos e todas as landings mostram os grupos: atualiza tudo de uma vez
const atualizarSite = () => revalidatePath("/", "layout");
const falha = (err: unknown, padrao: string): Resp => ({ ok: false, erro: err instanceof Error ? err.message : padrao });

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const preco = (v: unknown) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 && n < 1_000_000 ? n : 0;
};
const medida = (v: unknown, padrao?: number) => Math.round(Number(v)) || padrao || 512;
const imagemOk = (s: string) => s.startsWith("/produtos/") || s.startsWith("/grupos/") || s.startsWith(urlPublica("img/").replace(/img\/$/, ""));
const imagem = (v: unknown, padrao?: string) => {
  const s = texto(v, 400);
  return s && imagemOk(s) ? s : padrao ?? "";
};
function precos(onde: string, de: number, por: number) {
  if (!de || !por) throw new Error(`${onde}: preencha os dois preços.`);
  if (por >= de) throw new Error(`${onde}: o preço "Por" tem que ser menor que o "De".`);
}

/** Salva os textos e fotos de uma landing e atualiza o site. */
export async function salvarLanding(id: string, e: LandingEdit, base?: string | null): Promise<Resp> {
  try {
    const n = await nichoValido(id);
    const h = n.hero!;
    const frase = texto(e.frase, 80);
    if (!frase.replace(/[*|\s]/g, "")) throw new Error("O título do topo não pode ficar vazio.");
    const final = texto(e.final, 80);

    const posts: PostEdit[] = (e.posts ?? []).slice(0, 3).map((p, i) => {
      const padrao = h.vitrine[i];
      const de = preco(p.de);
      const por = preco(p.por);
      if (!texto(p.nome, 80)) throw new Error(`Post ${i + 1} do leque: falta o nome do produto.`);
      precos(`Post ${i + 1} do leque`, de, por);
      return {
        nome: texto(p.nome, 80),
        img: imagem(p.img, padrao?.img),
        w: medida(p.w, padrao?.w),
        h: medida(p.h, padrao?.h),
        de,
        por,
        chamada: texto(p.chamada, 60),
        fechamento: texto(p.fechamento, 90),
      };
    });

    const cats: CatEdit[] = (e.cats ?? []).slice(0, 4).map((c, i) => {
      const padrao = h.cats[i];
      if (!texto(c.nome, 50)) throw new Error(`Tópico ${i + 1}: falta o nome.`);
      return { nome: texto(c.nome, 50), ex: texto(c.ex, 90), img: imagem(c.img, padrao?.img), w: medida(c.w, padrao?.w), h: medida(c.h, padrao?.h) };
    });

    let destaque: DestaqueEdit | undefined;
    if (e.destaque) {
      const d = e.destaque;
      const padrao = h.destaque ?? h.vitrine[0];
      const de = preco(d.de);
      const por = preco(d.por);
      if (!texto(d.nome, 80)) throw new Error("Card da comparação: falta o nome do produto.");
      precos("Card da comparação", de, por);
      destaque = { nome: texto(d.nome, 80), img: imagem(d.img, padrao?.img), w: medida(d.w, padrao?.w), h: medida(d.h, padrao?.h), de, por };
    }

    let provas: ProvaEdit[] | undefined;
    if (e.provas) {
      if (e.provas.length > 40) throw new Error("No máximo 40 avaliações por landing.");
      provas = e.provas.map((d, i) => {
        const nome = texto(d.nome, 40);
        const produto = texto(d.produto, 60);
        const fala = texto(d.texto, 400);
        if (!nome || !produto || !fala) throw new Error(`Avaliação ${i + 1}: preencha nome, produto e o texto.`);
        const foco = texto(d.foco, 20);
        return {
          nome,
          cidade: texto(d.cidade, 40) || undefined,
          produto,
          texto: fala,
          avatar: imagem(d.avatar, undefined) || (typeof d.avatar === "string" && d.avatar.startsWith("/depoimentos/") ? d.avatar : undefined),
          foto: imagem(d.foto, undefined) || (typeof d.foto === "string" && d.foto.startsWith("/depoimentos/") ? d.foto : undefined),
          foco: /^\d{1,3}% \d{1,3}%$/.test(foco) ? foco : undefined,
          economia: preco(d.economia) || undefined,
        };
      });
    }

    // ícone do grupo: vazio = volta pro padrão
    const icone = e.icone?.img && imagem(e.icone.img) ? { img: imagem(e.icone.img), w: medida(e.icone.w), h: medida(e.icone.h) } : undefined;

    const cfg = await lerConfigLandings(true);
    // alguém salvou essa landing depois que esta tela abriu: não sobrescreve o que a outra pessoa fez
    const atual = cfg.landings[id]?.em ?? null;
    if (atual && atual !== (base ?? null)) {
      const hora = new Date(atual).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
      throw new Error(`Outra pessoa salvou essa landing às ${hora}, depois que você abriu. Copie o que mudou, recarregue a página (F5) e salve de novo, senão o que ela fez se perde.`);
    }
    const em = new Date().toISOString();
    cfg.landings[id] = { icone, frase, final: final || undefined, posts, cats, destaque, provas, oculta: cfg.landings[id]?.oculta, em };
    await gravarConfigLandings(cfg);
    atualizarSite();
    return { ok: true, em };
  } catch (err) {
    return falha(err, "Não deu pra salvar.");
  }
}

/** Volta a landing pro texto e fotos originais (continua oculta, se estava). */
export async function restaurarLanding(id: string): Promise<Resp> {
  try {
    await nichoValido(id);
    const cfg = await lerConfigLandings(true);
    const oculta = cfg.landings[id]?.oculta;
    if (oculta) cfg.landings[id] = { oculta: true };
    else delete cfg.landings[id];
    await gravarConfigLandings(cfg);
    atualizarSite();
    return { ok: true };
  } catch (err) {
    return falha(err, "Não deu pra restaurar.");
  }
}

/** Esconde (ou mostra de novo) uma landing no site inteiro. */
export async function definirOculta(id: string, oculta: boolean): Promise<Resp> {
  try {
    await nichoValido(id);
    const cfg = await lerConfigLandings(true);
    const atual = cfg.landings[id] ?? {};
    if (oculta) cfg.landings[id] = { ...atual, oculta: true };
    else {
      const { oculta: _fora, ...resto } = atual;
      void _fora;
      if (Object.keys(resto).length) cfg.landings[id] = resto;
      else delete cfg.landings[id];
    }
    await gravarConfigLandings(cfg);
    atualizarSite();
    return { ok: true };
  } catch (err) {
    return falha(err, "Não deu pra mudar.");
  }
}

/** Ordem dos grupos na home, no /grupos e no "Conheça também". */
export async function salvarOrdem(ids: string[]): Promise<Resp> {
  try {
    await logado();
    const validos = NICHOS.map((n) => n.id);
    const ordem = ids.filter((x, i) => validos.includes(x) && ids.indexOf(x) === i);
    const cfg = await lerConfigLandings(true);
    cfg.ordem = [...ordem, ...validos.filter((x) => !ordem.includes(x))];
    await gravarConfigLandings(cfg);
    atualizarSite();
    return { ok: true };
  } catch (err) {
    return falha(err, "Não deu pra salvar a ordem.");
  }
}

/** Recebe a foto já reduzida no navegador (webp) e devolve o link público. */
export async function enviarFoto(fd: FormData): Promise<{ ok: true; url: string } | { ok: false; erro: string }> {
  try {
    const id = texto(fd.get("nicho"), 40);
    await nichoValido(id);
    const f = fd.get("foto");
    if (!(f instanceof File) || f.size === 0) throw new Error("Escolha uma imagem.");
    if (f.size > 3 * 1024 * 1024) throw new Error("Imagem grande demais (máx. 3 MB).");
    if (!/^image\/(webp|png|jpeg)$/.test(f.type)) throw new Error("Use JPG, PNG ou WEBP.");
    await garantirBucket();
    const ext = f.type === "image/png" ? "png" : f.type === "image/jpeg" ? "jpg" : "webp";
    const caminho = `img/${id}-${Date.now().toString(36)}.${ext}`;
    const { error } = await db().storage.from(BUCKET).upload(caminho, f, { contentType: f.type, cacheControl: "31536000" });
    if (error) throw new Error(`Storage: ${error.message}`);
    return { ok: true, url: urlPublica(caminho) };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Não deu pra enviar a foto." };
  }
}

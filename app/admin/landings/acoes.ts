"use server";

import { revalidatePath } from "next/cache";
import { isLoggedIn } from "@/lib/auth";
import { nichoPorId, temLanding } from "@/lib/config";
import { db } from "@/lib/automacao/db";
import { BUCKET, garantirBucket, gravarLandings, lerLandings, urlPublica, type LandingEdit, type PostEdit } from "@/lib/landings";

type Resp = { ok: true; em?: string } | { ok: false; erro: string };

async function nichoValido(id: string) {
  if (!(await isLoggedIn())) throw new Error("Sessão expirada. Entre de novo no painel.");
  const n = nichoPorId(id);
  if (!n || !temLanding(n)) throw new Error("Grupo não encontrado.");
  return n;
}

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const preco = (v: unknown) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 && n < 1_000_000 ? n : 0;
};
const imagemOk = (s: string) => s.startsWith("/produtos/") || s.startsWith(urlPublica("img/").replace(/img\/$/, ""));

/** Salva título e posts de uma landing e atualiza a página no ar. */
export async function salvarLanding(id: string, e: LandingEdit): Promise<Resp> {
  try {
    const n = await nichoValido(id);
    const posts: PostEdit[] = (e.posts ?? []).slice(0, 3).map((p, i) => {
      const padrao = n.hero!.vitrine[i];
      const img = texto(p.img, 400);
      const de = preco(p.de);
      const por = preco(p.por);
      if (!texto(p.nome, 80)) throw new Error(`Post ${i + 1}: falta o nome do produto.`);
      if (!de || !por) throw new Error(`Post ${i + 1}: preencha os dois preços.`);
      if (por >= de) throw new Error(`Post ${i + 1}: o preço "Por" tem que ser menor que o "De".`);
      return {
        nome: texto(p.nome, 80),
        img: img && imagemOk(img) ? img : padrao?.img ?? "",
        w: Math.round(Number(p.w)) || padrao?.w || 512,
        h: Math.round(Number(p.h)) || padrao?.h || 512,
        de,
        por,
        chamada: texto(p.chamada, 60),
        fechamento: texto(p.fechamento, 90),
      };
    });
    const frase = texto(e.frase, 70);
    if (!frase) throw new Error("O título do topo não pode ficar vazio.");
    const tudo = await lerLandings();
    const em = new Date().toISOString();
    tudo[id] = { frase, posts, em };
    await gravarLandings(tudo);
    revalidatePath(`/grupos/${id}`);
    return { ok: true, em };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Não deu pra salvar." };
  }
}

/** Volta a landing pro texto e fotos originais. */
export async function restaurarLanding(id: string): Promise<Resp> {
  try {
    await nichoValido(id);
    const tudo = await lerLandings();
    delete tudo[id];
    await gravarLandings(tudo);
    revalidatePath(`/grupos/${id}`);
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Não deu pra restaurar." };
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

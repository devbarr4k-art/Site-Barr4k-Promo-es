import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db, dbPronto } from "@/lib/automacao/db";
import { dentroDoLimite, ipDe, MUITAS } from "@/lib/limite";
import { BUCKET, chancesDe, conferirUm, pedidoLimpo, sincronizarVendas, telefoneLimpo } from "@/lib/ranking/servidor";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "application/pdf": "pdf" };
// a Vercel recusa corpo acima de ~4,5 MB: o navegador já reduz a imagem antes de mandar
const MAX = 4 * 1024 * 1024;
const erro = (msg: string, status = 400) => NextResponse.json({ ok: false, erro: msg }, { status });

// Formulário do /sorteio: nome, e-mail, telefone e ID do pedido (print opcional).
export async function POST(req: Request) {
  if (!dbPronto()) return erro("O sorteio ainda não está ligado.", 503);
  if (!(await dentroDoLimite(`rk-envio:${ipDe(req)}`, 8, 600))) return erro(MUITAS, 429);

  const f = await req.formData().catch(() => null);
  if (!f) return erro("Não deu pra ler o formulário.");
  const txt = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
  const nome = txt("nome", 80);
  const email = txt("email", 120).toLowerCase();
  const telefone = telefoneLimpo(txt("telefone", 30));
  const pedido = pedidoLimpo(txt("pedido", 40));
  const sorteioId = txt("sorteio", 40);
  const arquivo = f.get("comprovante");

  if (nome.length < 2) return erro("Coloque seu nome.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return erro("Confira o e-mail.");
  if (!telefone) return erro("Confira o telefone (com DDD).");
  if (!pedido) return erro("Confira o ID do pedido: são só números (ex.: 2000019878014632).");
  if (f.get("aceite") !== "on") return erro("Marque que leu e aceita as regras do sorteio.");
  // o print é opcional (o formulário não pede mais; a conferência é pelo painel do ML)
  const temArquivo = arquivo instanceof File && arquivo.size > 0;
  if (temArquivo && arquivo.size > MAX) return erro("O arquivo passou de 4 MB. Mande uma imagem menor.");
  const ext = temArquivo ? TIPOS[arquivo.type] : null;
  if (temArquivo && !ext) return erro("O comprovante tem que ser imagem (JPG, PNG, WEBP) ou PDF.");

  const { data: s } = await db().from("rk_sorteios").select("id, status, fim").eq("id", sorteioId).maybeSingle();
  if (!s) return erro("Sorteio não encontrado. Recarregue a página.");
  if (s.status !== "aberto" || new Date(s.fim).getTime() + 864e5 < Date.now()) return erro("Os envios deste sorteio já fecharam.");

  // o mesmo pedido não vale duas vezes
  const { data: ja } = await db().from("rk_envios").select("id").eq("pedido", pedido).neq("status", "recusado").limit(1);
  if (ja?.length) return erro("Esse pedido já foi enviado. Cada pedido vale uma vez só.");

  // pessoa = telefone. Quem já tem cadastro mantém o nome e o e-mail do primeiro envio
  // (um erro de digitação depois não troca o nome na lista do sorteio); o painel corrige se precisar.
  let { data: pessoa } = await db().from("rk_pessoas").select("id, email").eq("telefone", telefone).maybeSingle();
  if (!pessoa) {
    const novo = await db().from("rk_pessoas").insert({ telefone, nome, email }).select("id, email").single();
    // dois envios ao mesmo tempo com o mesmo telefone: o outro criou primeiro
    pessoa = novo.data ?? (await db().from("rk_pessoas").select("id, email").eq("telefone", telefone).maybeSingle()).data;
  } else if (!pessoa.email) {
    await db().from("rk_pessoas").update({ email }).eq("id", pessoa.id);
  }
  if (!pessoa) return erro("Não deu pra salvar agora. Tente de novo em instantes.", 500);

  let caminho: string | null = null;
  if (temArquivo && ext) {
    caminho = `${s.id}/${randomUUID()}.${ext}`;
    const up = await db().storage.from(BUCKET).upload(caminho, await arquivo.arrayBuffer(), { contentType: arquivo.type, upsert: false });
    if (up.error) return erro("Não deu pra enviar o print. Tente de novo.", 500);
  }

  const { data: envio, error: ee } = await db()
    .from("rk_envios")
    .insert({ sorteio_id: s.id, pessoa_id: pessoa.id, pedido, comprovante: caminho })
    .select("id")
    .single();
  if (ee || !envio) {
    if (caminho) await db().storage.from(BUCKET).remove([caminho]);
    if (ee?.code === "23505") return erro("Esse pedido já foi enviado. Cada pedido vale uma vez só.");
    return erro("Não deu pra salvar agora. Tente de novo em instantes.", 500);
  }

  // confere na hora: se a venda já está guardada, decide; se não, puxa o painel do ML e tenta de novo
  let d = await conferirUm(envio.id);
  if (!d) {
    await sincronizarVendas(60).catch(() => null);
    d = await conferirUm(envio.id);
  }
  return NextResponse.json({
    ok: true,
    status: d?.status ?? "pendente",
    chances: d?.status === "aprovado" ? chancesDe(d.valor) : 0,
    motivo: d?.motivo ?? null,
  });
}

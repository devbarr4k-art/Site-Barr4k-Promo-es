"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { db } from "@/lib/automacao/db";
import { BUCKET as BUCKET_LANDINGS, garantirBucket, urlPublica } from "@/lib/landings";
import { BUCKET, chancesDe, pedidoLimpo, sincronizarVendas, telefoneLimpo } from "@/lib/ranking/servidor";

const AQUI = "/admin/ranking";
const txt = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);

async function guarda() {
  if (!(await isLoggedIn())) redirect("/admin");
}

/** Volta pro painel mantendo filtros (campo "volta" do formulário) com a mensagem. */
function voltar(f: FormData, msg: string, erro = false): never {
  revalidatePath(AQUI);
  revalidatePath("/ranking");
  refresh();
  const q = new URLSearchParams(txt(f, "volta", 400).replace(/^\?/, ""));
  q.delete("ok");
  q.delete("erro");
  q.set(erro ? "erro" : "ok", msg);
  redirect(`${AQUI}?${q}`);
}

/**
 * Lê valor em real aceitando "34,99", "34.99", "1.234,56", "1,234.56" e "R$ 1234".
 * O último separador seguido de 1 ou 2 dígitos é o dos centavos; os outros são milhar.
 */
function lerValor(v: string) {
  const t = v.replace(/[^\d.,]/g, "");
  const m = t.match(/^(.*)[.,](\d{1,2})$/);
  const n = m ? `${m[1].replace(/[.,]/g, "")}.${m[2]}` : t.replace(/[.,]/g, "");
  return n ? Number(n) : NaN;
}

/** "2026-12-01T10:00" (horário de Brasília, do input datetime-local) → ISO */
const dataBr = (v: string) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? new Date(`${v}:00-03:00`).toISOString() : null);

// ───────── rankings (temporadas) ─────────

export async function salvarRanking(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  const dados: Record<string, unknown> = {
    titulo: txt(f, "titulo", 120),
    premio: txt(f, "premio", 160),
    premio2: txt(f, "premio2", 160) || null,
    premio3: txt(f, "premio3", 160) || null,
    descricao: txt(f, "descricao", 2000) || null,
    inicio: dataBr(txt(f, "inicio", 20)),
    fim: dataBr(txt(f, "fim", 20)),
    status: ["aberto", "encerrado"].includes(txt(f, "status")) ? txt(f, "status") : "aberto",
  };
  if (!dados.titulo) voltar(f, "Coloque o nome do ranking.", true);
  if (!dados.inicio || !dados.fim) voltar(f, "Confira as datas de início e fim.", true);
  if (new Date(dados.fim as string) <= new Date(dados.inicio as string)) voltar(f, "O fim tem que ser depois do início.", true);

  // foto do prêmio (opcional): vai pro bucket público das landings
  const foto = f.get("imagem");
  if (foto instanceof File && foto.size > 0) {
    if (foto.size > 3 * 1024 * 1024) voltar(f, "Foto grande demais (máx. 3 MB).", true);
    if (!/^image\/(webp|png|jpeg)$/.test(foto.type)) voltar(f, "A foto tem que ser JPG, PNG ou WEBP.", true);
    await garantirBucket();
    const ext = foto.type === "image/png" ? "png" : foto.type === "image/jpeg" ? "jpg" : "webp";
    const caminho = `img/ranking-${Date.now().toString(36)}.${ext}`;
    const { error } = await db().storage.from(BUCKET_LANDINGS).upload(caminho, foto, { contentType: foto.type, cacheControl: "31536000" });
    if (error) voltar(f, `Não subiu a foto: ${error.message}`, true);
    dados.imagem = urlPublica(caminho);
  }
  if (f.get("tirar_imagem") === "on") dados.imagem = null;

  const r = id ? await db().from("rk_sorteios").update(dados).eq("id", id) : await db().from("rk_sorteios").insert(dados);
  if (r.error) voltar(f, `Não salvou: ${r.error.message}`, true);
  voltar(f, id ? "Ranking salvo." : "Ranking criado.");
}

export async function excluirRanking(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  // apaga os prints junto (o banco apaga os envios em cascata)
  const { data: envios } = await db().from("rk_envios").select("comprovante").eq("sorteio_id", id);
  const arquivos = (envios ?? []).map((e) => e.comprovante).filter(Boolean) as string[];
  for (let i = 0; i < arquivos.length; i += 100) await db().storage.from(BUCKET).remove(arquivos.slice(i, i + 100));
  const { error } = await db().from("rk_sorteios").delete().eq("id", id);
  if (error) voltar(f, `Não excluiu: ${error.message}`, true);
  const q = new URLSearchParams(txt(f, "volta", 400).replace(/^\?/, ""));
  q.delete("r");
  f.set("volta", q.toString());
  voltar(f, "Ranking excluído.");
}

// ───────── envios (pedidos) ─────────

/** Aprova com o valor do campo (vem preenchido com o valor do ML; o Barr4k pode corrigir). */
export async function aprovarEnvio(f: FormData) {
  await guarda();
  const valor = lerValor(txt(f, "valor", 20));
  if (!Number.isFinite(valor) || valor <= 0) voltar(f, "Coloque o valor da compra pra aprovar.", true);
  const { error } = await db()
    .from("rk_envios")
    .update({ status: "aprovado", valor, chances: chancesDe(valor), motivo: null, auto: false, decidido_em: new Date().toISOString() })
    .eq("id", txt(f, "id", 40));
  if (error) voltar(f, /rk_envios_pedido_unico|duplicate/.test(error.message) ? "Esse pedido já está aprovado em outro envio." : error.message, true);
  voltar(f, `Aprovado: +${chancesDe(valor)} pontos.`);
}

export async function recusarEnvio(f: FormData) {
  await guarda();
  const { error } = await db()
    .from("rk_envios")
    .update({ status: "recusado", chances: 0, motivo: txt(f, "motivo", 200) || "Recusado pela ACHOU", auto: false, decidido_em: new Date().toISOString() })
    .eq("id", txt(f, "id", 40));
  if (error) voltar(f, error.message, true);
  voltar(f, "Recusado.");
}

export async function pendenteEnvio(f: FormData) {
  await guarda();
  const { error } = await db()
    .from("rk_envios")
    .update({ status: "pendente", chances: 0, motivo: null, auto: false, decidido_em: null })
    .eq("id", txt(f, "id", 40));
  if (error) voltar(f, /rk_envios_pedido_unico|duplicate/.test(error.message) ? "Esse pedido já está em outro envio ativo." : error.message, true);
  voltar(f, "Voltou pra pendente.");
}

/** Corrige o ID do pedido e/ou o valor (os pontos seguem o valor). */
export async function editarEnvio(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  const pedido = pedidoLimpo(txt(f, "pedido", 40));
  if (!pedido) voltar(f, "ID do pedido inválido (só números).", true);
  const dados: Record<string, unknown> = { pedido };
  const v = txt(f, "valor", 20);
  if (v) {
    const valor = lerValor(v);
    if (!Number.isFinite(valor) || valor < 0) voltar(f, "Valor inválido.", true);
    dados.valor = valor;
    const { data: e } = await db().from("rk_envios").select("status").eq("id", id).maybeSingle();
    if (e?.status === "aprovado") {
      dados.chances = chancesDe(valor);
      dados.auto = false;
    }
  }
  const { error } = await db().from("rk_envios").update(dados).eq("id", id);
  if (error) voltar(f, /rk_envios_pedido_unico|duplicate/.test(error.message) ? "Esse ID de pedido já está em outro envio." : error.message, true);
  voltar(f, "Pedido atualizado.");
}

export async function excluirEnvio(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  const { data: e } = await db().from("rk_envios").select("comprovante").eq("id", id).maybeSingle();
  if (e?.comprovante) await db().storage.from(BUCKET).remove([e.comprovante]);
  const { error } = await db().from("rk_envios").delete().eq("id", id);
  if (error) voltar(f, error.message, true);
  voltar(f, "Envio excluído.");
}

// ───────── pessoas ─────────

/** Corrige nome, e-mail e telefone. Se o telefone novo já é de outra pessoa, junta as duas. */
export async function editarPessoa(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  const nome = txt(f, "nome", 80);
  const email = txt(f, "email", 120).toLowerCase() || null;
  const telefone = telefoneLimpo(txt(f, "telefone", 30));
  if (nome.length < 2) voltar(f, "Nome muito curto.", true);
  if (!telefone) voltar(f, "Telefone inválido (DDD + número).", true);
  const { data: outra } = await db().from("rk_pessoas").select("id").eq("telefone", telefone).neq("id", id).maybeSingle();
  if (outra) {
    // telefone já usado: os pedidos desta pessoa passam pra outra e esta some
    await db().from("rk_envios").update({ pessoa_id: outra.id }).eq("pessoa_id", id);
    await db().from("rk_pessoas").update({ nome, email }).eq("id", outra.id);
    await db().from("rk_pessoas").delete().eq("id", id);
    voltar(f, "Esse telefone já tinha cadastro: os pedidos foram juntados nele.");
  }
  const { error } = await db().from("rk_pessoas").update({ nome, email, telefone }).eq("id", id);
  if (error) voltar(f, error.message, true);
  voltar(f, "Dados salvos.");
}

/** Junta dois cadastros da mesma pessoa: os pedidos de "id" vão pro cadastro do telefone escolhido. */
export async function juntarPessoas(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  const destino = txt(f, "destino", 40);
  if (!destino || destino === id) voltar(f, "Escolha com quem juntar.", true);
  const { data: alvo } = await db().from("rk_pessoas").select("id").eq("id", destino).maybeSingle();
  if (!alvo) voltar(f, "Cadastro de destino não encontrado.", true);
  await db().from("rk_envios").update({ pessoa_id: destino }).eq("pessoa_id", id);
  await db().from("rk_pessoas").delete().eq("id", id);
  voltar(f, "Cadastros juntados: os pedidos e os pontos agora estão num só.");
}

// ───────── Mercado Livre ─────────

export async function puxarVendas(f: FormData) {
  await guarda();
  const r = await sincronizarVendas(0);
  if (!r.ok) voltar(f, `Não deu pra puxar as vendas: ${r.erro}`, true);
  voltar(f, `Vendas atualizadas (${r.total ?? 0} no painel do ML${r.novas ? `, ${r.novas} novas` : ""}). Pedidos conferidos de novo.`);
}

"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { db } from "@/lib/automacao/db";
import { garantirBucket } from "@/lib/landings";
import { BUCKET, BUCKET_AVATAR, PASTA_AVATAR, PASTA_PREMIO, chancesDe, decidirGiro, pedidoLimpo, sincronizarVendas, sortear, telefoneLimpo, type Giro } from "@/lib/ranking/servidor";
import { PADRAO, type Textos } from "@/lib/ranking/textos";

const AQUI = "/admin/ranking";
const txt = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);

async function guarda() {
  if (!(await isLoggedIn())) redirect("/admin");
}

/** Volta pro painel mantendo filtros (campo "volta" do formulário) com a mensagem. */
function voltar(f: FormData, msg: string, erro = false): never {
  revalidatePath(AQUI);
  revalidatePath("/sorteio");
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

/** Textos da página vindos do formulário. Igual ao padrão = não grava (assim melhorias no padrão chegam sozinhas). */
function lerTextos(f: FormData): Partial<Textos> & { marcado?: boolean } {
  // marcado: o título já vem do seletor de destaque (o que está entre ==assim== fica verde)
  const t: Partial<Textos> & { marcado?: boolean } = { marcado: true };
  for (const k of ["chamada", "destaque", "subtitulo", "botao"] as const) {
    const v = String(f.get(`tx_${k}`) ?? "").replace(/\r/g, "").trim().slice(0, k === "subtitulo" ? 600 : k === "botao" ? 40 : 90);
    if (v && v !== PADRAO[k]) t[k] = v;
  }
  const passos = [0, 1, 2, 3]
    .map((i) => ({ t: txt(f, `tx_passo${i}_t`, 80), d: String(f.get(`tx_passo${i}_d`) ?? "").replace(/\r/g, "").trim().slice(0, 300) }))
    .filter((p) => p.t || p.d);
  if (JSON.stringify(passos) !== JSON.stringify(PADRAO.passos)) t.passos = passos;
  try {
    const regras = (JSON.parse(String(f.get("tx_regras") ?? "[]")) as { p?: string; r?: string }[])
      .map((x) => ({ p: String(x?.p ?? "").trim().slice(0, 160), r: String(x?.r ?? "").trim().slice(0, 800) }))
      .filter((x) => x.p && x.r)
      .slice(0, 20);
    if (JSON.stringify(regras) !== JSON.stringify(PADRAO.regras)) t.regras = regras;
  } catch {}
  return t;
}

// ───────── sorteios (cada período com seus prêmios) ─────────

export async function salvarRanking(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  const dados: Record<string, unknown> = {
    titulo: txt(f, "titulo", 120),
    premio: txt(f, "premio", 160),
    premio2: txt(f, "premio2", 160) || null,
    premio3: txt(f, "premio3", 160) || null,
    inicio: dataBr(txt(f, "inicio", 20)),
    fim: dataBr(txt(f, "fim", 20)),
    sorteio_em: dataBr(txt(f, "sorteio_em", 20)),
    status: ["aberto", "encerrado", "sorteado"].includes(txt(f, "status")) ? txt(f, "status") : "aberto",
    // textos e regras extras ficam em "Editar site" (salvarTextosSite)
  };
  if (!dados.titulo) voltar(f, "Coloque o nome do sorteio.", true);
  if (!dados.premio) voltar(f, "Coloque o nome do 1º prêmio.", true);
  if (!dados.inicio || !dados.fim) voltar(f, "Confira as datas de início e fim.", true);
  if (new Date(dados.fim as string) <= new Date(dados.inicio as string)) voltar(f, "O fim tem que ser depois do início.", true);
  if (dados.sorteio_em && new Date(dados.sorteio_em as string) < new Date(dados.fim as string)) voltar(f, "O dia do sorteio tem que ser depois do fim das compras.", true);

  // confere as fotos antes de salvar qualquer coisa
  const fotos = [1, 2, 3].map((n) => f.get(`foto${n}`));
  for (const foto of fotos) {
    if (!(foto instanceof File) || foto.size === 0) continue;
    if (foto.size > 3 * 1024 * 1024) voltar(f, "Foto grande demais (máx. 3 MB cada).", true);
    if (!/^image\/(webp|png|jpeg)$/.test(foto.type)) voltar(f, "As fotos têm que ser JPG, PNG ou WEBP.", true);
  }

  const r = id
    ? await db().from("rk_sorteios").update(dados).eq("id", id).select("id").single()
    : await db().from("rk_sorteios").insert(dados).select("id").single();
  if (r.error || !r.data) voltar(f, `Não salvou: ${r.error?.message ?? "erro"}`, true);
  const rid = r.data.id as string;

  // foto de cada prêmio: `ranking-premio/<ranking>-<n>-<carimbo>` no bucket público (troca a anterior)
  const mexer = [1, 2, 3].filter((n) => (fotos[n - 1] instanceof File && (fotos[n - 1] as File).size > 0) || f.get(`tirar${n}`) === "on");
  if (mexer.length) {
    await garantirBucket();
    const { data: antigas } = await db().storage.from(BUCKET_AVATAR).list(PASTA_PREMIO, { limit: 100, search: rid });
    for (const n of mexer) {
      const foto = fotos[n - 1];
      const velhas = (antigas ?? []).filter((a) => a.name.startsWith(`${rid}-${n}-`)).map((a) => `${PASTA_PREMIO}/${a.name}`);
      if (foto instanceof File && foto.size > 0) {
        const ext = foto.type === "image/png" ? "png" : foto.type === "image/jpeg" ? "jpg" : "webp";
        const { error } = await db()
          .storage.from(BUCKET_AVATAR)
          .upload(`${PASTA_PREMIO}/${rid}-${n}-${Date.now().toString(36)}.${ext}`, foto, { contentType: foto.type, cacheControl: "31536000" });
        if (error) voltar(f, `Sorteio salvo, mas a foto do ${n}º prêmio não subiu: ${error.message}`, true);
      }
      if (velhas.length) await db().storage.from(BUCKET_AVATAR).remove(velhas);
    }
  }
  voltar(f, id ? "Sorteio salvo." : "Sorteio criado.");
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
  // fotos dos prêmios
  const { data: fp } = await db().storage.from(BUCKET_AVATAR).list(PASTA_PREMIO, { limit: 100, search: id });
  const fotosRk = (fp ?? []).filter((a) => a.name.startsWith(`${id}-`)).map((a) => `${PASTA_PREMIO}/${a.name}`);
  if (fotosRk.length) await db().storage.from(BUCKET_AVATAR).remove(fotosRk);
  const q = new URLSearchParams(txt(f, "volta", 400).replace(/^\?/, ""));
  q.delete("r");
  f.set("volta", q.toString());
  voltar(f, "Sorteio excluído.");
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
  voltar(f, `Aprovado: +${chancesDe(valor)} entradas.`);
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

/** Corrige o ID do pedido e/ou o valor (as entradas seguem o valor). */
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
  voltar(f, "Cadastros juntados: os pedidos e as entradas agora estão num só.");
}

/** Foto do avatar da pessoa na lista do sorteio (troca a anterior). "tirar" apaga a foto. */
export async function salvarAvatar(f: FormData) {
  await guarda();
  const id = txt(f, "id", 40);
  if (!/^[0-9a-f-]{36}$/.test(id)) voltar(f, "Cadastro inválido.", true);
  const foto = f.get("foto");
  const tirar = f.get("tirar") === "on";
  const temFoto = foto instanceof File && foto.size > 0;
  if (!temFoto && !tirar) voltar(f, "Escolha uma foto.", true);
  if (temFoto) {
    if (foto.size > 3 * 1024 * 1024) voltar(f, "Foto grande demais (máx. 3 MB).", true);
    if (!/^image\/(webp|png|jpeg)$/.test(foto.type)) voltar(f, "A foto tem que ser JPG, PNG ou WEBP.", true);
  }
  await garantirBucket();
  const { data: antigas } = await db().storage.from(BUCKET_AVATAR).list(PASTA_AVATAR, { limit: 100, search: id });
  const apagar = (antigas ?? []).filter((a) => a.name.startsWith(`${id}-`)).map((a) => `${PASTA_AVATAR}/${a.name}`);
  if (temFoto) {
    const ext = foto.type === "image/png" ? "png" : foto.type === "image/jpeg" ? "jpg" : "webp";
    const { error } = await db()
      .storage.from(BUCKET_AVATAR)
      .upload(`${PASTA_AVATAR}/${id}-${Date.now().toString(36)}.${ext}`, foto, { contentType: foto.type, cacheControl: "31536000" });
    if (error) voltar(f, `Não subiu a foto: ${error.message}`, true);
  }
  if (apagar.length) await db().storage.from(BUCKET_AVATAR).remove(apagar);
  voltar(f, temFoto ? "Foto salva." : "Foto removida.");
}

// ───────── Mercado Livre ─────────

export async function puxarVendas(f: FormData) {
  await guarda();
  const r = await sincronizarVendas(0);
  if (!r.ok) voltar(f, `Não deu pra puxar as vendas: ${r.erro}`, true);
  voltar(f, `Vendas atualizadas (${r.total ?? 0} no painel do ML${r.novas ? `, ${r.novas} novas` : ""}). Pedidos conferidos de novo.`);
}

// ───────── roleta (chamadas direto do componente, sem recarregar a página) ─────────

/** Sorteia um prêmio (3 a 10 s: espera o número público do drand). */
export async function sortearPremio(sorteioId: string, premio: 1 | 2 | 3): Promise<{ giro?: Giro; erro?: string }> {
  if (!(await isLoggedIn())) return { erro: "Entre no painel de novo." };
  if (![1, 2, 3].includes(premio) || !/^[0-9a-f-]{36}$/.test(sorteioId)) return { erro: "Pedido inválido." };
  const r = await sortear(sorteioId, premio);
  revalidatePath(AQUI);
  return r;
}

/** Confirma o ganhador (aparece na página) ou descarta (fica de fora quando esse prêmio for sorteado de novo). */
export async function decidirGanhador(giroId: string, status: "confirmado" | "descartado"): Promise<{ ok?: boolean; erro?: string }> {
  if (!(await isLoggedIn())) return { erro: "Entre no painel de novo." };
  if (!["confirmado", "descartado"].includes(status) || !/^[0-9a-f-]{36}$/.test(giroId)) return { erro: "Pedido inválido." };
  const r = await decidirGiro(giroId, status);
  revalidatePath(AQUI);
  revalidatePath("/sorteio");
  return r;
}

// ───────── Editar site (textos da página Premiações) ─────────

/** Salva os textos da página e as regras extras: valem pra qualquer sorteio (auto_config.rk_textos). */
export async function salvarTextosSite(f: FormData) {
  await guarda();
  const extras = String(f.get("descricao") ?? "")
    .split("\n")
    .map((r) => r.trim().slice(0, 300))
    .filter(Boolean)
    .slice(0, 30);
  const { error } = await db().from("auto_config").update({ rk_textos: { ...lerTextos(f), extras } }).eq("id", 1);
  if (error)
    voltar(f, /rk_textos|schema cache|column/i.test(error.message) ? "Falta rodar a parte nova do supabase/ranking.sql (coluna rk_textos) no Supabase." : `Não salvou: ${error.message}`, true);
  voltar(f, "Textos do site salvos.");
}

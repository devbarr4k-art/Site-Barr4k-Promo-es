"use server";

import { gravarInicioPromos } from "@/lib/promocoes";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { db, inserirOferta, lerConfig } from "@/lib/automacao/db";
import { capturar, disparar } from "@/lib/automacao/ciclo";
import { lerParamsAfiliado } from "@/lib/automacao/ml";
import { nomeCanal } from "@/lib/automacao/telegram";
import { processar, TEMPLATE_PADRAO } from "@/lib/automacao/oferta";
import { gravarEnsino, lerEnsino, limparEnsino } from "@/lib/automacao/ensino";
import { canalDoNicho, classificar, nichoDoCanal, nichoValido, tituloDaLegenda, juntarNichos, nichosDe } from "@/lib/automacao/nicho";
import { NICHOS } from "@/lib/config";
import { classificarOferta, novoCiclo } from "@/lib/automacao/nicho-ia";

/** nicho vindo do formulário: id válido ou null ("sem nicho") */
const nichoDo = (f: FormData, k = "nicho") => {
  const v = txt(f, k);
  return nichoValido(v) ? v : null;
};

const AQUI = "/admin/automacao";
const txt = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function guarda() {
  if (!(await isLoggedIn())) redirect("/admin");
}

function voltar(msg: string, aba = "", erro = false, extra = ""): never {
  revalidatePath(AQUI);
  refresh();
  const q = new URLSearchParams(extra);
  q.set(erro ? "erro" : "ok", msg);
  if (aba) q.set("aba", aba);
  redirect(`${AQUI}?${q}`);
}

/** aba de onde veio o formulário de canal (telegram ou whatsapp) */
const abaCanal = (f: FormData) => (txt(f, "aba") === "whatsapp" ? "whatsapp" : "telegram");

/** Token do bot do Telegram, salvo sozinho (fica na aba Telegram). */
export async function salvarBot(f: FormData) {
  await guarda();
  const token = txt(f, "bot_token");
  if (!/^\d+:[\w-]{20,}$/.test(token)) voltar("Esse token não parece do @BotFather (formato 123456789:AA…).", "telegram", true);
  const { error } = await db().from("auto_config").update({ bot_token: token }).eq("id", 1);
  if (error) voltar(`Não salvou: ${error.message}`, "telegram", true);
  voltar("Token do bot salvo.", "telegram");
}

export async function salvarConfig(f: FormData) {
  await guarda();
  const atual = await lerConfig();
  const n = (k: string, min: number, max: number, padrao: number) => {
    const v = Number(txt(f, k));
    return Number.isFinite(v) && txt(f, k) !== "" ? Math.min(max, Math.max(min, Math.round(v))) : padrao;
  };
  const novo: Record<string, unknown> = {
    hora_inicio: n("hora_inicio", 0, 23, atual.hora_inicio),
    hora_fim: n("hora_fim", 1, 24, atual.hora_fim),
    intervalo_min: n("intervalo_min", 1, 600, atual.intervalo_min),
    palavras_bloqueadas: txt(f, "palavras_bloqueadas").split(/\n|,/).map((s) => s.trim()).filter(Boolean),
    // igual ao modelo padrão = guarda vazio, assim melhorias futuras no padrão chegam sozinhas
    template: txt(f, "template").replace(/\r\n/g, "\n") === TEMPLATE_PADRAO ? "" : txt(f, "template"),
  };
  novo.intervalo_max = Math.max(novo.intervalo_min as number, n("intervalo_max", 1, 600, atual.intervalo_max));

  // token: só troca se digitou um novo (o campo vem vazio pra não expor o salvo)
  const token = txt(f, "bot_token");
  if (token) novo.bot_token = token;

  // link de afiliado do Mercado Livre: abre o link e copia matt_tool / matt_word
  const linkML = txt(f, "link_ml");
  if (linkML) {
    const p = await lerParamsAfiliado(linkML).catch(() => null);
    if (!p) voltar("Não deu pra abrir esse link do Mercado Livre. Confira e tente de novo.", "config", true);
    if (!p.matt_tool) voltar("Esse link não tem o código de afiliado (matt_tool). Gere um link no painel de afiliados do Mercado Livre e cole aqui.", "config", true);
    novo.ml_matt_tool = p.matt_tool;
    novo.ml_matt_word = p.matt_word;
  }

  const { error } = await db().from("auto_config").update(novo).eq("id", 1);
  if (error) voltar(`Não salvou: ${error.message}`, "config", true);
  if (novo.ml_matt_tool) {
    // os posts que ficaram parados por falta do link entram de novo no próximo minuto
    await db().from("auto_ofertas").delete().eq("status", "erro").ilike("motivo", "%link de afiliado%");
    await db().from("auto_grupos").update({ ultimo_post: 0 }).eq("tipo", "origem");
  }
  voltar("Configurações salvas.", "config");
}

export async function alternarAtivo(f: FormData) {
  await guarda();
  const ativo = f.get("ativo") === "1";
  await db().from("auto_config").update({ ativo, proximo_envio: null }).eq("id", 1);
  voltar(ativo ? "Disparo ligado." : "Disparo desligado.");
}

export async function alternarLinkAuto(f: FormData) {
  await guarda();
  const liga = f.get("link_auto") === "1";
  const { error } = await db().from("auto_config").update({ link_automatico: liga }).eq("id", 1);
  if (error) voltar("Rode o arquivo supabase/link-auto.sql no Supabase pra ligar essa opção.", "", true);
  voltar(
    liga
      ? "Link automático ligado: as ofertas novas já vêm com o meli.la da sua conta (por trás do achou.io/o/, que conta os cliques)."
      : "Link automático desligado: as ofertas saem com o link achou.io. Use 'Gerar link meli.la' nas que quiser.",
  );
}

export async function alternarAprovacaoAuto(f: FormData) {
  await guarda();
  const ligar = f.get("aprovar_auto") === "1";
  const { error } = await db().from("auto_config").update({ aprovacao_manual: !ligar }).eq("id", 1);
  if (error) voltar(`Não salvou: ${error.message}`, "", true);
  if (!ligar) voltar("Aprovar/Enviar automático desligado: novas ofertas esperam sua aprovação.");

  // Tudo que já estiver esperando aprovação vai direto pra fila de envio
  const { data: movidas } = await db()
    .from("auto_ofertas")
    .update({ status: "aprovada", motivo: null })
    .eq("status", "pendente")
    .neq("texto_final", "")
    .select("id");
  const qtd = movidas?.length ?? 0;
  const extra = qtd ? ` (${qtd} ${qtd === 1 ? "oferta aprovada" : "ofertas aprovadas"} da fila)` : "";

  const cfg = await lerConfig();
  if (cfg.ativo) {
    await disparar(cfg).catch(() => null);
    voltar(`Aprovar/Enviar automático ligado${extra}: tudo que cair já é aprovado e enviado.`);
  }
  voltar(`Aprovar/Enviar automático ligado${extra}. Ligue também o Disparo para enviar aos canais.`);
}

/** Botão "Gerar link meli.la": gera o meli.la da conta do dono (e aprova direto se pedido no popup). */
export async function gerarLinkOferta(f: FormData) {
  await guarda();
  const id = txt(f, "id");
  const aprovar = txt(f, "aprovar") === "1";
  const { data: o } = await db().from("auto_ofertas").select("texto_original, link_original").eq("id", id).maybeSingle();
  const oferta = o as { texto_original?: string; link_original?: string } | null;
  if (!oferta?.link_original) voltar("Não achei o link original dessa oferta.", "fila", true, txt(f, "volta"));
  const cfg = await lerConfig();
  const r = await processar(oferta!.texto_original ?? "", [oferta!.link_original!], cfg, true);
  if (!r.ok) voltar(`Não deu pra gerar o link: ${r.motivo}.`, "fila", true, txt(f, "volta"));
  const virou = /meli\.la/.test(r.linkAfiliado);
  const campos: Record<string, unknown> = { texto_final: r.texto, link_afiliado: r.linkAfiliado };
  if (aprovar && virou) {
    campos.status = "aprovada";
    campos.motivo = null;
  }
  await db().from("auto_ofertas").update(campos).eq("id", id).neq("status", "enviada");
  if (aprovar && !virou) {
    voltar("Não deu pra gerar o meli.la (verifique a extensão); a oferta continuou sem aprovar.", "fila", true, txt(f, "volta"));
  }
  if (aprovar) voltar("meli.la gerado e oferta aprovada pra fila de envio.", "fila", false, txt(f, "volta"));
  voltar(
    virou ? "meli.la gerado: o achou.io/o/ da legenda agora leva pra ele (e o clique conta no painel)." : "Link atualizado (meli.la indisponível, ficou o achou.io).",
    "fila",
    !virou,
    txt(f, "volta"),
  );
}

/** Liga vários grupos/canais do WhatsApp de uma vez (pares chat + nicho). */
export async function addVariosWhats(f: FormData) {
  await guarda();
  const chats = f.getAll("chat").map(String);
  const nichos = f.getAll("nicho").map(String);
  const { data: ja } = await db().from("auto_grupos").select("chat").eq("tipo", "destino");
  const existentes = new Set((ja ?? []).map((g) => g.chat));
  const novos = chats
    .map((chat, i) => ({ chat: chat.trim(), nicho: nichoValido(nichos[i]) ? nichos[i] : null }))
    .filter((g) => /@(g\.us|newsletter)$/i.test(g.chat) && g.nicho && !existentes.has(g.chat))
    .map((g) => ({ chat: g.chat, tipo: "destino", nicho: g.nicho }));
  if (!novos.length) voltar("Nada novo pra ligar: esses já estão nos grupos de destino.", "whatsapp");
  const { error } = await db().from("auto_grupos").insert(novos);
  if (error) voltar(`Não salvou: ${error.message}`, "whatsapp", true);
  voltar(`${novos.length} ${novos.length === 1 ? "destino ligado" : "destinos ligados"} no WhatsApp.`, "whatsapp");
}

export async function addCanal(f: FormData) {
  await guarda();
  const bruto = txt(f, "chat");
  const tipo = txt(f, "tipo") === "origem" ? "origem" : "destino";
  // grupo (…@g.us) ou canal (…@newsletter) do WhatsApp: entra pelo id, sem virar @canal do Telegram
  if (/@(g\.us|newsletter)$/i.test(bruto)) {
    const nichoW = nichoDo(f);
    const { error } = await db().from("auto_grupos").insert({ chat: bruto, tipo: "destino", ...(nichoW ? { nicho: nichoW } : {}) });
    if (error) voltar(`Não salvou: ${error.message}`, "whatsapp", true);
    voltar("Grupo do WhatsApp adicionado.", "whatsapp");
  }
  const chat = nomeCanal(bruto);
  if (!chat) voltar("Coloque o @ do canal.", "telegram", true);
  const nicho = tipo === "destino" ? nichoDo(f) : null;
  if (tipo === "destino" && !nicho) voltar("Escolha de qual nicho é esse grupo de destino.", "telegram", true);
  const { error } = await db().from("auto_grupos").insert({ chat: `@${chat}`, tipo, ...(nicho ? { nicho } : {}) });
  if (error) voltar(/nicho/.test(error.message) ? "Rode o arquivo supabase/nichos.sql no Supabase." : `Não salvou: ${error.message}`, "telegram", true);
  voltar(`@${chat} adicionado.`, "telegram");
}

/** Canal geral do WhatsApp: recebe todas as ofertas, como "Encaminhada" do canal do nicho. Só um. */
export async function definirGeral(f: FormData) {
  await guarda();
  const chat = txt(f, "chat");
  if (!/^\d+@newsletter$/i.test(chat)) voltar("Use o id do canal (…@newsletter).", "whatsapp", true);
  await db().from("auto_grupos").delete().eq("tipo", "destino").eq("nicho", "geral").like("chat", "%@newsletter");
  const { error } = await db().from("auto_grupos").insert({ chat, tipo: "destino", nicho: "geral" });
  if (error) voltar(`Não salvou: ${error.message}`, "whatsapp", true);
  voltar("Canal geral ligado.", "whatsapp");
}

/** Canal geral do Telegram: recebe todas as ofertas, encaminhadas do canal do nicho. Só um. */
export async function definirGeralTg(f: FormData) {
  await guarda();
  const chat = nomeCanal(txt(f, "chat"));
  if (!chat) voltar("Coloque o @ do canal.", "telegram", true);
  await db().from("auto_grupos").delete().eq("tipo", "destino").eq("nicho", "geral").like("chat", "@%");
  const { error } = await db().from("auto_grupos").insert({ chat: `@${chat}`, tipo: "destino", nicho: "geral" });
  if (error) voltar(`Não salvou: ${error.message}`, "telegram", true);
  voltar(`Canal geral @${chat} ligado.`, "telegram");
}

export async function removerCanal(f: FormData) {
  await guarda();
  await db().from("auto_grupos").delete().eq("id", txt(f, "id"));
  voltar("Canal removido.", abaCanal(f));
}

/** Muda o nicho de um grupo de destino (pra qual nicho ele posta). */
export async function definirNichoCanal(f: FormData) {
  await guarda();
  const { error } = await db().from("auto_grupos").update({ nicho: nichoDo(f) }).eq("id", txt(f, "id"));
  if (error) voltar("Rode o arquivo supabase/nichos.sql no Supabase.", abaCanal(f), true);
  voltar("Nicho do grupo salvo.", abaCanal(f));
}

/** Canal de origem que faz spam: pega só 1 a cada N ofertas dele. */
export async function definirRitmoCanal(f: FormData) {
  await guarda();
  const n = Math.round(Number(txt(f, "a_cada")));
  const aCada = Number.isFinite(n) && n >= 1 && n <= 20 ? n : 1;
  const { error } = await db().from("auto_grupos").update({ a_cada: aCada, contador: 0 }).eq("id", txt(f, "id")).eq("tipo", "origem");
  if (error) voltar("Rode o arquivo supabase/canais-ritmo.sql no Supabase.", "telegram", true);
  voltar(aCada === 1 ? "O canal volta a mandar todas as ofertas." : `Desse canal entra 1 a cada ${aCada} ofertas.`, "telegram");
}

/** Cria os grupos de destino de todos os nichos (@achou_auto, @achou_tech…) a partir do site. */
export async function criarDestinosNichos() {
  await guarda();
  const { data: atuais, error } = await db().from("auto_grupos").select("id, chat, nicho").eq("tipo", "destino");
  if (error) voltar("Rode o arquivo supabase/nichos.sql no Supabase.", "telegram", true);
  let novos = 0;
  for (const n of NICHOS) {
    const chat = canalDoNicho(n.id);
    if (!chat) continue;
    const ja = (atuais ?? []).find((g) => g.chat.toLowerCase() === chat.toLowerCase());
    if (ja) {
      if (!ja.nicho) await db().from("auto_grupos").update({ nicho: n.id }).eq("id", ja.id);
      continue;
    }
    await db().from("auto_grupos").insert({ chat, tipo: "destino", nicho: n.id });
    novos++;
  }
  voltar(
    `${novos ? `${novos} grupos criados` : "Os grupos já estavam aí"}. Coloque o bot como administrador em cada um pra ele conseguir postar.`,
    "telegram",
  );
}

/** Troca o nicho de uma oferta (ela muda de seção e de grupo de destino). */
export async function mudarNicho(f: FormData) {
  await guarda();
  // pode vir mais de um: a oferta sai em todos os grupos marcados
  const ids = nichosDe(f.getAll("nicho").map(String).join(","));
  const nicho = juntarNichos(ids);
  const { error } = await db().from("auto_ofertas").update({ nicho }).eq("id", txt(f, "id")).neq("status", "enviada");
  if (error) voltar("Rode o arquivo supabase/nichos.sql no Supabase.", "fila", true, txt(f, "volta"));
  const nome = ids.map((id) => NICHOS.find((n) => n.id === id)?.nome ?? id).join(" + ") || "Sem nicho";
  voltar(`Oferta vai pra ${nome}.`, "fila", false, txt(f, "volta"));
}

/** Passa o classificador de novo: nas ofertas sem nicho, ou (todas=1) em toda a fila que ainda não saiu. */
export async function reclassificar(f: FormData) {
  await guarda();
  const todas = txt(f, "todas") === "1";
  let q = db().from("auto_ofertas").select("id, texto_final, texto_original, origem, nicho").in("status", ["pendente", "aprovada", "erro"]).limit(1000);
  if (!todas) q = q.is("nicho", null);
  const { data, error } = await q;
  if (error) voltar("Rode o arquivo supabase/nichos.sql no Supabase.", "fila", true, txt(f, "volta"));
  // nicho padrão de cada canal de origem
  const { data: origens } = await db().from("auto_grupos").select("chat, nicho").eq("tipo", "origem");
  const dica = (origem: string | null) => {
    if (!origem) return null;
    const g = (origens ?? []).find((x) => x.chat === origem);
    return g?.nicho ?? nichoDoCanal(origem);
  };
  const ensino = await lerEnsino();
  let mudou = 0;
  for (const o of data ?? []) {
    // quem o operador marcou em mais de um grupo foi escolha dele: não mexe
    if (nichosDe(o.nicho).length > 1) continue;
    const nicho = classificar(tituloDaLegenda(o.texto_final || ""), o.texto_original || "", dica(o.origem), ensino);
    if (!nicho || nicho === o.nicho) continue;
    await db().from("auto_ofertas").update({ nicho }).eq("id", o.id);
    mudou++;
  }
  const total = data?.length ?? 0;
  voltar(
    total
      ? `${mudou} de ${total} ofertas ${todas ? "mudaram de grupo" : "ganharam nicho"}.${todas ? "" : " O resto você escolhe na mão."}`
      : "Nenhuma oferta pra classificar.",
    "fila",
    false,
    txt(f, "volta"),
  );
}

/** meli.la colado na oferta: confere se é da conta de afiliado configurada e troca o link no texto. */
async function aplicarMeli(f: FormData, texto: string) {
  const meli = txt(f, "meli");
  if (!meli) return { texto, link: null as string | null };
  if (!/^https?:\/\/(www\.)?meli\.la\/\w+/i.test(meli)) voltar("Cole um link que comece com https://meli.la/", "fila", true, txt(f, "volta"));
  const cfg = await lerConfig();
  const p = await lerParamsAfiliado(meli).catch(() => null);
  if (!p || p.matt_tool !== cfg.ml_matt_tool) {
    voltar("Esse meli.la não é da conta de afiliado configurada. Gere o link logado na conta do Barr4k.", "fila", true, txt(f, "volta"));
  }
  // a legenda continua com o achou.io/o/… (conta o clique) e ele passa a levar pro meli.la;
  // sem achou.io na legenda, o meli.la entra no fim
  const curto = /https:\/\/achou\.io\/o\/\S+/;
  return { texto: curto.test(texto) ? texto : `${texto}\n${meli}`, link: meli };
}

export async function mudarStatus(f: FormData) {
  await guarda();
  const status = txt(f, "status");
  if (!["aprovada", "descartada", "pendente"].includes(status)) return;
  const m = status === "descartada" ? { texto: txt(f, "texto"), link: null } : await aplicarMeli(f, txt(f, "texto"));
  const texto = m.texto;
  const dados: Record<string, unknown> = { status, motivo: null };
  if (texto) dados.texto_final = texto.slice(0, 4000);
  if (m.link) dados.link_afiliado = m.link;
  await db().from("auto_ofertas").update(dados).eq("id", txt(f, "id")).neq("status", "enviada");
  voltar(status === "aprovada" ? "Oferta aprovada: entra na fila de envio." : status === "descartada" ? "Oferta descartada." : "Voltou pra aprovação.", txt(f, "aba") || "fila", false, txt(f, "volta"));
}

export async function addOferta(f: FormData) {
  await guarda();
  const msg = txt(f, "mensagem");
  const cfg = await lerConfig();
  const r = await processar(msg, [], cfg);
  if (!r.ok) voltar(`Não entrou: ${r.motivo}.`, "fila", true, txt(f, "volta"));
  // colou dentro da seção de um nicho: entra nele; senão, o robô descobre pelo nome do produto
  novoCiclo();
  const nicho = nichoDo(f) ?? (await classificarOferta(r.titulo, msg, r.imagem, null, await lerEnsino()));
  await inserirOferta({
    origem: "manual",
    imagem: r.imagem,
    texto_original: msg,
    texto_final: r.texto,
    link_original: r.linkOriginal,
    link_afiliado: r.linkAfiliado,
    status: !cfg.aprovacao_manual ? "aprovada" : "pendente",
    nicho,
  });
  voltar(`Oferta adicionada${nicho ? ` em ${NICHOS.find((n) => n.id === nicho)?.nome}` : " (sem nicho: escolha um)"}.`, "fila", false, txt(f, "volta"));
}

export async function rodarAgora() {
  await guarda();
  const cfg = await lerConfig();
  const cap = await capturar(cfg);
  voltar(`Verifiquei os canais: ${cap.length ? cap.length + " post(s) novo(s) processado(s)" : "nada novo"}.`);
}

/** Botão "Disparar agora" de uma oferta: salva o texto editado e posta na hora. */
export async function dispararOferta(f: FormData) {
  await guarda();
  const id = txt(f, "id");
  const m = await aplicarMeli(f, txt(f, "texto"));
  if (m.texto) {
    await db()
      .from("auto_ofertas")
      .update({ texto_final: m.texto.slice(0, 4000), ...(m.link ? { link_afiliado: m.link } : {}) })
      .eq("id", id)
      .neq("status", "enviada");
  }
  const r = await disparar(await lerConfig(), true, id);
  voltar(r === "enviada" ? "Oferta disparada agora." : `Não enviou: ${r}.`, "fila", r !== "enviada", txt(f, "volta"));
}

export async function enviarAgora() {
  await guarda();
  const r = await disparar(await lerConfig(), true);
  voltar(r === "enviada" ? "Oferta enviada agora." : `Não enviou: ${r}.`, "", r !== "enviada");
}

export async function resetarTudo() {
  await guarda();
  const { data: apagadas } = await db().from("auto_ofertas").delete().eq("status", "pendente").select("id");
  await db().from("auto_grupos").update({ ultimo_post: 0 }).eq("tipo", "origem");
  const qtd = apagadas?.length ?? 0;
  voltar(
    qtd
      ? `Fila de aprovação limpa (${qtd} ${qtd === 1 ? "oferta removida" : "ofertas removidas"}). As aprovadas continuam na fila de envio.`
      : "Fila de aprovação já estava vazia. Os canais voltam a puxar as últimas promoções.",
  );
}

/** Página /promocoes começa do zero: só aparece o que for enviado a partir de agora (nada é apagado do banco). */
export async function zerarPromocoes() {
  await guarda();
  await gravarInicioPromos(new Date().toISOString());
  revalidatePath("/promocoes", "layout");
  voltar("Página de Promoções zerada: a partir de agora só aparecem as ofertas que forem enviadas daqui pra frente.");
}

/** Desfaz o "zerar": a página volta a mostrar todas as enviadas (dos últimos 30 dias). */
export async function mostrarPromocoesAntigas() {
  await guarda();
  await gravarInicioPromos(null);
  revalidatePath("/promocoes", "layout");
  voltar("Página de Promoções voltou a mostrar todas as ofertas enviadas.");
}

export async function limparEnviadas() {
  await guarda();
  const { data: apagadas } = await db().from("auto_ofertas").delete().eq("status", "enviada").select("id");
  const qtd = apagadas?.length ?? 0;
  voltar(
    qtd ? `Enviadas apagadas (${qtd} ${qtd === 1 ? "oferta removida" : "ofertas removidas"} do banco).` : "Nenhuma oferta enviada pra apagar.",
    "fila",
    false,
    "s=enviada",
  );
}

/** Salva as palavras ensinadas (aba "Ensinar o filtro"). Com reclassificar=1, passa a fila de novo. */
export async function salvarEnsino(dados: unknown, refazer: boolean): Promise<{ ok: true; mudou: number } | { ok: false; erro: string }> {
  try {
    await guarda();
    const ensino = limparEnsino(dados);
    await gravarEnsino(ensino);
    let mudou = 0;
    if (refazer) {
      const { data } = await db().from("auto_ofertas").select("id, texto_final, texto_original, origem, nicho").in("status", ["pendente", "aprovada"]).limit(1000);
      const { data: origens } = await db().from("auto_grupos").select("chat, nicho").eq("tipo", "origem");
      for (const o of data ?? []) {
        if (nichosDe(o.nicho).length > 1) continue;
        const g = (origens ?? []).find((x) => x.chat === o.origem);
        const nicho = classificar(tituloDaLegenda(o.texto_final || ""), o.texto_original || "", o.origem ? (g?.nicho ?? nichoDoCanal(o.origem)) : null, ensino);
        if (!nicho || nicho === o.nicho) continue;
        await db().from("auto_ofertas").update({ nicho }).eq("id", o.id);
        mudou++;
      }
    }
    revalidatePath(AQUI);
    return { ok: true, mudou };
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : "Não deu pra salvar." };
  }
}

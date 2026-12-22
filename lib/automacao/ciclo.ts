// Um ciclo do robô: captura posts novos dos canais de origem e posta a próxima oferta aprovada.
// Quem chama: pg_cron do Supabase, a cada minuto (ver supabase/automacao.sql).
import { db, inserirOferta, lerConfig, type Config } from "./db";
import { dentroDoHorario, proximoIntervalo } from "./agenda";
import { encaminhar, lerCanal, postar, postarFoto } from "./telegram";
import { sincronizarVendas } from "@/lib/ranking/servidor";
import { fotoComMarca, infoDoTexto } from "./imagem";
import { comEmojiDoProduto } from "./emoji";
import { ehGrupoWhats, nomeDoCanal, postarWhats, whatsForaDoAr, whatsLigado, type Encaminhar } from "./whatsapp";
import { comRodape, processar } from "./oferta";
import { ehLinkML, lerProduto } from "./ml";
import { classificar, nichoDoCanal, nichosDe } from "./nicho";
import { NICHOS } from "@/lib/config";
import { lerEnsino } from "./ensino";
import { classificarOferta, novoCiclo } from "./nicho-ia";

const POR_CANAL = 6; // posts novos processados por canal a cada minuto

export async function capturar(cfg: Config) {
  novoCiclo();
  const { data: origens } = await db().from("auto_grupos").select("*").eq("tipo", "origem").eq("ativo", true);
  const log: string[] = [];
  const ensino = origens?.length ? await lerEnsino() : {};
  for (const g of origens ?? []) {
    try {
      const posts = await lerCanal(g.chat);
      const novos = posts.filter((p) => p.id > g.ultimo_post);
      // primeira vez: não puxa o histórico inteiro, só os 2 últimos
      const fila = (g.ultimo_post ? novos : novos.slice(-2)).slice(0, POR_CANAL);
      // canal que faz spam: pega só 1 a cada N ofertas (a_cada; sem o SQL do ritmo, pega tudo)
      const aCada = typeof g.a_cada === "number" && g.a_cada > 1 ? g.a_cada : 1;
      let contador = typeof g.contador === "number" ? g.contador : 0;
      for (const p of fila) {
        const temML = [...p.links, p.texto].some((x) => /meli\.la|mercadoli[vb]re\.com/i.test(x));
        if (!temML) continue;
        const vez = contador++;
        if (vez % aCada !== 0) {
          log.push(`${p.chave}: pulado (1 a cada ${aCada})`);
          continue;
        }
        const r = await processar(p.texto, p.links.filter(ehLinkML), cfg);
        await inserirOferta({
            origem: g.chat,
            origem_post: p.chave,
            texto_original: p.texto,
            texto_final: r.ok ? r.texto : "",
            link_original: r.linkOriginal ?? null,
            link_afiliado: r.ok ? r.linkAfiliado : null,
            // Aprovar/Enviar automático ligado (aprovacao_manual = false) → já entra aprovada na fila de envio
            status: r.ok ? (!cfg.aprovacao_manual ? "aprovada" : "pendente") : "erro",
            motivo: r.ok ? null : r.motivo,
            imagem: r.ok ? r.imagem : null,
            // nicho pelas palavras do produto; sem certeza, o Gemini olha a foto e o nome;
            // por último o canal de origem desempata (nicho padrão dele ou o @)
            nicho: r.ok
              ? await classificarOferta(r.titulo, p.texto, r.imagem, g.nicho ?? nichoDoCanal(g.chat), ensino)
              : classificar("", p.texto, g.nicho ?? nichoDoCanal(g.chat), ensino),
          });
        log.push(`${p.chave}: ${r.ok ? "ok" : r.motivo}`);
      }
      const maior = fila.length ? fila[fila.length - 1].id : posts.length && !g.ultimo_post ? posts[posts.length - 1].id : g.ultimo_post;
      const mudou = { ...(maior > g.ultimo_post ? { ultimo_post: maior } : {}), ...(typeof g.contador === "number" && contador !== g.contador ? { contador } : {}) };
      if (Object.keys(mudou).length) await db().from("auto_grupos").update(mudou).eq("id", g.id);
    } catch (e) {
      log.push(`${g.chat}: ${(e as Error).message}`);
    }
  }
  return log;
}

/** Posta a próxima oferta aprovada; com `id`, posta essa oferta (botão "Disparar agora"). */
export async function disparar(cfg: Config, forcar = false, id?: string) {
  if (!forcar) {
    if (!cfg.ativo) return "disparo desligado";
    if (!dentroDoHorario(cfg)) return "fora do horário";
    if (cfg.proximo_envio && new Date(cfg.proximo_envio) > new Date()) return "aguardando intervalo";
  }
  // Não tem grupo geral: cada grupo de destino posta só o seu nicho.
  const { data: grupos, error: erroGrupos } = await db().from("auto_grupos").select("chat, nicho").eq("tipo", "destino").eq("ativo", true);
  if (erroGrupos) return /nicho/.test(erroGrupos.message) ? "rode o supabase/nichos.sql no Supabase" : erroGrupos.message;
  const porNicho = (grupos ?? []).filter((g) => g.nicho && g.nicho !== GERAL) as { chat: string; nicho: string }[];
  // canal geral do WhatsApp: recebe tudo, como "Encaminhada" do canal do nicho
  const gerais = (grupos ?? []).filter((g) => g.nicho === GERAL && ehGrupoWhats(g.chat)).map((g) => g.chat);
  // canal geral do Telegram (@achou_ofertas): recebe tudo, encaminhado do canal do nicho
  const geraisTg = (grupos ?? []).filter((g) => g.nicho === GERAL && !ehGrupoWhats(g.chat)).map((g) => g.chat);
  const atendidos = [...new Set(porNicho.map((g) => UNIDO_DESTINO(g.nicho)))];
  if (!atendidos.length) return "nenhum grupo de destino com nicho (Canais → Criar os grupos por nicho)";

  // a oferta pode ter mais de um nicho ("games,casa"): vai pra todos os grupos deles
  const busca = db().from("auto_ofertas").select("*");
  const { data: candidatas } = await (id
    ? busca.eq("id", id).in("status", ["pendente", "aprovada", "erro"]).limit(1)
    : busca.eq("status", "aprovada").not("nicho", "is", null).order("criado_em").limit(40));
  const oferta = (candidatas ?? []).find((o) => id || nichosDe(o.nicho).some((x) => atendidos.includes(x)));
  if (!oferta) return id ? "oferta não encontrada (já foi enviada?)" : "fila vazia";
  if (!oferta.texto_final) return "oferta sem texto";
  const nichos = nichosDe(oferta.nicho);
  if (!nichos.length) return "escolha o nicho da oferta antes de enviar";
  const destinos = porNicho.filter((g) => nichos.includes(UNIDO_DESTINO(g.nicho)));
  if (!destinos.length) return `o grupo de ${nichos.join(", ")} não está em Canais`;
  // token do bot só é obrigatório se houver canal de Telegram entre os destinos
  if (!cfg.bot_token && (geraisTg.length || destinos.some((d) => !ehGrupoWhats(d.chat)))) return "falta o token do bot";

  const erros: string[] = [];
  let enviou = false;
  // foto do produto (a vitrine do link original tem a imagem); sem foto, vai só o texto
  const foto = oferta.imagem ?? (oferta.link_original ? await lerProduto(oferta.link_original).then((p) => p?.imagem ?? null).catch(() => null) : null);
  const info = infoDoTexto(oferta.texto_final);
  // a arte leva o nome do grupo de cada nicho ("ACHOU | Perfumes"); a mesma arte vai pro Telegram e pro WhatsApp dele
  const artes = new Map<string, ArrayBuffer | null>();
  const arteDo = async (nicho: string) => {
    if (artes.has(nicho)) return artes.get(nicho)!;
    const grupo = NICHOS.find((n) => n.id === nicho)?.nome.replace(/^ACHOU\s*/i, "") ?? null;
    const png = foto ? await fotoComMarca(foto, grupo, info).catch(() => null) : null;
    artes.set(nicho, png);
    return png;
  };
  // rodapé "Buscando outra coisa? … achou.io/grupos" no fim de toda legenda
  // 🔥 do título vira o emoji do produto (📚 livro, 🎧 fone…) ou do grupo
  const legenda = comRodape(comEmojiDoProduto(oferta.texto_final, oferta.nicho));
  // com o número fora do ar não insiste em mandar: cada tentativa só atrapalha a reconexão
  const foraDoAr = whatsLigado() && destinos.some((d) => ehGrupoWhats(d.chat)) ? await whatsForaDoAr() : null;
  let avisouWhats = false;
  let fonte: { chat: string; nicho: string; png: ArrayBuffer | null } | null = null;
  let fonteTg: { chat: string; msg: number | null; png: ArrayBuffer | null } | null = null;
  for (const d of destinos) {
    const png = await arteDo(UNIDO_DESTINO(d.nicho));
    try {
      if (ehGrupoWhats(d.chat)) {
        if (!whatsLigado()) throw new Error("WhatsApp não configurado (falta a Evolution na Vercel)");
        if (foraDoAr) {
          if (!avisouWhats) erros.push(foraDoAr);
          avisouWhats = true;
          continue;
        }
        await postarWhats(d.chat, legenda, png);
        if (!fonte && /@newsletter$/i.test(d.chat)) fonte = { chat: d.chat, nicho: UNIDO_DESTINO(d.nicho), png };
      } else {
        const msg = png ? await postarFoto(cfg.bot_token, d.chat, png, legenda) : await postar(cfg.bot_token, d.chat, legenda);
        if (!fonteTg) fonteTg = { chat: d.chat, msg, png };
      }
      enviou = true;
    } catch (e) {
      erros.push(`${d.chat}: ${(e as Error).message}`);
    }
  }
  // depois do canal do nicho, a mesma postagem vai pro canal geral, encaminhada dele (uma vez por oferta)
  if (fonte && gerais.length) {
    const n = NICHOS.find((x) => x.id === fonte!.nicho);
    const enc: Encaminhar = { jid: fonte.chat, name: (await nomeDoCanal(fonte.chat).catch(() => null)) ?? `${n?.nome ?? "ACHOU"} ${n?.emoji ?? ""}`.trim() };
    for (const g of gerais) {
      try {
        await postarWhats(g, legenda, fonte.png, enc);
      } catch (e) {
        erros.push(`${g} (geral): ${(e as Error).message}`);
      }
    }
  }
  // geral do Telegram: encaminha a postagem do canal do nicho; se não deu pra postar no nicho, posta direto
  for (const g of geraisTg) {
    try {
      if (fonteTg?.msg) await encaminhar(cfg.bot_token, fonteTg.chat, fonteTg.msg, g);
      else {
        const png = fonteTg?.png ?? (await arteDo(UNIDO_DESTINO(destinos[0].nicho)));
        if (png) await postarFoto(cfg.bot_token, g, png, legenda);
        else await postar(cfg.bot_token, g, legenda);
      }
      enviou = true;
    } catch (e) {
      erros.push(`${g} (geral): ${(e as Error).message}`);
    }
  }
  const agora = new Date();
  await db()
    .from("auto_ofertas")
    .update(
      enviou
        ? { status: "enviada", enviado_em: agora.toISOString(), motivo: erros.join(" · ") || null }
        : { status: "erro", motivo: erros.join(" · ") },
    )
    .eq("id", oferta.id);
  await db()
    .from("auto_config")
    .update({
      proximo_envio: new Date(agora.getTime() + proximoIntervalo(cfg)).toISOString(),
      ultimo_erro: erros.length ? erros.join(" · ") : null,
    })
    .eq("id", 1);
  return enviou ? "enviada" : `erro: ${erros.join(" · ")}`;
}

// "nicho" do canal geral em auto_grupos
export const GERAL = "geral";

// grupo de destino antigo de Informática ("tech") posta as ofertas do Games
function UNIDO_DESTINO(n: string) {
  return n === "tech" ? "games" : n;
}

/** Ciclo completo, com trava: no máximo um a cada 40 s, mesmo se chamarem várias vezes. */
export async function ciclo() {
  const limite = new Date(Date.now() - 40_000).toISOString();
  const { data: pegou } = await db()
    .from("auto_config")
    .update({ ultimo_ciclo: new Date().toISOString() })
    .eq("id", 1)
    .or(`ultimo_ciclo.is.null,ultimo_ciclo.lt.${limite}`)
    .select("id");
  if (!pegou?.length) return { pulou: true };
  const cfg = await lerConfig();
  const captura = await capturar(cfg);
  const disparo = await disparar(cfg);
  // sorteio de compradores: confere os pedidos com o painel de afiliado do ML (no máximo a cada 10 min)
  const ranking = await sincronizarVendas(600).catch((e) => ({ ok: false, erro: (e as Error).message }));
  return { captura, disparo, ranking };
}

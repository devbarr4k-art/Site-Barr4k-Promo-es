// Envio no WhatsApp pela Evolution API (roda no Railway, conectada por QR a um chip próprio).
// Liga só quando EVOLUTION_URL, EVOLUTION_KEY e EVOLUTION_INSTANCE estão nas variáveis da Vercel.
const base = (process.env.EVOLUTION_URL ?? "").replace(/\/$/, "");
const key = process.env.EVOLUTION_KEY ?? "";
const instancia = process.env.EVOLUTION_INSTANCE ?? "";

export const whatsLigado = () => !!(base && key && instancia);

/** É um destino de WhatsApp? (grupo termina em @g.us; canal, em @newsletter) */
export const ehGrupoWhats = (chat: string) => /@(g\.us|s\.whatsapp\.net|newsletter)$/i.test(chat.trim());

/** Estado da conexão do número: conectado / conectando / desligado / off (não configurado). */
export async function statusWhats(): Promise<"conectado" | "conectando" | "desligado" | "off"> {
  if (!whatsLigado()) return "off";
  try {
    const r = await fetch(`${base}/instance/connectionState/${instancia}`, { headers: { apikey: key }, signal: AbortSignal.timeout(12000) });
    const j = (await r.json().catch(() => ({}))) as { instance?: { state?: string } };
    const s = j?.instance?.state;
    return s === "open" ? "conectado" : s === "connecting" ? "conectando" : "desligado";
  } catch {
    return "desligado";
  }
}

/** QR code pra conectar o número (base64 de imagem), ou {conectado:true} se já está ligado. */
export async function qrWhats(): Promise<{ qr?: string; conectado?: boolean; erro?: string }> {
  if (!whatsLigado()) return { erro: "WhatsApp não configurado na Vercel (Evolution)." };
  try {
    const r = await fetch(`${base}/instance/connect/${instancia}`, { headers: { apikey: key }, signal: AbortSignal.timeout(15000) });
    const j = (await r.json().catch(() => ({}))) as { base64?: string; qrcode?: { base64?: string }; instance?: { state?: string }; state?: string };
    if (j?.instance?.state === "open" || j?.state === "open") return { conectado: true };
    const qr = j?.base64 ?? j?.qrcode?.base64;
    return qr ? { qr } : { erro: "A Evolution não devolveu o QR. Tente de novo em instantes." };
  } catch (e) {
    return { erro: (e as Error).message };
  }
}

async function chamar(caminho: string, corpo: unknown) {
  const r = await fetch(`${base}/${caminho}/${instancia}`, {
    method: "POST",
    headers: { "content-type": "application/json", apikey: key },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(25000),
  });
  const j = (await r.json().catch(() => ({}))) as { message?: string; error?: string; status?: string };
  if (!r.ok) throw new Error(traduzir(j.message || j.error || `Evolution respondeu ${r.status}`));
  return j;
}

/** Posta no grupo: foto com legenda, ou só texto quando não tem foto. */
export type Encaminhar = { jid: string; name: string };

/**
 * Posta no grupo: foto com legenda, ou só texto quando não tem foto.
 * `encaminhar`: aparece como "Encaminhada" desse canal, com o botão "Ver canal"
 * (precisa da Evolution da ACHOU: github.com/devbarr4k-art/evolution-achou).
 */
export async function postarWhats(grupo: string, texto: string, foto?: ArrayBuffer | null, encaminhar?: Encaminhar) {
  const number = grupo.trim();
  const extra = encaminhar ? { forwardedNewsletter: { jid: encaminhar.jid, name: encaminhar.name } } : {};
  if (foto) {
    const base64 = Buffer.from(foto).toString("base64");
    await chamar("message/sendMedia", { number, mediatype: "image", mimetype: "image/png", fileName: "oferta.png", caption: texto, media: base64, ...extra });
    return;
  }
  await chamar("message/sendText", { number, text: texto, ...extra });
}

/** Nome do canal como está no WhatsApp ("ACHOU Esportes 🥇"); null se a Evolution não souber. */
export async function nomeDoCanal(jid: string): Promise<string | null> {
  const chats = await postarEvo<ChatEvo[]>("chat/findChats", { where: { remoteJid: jid } });
  const c = (Array.isArray(chats) ? chats : []).find((x) => (x.remoteJid || x.id) === jid);
  return c?.name?.trim() || null;
}

type ChatEvo = {
  remoteJid?: string;
  id?: string;
  name?: string;
  pushName?: string;
  lastMessage?: { message?: { conversation?: string; extendedTextMessage?: { text?: string }; imageMessage?: { caption?: string } } };
};
const textoDe = (m?: ChatEvo["lastMessage"]) =>
  (m?.message?.conversation || m?.message?.extendedTextMessage?.text || m?.message?.imageMessage?.caption || "").trim().slice(0, 80);

async function postarEvo<T>(caminho: string, corpo: unknown): Promise<T | null> {
  try {
    const r = await fetch(`${base}/${caminho}/${instancia}`, {
      method: "POST",
      headers: { "content-type": "application/json", apikey: key },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(25000),
    });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Versão da Evolution (canais do WhatsApp só funcionam nas versões novas). */
export async function versaoEvolution(): Promise<string | null> {
  try {
    const r = await fetch(`${base}/`, { headers: { apikey: key }, signal: AbortSignal.timeout(10000) });
    const j = (await r.json().catch(() => ({}))) as { version?: string };
    return j.version ?? null;
  } catch {
    return null;
  }
}

/** Procura em qualquer nível da mensagem um { newsletterJid, newsletterName } (postagem de canal encaminhada). */
function achaCanais(v: unknown, achou: (id: string, nome?: string) => void, fundo = 0) {
  if (!v || typeof v !== "object" || fundo > 12) return;
  const o = v as Record<string, unknown>;
  if (typeof o.newsletterJid === "string") achou(o.newsletterJid, typeof o.newsletterName === "string" ? o.newsletterName : undefined);
  for (const x of Object.values(o)) achaCanais(x, achou, fundo + 1);
}

export type DestinoWhats = { id: string; nome: string; canal?: boolean; ultima?: string };

/**
 * Grupos e canais do WhatsApp do número conectado (pra escolher onde postar).
 * O WhatsApp não lista canais: um canal só aparece aqui depois que passa uma mensagem nele
 * com o número conectado (ex.: o dono posta "casa" no ACHOU Casa). O texto da última
 * mensagem vem junto, pra saber qual canal é qual.
 */
export async function listarGruposWhats(): Promise<DestinoWhats[]> {
  const r = await fetch(`${base}/group/fetchAllGroups/${instancia}?getParticipants=false`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error(`Evolution respondeu ${r.status}`);
  const j = (await r.json().catch(() => [])) as { id?: string; subject?: string }[];
  const grupos = (Array.isArray(j) ? j : []).filter((g) => g.id).map((g) => ({ id: g.id!, nome: g.subject || g.id! }));

  const canais = new Map<string, DestinoWhats>();
  const somar = (id: string, nome?: string, ultima?: string) => {
    if (!/@newsletter$/.test(id)) return;
    const atual = canais.get(id);
    canais.set(id, { id, canal: true, nome: nome || atual?.nome || "Canal do WhatsApp", ultima: ultima || atual?.ultima });
  };
  // 1) conversas do número (a Evolution guarda a última mensagem de cada uma)
  const chats = await postarEvo<ChatEvo[]>("chat/findChats", {});
  for (const c of Array.isArray(chats) ? chats : []) somar(c.remoteJid || c.id || "", c.name || c.pushName, textoDe(c.lastMessage));
  // 2) versões novas da Evolution têm uma rota só de canais
  const ch = await postarEvo<{ records?: { remoteJid?: string }[] } | { remoteJid?: string }[]>("chat/findChannels", { page: 1, limit: 100 });
  const lista = Array.isArray(ch) ? ch : (ch?.records ?? []);
  for (const c of lista) somar(c.remoteJid || "");
  // 3) mensagens recentes. A Evolution descarta o que chega DE um canal, mas guarda as conversas normais:
  //    uma postagem de canal ENCAMINHADA pro número do robô traz o id e o nome do canal
  //    (forwardedNewsletterMessageInfo). É assim que o painel descobre os canais.
  const msgs = await postarEvo<{ messages?: { records?: unknown[] } }>("chat/findMessages", { where: {}, page: 1, offset: 1000 });
  for (const m of msgs?.messages?.records ?? []) {
    achaCanais(m, (id, nome) => somar(id, nome));
    const r = m as { key?: { remoteJid?: string }; message?: NonNullable<ChatEvo["lastMessage"]>["message"] };
    somar(r.key?.remoteJid || "", undefined, textoDe({ message: r.message }));
  }

  return [...canais.values(), ...grupos];
}

function traduzir(m: string) {
  if (/not found|instance/i.test(m)) return "Número do WhatsApp não conectado na Evolution (leia o QR de novo)";
  if (/not.*group|participant|forbidden/i.test(m)) return "O número precisa ser administrador do grupo pra postar";
  return m;
}

/** Teste do painel: devolve a resposta crua da Evolution (texto e, se der, foto). */
export async function testarWhats(chat: string, fotoUrl: string | null, encaminhar?: Encaminhar) {
  const extra = encaminhar ? { forwardedNewsletter: encaminhar } : {};
  const crua = async (caminho: string, corpo: unknown) => {
    try {
      const r = await fetch(`${base}/${caminho}/${instancia}`, {
        method: "POST",
        headers: { "content-type": "application/json", apikey: key },
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(25000),
      });
      return { status: r.status, corpo: await r.json().catch(() => null) };
    } catch (e) {
      return { status: 0, corpo: (e as Error).message };
    }
  };
  const texto = await crua("message/sendText", { number: chat, text: "Teste da ACHOU (pode apagar)", ...extra });
  const foto = fotoUrl ? await crua("message/sendMedia", { number: chat, mediatype: "image", mimetype: "image/jpeg", fileName: "teste.jpg", caption: "Teste com foto (pode apagar)", media: fotoUrl, ...extra }) : null;
  return { texto, foto };
}

/** Diagnóstico (painel): últimas mensagens que a Evolution guardou de um grupo/canal, com o status de entrega. */
export async function ultimasMensagens(jid: string, limite = 10) {
  const r = await postarEvo<unknown>("chat/findMessages", { where: { key: { remoteJid: jid } }, page: 1, offset: limite });
  const lista = (Array.isArray(r) ? r : ((r as { messages?: { records?: unknown[] } })?.messages?.records ?? [])) as Record<string, unknown>[];
  return lista.slice(0, limite).map((m) => {
    const msg = (m.message ?? {}) as Record<string, { caption?: string; text?: string } | string>;
    const corpo = msg.imageMessage as { caption?: string } | undefined;
    const ext = msg.extendedTextMessage as { text?: string } | undefined;
    return {
      quando: m.messageTimestamp,
      tipo: m.messageType,
      status: m.status ?? (m.MessageUpdate as { status?: string }[] | undefined)?.at?.(-1)?.status ?? null,
      deMim: (m.key as { fromMe?: boolean } | undefined)?.fromMe ?? null,
      texto: String(corpo?.caption ?? ext?.text ?? msg.conversation ?? "").slice(0, 80),
    };
  });
}

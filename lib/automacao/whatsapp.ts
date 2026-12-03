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
export async function postarWhats(grupo: string, texto: string, foto?: ArrayBuffer | null) {
  const number = grupo.trim();
  if (foto) {
    const base64 = Buffer.from(foto).toString("base64");
    await chamar("message/sendMedia", { number, mediatype: "image", mimetype: "image/png", fileName: "oferta.png", caption: texto, media: base64 });
    return;
  }
  await chamar("message/sendText", { number, text: texto });
}

/** Grupos e canais do WhatsApp do número conectado (pra escolher onde postar). */
export async function listarGruposWhats(): Promise<{ id: string; nome: string; canal?: boolean }[]> {
  const r = await fetch(`${base}/group/fetchAllGroups/${instancia}?getParticipants=false`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error(`Evolution respondeu ${r.status}`);
  const j = (await r.json().catch(() => [])) as { id?: string; subject?: string }[];
  const grupos = (Array.isArray(j) ? j : []).filter((g) => g.id).map((g) => ({ id: g.id!, nome: g.subject || g.id! }));
  // canais (…@newsletter) aparecem nas conversas do número; se a Evolution não listar, fica só com os grupos
  const canais = await fetch(`${base}/chat/findChats/${instancia}`, {
    method: "POST",
    headers: { "content-type": "application/json", apikey: key },
    body: "{}",
    signal: AbortSignal.timeout(25000),
  })
    .then((x) => (x.ok ? x.json() : []))
    .then((l: { remoteJid?: string; id?: string; name?: string; pushName?: string }[]) =>
      (Array.isArray(l) ? l : [])
        .map((c) => ({ id: c.remoteJid || c.id || "", nome: c.name || c.pushName || "" }))
        .filter((c) => /@newsletter$/.test(c.id))
        .map((c) => ({ id: c.id, nome: c.nome || c.id, canal: true })),
    )
    .catch(() => []);
  return [...canais, ...grupos];
}

function traduzir(m: string) {
  if (/not found|instance/i.test(m)) return "Número do WhatsApp não conectado na Evolution (leia o QR de novo)";
  if (/not.*group|participant|forbidden/i.test(m)) return "O número precisa ser administrador do grupo pra postar";
  return m;
}

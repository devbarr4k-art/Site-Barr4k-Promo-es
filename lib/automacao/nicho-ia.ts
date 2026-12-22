// Nicho pela FOTO do produto + nome, com o Gemini do Google (plano grátis).
// Entra quando as palavras-chave não têm certeza (nada bateu, ou dois grupos quase empatados)
// e quando elas discordam do canal de origem (webcam num canal de carro: confere qual dos dois tem razão).
// Sem GEMINI_API_KEY na Vercel, cota do dia estourada ou erro: vale o filtro de palavras de sempre.
import { NICHOS } from "@/lib/config";
import { classificar, comExtras, nichoValido, pontosComCanal, pontosDoProduto, type Ensino } from "./nicho";

// o modelo leve tem a maior cota grátis; se o nome sair do ar, tenta o Flash normal
const MODELOS = [process.env.GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-flash-latest"].filter(Boolean) as string[];
const URL_API = "https://generativelanguage.googleapis.com/v1beta/models";
const TEMPO = 15_000;
// o plano grátis tem limite por minuto: no máximo 4 perguntas por ciclo do robô
const POR_CICLO = 4;
let restantes = POR_CICLO;

export const iaLigada = () => !!process.env.GEMINI_API_KEY;
/** Chamado no começo de cada ciclo do robô. */
export const novoCiclo = () => void (restantes = POR_CICLO);

/** As palavras-chave têm certeza? (um grupo com pontos bons e folga sobre o segundo) */
export function certeza(pontos: Record<string, number>) {
  const l = Object.entries(pontos).sort((a, b) => b[1] - a[1]);
  if (!l.length) return null;
  const [primeiro, segundo] = l;
  return primeiro[1] >= 4 && primeiro[1] - (segundo?.[1] ?? 0) >= 3 ? primeiro[0] : null;
}

/** Baixa a foto do produto e devolve em base64 (o Gemini recebe a imagem dentro do pedido). */
async function fotoBase64(url: string | null) {
  if (!url || !/^https:\/\//.test(url)) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8_000) });
    const tipo = (r.headers.get("content-type") ?? "").split(";")[0];
    if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(tipo)) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    return buf.length < 4 * 1024 * 1024 ? { mime_type: tipo, data: buf.toString("base64") } : null;
  } catch {
    return null;
  }
}

/** Pergunta ao Gemini o grupo do produto olhando a foto e o nome. null = não deu (sem chave, cota, erro ou "nenhum"). */
export async function nichoPelaFoto(titulo: string, texto: string, imagem: string | null, dica: string | null = null): Promise<string | null> {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave || !titulo || restantes <= 0) return null;
  restantes--;
  const grupos = NICHOS.map((n) => `- ${n.id}: ${n.nome.replace(/^ACHOU\s*/i, "")} (${n.desc})`).join("\n");
  const pergunta =
    `Em qual grupo de ofertas este produto do Mercado Livre se encaixa melhor?\n\n` +
    `Produto: ${titulo}\n\nPost da oferta:\n${texto.slice(0, 1200)}\n\n` +
    `Grupos:\n${grupos}\n\n` +
    (dica && nichoValido(dica)
      ? `Pista: o canal de onde veio costuma postar coisas do grupo "${dica}". Use só se o produto combinar com esse grupo.\n\n`
      : "") +
    `Decida pelo que o produto É e pra que serve (olhe a foto), não por uma palavra solta: ` +
    `quebra-sol de para-brisa com "protetor solar" no nome é de carro (auto); kit manicure tem alicate mas é beleza; ` +
    `meia da Puma é esportes; garra jacaré / cabo "chupeta" de bateria é de carro (auto); capa de chave de carro é auto; ` +
    `lavadora de alta pressão e limpa para-brisa são auto; webcam é games. Se nenhum grupo servir, responda "nenhum".`;
  const foto = await fotoBase64(imagem);
  const corpo = JSON.stringify({
    contents: [{ role: "user", parts: [...(foto ? [{ inline_data: foto }] : []), { text: pergunta }] }],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 50,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: { nicho: { type: "STRING", enum: [...NICHOS.map((n) => n.id), "nenhum"] } },
        required: ["nicho"],
      },
    },
  });
  for (const modelo of MODELOS) {
    try {
      const r = await fetch(`${URL_API}/${modelo}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": chave },
        body: corpo,
        signal: AbortSignal.timeout(TEMPO),
      });
      // modelo com outro nome hoje: tenta o próximo da lista
      if (r.status === 404) continue;
      if (!r.ok) {
        // 429 = cota grátis do minuto/dia acabou; volta pras palavras sem gastar mais nada neste ciclo
        if (r.status === 429) restantes = 0;
        console.error("nicho pela foto:", r.status, (await r.text()).slice(0, 200));
        return null;
      }
      const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const saida = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      const id = (JSON.parse(saida) as { nicho?: string }).nicho;
      return id && nichoValido(id) ? id : null;
    } catch (e) {
      console.error("nicho pela foto:", (e as Error).message);
      return null;
    }
  }
  return null;
}

/**
 * Nicho da oferta: palavras-chave + o canal de origem (pesa bastante) quando têm certeza e concordam com o canal;
 * senão o Gemini olha a foto e o nome (com o canal como pista); se ele não responder, vale o que as palavras deram.
 */
export async function classificarOferta(titulo: string, texto: string, imagem: string | null, dica: string | null, ensino?: Ensino | null) {
  const canal = dica && nichoValido(dica) ? dica : null;
  const certo = certeza(pontosComCanal(titulo, texto, canal, ensino));
  // o canal sozinho não dá certeza: se nada no nome do produto aponta pro grupo, o Gemini confere a foto
  const soPeloCanal = certo !== null && !((pontosDoProduto(titulo, "", ensino)[certo] ?? 0) > 0);
  const revisar = !certo || soPeloCanal || (canal !== null && certo !== canal);
  const ia = revisar ? await nichoPelaFoto(titulo, texto, imagem, canal) : null;
  const principal = ia ?? certo ?? classificar(titulo, texto, canal, ensino);
  // alguns produtos entram em dois grupos (short de academia: Esportes + Moda; cadeira gamer e TV: Games + Casa)
  return comExtras(titulo, principal);
}

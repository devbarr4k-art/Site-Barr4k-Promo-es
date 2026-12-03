// Nicho pela FOTO do produto + nome, com o Claude. Só entra quando as palavras-chave não têm certeza
// (nada bateu, ou dois grupos quase empatados). Sem ANTHROPIC_API_KEY na Vercel, fica desligado
// e vale o filtro de palavras de sempre.
import Anthropic from "@anthropic-ai/sdk";
import { NICHOS } from "@/lib/config";
import { classificar, nichoValido, pontosDoProduto, type Ensino } from "./nicho";

let cliente: Anthropic | null = null;
const ia = () => {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  // o ciclo do robô tem tempo curto: uma tentativa extra e 25 s no máximo
  cliente ??= new Anthropic({ timeout: 25_000, maxRetries: 1 });
  return cliente;
};

export const iaLigada = () => !!process.env.ANTHROPIC_API_KEY;

/** As palavras-chave têm certeza? (um grupo com pontos bons e folga sobre o segundo) */
function certeza(pontos: Record<string, number>) {
  const l = Object.entries(pontos).sort((a, b) => b[1] - a[1]);
  if (!l.length) return null;
  const [primeiro, segundo] = l;
  return primeiro[1] >= 4 && primeiro[1] - (segundo?.[1] ?? 0) >= 3 ? primeiro[0] : null;
}

/** Pergunta ao Claude o grupo do produto olhando a foto e o nome. null = não deu (sem chave, erro ou "nenhum"). */
export async function nichoPelaFoto(titulo: string, texto: string, imagem: string | null): Promise<string | null> {
  const c = ia();
  if (!c || !titulo) return null;
  const grupos = NICHOS.map((n) => `- ${n.id}: ${n.nome.replace(/^ACHOU\s*/i, "")} (${n.desc})`).join("\n");
  const conteudo: Anthropic.ContentBlockParam[] = [];
  if (imagem && /^https:\/\//.test(imagem)) conteudo.push({ type: "image", source: { type: "url", url: imagem } });
  conteudo.push({
    type: "text",
    text:
      `Em qual grupo de ofertas este produto do Mercado Livre se encaixa melhor?\n\n` +
      `Produto: ${titulo}\n\nPost da oferta:\n${texto.slice(0, 1200)}\n\n` +
      `Grupos:\n${grupos}\n\n` +
      `Decida pelo que o produto É e pra que serve (olhe a foto), não por uma palavra solta: ` +
      `kit manicure tem alicate mas é beleza; meia da Puma é esportes. ` +
      `Se nenhum grupo servir, responda "nenhum".`,
  });
  try {
    const r = await c.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2048,
      output_config: {
        effort: "low",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: { nicho: { type: "string", enum: [...NICHOS.map((n) => n.id), "nenhum"] } },
            required: ["nicho"],
            additionalProperties: false,
          },
        },
      },
      messages: [{ role: "user", content: conteudo }],
    });
    if (r.stop_reason !== "end_turn") return null;
    const bloco = r.content.find((b) => b.type === "text");
    if (!bloco || bloco.type !== "text") return null;
    const id = (JSON.parse(bloco.text) as { nicho?: string }).nicho;
    return id && nichoValido(id) ? id : null;
  } catch (e) {
    // foto que o Claude não consegue abrir: tenta de novo só com o texto
    if (imagem && e instanceof Anthropic.BadRequestError) return nichoPelaFoto(titulo, texto, null);
    console.error("nicho pela foto:", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : (e as Error).message);
    return null;
  }
}

/**
 * Nicho da oferta: palavras-chave quando têm certeza; senão o Claude olha a foto e o nome;
 * se nada disso resolver, o filtro de palavras com a dica do canal de origem (como antes).
 */
export async function classificarOferta(titulo: string, texto: string, imagem: string | null, dica: string | null, ensino?: Ensino | null) {
  const certo = certeza(pontosDoProduto(titulo, texto, ensino));
  if (certo) return certo;
  return (await nichoPelaFoto(titulo, texto, imagem)) ?? classificar(titulo, texto, dica, ensino);
}

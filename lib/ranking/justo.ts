// Sorteio verificável (mesma conta do site do Barr4k). Roda igual no servidor (na hora de sortear)
// e no navegador de qualquer pessoa (botão "Conferir" na página /sorteio), então dá pra refazer a conta.
//
//   lista      = cada participante numa linha "nome:entradas", na ordem gravada
//   hash_lista = SHA-256(lista)
//   aleatório  = rodada do drand escolhida quando a lista foi congelada (o número ainda não existia)
//   bilhete    = SHA-256(hash_lista + ":" + aleatório) como número, módulo total de entradas
//   ganhador   = dono do bilhete, contando as entradas na ordem da lista

export type Entrada = { label: string; weight: number };

// drand "quicknet": um número novo a cada 3 segundos, assinado por dezenas de organizações independentes
export const DRAND_CHAIN = "52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971";
export const DRAND_GENESIS = 1692803367; // segundos
export const DRAND_PERIOD = 3;
export const DRAND_RELAYS = ["https://api.drand.sh", "https://drand.cloudflare.com"];

export const drandRoundUrl = (round: number, relay = DRAND_RELAYS[0]) => `${relay}/${DRAND_CHAIN}/public/${round}`;
/** Momento (ms) em que a rodada é publicada. */
export const drandRoundTime = (round: number) => (DRAND_GENESIS + (round - 1) * DRAND_PERIOD) * 1000;

const toHex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const hexToBytes = (hex: string): Uint8Array<ArrayBuffer> => new Uint8Array((hex.match(/../g) ?? []).map((h) => parseInt(h, 16)));

export const sha256Hex = async (data: string | Uint8Array<ArrayBuffer>) =>
  toHex(await crypto.subtle.digest("SHA-256", typeof data === "string" ? new TextEncoder().encode(data) : data));

/** O texto exato que entra no hash da lista. */
export const textoDaLista = (lista: Entrada[]) => lista.map((e) => `${e.label}:${e.weight}`).join("\n");

/** No drand, o número aleatório é o SHA-256 da assinatura da rodada. */
export const drandConfere = async (assinatura: string, aleatorio: string) => (await sha256Hex(hexToBytes(assinatura))) === aleatorio.toLowerCase();

/** Bilhete sorteado e a posição do ganhador na lista. */
export async function escolherGanhador(lista: Entrada[], hashLista: string, aleatorio: string) {
  const total = lista.reduce((s, e) => s + e.weight, 0);
  const h = await sha256Hex(`${hashLista}:${aleatorio}`);
  const bilhete = BigInt("0x" + h) % BigInt(total);
  let acc = BigInt(0);
  for (let i = 0; i < lista.length; i++) {
    acc += BigInt(lista[i].weight);
    if (bilhete < acc) return { bilhete, indice: i };
  }
  throw new Error("Lista vazia");
}

/** Última rodada publicada, pelo próprio drand (não depende do relógio de quem pergunta). */
export async function drandUltimaRodada(): Promise<number> {
  let ultimoErro: unknown = null;
  for (const relay of DRAND_RELAYS) {
    try {
      const r = await fetch(`${relay}/${DRAND_CHAIN}/public/latest`, { cache: "no-store" });
      if (!r.ok) throw new Error(`drand ${r.status}`);
      const round = Number((await r.json()).round);
      if (round > 0) return round;
    } catch (e) {
      ultimoErro = e;
    }
  }
  throw ultimoErro ?? new Error("drand indisponível");
}

/** Busca a rodada num dos servidores públicos do drand e confere a assinatura com o número. */
export async function drandRodada(round: number): Promise<{ aleatorio: string; assinatura: string }> {
  let ultimoErro: unknown = null;
  for (const relay of DRAND_RELAYS) {
    try {
      const r = await fetch(drandRoundUrl(round, relay), { cache: "no-store" });
      if (!r.ok) throw new Error(`drand ${r.status}`);
      const j = await r.json();
      if (Number(j.round) !== round || !(await drandConfere(j.signature, j.randomness))) throw new Error("drand inválido");
      return { aleatorio: j.randomness, assinatura: j.signature };
    } catch (e) {
      ultimoErro = e;
    }
  }
  throw ultimoErro ?? new Error("drand indisponível");
}

// Ordens da vitrine de promoções (sem nada de servidor: o select do navegador usa também).
export const ORDENS = { recente: "Mais recente", desconto: "Maior desconto", menor: "Menor preço", maior: "Maior preço" } as const;
export type Ordem = keyof typeof ORDENS;
export const ehOrdem = (v: unknown): v is Ordem => typeof v === "string" && v in ORDENS;

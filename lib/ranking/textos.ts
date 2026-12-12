// Textos da página /sorteio. Tudo editável no painel (Sorteios e prêmios › Textos da página);
// o que ficar em branco usa o padrão daqui. Fica na coluna "textos" (jsonb) de rk_sorteios.
//
// Nos textos dá pra usar:
//   {inicio} {fim}  → datas das compras que valem (ex.: 01/12)
//   {sorteio}       → dia e hora do sorteio (ex.: 20/12 às 20h)
//   **assim**       → negrito

export type Passo = { t: string; d: string };
export type Pergunta = { p: string; r: string };
export type Textos = {
  chamada: string; // 1ª linha do título grande
  destaque: string; // 2ª linha
  // nas duas linhas, o que está entre ==assim== ganha o fundo verde (escolhido clicando nas palavras no painel)
  subtitulo: string; // pode ter várias linhas
  botao: string; // botão principal
  passos: Passo[]; // "Como funciona" (até 4)
  regras: Pergunta[]; // "Regras" no formato de Dúvidas
};

export const PADRAO: Textos = {
  chamada: "Compre e",
  destaque: "==concorra a prêmios!==",
  subtitulo:
    "Comprou no Mercado Livre pelos links da ACHOU? Participe do sorteio:\n**cada R$ 1 = 1 entrada.**\nQuanto mais você compra, mais chances de ganhar.",
  botao: "Quero participar",
  passos: [
    { t: "Compre pelos links da ACHOU", d: "Qualquer produto do Mercado Livre que a ACHOU postar nos grupos." },
    { t: "Mande o ID do pedido", d: "Com nome, e-mail e telefone, no formulário aqui embaixo. Só isso, sem print." },
    { t: "Vira entrada no sorteio", d: "O pedido é conferido no Mercado Livre. Bateu? Cada R$ 1 da compra vira 1 entrada." },
    { t: "Sorteio ao vivo", d: "No dia {sorteio}, a roleta gira. Quanto mais entradas, mais chances de ganhar." },
  ],
  regras: [
    { p: "Que compras valem?", r: "Compra no Mercado Livre feita pelos links da ACHOU, de {inicio} a {fim}." },
    {
      p: "Como as entradas são contadas?",
      r: "Cada R$ 1 da compra vale 1 entrada, pelo valor que aparece no Mercado Livre. Centavos não contam, menos o ,99, que arredonda pra cima: R$ 34,99 = 35 entradas.",
    },
    { p: "Posso mandar o mesmo pedido de novo?", r: "Não. Cada pedido vale uma vez só. Pedido cancelado, devolvido ou não efetivado sai do sorteio." },
    { p: "Como vocês sabem que os pedidos são meus?", r: "Pelo telefone. Use sempre o mesmo número pra somar todas as suas entradas no mesmo lugar." },
    {
      p: "Como o ganhador é escolhido?",
      r: "Por sorteio verificável: a lista de participantes é gravada antes, e o número que escolhe o ganhador vem do drand, um sorteador público que ninguém controla. Qualquer pessoa pode refazer a conta no botão “Conferir” do resultado.",
    },
    { p: "Posso ganhar mais de um prêmio?", r: "Não. Quem já ganhou um prêmio sai da roleta dos próximos." },
    { p: "Como recebo o prêmio?", r: "O ganhador é avisado pelo telefone ou e-mail cadastrado." },
  ],
};

const limpa = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r/g, "").trim().slice(0, max) : "");

/** Junta o que foi salvo no painel com o padrão (campo em branco = padrão). */
export function textosDe(salvo: unknown): Textos {
  const t = (salvo && typeof salvo === "object" ? salvo : {}) as Partial<Record<keyof Textos, unknown>>;
  const passos = Array.isArray(t.passos)
    ? (t.passos as Passo[]).map((x) => ({ t: limpa(x?.t, 80), d: limpa(x?.d, 300) })).filter((x) => x.t || x.d)
    : [];
  const regras = Array.isArray(t.regras)
    ? (t.regras as Pergunta[]).map((x) => ({ p: limpa(x?.p, 160), r: limpa(x?.r, 800) })).filter((x) => x.p && x.r)
    : [];
  return {
    chamada: limpa(t.chamada, 90) || PADRAO.chamada,
    // salvo antes do seletor de destaque (sem ==): a 2ª linha inteira continua verde, como era
    // ("marcado" = salvo já com o seletor; aí sem == quer dizer sem destaque nenhum)
    destaque: ((d) => (d && !(t as { marcado?: boolean }).marcado && !/==/.test(d + String(t.chamada ?? "")) ? `==${d}==` : d))(limpa(t.destaque, 90)) || PADRAO.destaque,
    subtitulo: limpa(t.subtitulo, 600) || PADRAO.subtitulo,
    botao: limpa(t.botao, 40) || PADRAO.botao,
    passos: passos.length ? passos.slice(0, 4) : PADRAO.passos,
    regras: Array.isArray(t.regras) ? regras : PADRAO.regras,
  };
}

/** Troca {inicio}, {fim} e {sorteio} pelas datas do sorteio. */
export function preencher(texto: string, v: { inicio: string; fim: string; sorteio: string }) {
  return texto.replaceAll("{inicio}", v.inicio).replaceAll("{fim}", v.fim).replaceAll("{sorteio}", v.sorteio);
}

/** "Compre e ==concorra== já" → [{ t: "Compre e ", hl: false }, { t: "concorra", hl: true }, { t: " já", hl: false }] */
export function partesDestaque(linha: string) {
  return linha
    .split(/(==[^=]+==)/g)
    .filter(Boolean)
    .map((p) => (/^==[^=]+==$/.test(p) ? { t: p.slice(2, -2), hl: true } : { t: p, hl: false }));
}

/** Tira as marcas de destaque (pra mostrar o texto puro). */
export const semDestaque = (linha: string) => linha.replace(/==/g, "");

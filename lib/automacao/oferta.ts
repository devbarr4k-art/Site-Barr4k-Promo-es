// Mensagem de oferta → texto pronto com o link de afiliado da ACHOU (só Mercado Livre).
import { brl, desconto, extrair } from "./extrair";
import { ehLinkML, lerProduto, linkAfiliado } from "./ml";
import { linkCurto } from "./curto";
import { criarChamada } from "./chamada";
import { botAfiliadoLigado, converterLink } from "./botafiliado";
import { gerarMeliDaSessao } from "./meli";
import { comEmojiDoProduto } from "./emoji";

export const TEMPLATE_PADRAO = `[[se chamada]]{chamada}

[[/se]]🔥 *{titulo}*
[[se preco_antigo]]
De: ~{preco_antigo}~[[/se]][[se preco]]
Por: *{preco}*[[/se]][[se desconto]] ({desconto} OFF)[[/se]][[se pix]] no Pix[[/se]][[se economia]]
💰 Você economiza {economia}[[/se]][[se loja_oficial]]
✅ Vendido por loja oficial[[/se]][[se cupom]]

🎟️ Cupom: *{cupom}*[[/se]]

🛒 Compre aqui *Mercado Livre* 👇
{link}
[[se cupom]]
ℹ️ Pra pegar o desconto, aplique o cupom {cupom} no carrinho.[[/se]]
{fechamento} #Publi`;

// Vai no fim de todo post, em todos os grupos (mesmo com modelo de legenda próprio).
export const RODAPE = "🔍 *Buscando outra coisa?* Confira todos os grupos da ACHOU: achou.io/grupos";
export const comRodape = (texto: string) => (/achou\.io\/grupos/i.test(texto) ? texto : `${texto.trimEnd()}\n\n${RODAPE}`);

const FECHAMENTOS = [
  "⚡ Corre que é por tempo limitado!",
  "⏳ O preço pode subir a qualquer momento.",
  "🏃 Estoque voando, garanta o seu!",
  "👀 Achou? Então aproveita!",
  "🔔 Ofertas assim acabam rápido.",
];

export function montar(template: string, v: Record<string, string>) {
  return template
    .replace(/\[\[se ([a-z_]+)\]\]([\s\S]*?)\[\[\/se\]\]/g, (_m, n: string, d: string) => (v[n] ? d : ""))
    .replace(/\{([a-z_]+)\}/g, (_m, n: string) => v[n] ?? "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const GENERICAS = new Set(["gamer", "para", "com", "sem", "preto", "preta", "branco", "branca", "original", "novo", "nova", "kit", "unidades", "pro", "max", "plus", "mercado", "livre", "frete", "gratis", "cor", "tamanho"]);
const palavras = (s: string) =>
  new Set(norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !GENERICAS.has(w)));

const slugDe = (url: string) => {
  try {
    return new URL(url).pathname.split("/").filter(Boolean).find((x) => x.includes("-") && !/^MLB/i.test(x)) ?? "";
  } catch {
    return "";
  }
};

/** "monitor-gamer-samsung-odyssey-g5" → "Monitor gamer samsung odyssey g5" */
export function tituloDoLink(url: string) {
  const t = slugDe(url).replace(/-/g, " ").replace(/\s+/g, " ").trim().slice(0, 90);
  return t.split(" ").length >= 2 ? t[0].toUpperCase() + t.slice(1) : "";
}

/** O nome no endereço do produto (mercadolivre.com.br/<nome-do-produto>/p/MLB…) tem que ter alguma palavra do título. */
export function linkBateComTitulo(url: string, titulo: string) {
  const doLink = palavras(slugDe(url).replace(/-/g, " "));
  const doTitulo = palavras(titulo);
  if (doLink.size < 2 || doTitulo.size < 2) return true; // sem nome no link (ou título curto): não dá pra conferir
  return [...doLink].some((w) => doTitulo.has(w));
}

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export type Resultado =
  | { ok: true; texto: string; linkOriginal: string; linkAfiliado: string; imagem: string | null; titulo: string }
  | { ok: false; motivo: string; linkOriginal?: string };

export async function processar(
  mensagem: string,
  linksExtras: string[],
  cfg: { ml_matt_tool: string; ml_matt_word: string; template: string; palavras_bloqueadas: string[]; link_automatico?: boolean },
  // força gerar o meli.la mesmo com link automático desligado (botão "Gerar link")
  forcarMeli = false,
): Promise<Resultado> {
  const bloq = cfg.palavras_bloqueadas.find((p) => p.trim() && norm(mensagem).includes(norm(p.trim())));
  if (bloq) return { ok: false, motivo: `palavra bloqueada: ${bloq}` };
  const ex = extrair(mensagem);
  const links = [...new Set([...ex.links, ...linksExtras])].filter(ehLinkML);
  if (!links.length) return { ok: false, motivo: "sem link do Mercado Livre" };
  if (!cfg.ml_matt_tool) return { ok: false, motivo: "configure o link de afiliado do Mercado Livre", linkOriginal: links[0] };

  const produto = await lerProduto(links[0]).catch(() => null);
  if (!produto) return { ok: false, motivo: "não deu pra abrir o produto no Mercado Livre", linkOriginal: links[0] };
  const linkMl = linkAfiliado(produto.url, { matt_tool: cfg.ml_matt_tool, matt_word: cfg.ml_matt_word });
  // meli.la do dono só quando o "link automático" está ligado, ou no botão "Gerar link" (forcarMeli).
  // Senão fica o achou.io/o/... (que leva o mesmo código de afiliado e NÃO lota a conta do ML dele).
  const geraMeli = forcarMeli || cfg.link_automatico;
  const convertido = geraMeli
    ? (await gerarMeliDaSessao(produto.url).catch(() => null)) ?? (botAfiliadoLigado() ? await converterLink(produto.url) : null)
    : null;
  const link = convertido ?? linkMl;
  // a legenda leva sempre o achou.io/o/… (conta o clique no painel) e ele redireciona pro meli.la quando tiver.
  // Só se o link não tiver código de produto é que vai o meli.la (ou o link do ML) direto.
  const curto = linkCurto(linkMl);
  const linkDaLegenda = curto !== linkMl ? curto : (convertido ?? linkMl);
  const preco = ex.preco ?? produto.preco;
  // "De": o do post; se não tiver, o preço riscado que o Mercado Livre mostra
  const antigo = [ex.precoAntigo, produto.precoAntigo].find((v) => v && preco && v > preco) ?? null;
  const off = desconto(preco, antigo);
  let titulo = produto.titulo || ex.titulo || "";
  // sem nome da página do ML e a 1ª linha do post não é o produto ("NOVO CUPOM NO MELI"): usa o nome do link
  const doLink = tituloDoLink(produto.url);
  if (!produto.titulo && doLink && !linkBateComTitulo(produto.url, titulo)) titulo = doLink;
  // trava: a página de compartilhar do ML às vezes não diz qual é o produto e o robô pegava outro da página
  // (ex.: post de memória RAM com link do monitor). Se o link não tem nada a ver com o título, não posta.
  if (!linkBateComTitulo(produto.url, titulo))
    return { ok: false, motivo: "o link leva pra outro produto (confira o link da oferta)", linkOriginal: links[0] };
  titulo ||= "Oferta no Mercado Livre";
  // chamada própria (não copia a frase do canal de origem)
  const chamada = criarChamada({ titulo, preco, desconto: off, cupom: ex.cupom, pix: /\bpix\b/i.test(mensagem) });
  const texto = montar(cfg.template || TEMPLATE_PADRAO, {
    chamada,
    titulo,
    preco: preco ? brl(preco) : "",
    preco_antigo: antigo ? brl(antigo) : "",
    desconto: off ? `${off}%` : "",
    economia: off && antigo && preco ? brl(antigo - preco) : "",
    pix: /\bpix\b/i.test(mensagem) ? "1" : "",
    loja_oficial: /loja oficial/i.test(mensagem) ? "1" : "",
    cupom: ex.cupom ?? "",
    link: linkDaLegenda,
    loja: "Mercado Livre",
    fechamento: FECHAMENTOS[Math.floor(Math.random() * FECHAMENTOS.length)],
  });
  return { ok: true, texto: comEmojiDoProduto(texto), linkOriginal: links[0], linkAfiliado: link, imagem: produto.imagem, titulo };
}

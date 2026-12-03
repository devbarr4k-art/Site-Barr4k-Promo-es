// Emoji da linha do título ("📚 *Box Harry Potter*") de acordo com o produto, em vez de 🔥 em tudo.
// Ordem importa: o primeiro termo que aparecer no título ganha (os mais específicos vêm antes).
import { NICHOS } from "@/lib/config";
import { nichosDe } from "./nicho";

const semAcento = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const MAPA: [RegExp, string][] = [
  // livros e papelaria
  [/\b(livro|box (de )?livros?|manga|mangá|hq|gibi|kindle|e-?reader|biblia|colecao .*volumes?)\b/, "📚"],
  [/\b(caderno|caneta|lapis|marca ?texto|estojo|agenda|papelaria)\b/, "✏️"],
  // games e eletrônicos
  [/\b(playstation|ps[45]|xbox|nintendo|switch|controle|joystick|dualsense|game ?pass|jogo (de )?(ps|xbox|switch))\b/, "🎮"],
  [/\b(headset|fone|earbuds?|airpods?|jbl|caixa de som|soundbar)\b/, "🎧"],
  [/\b(notebook|laptop|macbook|chromebook)\b/, "💻"],
  [/\b(monitor|smart ?tv|televisao|\btv\b|projetor)\b/, "📺"],
  [/\b(celular|smartphone|iphone|galaxy|redmi|xiaomi|motorola|moto g)\b/, "📱"],
  [/\b(mouse|teclado|ssd|hd externo|pen ?drive|memoria ram|placa de video|processador|roteador|webcam)\b/, "🖱️"],
  [/\b(camera|gopro|drone)\b/, "📷"],
  [/\b(smartwatch|relogio|apple watch|mi band|amazfit)\b/, "⌚"],
  [/\b(carregador|power ?bank|cabo usb|pilha|bateria)\b/, "🔋"],
  [/\b(cadeira gamer|cadeira de escritorio)\b/, "🪑"],
  // casa e cozinha
  [/\b(air ?fryer|fritadeira)\b/, "🍟"],
  [/\b(cafeteira|nespresso|dolce gusto|cafe em (graos|capsula)|capsulas?)\b/, "☕"],
  [/\b(panela|frigideira|faqueiro|faca|talher|assadeira|cozinha)\b/, "🍳"],
  [/\b(liquidificador|batedeira|mixer|processador de alimentos|microondas|forno)\b/, "🍳"],
  [/\b(geladeira|freezer|refrigerador)\b/, "🧊"],
  [/\b(aspirador|robo aspirador|mop|vassoura)\b/, "🧹"],
  [/\b(lavadora|maquina de lavar|lava e seca|ferro de passar)\b/, "🧺"],
  [/\b(ventilador|ar condicionado|climatizador|aquecedor)\b/, "🌀"],
  [/\b(colchao|travesseiro|cama|lencol|edredom|cobertor)\b/, "🛏️"],
  [/\b(sofa|poltrona|mesa|cadeira|estante|rack|guarda-?roupa)\b/, "🛋️"],
  [/\b(lampada|luminaria|fita led)\b/, "💡"],
  // ferramentas e construção
  [/\b(furadeira|parafusadeira|serra|esmerilhadeira|chave de (fenda|boca|impacto)|jogo de chaves|ferramentas?|alicate|martelo)\b/, "🔧"],
  [/\b(tinta|argamassa|cimento|piso|porcelanato|torneira|chuveiro)\b/, "🧱"],
  // mercado e bebidas
  [/\b(cerveja|chopp|heineken|brahma|skol|budweiser)\b/, "🍺"],
  [/\b(vinho|espumante)\b/, "🍷"],
  [/\b(whisky|vodka|gin|cachaca)\b/, "🥃"],
  [/\b(refrigerante|coca-?cola|guarana|energetico|red bull|monster)\b/, "🥤"],
  [/\b(chocolate|bombom|nutella|kit ?kat|lacta|nestle)\b/, "🍫"],
  [/\b(cafe)\b/, "☕"],
  [/\b(arroz|feijao|azeite|macarrao|biscoito|bolacha|leite)\b/, "🛒"],
  [/\b(papel higienico|detergente|sabao|amaciante|desinfetante|limpeza)\b/, "🧼"],
  [/\b(fralda|lenco umedecido)\b/, "👶"],
  // saúde, beleza e higiene
  [/\b(whey|creatina|suplemento|pre-?treino|proteina|bcaa|colageno|vitamina)\b/, "💪"],
  [/\b(perfume|colonia|eau de (parfum|toilette)|body splash)\b/, "🌸"],
  [/\b(batom|base liquida|maquiagem|rimel|mascara de cilios|paleta|blush|corretivo)\b/, "💄"],
  [/\b(escova de dente|creme dental|fio dental)\b/, "🪥"],
  [/\b(shampoo|condicionador|creme|hidratante|protetor solar|serum|sabonete|desodorante)\b/, "🧴"],
  [/\b(secador|chapinha|prancha|escova (secadora|rotativa)|barbeador|aparador|depilador)\b/, "💇"],
  [/\b(escova de dente|creme dental|fio dental)\b/, "🪥"],
  // pets
  [/\b(racao|petisco|areia (para|de) gato|arranhador|coleira|caminha pet|pet)\b/, "🐾"],
  // moda
  [/\b(tenis|chuteira|sapatenis)\b/, "👟"],
  [/\b(sapato|bota|sandalia|chinelo|havaianas|crocs)\b/, "👞"],
  [/\b(meia|meia invisivel|meia soquete)\b/, "🧦"],
  [/\b(camiseta|camisa|polo|regata|blusa|moletom|jaqueta|corta-?vento|casaco|calca|bermuda|short|vestido|saia|cueca|calcinha|meia|pijama|legging)\b/, "👕"],
  [/\b(mochila|bolsa|mala|carteira|necessaire)\b/, "🎒"],
  [/\b(oculos)\b/, "🕶️"],
  [/\b(anel|colar|brinco|pulseira|joia)\b/, "💍"],
  // esporte e aventura
  [/\b(bicicleta|bike|patinete)\b/, "🚲"],
  [/\b(bola|futebol|basquete|volei)\b/, "⚽"],
  [/\b(barraca|camping|saco de dormir|lanterna|cooler|canivete)\b/, "🏕️"],
  [/\b(halter|anilha|kettlebell|esteira|academia|elastico|corda de pular)\b/, "🏋️"],
  [/\b(piscina|boia)\b/, "🏊"],
  // automotivo
  [/\b(pneu|pneus|roda|calota)\b/, "🛞"],
  [/\b(oleo (de )?motor|lubrificante|aditivo|lava ?jato|cera automotiva|aspirador automotivo|som automotivo|multimidia|carro|moto|capacete)\b/, "🚗"],
  // brinquedos e bebê
  [/\b(lego|boneca|barbie|hot wheels|carrinho de controle|brinquedo|pelucia|quebra-?cabeca|jogo de tabuleiro)\b/, "🧸"],
  [/\b(carrinho de bebe|bebe conforto|mamadeira|chupeta)\b/, "🍼"],
  // viagem
  [/\b(mala de viagem|passagem|hotel)\b/, "✈️"],
];

// aceita o plural de todos os termos: "livro" pega "livros", "fone" pega "fones", "colchao" pega "colchoes" não (ok)
const COM_PLURAL: [RegExp, string][] = MAPA.map(([re, e]) => [new RegExp(re.source.replace(/\\b$/, "(?:e?s)?\\b")), e]);

/** Só pelo nome do produto (null se nenhum termo bater). */
export function emojiPorNome(titulo: string): string | null {
  const t = semAcento(titulo);
  for (const [re, e] of COM_PLURAL) if (re.test(t)) return e;
  return null;
}

/** Emoji pelo nome do produto; se nenhum termo bater, o emoji do grupo da oferta; senão 🔥. */
export function emojiDoProduto(titulo: string, nicho?: string | null) {
  const e = emojiPorNome(titulo);
  if (e) return e;
  const n = NICHOS.find((x) => x.id === nichosDe(nicho ?? null)[0]);
  return n?.emoji ?? "🔥";
}

/** Troca o 🔥 da linha do título ("🔥 *Nome*") pelo emoji do produto. Texto sem essa linha fica igual. */
export function comEmojiDoProduto(texto: string, nicho?: string | null) {
  return texto.replace(/(^|\n)🔥(\s*\*([^*\n]+)\*)/, (_m, a: string, resto: string, titulo: string) => `${a}${emojiDoProduto(titulo, nicho)}${resto}`);
}

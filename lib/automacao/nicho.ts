// Descobre o nicho (grupo) de uma oferta pelo nome do produto.
//
// Como funciona:
//  - o texto vira só letras/números sem acento, separado por espaço;
//  - palavra curta (até 4 letras) só vale se for a palavra inteira ("moto" não pega "motorola");
//    palavra maior vale como começo de palavra ("pneu" pega "pneus");
//  - expressão com espaço vale 2 pontos, palavra solta 1, padrão (regex) 3;
//  - empate ou nada encontrado: vale a dica do canal de origem (nicho padrão do canal ou o @ dele).
// Nada de palavras genéricas de loja ("mercado livre", "oferta", "cupom"): elas aparecem em todo post.
import { NICHOS } from "@/lib/config";

const PALAVRAS: Record<string, string[]> = {
  games: [
    "console", "playstation", "ps5", "ps4", "xbox", "nintendo", "nintendo switch", "switch oled", "joystick",
    "controle sem fio", "controle ps5", "controle xbox", "dualsense", "jogo ps5", "jogo xbox", "jogo nintendo",
    "steam deck", "cadeira gamer", "headset gamer", "mouse gamer", "teclado gamer", "pc gamer", "gabinete gamer",
    "monitor gamer", "gamer", "game", "games",
  ],
  tech: [
    // computador e peças
    "computador", "pc gamer", "notebook", "laptop", "macbook", "chromebook", "desktop", "all in one",
    "fonte", "fonte atx", "80 plus", "gabinete", "placa mae", "placa de video", "placa video", "processador",
    "ryzen", "intel core", "core i3", "core i5", "core i7", "core i9", "athlon", "pentium", "celeron",
    "geforce", "radeon", "rtx", "gtx", "rx", "nvidia", "memoria ram", "memoria", "ddr3", "ddr4", "ddr5",
    "ssd", "nvme", "m2", "hd externo", "hd interno", "hdd", "pendrive", "pen drive", "cartao de memoria", "microsd",
    "water cooler", "air cooler", "cooler", "pasta termica", "ventoinha", "fan", "rgb",
    "monitor", "teclado", "mouse", "mousepad", "mouse pad", "webcam", "microfone", "headset", "gamer",
    "impressora", "multifuncional", "cartucho", "toner", "scanner", "nobreak", "estabilizador", "filtro de linha",
    "roteador", "repetidor", "mesh", "wifi", "wi fi", "modem", "switch de rede", "cabo de rede", "hub usb",
    "adaptador usb", "cabo usb", "cabo hdmi", "hdmi", "displayport", "usb c", "type c", "dock", "kvm",
    // celular e tablet
    "celular", "smartphone", "iphone", "galaxy", "xiaomi", "redmi", "poco", "motorola", "moto g", "moto e",
    "edge", "realme", "oneplus", "asus zenfone", "tablet", "ipad", "kindle", "carregador", "power bank",
    "powerbank", "capinha", "pelicula", "suporte celular",
    // áudio, vídeo e casa conectada
    "fone", "fone de ouvido", "earbuds", "airpods", "headphone", "caixa de som", "caixa bluetooth", "soundbar",
    "jbl", "bluetooth", "smart tv", "televisao", "tv", "projetor", "chromecast", "fire tv", "tv box", "roku",
    "alexa", "echo dot", "echo show", "google nest", "smart plug", "tomada inteligente", "lampada inteligente",
    "camera de seguranca", "camera ip", "camera wifi", "camera", "gopro", "drone", "smartwatch", "relogio inteligente",
    "smartband", "mi band", "apple watch", "galaxy watch",
    // games
    "console", "playstation", "ps5", "ps4", "xbox", "nintendo", "switch oled", "joystick", "controle sem fio",
    "controle ps5", "controle xbox", "dualsense", "jogo ps5", "jogo xbox", "steam deck", "cadeira gamer",
  ],
  casa: [
    "geladeira", "refrigerador", "freezer", "frigobar", "fogao", "cooktop", "forno eletrico", "micro ondas",
    "microondas", "air fryer", "airfryer", "fritadeira", "liquidificador", "batedeira", "mixer", "processador de alimentos",
    "cafeteira", "chaleira", "sanduicheira", "grill", "panela", "jogo de panelas", "frigideira", "panela de pressao",
    "panela eletrica", "torradeira", "espremedor", "purificador", "bebedouro", "lava loucas", "lava e seca",
    "maquina de lavar", "lavadora", "secadora", "tanquinho", "ferro de passar", "vaporizador", "aspirador",
    "robo aspirador", "mop", "ventilador", "ar condicionado", "climatizador", "aquecedor", "umidificador",
    "sofa", "poltrona", "cama", "box", "colchao", "travesseiro", "guarda roupa", "armario", "comoda", "rack",
    "painel para tv", "estante", "mesa", "cadeira", "escrivaninha", "luminaria", "lustre", "lampada", "cortina",
    "persiana", "tapete", "edredom", "jogo de cama", "lencol", "toalha", "cobertor", "manta", "almofada",
    "decoracao", "organizador", "pote", "potes", "talheres", "pratos", "copos", "jogo de jantar", "faqueiro",
    "garrafa termica", "lixeira", "varal", "tabua", "escorredor", "utensilios", "panificadora",
    // revisão da fila (03/12): cozinha, banheiro, ar, cadeira de escritório e Natal
    "torneira", "torneira de parede", "torneira gourmet", "misturador", "cuba", "pia", "chuveiro", "ducha", "assento sanitario",
    "churrasqueira", "churrasco", "assadeira", "assadeiras", "forma de bolo", "travessa", "marinex", "maquina de gelo",
    "ar split", "split", "btu", "btus", "cadeira de escritorio", "cadeira escritorio", "cadeira presidente", "apoio lombar", "nr 17",
    "suporte de tv", "suporte para tv", "suporte tv", "suporte articulado",
    "enfeite", "enfeites", "natal", "arvore de natal", "pisca pisca", "decoracao natalina", "caixa organizadora", "cesto",
  ],
  mercado: [
    "cerveja", "chopp", "vinho", "espumante", "whisky", "vodka", "gin", "cachaca", "licor", "refrigerante",
    "energetico", "agua mineral", "agua com gas", "suco", "cafe", "capsula", "capsulas", "nescafe", "dolce gusto",
    "nespresso", "arroz", "feijao", "macarrao", "azeite", "oleo de soja", "leite", "leite em po", "achocolatado",
    "nescau", "biscoito", "bolacha", "chocolate", "bombom", "sabao", "sabao em po", "lava roupas", "detergente",
    "amaciante", "papel higienico", "papel toalha", "desinfetante", "agua sanitaria", "alvejante", "multiuso",
    "limpador", "esponja", "saco de lixo", "kit limpeza", "fardo", "atacado",
    "sabonete", "creme dental", "pasta de dente", "escova de dente", "enxaguante", "desodorante", "absorvente",
    "acucar", "sal", "tempero", "molho", "atum", "sardinha", "granola", "aveia", "cha",
    "melatonina", "gomas", "pasta de amendoim", "alfajor",
  ],
  auto: [
    "pneu", "pneus", "aro", "roda", "rodas", "calota", "carro", "automotivo", "automotiva", "veicular", "veiculo",
    "multimidia", "central multimidia", "som automotivo", "auto falante", "alto falante", "modulo", "subwoofer",
    "farol", "lampada led", "kit xenon", "retrovisor", "para choque", "parachoque", "oleo de motor", "oleo motor",
    "lubrificante", "filtro de oleo", "bateria automotiva", "bateria de carro", "auxiliar de partida", "jump starter",
    "macaco hidraulico", "compressor de ar", "calibrador", "tapete automotivo", "capa de banco", "capa para carro",
    "suporte veicular", "carregador veicular", "camera de re", "sensor de estacionamento", "dashcam", "dash cam",
    "rastreador", "cera automotiva", "polidor", "politriz", "lava jato", "lavadora de alta pressao", "wap",
    "shampoo automotivo", "aspirador automotivo", "palheta", "limpador de parabrisa", "moto", "motocicleta",
    "capacete", "bau moto", "carplay", "android auto",
    // revisão dos prints (20/12): limpeza, bateria, chave e modelos de carro
    "lavadora alta pressao", "alta pressao", "lava rapido", "para brisa", "parabrisa", "limpa para brisa", "limpador de para brisa",
    "wurth", "limpa ar condicionado", "higienizador de ar condicionado", "higienizacao automotiva", "carro novo", "cheirinho de carro",
    "aromatizante automotivo", "garra jacare", "cabo de bateria", "cabo chupeta", "chupeta automotiva", "capa de chave", "capa chave",
    "chave canivete", "chave de carro", "chave vw", "vw", "volkswagen", "chevrolet", "fiat", "renault", "hyundai", "toyota", "nissan",
    "jeep", "honda civic", "jetta", "voyage", "saveiro", "hb20", "onix", "corolla", "hilux", "civic", "pneu de moto",
  ],
  esportes: [
    "tenis", "tenis de corrida", "chuteira", "academia", "whey", "whey protein", "suplemento", "creatina",
    "pre treino", "bcaa", "glutamina", "termogenico", "proteina", "barra de proteina", "halter", "halteres",
    "anilha", "anilhas", "barra olimpica", "kettlebell", "elastico", "faixa elastica", "colchonete", "tapete de yoga",
    "yoga", "pilates", "bicicleta", "bike", "ergometrica", "esteira", "transport", "spinning", "fitness", "futebol",
    "bola", "camisa de time", "corrida", "running", "musculacao", "crossfit", "luva de boxe", "boxe", "legging",
    "top fitness", "dry fit", "squeeze", "coqueteleira", "natacao", "oculos de natacao", "skate", "patins",
    // meias e marcas esportivas (kit de meias Puma, Nike, Adidas...)
    "meia esportiva", "meias esportivas", "meia invisivel", "meias invisiveis", "meia soquete", "sapatilha", "puma", "nike", "adidas",
    "olympikus", "asics", "under armour", "fila", "umbro", "penalty", "lupo sport",
    "ciclismo", "oculos esportivo", "oculos de ciclismo", "bone", "academia em casa", "shorts de corrida",
  ],
  pets: [
    "racao", "pet", "pets", "cachorro", "caes", "cao", "gato", "gatos", "felino", "canino", "petisco", "sache",
    "areia sanitaria", "areia para gato", "tapete higienico", "coleira", "peitoral", "guia", "arranhador",
    "aquario", "comedouro", "bebedouro pet", "caminha pet", "casinha", "antipulgas", "vermifugo", "bravecto",
    "nexgard", "simparic", "golden", "premier pet", "royal canin", "whiskas", "pedigree", "friskies",
    "veterinario", "veterinaria",
  ],
  ferramentas: [
    "furadeira", "parafusadeira", "serra", "serra circular", "serra tico tico", "ferramenta", "ferramentas",
    "chave de fenda", "jogo de chaves", "kit ferramentas", "maleta de ferramentas", "alicate", "martelo", "trena",
    "nivel a laser", "esmerilhadeira", "lixadeira", "tupia", "plaina", "compressor", "solda", "inversora",
    "broca", "brocas", "soquete", "catraca", "torquimetro", "makita", "dewalt", "bosch", "black decker",
    "vonder", "stanley", "tramontina pro", "mondial ferramentas", "escada", "multimetro", "morsa", "bancada",
    "chave de impacto", "brushless", "bateria 21v", "a bateria", "lavadora de alta pressao", "kit de brocas",
  ],
  infantil: [
    "brinquedo", "brinquedos", "bebe", "bebes", "infantil", "fralda", "fraldas", "lenco umedecido", "mamadeira",
    "chupeta", "boneca", "boneco", "pelucia", "berco", "carrinho de bebe", "bebe conforto", "cadeirinha",
    "enxoval", "crianca", "criancas", "kids", "mordedor", "andador", "banheira", "babá eletronica", "baba eletronica",
    "hot wheels", "barbie", "fisher price", "massinha", "quebra cabeca", "jogo de tabuleiro", "patinete infantil",
    "figurinha", "figurinhas", "album de figurinhas", "album da copa", "carro de controle remoto", "carrinho de controle remoto",
  ],
  aventura: [
    "camping", "barraca", "saco de dormir", "trilha", "lanterna", "lanterna tatica", "canivete", "faca tatica",
    "pesca", "vara de pesca", "molinete", "carretilha", "isca", "outdoor", "cooler", "caixa termica", "fogareiro",
    "rede de descanso", "mochila de trilha", "mochila cargueira", "cantil", "bussola", "binoculo", "acampamento",
  ],
  viagens: [
    "mala", "mala de viagem", "malas", "bagagem", "mala de bordo", "viagem", "necessaire", "travesseiro de pescoco",
    "adaptador de tomada", "adaptador universal", "organizador de mala", "cadeado de mala", "balanca de mala",
    "porta passaporte", "mochila de viagem", "kit viagem",
  ],
  perfumes: [
    "perfume", "perfumes", "eau de parfum", "eau de toilette", "parfum", "colonia", "body splash", "fragrancia",
    "edp", "edt", "decant", "malbec", "lattafa", "carolina herrera", "dior", "chanel", "boticario", "natura",
  ],
  livros: [
    "livro", "livros", "box livros", "box de livros", "box", "ebook", "manga", "hq", "quadrinho", "quadrinhos",
    "romance", "biografia", "edicao", "volume", "capa dura", "colecao", "autoajuda", "editora",
  ],
  beleza: [
    "maquiagem", "batom", "rimel", "mascara de cilios", "skincare", "serum", "hidratante", "protetor solar",
    "shampoo", "condicionador", "mascara capilar", "leave in", "oleo capilar", "secador", "secador de cabelo",
    "chapinha", "prancha", "babyliss", "escova rotativa", "escova secadora", "barbeador", "aparador", "depilador",
    "esmalte", "creme facial", "base", "corretivo", "po compacto", "paleta de sombras", "delineador", "sabonete facial",
    "vitamina c", "acido hialuronico", "retinol", "cerave", "la roche posay", "loreal", "nivea", "neutrogena",
    // unhas: kit manicure tem alicate, mas é beleza
    "manicure", "pedicure", "kit manicure", "unha", "unhas", "cuticula", "cuticulas", "cortador de unha",
    "alicate de unha", "alicate de cuticula", "lixa de unha", "empurrador de cuticula", "desencravador", "estojo manicure",
    "kerastase", "kit capilar", "tratamento capilar", "gloss", "lip", "labial", "cortar cabelo", "maquina de cortar cabelo",
    "maquina de acabamento", "kemei", "barba", "pelos", "perfumaria capilar", "wella", "redken", "lola", "salon line",
  ],
  modafeminina: [
    "vestido", "blusa feminina", "saia", "cropped", "bolsa feminina", "bolsa", "sandalia feminina", "salto",
    "rasteirinha", "sutia", "calcinha", "biquini", "maio", "feminino", "feminina", "body feminino", "macacao feminino",
    "lingerie", "pijama feminino", "calca feminina", "jaqueta feminina", "tenis feminino",
  ],
  modamasculina: [
    "camisa masculina", "camiseta masculina", "camiseta", "bermuda", "cueca", "cuecas", "camisa polo", "polo",
    "jaqueta masculina", "masculino", "masculina", "calca jeans masculina", "calca masculina", "moletom masculino",
    "tenis masculino", "sapato masculino", "relogio masculino", "carteira masculina", "cinto masculino",
  ],
  legos: ["lego", "legos", "blocos de montar", "minifigura", "minifiguras", "building blocks", "kit de montar"],
};

// padrões fortes (valem 3): números e códigos que entregam o nicho
const PADROES: Record<string, RegExp[]> = {
  tech: [
    /\b\d{3,4}\s?w\b.*\b80\s?plus\b|\b80\s?plus\b/, // fonte 500w 80 plus
    /\b(rtx|gtx|rx)\s?\d{3,4}\b/,
    /\bi[3579][\s-]?\d{4,5}\w*\b/, // i5-12400f
    /\bryzen\s?[3579]\b/,
    /\bddr[345]\b/,
    /\b\d+\s?(gb|tb)\b/,
    /\b(7[5-9]|[89]\d|[1-5]\d{2})\s?hz\b/, // monitor 75–599 Hz (60 Hz é da tomada: lavadora, ventilador)
    /\b\d{2,3}\s?(polegadas|pol)\b/,
    /\b(am4|am5|lga\s?\d{4})\b/,
    /\b(usb|hdmi|bluetooth)\b/,
  ],
  auto: [
    /\baro\s?1[2-9]\b/, /\b\d{3}\s?\/\s?\d{2}\s?r\s?\d{2}\b/, // aro 15, 205/55 r16
    // "carro" no nome do produto entrega o grupo (menos brinquedo: carrinho, controle remoto)
    /\b(carro|carros|automotiv[oa]s?|veicular|veiculos?)\b(?!.*\b(controle remoto|brinquedo|infantil)\b)/,
  ],
  mercado: [/\b\d+\s?(ml|l|litros)\b.*\b(pack|caixa|fardo|unidades|un)\b|\b(pack|caixa|fardo)\b.*\b\d+\s?(ml|l|un|unidades)\b/, /\b\d+\s?x\s?\d+\s?(ml|g)\b/],
  esportes: [/\b\d{3,4}\s?g\b.*\b(whey|creatina|proteina)\b|\b(whey|creatina)\b/],
  // suporte de TV (parede, articulado) é Casa, mesmo com "32 a 75 polegadas" no nome
  casa: [/\bsuporte (de |para |pra )?(tv|televis\w*|monitor e tv)\b/, /\bsuporte (articulado|de parede|fixo)\b/],
  perfumes: [/\b\d{2,3}\s?ml\b.*\b(parfum|toilette|edp|edt|perfume)\b/],
};

// @ do canal de origem → nicho (quando o canal é de um assunto só)
const CANAIS: Record<string, string[]> = {
  games: ["game", "gamer", "jogo", "console", "playstation", "xbox", "nintendo"],
  tech: ["tech", "tec", "game", "gamer", "hardware", "informatica", "pc", "celular", "eletronico", "pichau", "kabum", "terabyte"],
  casa: ["casa", "lar", "cozinha", "decor", "moveis", "eletro"],
  mercado: ["mercado", "super", "atacado", "bebida"],
  auto: ["auto", "carro", "moto", "veicul"],
  esportes: ["esporte", "fit", "academia", "suplemento", "bike"],
  pets: ["pet", "cachorro", "gato"],
  ferramentas: ["ferrament", "obra"],
  infantil: ["infantil", "bebe", "kids", "brinquedo"],
  aventura: ["aventura", "camping", "pesca", "outdoor"],
  viagens: ["viage", "viaja", "mala", "milhas"],
  perfumes: ["perfum"],
  livros: ["livro", "leitura", "kindle"],
  beleza: ["beleza", "make", "skin", "cosmet"],
  modafeminina: ["moda", "fem", "look"],
  modamasculina: ["masc"],
  legos: ["lego"],
};

const limpar = (s: string) =>
  ` ${s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

// grupos que foram juntados num só (a landing de Informática saiu; tudo vai pro Games)
const UNIDO: Record<string, string> = { tech: "games" };

// palavra curta = palavra inteira; maior = começo de palavra
const bate = (t: string, w: string) => (w.replace(/ /g, "").length <= 4 ? t.includes(` ${w} `) : t.includes(` ${w}`));

function pontuar(texto: string) {
  const t = limpar(texto);
  const pontos: Record<string, number> = {};
  for (const [id, lista] of Object.entries(PALAVRAS)) {
    let p = 0;
    for (const w of lista) if (bate(t, w)) p += w.includes(" ") ? 2 : 1;
    for (const re of PADROES[id] ?? []) if (re.test(t)) p += 3;
    // Informática virou parte do Games: as palavras de "tech" somam pro Games
    const destino = UNIDO[id] ?? id;
    if (p) pontos[destino] = (pontos[destino] ?? 0) + p;
  }
  return pontos;
}

/** Nicho que o @ do canal indica (ex.: @techdealsbra → tech). */
export function nichoDoCanal(chat: string | null | undefined): string | null {
  if (!chat) return null;
  const h = chat.toLowerCase().replace(/[^a-z0-9]/g, "");
  for (const [id, partes] of Object.entries(CANAIS)) if (partes.some((p) => h.includes(p))) return UNIDO[id] ?? id;
  return null;
}

/**
 * Id do nicho da oferta. `titulo` é o nome do produto (o que mais vale), `extra` o texto do post,
 * `dica` o nicho do canal de origem (desempata e cobre quando nada bate). null = "Sem nicho".
 */
// Produto que o nome já diz o que é: vale mais que o canal de origem.
// (22/12: relógio de pulso vindo de canal de carro caía em Auto, e jogo de café em Mercado)
const RELOGIO_PULSO = /^ (relogio|kit relogio)\b/;
const NAO_PULSO = /\b(parede|mesa|despertador|digital led|inteligente|smartwatch|smart|gps|garmin|corrida|medidor|pressao|automotivo|veicular|painel|manometro|comparador|ponto|infantil|pulseira para|suporte)\b/;
const LOUCA = /\b((jogo|conjunto|aparelho|kit) (de |para )?(cafe|cha|jantar|sobremesa)\b.*\b(pecas|pcs|porcelana|ceramica|louca|vidro)|xicaras?|(caneca|canecas) (de )?(ceramica|porcelana|vidro)|relogio de (parede|mesa))\b/;
const PESO_CLARO = 14;

function produtoClaro(titulo: string): string | null {
  const t = limpar(titulo);
  if (LOUCA.test(t)) return "casa";
  if (RELOGIO_PULSO.test(t) && !NAO_PULSO.test(t)) return FEM.test(t) ? "modafeminina" : "modamasculina";
  return null;
}

/** Pontos de cada nicho só pelo produto (título vale o dobro) e pelo que foi ensinado no painel; sem a dica do canal. */
export function pontosDoProduto(titulo: string, extra = "", ensino?: Ensino | null): Record<string, number> {
  const pTitulo = pontuar(titulo);
  const pExtra = extra ? pontuar(extra) : {};
  const total: Record<string, number> = {};
  for (const id of new Set([...Object.keys(pTitulo), ...Object.keys(pExtra)])) {
    total[id] = (pTitulo[id] ?? 0) * 2 + (pExtra[id] ?? 0);
  }
  const claro = produtoClaro(titulo);
  if (claro) total[claro] = (total[claro] ?? 0) + PESO_CLARO;
  // o que o operador ensinou no painel pesa mais que a lista fixa
  if (ensino) {
    const tt = limpar(titulo);
    const te = limpar(extra);
    for (const [id, e] of Object.entries(ensino)) {
      if (!nichoValido(id)) continue;
      let p = 0;
      for (const w of e.sim ?? []) {
        const x = limpar(w).trim();
        if (x) p += bate(tt, x) ? 8 : bate(te, x) ? 3 : 0;
      }
      for (const w of e.nao ?? []) {
        const x = limpar(w).trim();
        if (x) p -= bate(tt, x) ? 10 : bate(te, x) ? 3 : 0;
      }
      if (p) total[id] = (total[id] ?? 0) + p;
    }
  }
  return total;
}

/**
 * Quanto vale o nicho do canal de origem (o escolhido no painel ou o que o @ indica).
 * Um canal de carro manda quase só coisa de carro: o canal ganha de palavra solta ("Polo", "chupeta", "limpador"),
 * mas perde quando o produto é claramente de outro grupo (webcam num canal de carro vai pro Games).
 */
export const PESO_CANAL = 6;

/** Pontos do produto + o peso do canal de origem. */
export function pontosComCanal(titulo: string, extra = "", dica: string | null = null, ensino?: Ensino | null) {
  const total = pontosDoProduto(titulo, extra, ensino);
  if (dica && nichoValido(dica)) total[dica] = (total[dica] ?? 0) + PESO_CANAL;
  return total;
}

export function classificar(titulo: string, extra = "", dica: string | null = null, ensino?: Ensino | null): string | null {
  const total = pontosDoProduto(titulo, extra, ensino);
  if (dica && nichoValido(dica)) total[dica] = (total[dica] ?? 0) + PESO_CANAL;
  let melhor: string | null = null;
  let max = 0;
  for (const [id, p] of Object.entries(total)) {
    if (p > max) {
      max = p;
      melhor = id;
    }
  }
  return melhor;
}

/** Palavras que o operador ensinou por grupo (aba "Ensinar o filtro"). */
export type Ensino = Record<string, { sim: string[]; nao: string[] }>;

export const nichoValido = (id: string | null | undefined) => !!id && NICHOS.some((n) => n.id === id);

/** @canal do Telegram do grupo de um nicho, a partir do link t.me no config. */
export const canalDoNicho = (id: string) => {
  const n = NICHOS.find((x) => x.id === id);
  const user = n?.href.match(/t\.me\/([\w]+)/)?.[1];
  return user ? `@${user}` : null;
};

/** Nome do produto dentro da legenda pronta ("🔥 *Nome*", ou com o emoji do produto: "📚 *Nome*"). */
export const tituloDaLegenda = (texto: string) => texto.match(/(?:^|\n)\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*\s*\*([^*\n]+)\*/u)?.[1] ?? "";

// Uma oferta pode ir pra mais de um grupo: o campo "nicho" guarda os ids separados por vírgula
// ("games,casa"). Sem coluna nova no banco; quem lê sempre passa por aqui.
/** Lista de nichos válidos de uma oferta (o antigo "tech" vira "games"). */
export const nichosDe = (v: string | null | undefined): string[] =>
  [...new Set((v ?? "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => UNIDO[x] ?? x))].filter((x) => nichoValido(x));

/** Junta a lista de volta pro banco (null = sem nicho). */
export const juntarNichos = (ids: string[]): string | null => {
  const l = nichosDe(ids.join(","));
  return l.length ? l.join(",") : null;
};

/** Filtro do PostgREST: o campo contém esse nicho (sozinho ou no meio da lista). */
export const filtroTemNicho = (id: string) => `nicho.eq.${id},nicho.like."${id},*",nicho.like."*,${id}",nicho.like."*,${id},*"`;

// ───────── segundo grupo ─────────
// Alguns produtos são de dois grupos ao mesmo tempo (pedido do cliente em 06/12/2026):
// short tactel de academia = Esportes + Moda; cadeira ergonômica/gamer = Games + Casa.
// Regras fixas em vez de pontos: o filtro de palavras tem "não" que separam esses grupos de propósito.
const ROUPA = /\b(short|shorts|bermuda|bermudas|camiseta|camisetas|camisa|regata|calca|calcas|legging|top|cropped|conjunto|jaqueta|corta vento|moletom|blusa|macaquinho|macacao|bone|meia|meias|tenis)\b/;
const ESPORTIVO = /\b(academia|fitness|treino|dry ?fit|corrida|running|esportiv[oa]s?|tactel|crossfit|futebol|volei|ciclismo|caminhada|musculacao|adidas|nike|puma|olympikus|asics|under armour|fila|umbro|penalty|mizuno|new balance|reebok)\b/;
const MASC = /\bmasculin[oa]s?\b/;
const FEM = /\b(feminin[oa]s?|legging|cropped|top|para mulher)\b/;
// "home office" sozinho não: webcam e headset "ideal para home office" são só Games
const MOVEL_PC = /\b(cadeira (de )?(escritorio|gamer|presidente|diretor|ergonomica)|cadeira .*\b(ergonomica|gamer|home office|escritorio)|mesa gamer|mesa (para|pra) (pc|computador)|escrivaninha)\b/;
// televisão vai pro Games e pro Casa (pedido do cliente, 20/12); suporte e tv box não
const TV = /\b(smart ?tv|televisao|televisor|tv (led|qled|oled|4k|uhd|full hd|hd))\b/;
const NAO_TV = /\b(suporte|tv box|controle remoto|antena|capa)\b/;
const RELOGIO_ESPORTE = /\b(smartwatch|relogio inteligente|smartband)\b.*\b(esport|sport|corrida|fitness|gps)|\b(esport|sport|corrida|fitness|gps)\b.*\b(smartwatch|relogio inteligente|smartband)\b/;

/** Par de grupos que o produto pede (ex.: ["esportes","modamasculina"]), ou null se nenhuma regra serve. */
function parDoProduto(titulo: string): string[] | null {
  const t = limpar(titulo);
  if (ROUPA.test(t) && ESPORTIVO.test(t)) return ["esportes", ...(MASC.test(t) ? ["modamasculina"] : FEM.test(t) ? ["modafeminina"] : [])];
  if (MOVEL_PC.test(t)) return ["games", "casa"];
  if (TV.test(t) && !NAO_TV.test(t)) return ["games", "casa"];
  if (RELOGIO_ESPORTE.test(t)) return ["games", "esportes"];
  return null;
}

/**
 * Principal + o segundo grupo, já no formato do banco ("esportes,modamasculina"). No máximo 2 grupos.
 * Se a regra do par serve e o principal não tem nada a ver com ele (short de academia caiu em Aventura),
 * vale o par.
 */
export function comExtras(titulo: string, principal: string | null): string | null {
  const par = parDoProduto(titulo)?.filter((x) => nichoValido(x));
  if (!par?.length) return principal;
  const base = principal && par.includes(principal) ? principal : par[0];
  return juntarNichos([base, ...par.filter((x) => x !== base)].slice(0, 2));
}

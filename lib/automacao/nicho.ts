// Descobre o nicho (grupo) de uma oferta pelo nome do produto.
// Palavras sem acento e em minúsculas. Expressões com espaço valem mais (são mais específicas).
// Nada de palavras genéricas da loja ("mercado livre", "oferta", "cupom"): elas aparecem em todo post.
import { NICHOS } from "@/lib/config";

const PALAVRAS: Record<string, string[]> = {
  legos: ["lego", "blocos de montar", "minifigura", "building blocks"],
  perfumes: ["perfume", "eau de parfum", "eau de toilette", "parfum", "colonia", "body splash", "fragrancia"],
  livros: ["livro", "box livros", "box de livros", "kindle", "manga", "hq ", "quadrinho", "romance", "biografia"],
  pets: ["racao", "pet ", "cachorro", "caes", "gato", "petisco", "areia sanitaria", "coleira", "arranhador", "aquario", "comedouro"],
  infantil: ["brinquedo", "bebe", "infantil", "fralda", "mamadeira", "chupeta", "boneca", "pelucia", "berco", "carrinho de bebe", "enxoval", "crianca", "kids", "mordedor"],
  ferramentas: ["furadeira", "parafusadeira", "serra ", "ferramenta", "chave de fenda", "alicate", "martelo", "trena", "esmerilhadeira", "lixadeira", "compressor", "solda", "broca", "makita", "dewalt", "vonder", "tramontina pro"],
  aventura: ["camping", "barraca", "saco de dormir", "trilha", "lanterna", "canivete", "pesca", "vara de pesca", "outdoor", "cooler", "fogareiro", "rede de descanso"],
  viagens: ["mala de viagem", "mala ", "bagagem", "viagem", "necessaire", "travesseiro de pescoco", "adaptador de tomada", "organizador de mala", "cadeado de mala"],
  beleza: ["maquiagem", "batom", "rimel", "skincare", "serum", "hidratante", "protetor solar", "shampoo", "condicionador", "mascara capilar", "secador", "chapinha", "prancha", "escova rotativa", "barbeador", "depilador", "esmalte", "creme facial", "base liquida"],
  modafeminina: ["vestido", "blusa feminina", "saia", "cropped", "bolsa feminina", "sandalia", "salto", "sutia", "calcinha", "biquini", "feminino", "feminina"],
  modamasculina: ["camisa masculina", "camiseta masculina", "bermuda", "cueca", "camisa polo", "jaqueta masculina", "masculino", "masculina"],
  auto: ["pneu", "aro 1", "roda ", "carro", "automotiv", "veicul", "multimidia", "farol", "retrovisor", "para-choque", "oleo de motor", "calota", "tapete automotivo", "capa de banco", "suporte veicular", "cera automotiva", "moto", "capacete"],
  esportes: ["tenis de corrida", "tenis ", "academia", "whey", "suplemento", "creatina", "pre-treino", "halter", "anilha", "bicicleta", "bike", "fitness", "futebol", "chuteira", "bola de", "corrida", "esteira", "yoga", "musculacao", "crossfit", "proteina", "legging"],
  tech: ["celular", "smartphone", "iphone", "galaxy", "xiaomi", "redmi", "motorola", "notebook", "laptop", "fone", "headset", "earbuds", "monitor", "teclado", "mouse", "ssd", "memoria ram", "placa de video", "processador", "tablet", "ipad", "smartwatch", "relogio inteligente", "carregador", "power bank", "console", "playstation", "ps5", "xbox", "nintendo", "alexa", "echo dot", "smart tv", "televisao", " tv ", "roteador", "webcam", "camera", "drone", "gamer", "caixa de som", "jbl"],
  casa: ["geladeira", "refrigerador", "fogao", "micro-ondas", "microondas", "air fryer", "airfryer", "fritadeira", "liquidificador", "batedeira", "cafeteira", "panela", "sofa", "cama ", "colchao", "travesseiro", "guarda-roupa", "armario", "mesa ", "cadeira", "luminaria", "cortina", "tapete", "ventilador", "ar condicionado", "ar-condicionado", "aspirador", "lava e seca", "maquina de lavar", "lavadora", "purificador", "jogo de cama", "toalha", "decoracao", "organizador", "ferro de passar", "panificadora"],
  mercado: ["cerveja", "vinho", "whisky", "vodka", "refrigerante", "energetico", "agua mineral", "cafe ", "cafe em", "capsula", "arroz", "feijao", "azeite", "leite", "achocolatado", "biscoito", "chocolate", "sabao", "detergente", "amaciante", "papel higienico", "desinfetante", "alvejante", "multiuso", "kit limpeza", "fardo", "pack com", "caixa com"],
};

const norm = (s: string) => ` ${s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()} `;

/** Id do nicho com mais palavras batendo; null quando não dá pra saber (fica em "Sem nicho" no painel). */
export function classificar(texto: string): string | null {
  const t = norm(texto);
  let melhor: string | null = null;
  let pontos = 0;
  for (const [id, lista] of Object.entries(PALAVRAS)) {
    const p = lista.reduce((s, w) => s + (t.includes(w) ? (w.trim().includes(" ") ? 2 : 1) : 0), 0);
    if (p > pontos) {
      pontos = p;
      melhor = id;
    }
  }
  return melhor;
}

export const nichoValido = (id: string | null | undefined) => !!id && NICHOS.some((n) => n.id === id);

/** @canal do Telegram do grupo de um nicho, a partir do link t.me no config. */
export const canalDoNicho = (id: string) => {
  const n = NICHOS.find((x) => x.id === id);
  const user = n?.href.match(/t\.me\/([\w]+)/)?.[1];
  return user ? `@${user}` : null;
};

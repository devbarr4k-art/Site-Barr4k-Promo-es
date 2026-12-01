// Tudo que o Barr4k pode querer trocar fica aqui.
export const LINKS = {
  telegram: "https://t.me/achou_ofertas",
  whatsapp: "https://chat.whatsapp.com/HaCfDtW6ukjFLXRKypQa7M",
  instagram: "#",
  tiktok: "#",
};

// TODO: confirmar números reais com o Barr4k antes de publicar
export const NUMEROS = {
  membros: "+500 mil",
  ofertasMes: "1.280",
};

export type Oferta = {
  id: string;
  nome: string;
  loja: string;
  de: number;
  por: number;
  img: string;
  w: number;
  h: number;
};

// Grupos por segmento. A cor é o sotaque de cada um (a marca segue sendo o lima).
// Os que têm `hero` ganham landing page própria em /grupos/<id>.
export type Nicho = {
  id: string;
  nome: string;
  cor: string;
  emoji: string;
  img?: string;
  w?: number;
  h?: number;
  desc: string;
  href: string;
  // vitrine: os cards de oferta (ilustrativos) da cena 3D da landing
  hero?: {
    frase: string;
    sub: string;
    // o que rola no grupo: categoria com ícone e um exemplo de oferta
    cats: { ico: string; img?: string; w?: number; h?: number; nome: string; ex: string }[];
    vitrine: { ico: string; img?: string; w?: number; h?: number; nome: string; de: number; por: number }[];
  };
};

export const NICHOS: Nicho[] = [
  {
    id: "auto",
    nome: "ACHOU Auto",
    cor: "#ff4d4d",
    emoji: "🚗",
    img: "/grupos/auto.webp",
    w: 512,
    h: 274,
    desc: "Pneu, som, acessório e peça automotiva no menor preço.",
    href: "https://t.me/achou_auto",
    hero: {
      frase: "As melhores ofertas pro seu carro.",
      sub: "Pneu, som, peça e acessório. Se não for o menor preço, nem vai pro grupo.",
      cats: [
        { ico: "🛞", img: "/produtos/auto-pneus-v1.webp", w: 512, h: 467, nome: "Pneus, rodas e suspensão", ex: "Jogo de pneus aro 14 a 17, rodas e amortecedores" },
        { ico: "📻", img: "/produtos/auto-multimidia-v1.webp", w: 512, h: 451, nome: "Som e multimídia", ex: "Central com CarPlay, alto-falantes e câmera de ré" },
        { ico: "🔧", img: "/produtos/auto-pecas-v1.webp", w: 512, h: 415, nome: "Acessórios e peças", ex: "Lâmpadas LED, tapetes, capas e suporte de celular" },
        { ico: "🧽", img: "/produtos/auto-limpeza-v1.webp", w: 512, h: 405, nome: "Limpeza automotiva", ex: "Cera, shampoo, aspirador portátil e microfibra" },
      ],
      vitrine: [
        { ico: "🛞", img: "/produtos/auto-pneus-v1.webp", w: 512, h: 467, nome: "Jogo 4 pneus aro 15", de: 1899, por: 1349 },
        { ico: "📻", img: "/produtos/auto-multimidia-v1.webp", w: 512, h: 451, nome: "Central multimídia 7”", de: 899, por: 549 },
        { ico: "🧽", img: "/produtos/auto-limpeza-v1.webp", w: 512, h: 405, nome: "Kit lavagem automotiva", de: 189, por: 109 },
      ],
    },
  },
  {
    id: "esportes",
    nome: "ACHOU Esportes",
    cor: "#ff8a1a",
    emoji: "⚽",
    img: "/grupos/esportes.webp",
    w: 500,
    h: 512,
    desc: "Tênis, suplemento, equipamento e roupa fitness.",
    href: "https://t.me/achou_esportes",
    hero: {
      frase: "Treino, tênis e suplemento mais barato.",
      sub: "Tênis, roupa, whey e equipamento. Do treino em casa ao futebol de domingo.",
      cats: [
        { ico: "👟", img: "/produtos/esportes-tenis-v1.webp", w: 512, h: 237, nome: "Tênis e roupa esportiva", ex: "Tênis de corrida, chuteira, legging e dry fit" },
        { ico: "🥤", img: "/produtos/esportes-suplementos-v1.webp", w: 431, h: 512, nome: "Suplementos e whey", ex: "Whey, creatina, pré-treino e barrinha" },
        { ico: "🏋️", img: "/produtos/esportes-musculacao-v1.webp", w: 360, h: 489, nome: "Musculação e crossfit", ex: "Halteres, anilhas, elásticos e colchonete" },
        { ico: "🚴", img: "/produtos/esportes-bike-v1.webp", w: 512, h: 512, nome: "Bikes e acessórios", ex: "Bike, capacete, luz de segurança e garrafinha" },
      ],
      vitrine: [
        { ico: "👟", img: "/produtos/esportes-tenis-v1.webp", w: 512, h: 237, nome: "Tênis de corrida", de: 599, por: 349 },
        { ico: "🥤", img: "/produtos/esportes-suplementos-v1.webp", w: 431, h: 512, nome: "Whey protein 900g", de: 189, por: 119 },
        { ico: "🏋️", img: "/produtos/esportes-musculacao-v1.webp", w: 360, h: 489, nome: "Kit halteres 20kg", de: 349, por: 229 },
      ],
    },
  },
  {
    id: "tech",
    nome: "ACHOU Tech",
    cor: "#3a8dff",
    emoji: "💻",
    img: "/grupos/tech.webp",
    w: 512,
    h: 356,
    desc: "Celular, notebook, fone e gadget conferidos.",
    href: "https://t.me/achou_tech",
    hero: {
      frase: "Tech com desconto de verdade.",
      sub: "Celular, notebook, peça de PC e fone. A gente olha o histórico do preço antes, então desconto de mentira nem chega.",
      cats: [
        { ico: "📱", img: "/produtos/tech-celular-v1.webp", w: 254, h: 296, nome: "Celulares e tablets", ex: "Lançamentos e intermediários com cupom" },
        { ico: "💻", img: "/produtos/tech-notebook-v1.webp", w: 355, h: 235, nome: "Notebooks e PCs", ex: "Notebook, SSD, memória e placa de vídeo" },
        { ico: "🎧", img: "/produtos/tech-fone-v1.webp", w: 376, h: 512, nome: "Fones e áudio", ex: "Fone com cancelamento, headset e caixa de som" },
        { ico: "⌚", img: "/produtos/tech-smartwatch-v1.webp", w: 296, h: 310, nome: "Smart home e gadgets", ex: "Smartwatch, Alexa e lâmpada inteligente" },
      ],
      vitrine: [
        { ico: "🎧", img: "/produtos/tech-fone-v1.webp", w: 376, h: 512, nome: "Fone com cancelamento de ruído", de: 899, por: 529 },
        { ico: "💻", img: "/produtos/tech-notebook-v1.webp", w: 355, h: 235, nome: "Notebook i5 16GB", de: 4299, por: 3199 },
        { ico: "⌚", img: "/produtos/tech-smartwatch-v1.webp", w: 296, h: 310, nome: "Smartwatch", de: 699, por: 399 },
      ],
    },
  },
  {
    id: "casa",
    nome: "ACHOU Casa",
    cor: "#e0a43b",
    emoji: "🏠",
    img: "/grupos/casa.webp",
    w: 512,
    h: 427,
    desc: "Eletro, móvel, cozinha e decoração.",
    href: "https://t.me/achou_casa",
    hero: {
      frase: "Sua casa mais barata.",
      sub: "Eletro, móvel, cozinha e decoração. Só entra o que tá barato de verdade.",
      cats: [
        { ico: "🧊", img: "/produtos/casa-eletro-v1.webp", w: 161, h: 308, nome: "Eletrodomésticos", ex: "Geladeira, air fryer, micro-ondas e lava e seca" },
        { ico: "🛋️", img: "/produtos/casa-moveis-v1.webp", w: 512, h: 270, nome: "Móveis e organização", ex: "Sofá, rack, cadeira e organizadores" },
        { ico: "🍳", img: "/produtos/casa-cozinha-v1.webp", w: 260, h: 308, nome: "Cozinha e utensílios", ex: "Panelas, cafeteira, liquidificador e potes" },
        { ico: "🛏️", img: "/produtos/casa-cama-v1.webp", w: 455, h: 276, nome: "Cama, mesa e banho", ex: "Jogo de cama, toalhas e travesseiros" },
      ],
      vitrine: [
        { ico: "🍳", img: "/produtos/casa-airfryer-v1.webp", w: 247, h: 280, nome: "Air fryer 4L", de: 499, por: 299 },
        { ico: "☕", img: "/produtos/casa-cozinha-v1.webp", w: 260, h: 308, nome: "Cafeteira expresso", de: 799, por: 549 },
        { ico: "🛋️", img: "/produtos/casa-moveis-v1.webp", w: 512, h: 270, nome: "Sofá retrátil 3 lugares", de: 2499, por: 1699 },
      ],
    },
  },
  {
    id: "mercado",
    nome: "ACHOU Mercado",
    cor: "#27d17a",
    emoji: "🛒",
    img: "/grupos/mercado.webp",
    w: 503,
    h: 512,
    desc: "Bebida, limpeza, higiene e item de mercado.",
    href: "https://t.me/achou_mercado",
    hero: {
      frase: "O mercado do mês com desconto.",
      sub: "Bebida, limpeza, higiene e despensa. Poucas mensagens por dia, só as que valem.",
      cats: [
        { ico: "🍺", img: "/produtos/mercado-bebidas-v1.webp", w: 143, h: 301, nome: "Bebidas e adega", ex: "Cerveja, vinho e refrigerante em caixa" },
        { ico: "🧴", img: "/produtos/mercado-limpeza-v1.webp", w: 184, h: 478, nome: "Limpeza e higiene", ex: "Sabão, amaciante, papel higiênico e shampoo" },
        { ico: "🥫", img: "/produtos/mercado-despensa-v1.webp", w: 287, h: 512, nome: "Despensa e mercearia", ex: "Café, azeite, arroz, grãos e enlatados" },
        { ico: "📦", img: "/produtos/mercado-kits-v1.webp", w: 421, h: 296, nome: "Kits e atacado", ex: "Compra do mês em quantidade, mais barata" },
      ],
      vitrine: [
        { ico: "🍺", img: "/produtos/mercado-bebidas-v1.webp", w: 143, h: 301, nome: "Cerveja lata 12 unidades", de: 59, por: 39 },
        { ico: "☕", img: "/produtos/mercado-despensa-v1.webp", w: 287, h: 512, nome: "Café torrado 1kg", de: 49, por: 32 },
        { ico: "🧴", img: "/produtos/mercado-limpeza-v1.webp", w: 184, h: 478, nome: "Kit limpeza da casa", de: 89, por: 54 },
      ],
    },
  },
  { id: "pets", nome: "ACHOU Pets", cor: "#ffb02e", emoji: "🐾", img: "/grupos/pets.webp", w: 512, h: 443, desc: "Ração, petisco e acessório pro seu bicho.", href: "https://t.me/achou_pets" },
  { id: "ferramentas", nome: "ACHOU Ferramentas", cor: "#f5a623", emoji: "🔧", img: "/grupos/ferramentas.webp", w: 477, h: 512, desc: "Furadeira, kit e ferramenta pra obra e casa.", href: "https://t.me/achou_ferramentas" },
  { id: "infantil", nome: "ACHOU Infantil", cor: "#ff7eb6", emoji: "🧸", img: "/grupos/infantil.webp", w: 487, h: 512, desc: "Brinquedo, enxoval e tudo pros pequenos.", href: "https://t.me/achou_infantil" },
  { id: "aventura", nome: "ACHOU Aventura", cor: "#2dbd8f", emoji: "🏕️", img: "/grupos/aventura.webp", w: 422, h: 512, desc: "Camping, trilha e equipamento outdoor.", href: "https://t.me/achou_aventura" },
  { id: "viagens", nome: "ACHOU Viagens", cor: "#27a7e7", emoji: "✈️", img: "/grupos/viagens.webp", w: 366, h: 512, desc: "Mala, acessório e achados pra viajar.", href: "https://t.me/achou_viagens" },
  { id: "perfumes", nome: "ACHOU Perfumes", cor: "#c57bff", emoji: "🧴", img: "/grupos/perfumes.webp", w: 512, h: 353, desc: "Perfume importado e nacional com desconto.", href: "https://t.me/achou_perfumes" },
  { id: "livros", nome: "ACHOU Livros", cor: "#c0783c", emoji: "📚", img: "/grupos/livros.webp", w: 512, h: 395, desc: "Livro, box e leitura em oferta.", href: "https://t.me/achou_livros" },
  { id: "beleza", nome: "ACHOU Beleza", cor: "#ff5fa2", emoji: "💄", img: "/grupos/beleza.webp", w: 512, h: 421, desc: "Skincare, maquiagem e cuidado pessoal.", href: "https://t.me/achou_beleza" },
  { id: "modafeminina", nome: "ACHOU Moda Feminina", cor: "#ff6b9d", emoji: "👗", img: "/grupos/modafeminina.webp", w: 386, h: 512, desc: "Roupa, calçado e acessório feminino.", href: "https://t.me/achou_modafeminina" },
  { id: "modamasculina", nome: "ACHOU Moda Masculina", cor: "#5b8def", emoji: "🧥", img: "/grupos/modamasculina.webp", w: 464, h: 512, desc: "Roupa, calçado e acessório masculino.", href: "https://t.me/achou_modamasculina" },
  { id: "legos", nome: "ACHOU Legos", cor: "#ffcf33", emoji: "🧱", img: "/grupos/legos.webp", w: 337, h: 246, desc: "Sets de LEGO e blocos de montar.", href: "https://t.me/achou_legos" },
];

export const NICHOS_LANDING = NICHOS.filter((n) => n.hero);
export const nichoPorId = (id: string) => NICHOS.find((n) => n.id === id);
// Para onde o card do grupo leva: quem tem landing vai pra /grupos/<id>; o resto, direto pro Telegram.
export const destinoDoNicho = (n: Nicho) => (n.hero ? `/grupos/${n.id}` : n.href);

// Recortes vindos do canvas de marca (ACHOU — Brand Guidelines). Trocar pelas fotos das ofertas reais.
export const OFERTAS: Oferta[] = [
  { id: "console", nome: "Console Nintendo Switch", loja: "Loja parceira", de: 2399, por: 1799, img: "/produtos/switch-v1.webp", w: 900, h: 485 },
  { id: "fone", nome: "Fone Bluetooth", loja: "Loja parceira", de: 419.9, por: 269.9, img: "/produtos/fone-bt-v1.webp", w: 347, h: 470 },
  { id: "purificador", nome: "Purificador de água gelada", loja: "Loja parceira", de: 1299, por: 899, img: "/produtos/purificador-v1.webp", w: 705, h: 872 },
  { id: "geladeira", nome: "Geladeira Frost Free 2 portas", loja: "Loja parceira", de: 3899, por: 2799, img: "/produtos/geladeira-v1.webp", w: 247, h: 598 },
  { id: "teclado", nome: "Teclado mecânico 75%", loja: "Loja parceira", de: 549, por: 389, img: "/produtos/teclado-v3.webp", w: 330, h: 203 },
  { id: "earbuds", nome: "Fone sem fio TWS", loja: "Loja parceira", de: 199, por: 123, img: "/produtos/earbuds-v3.webp", w: 352, h: 559 },
];

// Mostra centavos só quando o preço tem (R$ 269,90 / R$ 1.799)
// Produto da animação "uma oferta, do começo ao fim"
export const DESTAQUE: Oferta = {
  id: "ps5",
  nome: "PlayStation 5 Digital",
  loja: "Loja parceira",
  de: 3999,
  por: 3199,
  img: "/produtos/ps5-v1.webp",
  w: 474,
  h: 660,
};

export const brl = (n: number) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: Number.isInteger(n) ? 0 : 2,
  });

export const desconto = (o: Pick<Oferta, "de" | "por">) => Math.round((1 - o.por / o.de) * 100);

// Membros do grupo: nick, fala e foto enviados por eles (26/11/2026). Fala sem edição.
export type Depoimento = {
  nome: string;
  cidade?: string;
  produto: string;
  texto: string;
  avatar?: string;
  foto?: string;
  foco?: string;
  economia?: number;
};

export const DEPOIMENTOS: Depoimento[] = [
  { nome: "JkZzz", cidade: "São Paulo, SP", produto: "Monitor Alienware 27”", texto: "peguei esse 320hz por preço de 144 kkkkkkk até agora não acredito que deu bom, chegou no dia seguinte aqui em SP, alerta salvou", avatar: "/depoimentos/av-jkzzz.webp", foto: "/depoimentos/unbox-lucas.webp", economia: 600 },
  { nome: "Vitória R.", cidade: "Belo Horizonte, MG", produto: "iPhone", texto: "Mesmo sendo a ACHOU ainda desconfiei do preço por estar tão bom, mas chegou lacrado e com garantia do mercado livre aqui em BH! ainda bem que ativei as notis do grupo", avatar: "/depoimentos/av-vitoria.webp", foto: "/depoimentos/unbox-vitoria.webp", foco: "50% 45%", economia: 250 },
  { nome: "Lipezera", cidade: "Lavras, MG", produto: "SSD Kingston NV3", texto: "Peguei no cupom aqui do grupo, slk tava na hora de dar um upgrade ná máquina! saiu bem mais barato que na KabuM, já instalei e o PC tá voando", avatar: "/depoimentos/av-lipezera.webp", foto: "/depoimentos/unbox-luiz.webp", foco: "50% 74%", economia: 350 },
  { nome: "Vitinho", cidade: "Jundiaí, SP", produto: "Smart TV TCL", texto: "Melhor compra do ano! enrolei pra comprar mas bastaram 2 dias no grupo que saiu o alerta da promoção e não tiver como perder, cheguei a economizar quase 600 reais com o link eu acho.", avatar: "/depoimentos/av-vitinho.webp", foto: "/depoimentos/unbox-leandro.webp", economia: 580 },
  { nome: "Rafaella V.", cidade: "Três Pontas, MG", produto: "Smartwatch", texto: "Comprei na oferta relâmpago do grupo e deu super certo!! Chegou rápido aqui em minas, super leve pra academia e já mandei um treino de 5km com ele haha, metade do preço das lojas físicas", avatar: "/depoimentos/av-smartwatch.webp", foto: "/depoimentos/unbox-rafaella.webp", foco: "50% 62%", economia: 300 },
  { nome: "jujubs", cidade: "Ouro Preto, MG", produto: "Fone Occiam P91", texto: "Baratinho demais pelo que entrega! Peguei no link do meli aqui do grupo, encaixa certinho no ouvido e tem um grave muito bom. mandei no grupo da família pra entrarem também!", avatar: "/depoimentos/av-jujubs.webp", foto: "/depoimentos/unbox-julia.webp", economia: 60 },
  { nome: "André M.", cidade: "Campinas, SP", produto: "Headset H3 Pro", texto: "Paguei preço de fone básico nesse modelo com cancelamento de ruído graças à promo postada aqui. Isola tudo e a bateria dura muito, valeu demais!", avatar: "/depoimentos/av-headset.webp", foto: "/depoimentos/unbox-andre.webp", foco: "50% 30%", economia: 200 },
  { nome: "Carol Y.", cidade: "Alfenas, MG", produto: "Geladeira Frost Free", texto: "Finalmente terminei a cozinha aqui de casa, não sei como vim parar no grupo mas salvou muito e com certeza não saio mais!", avatar: "/depoimentos/av-geladeira.webp", foto: "/depoimentos/unbox-carol.webp", foco: "50% 22%", economia: 500 },
];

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
    provas?: Depoimento[];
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
      sub: "Pneu, som, acessório, ferramenta e peça — a gente confere o preço e só manda o que vale.",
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
      provas: [
        {
          nome: "Mateus K.",
          cidade: "São Paulo, SP",
          produto: "CarPlay Sem Fio",
          texto: "Sempre quis CarPlay sem fio no carro, achei que ia ser caríssimo. Peguei na promoção do grupo e chegou lacrado em 3 dias, conectou de primeira e não trava nada!",
          foto: "/depoimentos/auto-carplay.webp",
          economia: 180,
        },
        {
          nome: "Thiago Silva",
          cidade: "Curitiba, PR",
          produto: "Kit LED Automotivo",
          texto: "Minha lâmpada original amarela tava horrível. Peguei o kit LED com o cupom que postaram aqui, economizei demais comparado à autopeças local. Outro nível de luz!",
          foto: "/depoimentos/auto-led.webp",
          economia: 120,
        },
        {
          nome: "Rodrigo M.",
          cidade: "Belo Horizonte, MG",
          produto: "Lava Jato Portátil",
          texto: "Lava jato portátil pra dar aquele trato no carro no fim de semana. Promoção insana que soltaram no grupo, bateria dura muito e pressão ótima pra lavar em casa!",
          foto: "/depoimentos/auto-lavajato.webp",
          economia: 250,
        },
        {
          nome: "Amanda Costa",
          cidade: "Campinas, SP",
          produto: "Dashcam Veicular",
          texto: "Instalei a dashcam hoje! Peguei na oferta relâmpago, seguro morreu de velho né haha. Imagem impecável e gravação automática, salvou muito no preço!",
          foto: "/depoimentos/auto-dashcam.webp",
          economia: 190,
        },
        {
          nome: "Felipe N.",
          cidade: "Goiânia, GO",
          produto: "Auxiliar de Partida",
          texto: "Já me salvou de ficar na mão com bateria descarregada. Esse jump starter portátil saiu metade do preço do mercado livre, indispensável pra carregar no carro.",
          foto: "/depoimentos/auto-jump.webp",
          economia: 210,
        },
        {
          nome: "Lucas G.",
          cidade: "Rio de Janeiro, RJ",
          produto: "Scanner OBD2",
          texto: "Scanner OBD2 baratinho pelo link do grupo, apagou a luz de injeção e diagnosticou direto no celular. Em um uso só já se pagou, valeu demais as notificações!",
          economia: 140,
        },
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
      frase: "Equipe-se gastando menos.",
      sub: "Tênis, roupa, suplemento e equipamento. Do treino em casa ao campo, pelo menor preço de verdade.",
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
      provas: [
        {
          nome: "Camila R.",
          cidade: "Curitiba, PR",
          produto: "Tênis de Corrida",
          texto: "Tava de olho nesse tênis pra correr faz tempo, mas o preço nas lojas físicas tava absurdo. Peguei no link do grupo com o cupom e economizei quase 200 reais! Conforto absurdo.",
          foto: "/depoimentos/esportes-tenis.webp",
          economia: 180,
        },
        {
          nome: "Guilherme S.",
          cidade: "São Paulo, SP",
          produto: "Kit Corta-Vento & Shorts",
          texto: "Kit corta-vento + short de treino chegou hoje! Tecido super leve, acabamento impecável. No site oficial tava bem mais caro, vale muito a pena ativar as notificações aqui.",
          foto: "/depoimentos/esportes-cortavento.webp",
          economia: 110,
        },
        {
          nome: "Rodrigo M.",
          cidade: "Belo Horizonte, MG",
          produto: "Combo Whey + Creatina",
          texto: "Whey 100% + Creatina saiu preço de banana no cupom relâmpago que postaram aqui semana passada! Chegou rápido, lacrado e com validade longa. Salvou o bolso do mês!",
          foto: "/depoimentos/esportes-whey.webp",
          economia: 130,
        },
        {
          nome: "Juliana F.",
          cidade: "Porto Alegre, RS",
          produto: "Kit Treino Funcional",
          texto: "Kit de elásticos e acessórios pra treinar em casa quando a academia fecha. Material bem reforçado, as travas são ótimas. Peguei na promoção do grupo e saiu metade do preço!",
          foto: "/depoimentos/esportes-funcional.webp",
          economia: 90,
        },
        {
          nome: "Felipe T.",
          cidade: "Rio de Janeiro, RJ",
          produto: "Kit Crossfit Grip + Corda",
          texto: "Grip de couro e corda rápida de rolamento. Comprei na oferta que soltaram aqui, chegou em 3 dias. Qualidade top pra mandar os double unders sem gastar uma fortuna.",
          foto: "/depoimentos/esportes-crossfit.webp",
          economia: 85,
        },
        {
          nome: "Lucas V.",
          cidade: "Campinas, SP",
          produto: "Ciclocomputador & Kit Farol",
          texto: "Farol LED forte + ciclocomputador sem fio. Preço imbatível pelo link do grupo, já testei no pedal noturno ontem e clareia muito bem. Recomendo demais o grupo!",
          foto: "/depoimentos/esportes-ciclo.webp",
          economia: 140,
        },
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
      frase: "Tecnologia pelo menor preço real.",
      sub: "Celular, notebook, fone, monitor e gadget. A gente compara com o histórico e corta o 'desconto' de mentira.",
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
      provas: [
        {
          nome: "Mariana L.",
          cidade: "São Paulo, SP",
          produto: "Smartphone 256GB",
          texto: "Tava esperando baixar pra trocar de celular e soltaram um cupom absurdo no grupo! Chegou lacrado em 2 dias, economizei mais de 500 reais fácil.",
          foto: "/depoimentos/tech-smartphone.webp",
          economia: 550,
        },
        {
          nome: "Rafael C.",
          cidade: "Curitiba, PR",
          produto: 'Tablet 11" Wi-Fi',
          texto: "Peguei esse tablet pra estudar usando o alerta do grupo. Saiu bem mais barato que na loja oficial e com nota fiscal. Melhor compra do ano!",
          foto: "/depoimentos/tech-tablet.webp",
          economia: 420,
        },
        {
          nome: "Bruno M.",
          cidade: "Belo Horizonte, MG",
          produto: "Notebook Core i7",
          texto: "Precisava de um notebook rápido pro trabalho e consegui pegar na oferta relâmpago que postaram aqui. Bateria dura muito e chegou super rápido!",
          foto: "/depoimentos/tech-notebook.webp",
          economia: 780,
        },
        {
          nome: "Gabriel P.",
          cidade: "Porto Alegre, RS",
          produto: "Kit Periféricos Gamer",
          texto: "Dei um upgrade completo no meu setup com os links do grupo. Teclado mecânico e mouse sem fio saíram quase metade do preço normal!",
          foto: "/depoimentos/tech-perifericos.webp",
          economia: 260,
        },
        {
          nome: "Letícia A.",
          cidade: "Rio de Janeiro, RJ",
          produto: "Fone ANC Bluetooth",
          texto: "Fone com cancelamento de ruído absurdo! Tava namorando esse modelo há meses e peguei no cupom relâmpago do grupo. Som impecável!",
          foto: "/depoimentos/tech-fone.webp",
          economia: 310,
        },
        {
          nome: "Diego F.",
          cidade: "Campinas, SP",
          produto: "Kit Casa Inteligente",
          texto: "Montei minha casa inteligente gastando muito pouco com os achados daqui. Alexa + lâmpadas smart configuradas em 5 minutos, vale demais!",
          foto: "/depoimentos/tech-smart.webp",
          economia: 190,
        },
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
      sub: "Eletrodoméstico, móvel, cozinha e decoração. Tudo pra casa, conferido um por um antes de chegar pra você.",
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
      provas: [
        {
          nome: "Mariana S.",
          cidade: "Belo Horizonte, MG",
          produto: "Air Fryer Digital 4L",
          texto: "Namorando essa air fryer digital faz tempo! Peguei na oferta relâmpago do grupo com cupom de R$ 150. Chegou lacrada em 3 dias e já estreei hoje, super prática!",
          foto: "/depoimentos/casa-airfryer.webp",
          economia: 150,
        },
        {
          nome: "Rodrigo T.",
          cidade: "São Paulo, SP",
          produto: "Estante Organizadora",
          texto: "Estante organizadora pro home office. Preço imbatível no link do grupo, bem reforçada e fácil de montar. No comércio local tava quase o dobro do preço.",
          foto: "/depoimentos/casa-estante.webp",
          economia: 120,
        },
        {
          nome: "Cláudia M.",
          cidade: "Campinas, SP",
          produto: "Jogo de Panelas 5 Pçs",
          texto: "Jogo de panelas antiaderente novo! Chegou tudo bem embalado, sem nenhum risco. Peguei na promoção que postaram de madrugada aqui, descontão top!",
          foto: "/depoimentos/casa-panelas.webp",
          economia: 140,
        },
        {
          nome: "Patrícia K.",
          cidade: "Curitiba, PR",
          produto: "Jogo de Cama Premium",
          texto: "Jogo de cama completo, super macio! O preço tava tão bom que achei que fosse erro, mas chegou perfeito e lacrado. Vale muito ativar as notificações!",
          foto: "/depoimentos/casa-cama.webp",
          economia: 110,
        },
        {
          nome: "Bruno G.",
          cidade: "Rio de Janeiro, RJ",
          produto: "Robô Aspirador",
          texto: "Robô aspirador que peguei pelo link promocional do grupo! Limpa super bem e o preço saiu muito abaixo de qualquer site que eu vinha monitorando.",
          foto: "/depoimentos/casa-robo.webp",
          economia: 220,
        },
        {
          nome: "Juliana R.",
          cidade: "Porto Alegre, RS",
          produto: "Kit Potes Herméticos",
          texto: "Kit de potes herméticos de vidro com tampa de bambu. Estava louca pra organizar a despensa e esse cupom veio na hora certa. Qualidade impecável!",
          foto: "/depoimentos/casa-potes.webp",
          economia: 75,
        },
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
      sub: "Bebida, limpeza, higiene e despensa. As promoções de mercado que realmente valem, sem encher seu dia de spam.",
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
      provas: [
        {
          nome: "Eduardo M.",
          cidade: "São Paulo, SP",
          produto: "Kit Vinhos & Cervejas",
          texto: "Kit com 4 vinhos importados e cervejas artesanais saiu preço de banana no cupom do grupo! Chegou tudo super bem embalado com plástico bolha e zero risco. Adega abastecida!",
          foto: "/depoimentos/mercado-vinhos.webp",
          economia: 135,
        },
        {
          nome: "Fernanda C.",
          cidade: "Belo Horizonte, MG",
          produto: "Combo Limpeza Pesada",
          texto: "Fiz a compra do mês de limpeza pelo link que soltaram aqui. Sabão líquido, amaciante e cápsulas saíram quase metade do preço do supermercado perto de casa!",
          foto: "/depoimentos/mercado-limpeza.webp",
          economia: 95,
        },
        {
          nome: "Renato L.",
          cidade: "Curitiba, PR",
          produto: "Kit Despensa Gourmet",
          texto: "Azeite extra virgem, café gourmet e massas importadas com desconto absurdo na oferta relâmpago do grupo. Validade super longa e entrega muito rápida!",
          foto: "/depoimentos/mercado-despensa.webp",
          economia: 80,
        },
        {
          nome: "Camila S.",
          cidade: "Campinas, SP",
          produto: "Kit Atacado & Lanches",
          texto: "Fardo fechado de leite + caixas de barrinha de proteína no atacado pelo link do grupo. Salvou demais o orçamento da semana sem precisar enfrentar fila de mercado!",
          foto: "/depoimentos/mercado-atacado.webp",
          economia: 110,
        },
        {
          nome: "Thiago R.",
          cidade: "Rio de Janeiro, RJ",
          produto: "Pack Bebidas Variadas",
          texto: "Pack de energéticos, água com gás e sucos integrais na promoção que postaram de madrugada. Saiu muito mais barato por unidade do que no atacarejo!",
          foto: "/depoimentos/mercado-bebidas.webp",
          economia: 70,
        },
        {
          nome: "Beatriz A.",
          cidade: "Porto Alegre, RS",
          produto: "Kit Higiene & Limpeza",
          texto: "Estoque de pastilhas para lava-louças, multiuso e papel toalha garantido pros próximos meses! Peguei com cupom acumulativo do grupo, economia real!",
          foto: "/depoimentos/mercado-higiene.webp",
          economia: 85,
        },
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

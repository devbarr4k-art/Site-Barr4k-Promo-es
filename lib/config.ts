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
// Link de convite do grupo do WhatsApp de cada nicho (chat.whatsapp.com/…).
// O botão da landing sempre abre a escolha WhatsApp ou Telegram. Vazio = a opção WhatsApp leva pra
// comunidade geral da ACHOU (LINKS.whatsapp) até o grupo do nicho existir.
export const WHATS_NICHO: Record<string, string> = {
  auto: "",
  esportes: "",
  games: "",
  casa: "",
  mercado: "",
  tech: "",
  pets: "",
  ferramentas: "",
  infantil: "",
  aventura: "",
  viagens: "",
  perfumes: "",
  livros: "",
  beleza: "",
  modafeminina: "",
  modamasculina: "",
  legos: "",
};
export const whatsDoNicho = (n: Pick<Nicho, "id">) => WHATS_NICHO[n.id] || LINKS.whatsapp;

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
    // título grande do fim da página; sem ele repete a frase do topo
    final?: string;
    sub: string;
    // o que rola no grupo: categoria com ícone e um exemplo de oferta
    cats: { ico: string; img?: string; w?: number; h?: number; nome: string; ex: string }[];
    vitrine: { ico: string; img?: string; w?: number; h?: number; nome: string; de: number; por: number }[];
    // depoimentos de membros desse grupo (sem isso, a landing mostra os da home)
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
      frase: "Carro não precisa ser caro!",
      final: "Seu carro merece. Seu bolso agradece!",
      sub: "Pneu, som, peça e acessório. Se não for o menor preço, nem vai pro grupo.",
      cats: [
        { ico: "🛞", img: "/produtos/auto-pneus-v1.webp", w: 512, h: 467, nome: "Pneus, rodas e suspensão", ex: "Jogo de pneus aro 14 a 17, rodas e amortecedores" },
        { ico: "📻", img: "/produtos/auto-multimidia-v1.webp", w: 512, h: 451, nome: "Som e multimídia", ex: "Central com CarPlay, alto-falantes e câmera de ré" },
        { ico: "🔧", img: "/produtos/auto-pecas-v1.webp", w: 512, h: 415, nome: "Acessórios e peças", ex: "Lâmpadas LED, tapetes, capas e suporte de celular" },
        { ico: "🧽", img: "/produtos/auto-limpeza-v1.webp", w: 512, h: 405, nome: "Limpeza automotiva", ex: "Cera, shampoo, aspirador portátil e microfibra" },
      ],
      vitrine: [
        { ico: "🛞", img: "/produtos/auto-pneus-v1.webp", w: 512, h: 467, nome: "4 pneus Michelin aro 15", de: 1899, por: 1349 },
        { ico: "📻", img: "/produtos/auto-multimidia-v1.webp", w: 512, h: 451, nome: "Central multimídia 7”", de: 899, por: 549 },
        { ico: "🧽", img: "/produtos/auto-limpeza-v1.webp", w: 512, h: 405, nome: "Kit lavagem automotiva", de: 189, por: 109 },
      ],
      provas: [
        { nome: "Henrique B.", cidade: "São José dos Campos, SP", produto: "CarPlay Sem Fio", texto: "Adaptador CarPlay sem fio direto no MediaNav do carro! Peguei no cupom do grupo, conectou sozinho assim que liguei a chave e roda Waze e Spotify liso sem nenhum cabo pendurado.", foto: "/depoimentos/auto-carplay.webp", foco: "50% 45%", economia: 175 },
        { nome: "Vinícius A.", cidade: "Londrina, PR", produto: "Kit LED Automotivo", texto: "Kit de lâmpadas LED com projetor que peguei na promoção do grupo. Acabamento todo em alumínio, chegou bem protegido na caixa e deu outra cara pra iluminação noturna do carro!", foto: "/depoimentos/auto-led.webp", foco: "50% 50%", economia: 130 },
        { nome: "Camila M.", cidade: "Ribeirão Preto, SP", produto: "Lava Jato Portátil", texto: "Lavadora de alta pressão Mondial compacta pra lavar o carro e o quintal em casa! Peguei na oferta relâmpago que soltaram aqui, super leve de carregar e já veio com as lanças completas.", foto: "/depoimentos/auto-lavadora.webp", foco: "50% 55%", economia: 240 },
        { nome: "Daniel F.", cidade: "Florianópolis, SC", produto: "Dashcam Veicular", texto: "Dashcam DDPAI discreta instalada atrás do retrovisor! Qualidade de gravação absurda de dia e à noite. Peguei pelo alerta do grupo bem abaixo do preço normal, segurança total no trânsito.", foto: "/depoimentos/auto-dashcam.webp", foco: "50% 50%", economia: 195 },
        { nome: "Ramon S.", cidade: "Rio de Janeiro, RJ", produto: "Auxiliar de Partida", texto: "Auxiliar de partida com compressor de ar integrado! Acabou de chegar no pacote do Mercado Livre com o cupom do grupo. Item indispensável pra deixar no porta-malas e nunca passar perrengue.", foto: "/depoimentos/auto-partida.webp", foco: "50% 70%", economia: 210 },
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
      frase: "Seu treino não precisa custar caro!",
      sub: "Tênis, roupa, whey e equipamento. Do treino em casa ao futebol de domingo.",
      cats: [
        { ico: "👟", img: "/produtos/esportes-tenis-v2.webp", w: 512, h: 220, nome: "Tênis e roupa esportiva", ex: "Tênis de corrida, chuteira, legging e dry fit" },
        { ico: "🥤", img: "/produtos/esportes-suplementos-v1.webp", w: 431, h: 512, nome: "Suplementos e whey", ex: "Whey, creatina, pré-treino e barrinha" },
        { ico: "🏋️", img: "/produtos/esportes-musculacao-v1.webp", w: 360, h: 489, nome: "Musculação e crossfit", ex: "Halteres, anilhas, elásticos e colchonete" },
        { ico: "🚴", img: "/produtos/esportes-bike-v1.webp", w: 512, h: 512, nome: "Bikes e acessórios", ex: "Bike, capacete, luz de segurança e garrafinha" },
      ],
      vitrine: [
        { ico: "👟", img: "/produtos/esportes-tenis-v2.webp", w: 512, h: 220, nome: "Tênis de corrida", de: 599, por: 349 },
        { ico: "🥤", img: "/produtos/esportes-suplementos-v1.webp", w: 431, h: 512, nome: "Whey protein 900g", de: 189, por: 119 },
        { ico: "🏋️", img: "/produtos/esportes-musculacao-v1.webp", w: 360, h: 489, nome: "Kit halteres 20kg", de: 349, por: 229 },
      ],
      provas: [
        { nome: "Camila R.", cidade: "Curitiba, PR", produto: "Tênis de Corrida", texto: "Tava de olho nesse tênis pra correr faz tempo, mas o preço nas lojas físicas tava absurdo. Peguei no link do grupo com o cupom e economizei quase 200 reais! Conforto absurdo.", foto: "/depoimentos/esportes-tenis.webp", foco: "50% 50%", economia: 180 },
        { nome: "Guilherme S.", cidade: "São Paulo, SP", produto: "Kit Corta-Vento & Shorts", texto: "Kit corta-vento + short de treino chegou hoje! Tecido super leve, acabamento impecável. No site oficial tava bem mais caro, vale muito a pena ativar as notificações aqui.", foto: "/depoimentos/esportes-jaqueta.webp", foco: "50% 40%", economia: 110 },
        { nome: "Rodrigo M.", cidade: "Belo Horizonte, MG", produto: "Combo Whey + Creatina", texto: "Whey 100% + Creatina saiu preço de banana no cupom relâmpago que postaram aqui semana passada! Chegou rápido, lacrado e com validade longa. Salvou o bolso do mês!", foto: "/depoimentos/esportes-suplementos.webp", foco: "50% 60%", economia: 130 },
        { nome: "Felipe T.", cidade: "Rio de Janeiro, RJ", produto: "Kit Crossfit Grip + Corda", texto: "Grip de couro e corda rápida de rolamento. Comprei na oferta que soltaram aqui, chegou em 3 dias. Qualidade top pra mandar os double unders sem gastar uma fortuna.", foto: "/depoimentos/esportes-corda.webp", foco: "50% 45%", economia: 85 },
        { nome: "Juliana F.", cidade: "Porto Alegre, RS", produto: "Kit Treino Funcional", texto: "Kit de elásticos e acessórios pra treinar em casa quando a academia fecha. Material bem reforçado, as travas são ótimas. Peguei na promoção do grupo e saiu metade do preço!", foto: "/depoimentos/esportes-cones.webp", foco: "50% 50%", economia: 90 },
      ],
    },
  },
  {
    id: "games",
    nome: "ACHOU Games",
    cor: "#8b5cf6",
    emoji: "🎮",
    img: "/grupos/games.webp",
    w: 512,
    h: 512,
    desc: "Console, PC gamer, periférico e jogo com desconto.",
    href: "https://t.me/achou_games",
    hero: {
      frase: "Dê um upgrade no setup, não nos gastos!",
      sub: "Console, PC gamer, periférico e jogo. A gente olha o histórico do preço antes, então desconto de mentira nem chega.",
      cats: [
        { ico: "🎮", img: "/produtos/games-ps5.webp", w: 240, h: 302, nome: "Consoles", ex: "PS5, Xbox e Nintendo Switch" },
        { ico: "🖥️", img: "/produtos/games-gabinete.webp", w: 405, h: 508, nome: "PC gamer", ex: "Gabinete, placa de vídeo e processador" },
        { ico: "🎧", img: "/produtos/games-perifericos.webp", w: 298, h: 336, nome: "Periféricos", ex: "Headset, mouse, teclado e cadeira gamer" },
        { ico: "🕹️", img: "/produtos/games-jogo.webp", w: 400, h: 512, nome: "Jogos", ex: "Lançamentos e clássicos em promoção" },
      ],
      vitrine: [
        { ico: "🎮", img: "/produtos/games-controle.webp", w: 358, h: 236, nome: "Controle DualSense", de: 499, por: 349 },
        { ico: "🖥️", img: "/produtos/games-monitor.webp", w: 403, h: 317, nome: "Monitor gamer 27” 180Hz", de: 1599, por: 1149 },
        { ico: "🎧", img: "/produtos/games-headset.webp", w: 331, h: 280, nome: "Headset gamer", de: 399, por: 229 },
      ],
      provas: [
        { nome: "Pedro H.", cidade: "São Paulo, SP", produto: "Controle DualSense PS5", texto: "Controle DualSense original lacrado que peguei na oferta relâmpago do grupo! Nas lojas grandes tava absurdo de caro, com o cupom que soltaram aqui saiu muito em conta e chegou em 2 dias.", foto: "/depoimentos/games-dualsense.webp", foco: "50% 40%", economia: 160 },
        { nome: "Lucas M.", cidade: "Curitiba, PR", produto: "Monitor Gamer 24\" 180Hz", texto: "Monitor 180Hz IPS pra jogar competitivo sem ghosting! Tava monitorando o preço há meses e consegui pegar no menor valor histórico pelo alerta do grupo. Outro nível de fluidez!", foto: "/depoimentos/games-monitor.webp", foco: "40% 50%", economia: 340 },
        { nome: "Gabriel S.", cidade: "Belo Horizonte, MG", produto: "Headset Gamer Wireless", texto: "Headset sem fio com som absurdo e microfone limpo pra jogar em call! Peguei na madrugada com cupom acumulativo que mandaram aqui, bateria dura a semana inteira.", foto: "/depoimentos/games-headset.webp", foco: "55% 45%", economia: 210 },
        { nome: "Matheus R.", cidade: "Campinas, SP", produto: "Placa de Vídeo RTX", texto: "Placa de vídeo que faltava pra fechar meu PC! Achei que não ia conseguir pegar no estoque porque acabou rápido, mas ativei as notificações do grupo e garanti o descontão!", foto: "/depoimentos/games-rtx.webp", foco: "50% 60%", economia: 580 },
        { nome: "Rafael V.", cidade: "Rio de Janeiro, RJ", produto: "Kit Mouse + Mousepad Gamer", texto: "Mousepad speed gigante + mouse leve sem fio pelo link promocional do grupo. Mira ficou outra coisa no FPS, qualidade impecável e paguei quase metade do preço normal!", foto: "/depoimentos/games-mouse.webp", foco: "50% 60%", economia: 145 },
        { nome: "Guilherme T.", cidade: "Porto Alegre, RS", produto: "Cadeira Gamer Ergonômica", texto: "Cadeira gamer ergonômica que salvou minha coluna nas jogatinas longas! Montei hoje mesmo, estrutura muito reforçada e saiu bem abaixo de qualquer outro site.", foto: "/depoimentos/games-cadeira.webp", foco: "50% 35%", economia: 310 },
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
      frase: "Casa bonita não custa caro!",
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
      provas: [
        { nome: "Mariana S.", cidade: "Belo Horizonte, MG", produto: "Air Fryer Black+Decker", texto: "Namorando essa air fryer da Black+Decker faz tempo! Peguei na oferta relâmpago do grupo com cupom de desconto. Chegou lacrada em 3 dias e já estreei hoje, super prática!", foto: "/depoimentos/casa-airfryer.webp", foco: "50% 40%", economia: 150 },
        { nome: "Rodrigo T.", cidade: "São Paulo, SP", produto: "Kit 2 Estantes Organizadoras", texto: "Peguei logo duas estantes organizadoras pro quarto/lavanderia. Preço imbatível no link do grupo, bem firmes e super fáceis de encaixar. No comércio local tava quase o dobro do preço.", foto: "/depoimentos/casa-estantes.webp", foco: "50% 40%", economia: 120 },
        { nome: "Cláudia M.", cidade: "Campinas, SP", produto: "Jogo de Panelas Tramontina", texto: "Jogo de panelas Tramontina antiaderente novo! Chegou tudo bem embalado, sem nenhum risco. Peguei na promoção que postaram de madrugada aqui, descontão top!", foto: "/depoimentos/casa-panelas.webp", foco: "50% 40%", economia: 140 },
        { nome: "Patrícia K.", cidade: "Curitiba, PR", produto: "Jogo de Cama Premium", texto: "Jogo de cama verde oliva completo com detalhe bordado, super macio! O preço tava tão bom que achei que fosse erro, mas chegou perfeito e lacrado. Vale muito ativar as notificações!", foto: "/depoimentos/casa-cama.webp", foco: "50% 30%", economia: 110 },
        { nome: "Bruno G.", cidade: "Rio de Janeiro, RJ", produto: "Robô Aspirador Velds", texto: "Robô aspirador Velds que peguei pelo link promocional do grupo! Chegou agora na caixa e o preço saiu muito abaixo de qualquer site que eu vinha monitorando.", foto: "/depoimentos/casa-robo.webp", foco: "50% 45%", economia: 220 },
        { nome: "Juliana R.", cidade: "Porto Alegre, RS", produto: "Kit Potes Herméticos Vidro", texto: "Kit de potes herméticos de vidro com trava na tampa. Estava louca pra organizar a geladeira e a despensa e esse cupom veio na hora certa. Qualidade impecável!", foto: "/depoimentos/casa-potes.webp", foco: "50% 50%", economia: 75 },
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
      frase: "Compra do mês com desconto!",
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
      provas: [
        { nome: "Eduardo M.", cidade: "São Paulo, SP", produto: "Kit Massa Konjac MF", texto: "Caixa fechada de massa Konjac Fettuccine (só 9 calorias!) que peguei no achado do grupo. Saiu muito mais barato que em loja de produtos naturais, salvou a dieta!", foto: "/depoimentos/mercado-konjac.webp", foco: "50% 55%", economia: 65 },
        { nome: "Rafael C.", cidade: "Belo Horizonte, MG", produto: "Pack Cerveja Roleta Russa", texto: "Pack com 6 cervejas extremas Roleta Russa direto no cupom relâmpago que soltaram aqui! Chegou super bem embalado e saiu metade do preço do empório.", foto: "/depoimentos/mercado-roleta.webp", foco: "50% 45%", economia: 80 },
        { nome: "Fernanda L.", cidade: "Curitiba, PR", produto: "Pack 3 Veja Multiuso", texto: "Pack com 3 Veja Mistura Poderosa no link promocional do grupo. Aproveitei o frete grátis e garanti o estoque de limpeza da casa pagando bem menos que no mercado!", foto: "/depoimentos/mercado-veja.webp", foco: "50% 55%", economia: 25 },
        { nome: "Lucas P.", cidade: "Campinas, SP", produto: "Caixa Beef Crispy Protein", texto: "Caixa fechada com 10 unidades de Beef Crispy Protein da Shark Pro sabor churrasco! Melhor snack proteico pro pós-treino, peguei no alerta do grupo com desconto absurdo.", foto: "/depoimentos/mercado-beef.webp", foco: "60% 40%", economia: 55 },
        { nome: "Beatriz A.", cidade: "Rio de Janeiro, RJ", produto: "Combo Higiene & Banho", texto: "Fiz a compra de higiene do mês pelo link que mandaram aqui! Papel higiênico Zapel, sabonetes, Oral-B e esponjas saíram muito mais em conta do que no atacarejo perto de casa.", foto: "/depoimentos/mercado-higiene.webp", foco: "50% 60%", economia: 70 },
      ],
    },
  },  {
    id: "tech",
    nome: "ACHOU Informática",
    cor: "#3a8dff",
    emoji: "🖨️",
    img: "/grupos/informatica.webp",
    w: 396,
    h: 343,
    desc: "Notebook, impressora, peça de PC e acessório.",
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
      provas: [
        { nome: "Felipe S.", cidade: "Campinas, SP", produto: "SSD NVMe 1TB", texto: "SSD NVMe de 1TB que peguei no cupom relâmpago do grupo! Saiu muito mais em conta que nas lojas grandes de hardware, já instalei no PC e o boot ficou instantâneo.", foto: "/depoimentos/tech-ssd-nvme-1tb.webp", foco: "50% 50%", economia: 160 },
        { nome: "Mariana T.", cidade: "Curitiba, PR", produto: "Teclado Mecânico Sem Fio", texto: "Teclado mecânico switch brown silencioso pro home office! Tava namorando esse modelo há meses e o alerta do grupo salvou demais no preço. Chegou lacrado em 2 dias.", foto: "/depoimentos/tech-teclado-mecanico-sem-fio.webp", foco: "50% 50%", economia: 145 },
        { nome: "Lucas R.", cidade: "Belo Horizonte, MG", produto: "Roteador Wi-Fi 6 Gigabit", texto: "Roteador Wi-Fi 6 que resolveu o sinal fraco no fundo de casa! Peguei na oferta de madrugada que mandaram aqui, saiu quase metade do valor que eu tinha visto na semana passada.", foto: "/depoimentos/tech-roteador-wi-fi-6-gigabit.webp", foco: "50% 50%", economia: 190 },
        { nome: "Beatriz M.", cidade: "São Paulo, SP", produto: "Suporte Articulado Monitor", texto: "Suporte articulado a gás pro monitor que liberou metade da minha mesa! Material super reforçado e firme, peguei pelo link promocional do grupo com frete grátis.", foto: "/depoimentos/tech-suporte-articulado-monitor.webp", foco: "50% 50%", economia: 85 },
        { nome: "Gabriel O.", cidade: "Porto Alegre, RS", produto: "Webcam Full HD 1080p", texto: "Webcam Full HD com microfone duplo pras reuniões do trabalho! Imagem super limpa mesmo com pouca luz, valeu muito ativar as notificações aqui do grupo.", foto: "/depoimentos/tech-webcam-full-hd-1080p.webp", foco: "50% 50%", economia: 110 },
        { nome: "Rafael D.", cidade: "Rio de Janeiro, RJ", produto: "Hub USB-C 7 em 1", texto: "Hub USB-C 7 em 1 pro meu notebook que só tem duas entradas! Funciona HDMI 4K e carregamento rápido perfeitamente. Descontão absurdo no cupom que postaram.", foto: "/depoimentos/tech-hub-usb-c-7-em-1.webp", foco: "50% 50%", economia: 75 },
      ],
    },
  },
  {
    id: "pets",
    nome: "ACHOU Pets",
    cor: "#ffb02e",
    emoji: "🐾",
    img: "/grupos/pets.webp",
    w: 512,
    h: 443,
    desc: "Ração, petisco e acessório pro seu bicho.",
    href: "https://t.me/achou_pets",
    hero: {
      frase: "Seu pet feliz gastando menos!",
      sub: "Ração, petisco, areia e acessório. Ração em promoção acaba rápido, então a gente avisa na hora.",
      cats: [
        { ico: "🦴", img: "/produtos/pets-racao.webp", w: 264, h: 496, nome: "Ração e petisco", ex: "Ração seca, úmida e sachê das marcas boas" },
        { ico: "🧻", img: "/produtos/pets-tapete.webp", w: 376, h: 401, nome: "Higiene", ex: "Areia, tapete higiênico e antipulgas" },
        { ico: "🎾", img: "/produtos/pets-passeio.webp", w: 322, h: 512, nome: "Passeio e brinquedo", ex: "Coleira, peitoral, guia e brinquedo" },
        { ico: "🛏️", img: "/produtos/pets-caminha.webp", w: 512, h: 443, nome: "Caminha e acessórios", ex: "Cama, casinha, comedouro e arranhador" },
      ],
      vitrine: [
        { ico: "🦴", img: "/produtos/pets-racao.webp", w: 264, h: 496, nome: "Ração Golden 15kg", de: 239, por: 179 },
        { ico: "🧻", img: "/produtos/pets-tapete.webp", w: 376, h: 401, nome: "Tapete higiênico 30 un", de: 119, por: 79 },
        { ico: "🐱", img: "/produtos/pets-caminha.webp", w: 512, h: 443, nome: "Toca arranhador pra gato", de: 299, por: 189 },
      ],
      provas: [
        { nome: "Camila F.", cidade: "São Paulo, SP", produto: "Ração Super Premium 15kg", texto: "Saco de 15kg de ração Super Premium que saiu muito mais barato que no pet shop do bairro! Peguei no link do grupo com cupom recorrente e chegou no dia seguinte.", foto: "/depoimentos/pets-racao-super-premium-15kg.webp", foco: "50% 50%", economia: 95 },
        { nome: "Thiago B.", cidade: "Belo Horizonte, MG", produto: "Fonte Bebedouro Pet", texto: "Fonte bebedouro automática com filtro pra minha gata beber mais água! Super silenciosa, ela adorou logo de cara e paguei quase metade do preço normal.", foto: "/depoimentos/pets-fonte-bebedouro-pet.webp", foco: "50% 50%", economia: 70 },
        { nome: "Juliana P.", cidade: "Curitiba, PR", produto: "Kit Antipulgas 6 Doses", texto: "Caixa com 6 unidades de antipulgas e carrapatos pro ano inteiro! Sempre sai caríssimo na clínica, mas com o alerta do grupo economizei uma baita grana.", foto: "/depoimentos/pets-kit-antipulgas-6-doses.webp", foco: "50% 50%", economia: 140 },
        { nome: "Rodrigo C.", cidade: "Campinas, SP", produto: "Cama Ortopédica Pet GG", texto: "Caminha ortopédica gigante pro meu golden! Espuma bem densa e capa removível pra lavar na máquina. Peguei na promoção relâmpago que soltaram aqui.", foto: "/depoimentos/pets-cama-ortopedica-pet-gg.webp", foco: "50% 50%", economia: 115 },
        { nome: "Larissa N.", cidade: "Florianópolis, SC", produto: "Mega Pack Tapete Higiênico", texto: "Fardo de tapete higiênico com 120 unidades pelo link do grupo! Estoque garantido pros próximos meses pagando centavos por unidade. Achado demais!", foto: "/depoimentos/pets-mega-pack-tapete-higienico.webp", foco: "50% 50%", economia: 65 },
        { nome: "Bruno H.", cidade: "Rio de Janeiro, RJ", produto: "Arranhador Torre Gatos", texto: "Arranhador torre com rede pros meus dois gatos pararem de arranhar o sofá! Estrutura bem firme, fácil de montar e saiu bem abaixo de qualquer outro site.", foto: "/depoimentos/pets-arranhador-torre-gatos.webp", foco: "50% 50%", economia: 90 },
      ],
    },
  },
  {
    id: "ferramentas",
    nome: "ACHOU Ferramentas",
    cor: "#f5a623",
    emoji: "🔧",
    img: "/grupos/ferramentas.webp",
    w: 477,
    h: 512,
    desc: "Furadeira, kit e ferramenta pra obra e casa.",
    href: "https://t.me/achou_ferramentas",
    hero: {
      frase: "Ferramenta boa pelo preço justo!",
      sub: "Furadeira, parafusadeira, kit e acessório. Pra obra, pra oficina ou pra pendurar um quadro.",
      cats: [
        { ico: "🔌", img: "/produtos/ferramentas-eletricas.webp", w: 382, h: 279, nome: "Elétricas", ex: "Furadeira, parafusadeira, serra e lixadeira" },
        { ico: "🧰", img: "/produtos/ferramentas-kit.webp", w: 389, h: 512, nome: "Kits e manuais", ex: "Jogo de chaves, alicate, martelo e maleta" },
        { ico: "📏", img: "/produtos/ferramentas-medicao.webp", w: 409, h: 297, nome: "Medição", ex: "Trena, nível a laser e multímetro" },
        { ico: "🪜", img: "/produtos/ferramentas-obra.webp", w: 249, h: 512, nome: "Obra e jardim", ex: "Escada, compressor, lavadora e mangueira" },
      ],
      vitrine: [
        { ico: "🔌", img: "/produtos/ferramentas-eletricas.webp", w: 382, h: 279, nome: "Parafusadeira 12V com maleta", de: 349, por: 219 },
        { ico: "🧰", img: "/produtos/ferramentas-kit.webp", w: 389, h: 512, nome: "Jogo de ferramentas com maleta", de: 299, por: 189 },
        { ico: "📏", img: "/produtos/ferramentas-medicao.webp", w: 409, h: 297, nome: "Trena com nível a laser", de: 249, por: 159 },
      ],
      provas: [
        { nome: "Carlos E.", cidade: "Joinville, SC", produto: "Parafusadeira Impacto 20V", texto: "Parafusadeira e furadeira de impacto 20V com duas baterias e maleta! Peguei no cupom absurdo que postaram no grupo, torque fortíssimo pra serviço pesado.", foto: "/depoimentos/ferramentas-parafusadeira-impacto-20v.webp", foco: "50% 50%", economia: 230 },
        { nome: "Marcelo V.", cidade: "Ribeirão Preto, SP", produto: "Maleta Ferramentas 110 Pçs", texto: "Jogo de chaves catraca e soquetes com 110 peças em cromo vanádio! Acabamento impecável, não espana parafuso. Economizei muito comparado à loja de material de construção.", foto: "/depoimentos/ferramentas-maleta-ferramentas-110-pcs.webp", foco: "50% 50%", economia: 150 },
        { nome: "André L.", cidade: "Belo Horizonte, MG", produto: "Nível a Laser Verde", texto: "Nível a laser verde auto-nivelante que facilita demais na hora de instalar prateleira e porcelanato! Dá pra enxergar perfeitamente mesmo no claro. Descontão top!", foto: "/depoimentos/ferramentas-nivel-a-laser-verde.webp", foco: "50% 50%", economia: 120 },
        { nome: "Renato G.", cidade: "Curitiba, PR", produto: "Esmerilhadeira Angular 850W", texto: "Esmerilhadeira angular 850W que peguei na oferta relâmpago do grupo! Chegou lacrada, super robusta e o preço saiu quase pela metade do valor de tabela.", foto: "/depoimentos/ferramentas-esmerilhadeira-angular-850w.webp", foco: "50% 50%", economia: 135 },
        { nome: "Fábio S.", cidade: "Goiânia, GO", produto: "Trena a Laser Digital 50m", texto: "Trena a laser digital de 50 metros que cabe no bolso! Tira medida de cômodo inteiro em segundos com precisão milimétrica. Peguei pelo alerta aqui do grupo.", foto: "/depoimentos/ferramentas-trena-a-laser-digital-50m.webp", foco: "50% 50%", economia: 80 },
        { nome: "Diego M.", cidade: "São Paulo, SP", produto: "Soprador Térmico 2000W", texto: "Soprador térmico profissional pra serviço de envelopamento e elétrica! Esquenta super rápido, veio com os bicos completos e saiu muito em conta no cupom.", foto: "/depoimentos/ferramentas-soprador-termico-2000w.webp", foco: "50% 50%", economia: 95 },
      ],
    },
  },
  {
    id: "infantil",
    nome: "ACHOU Infantil",
    cor: "#ff7eb6",
    emoji: "🧸",
    img: "/grupos/infantil.webp",
    w: 487,
    h: 512,
    desc: "Brinquedo, enxoval e tudo pros pequenos.",
    href: "https://t.me/achou_infantil",
    hero: {
      frase: "Tudo pros pequenos, mais barato!",
      sub: "Brinquedo, fralda, enxoval e passeio. Fralda em promoção some rápido, então a gente manda na hora.",
      cats: [
        { ico: "🧸", img: "/produtos/infantil-brinquedo.webp", w: 329, h: 447, nome: "Brinquedos", ex: "Boneca, carrinho, pelúcia e jogo educativo" },
        { ico: "👶", img: "/produtos/infantil-higiene.webp", w: 512, h: 292, nome: "Fralda e higiene", ex: "Fralda, lenço umedecido e pomada" },
        { ico: "🍼", img: "/produtos/infantil-bebe.webp", w: 214, h: 441, nome: "Bebê", ex: "Mamadeira, chupeta, babá eletrônica e banheira" },
        { ico: "🚼", img: "/produtos/infantil-passeio.webp", w: 381, h: 512, nome: "Passeio", ex: "Carrinho de bebê, bebê conforto e cadeirinha" },
      ],
      vitrine: [
        { ico: "👶", img: "/produtos/infantil-fralda.webp", w: 371, h: 379, nome: "Fralda Pampers G 70 un", de: 119, por: 79 },
        { ico: "🧸", img: "/produtos/infantil-brinquedo.webp", w: 329, h: 447, nome: "Carrinho de boneca", de: 199, por: 129 },
        { ico: "🚼", img: "/produtos/infantil-passeio.webp", w: 381, h: 512, nome: "Cadeirinha para carro", de: 899, por: 599 },
      ],
      provas: [
        { nome: "Amanda R.", cidade: "São Paulo, SP", produto: "Caixa Fraldas 192 Unid.", texto: "Mega caixa de fraldas com 192 unidades que saiu centavos a tira no cupom do grupo! Chegou rapidinho e salvou demais o orçamento aqui de casa.", foto: "/depoimentos/infantil-caixa-fraldas-192-unid.webp", foco: "50% 50%", economia: 85 },
        { nome: "Patrícia S.", cidade: "Belo Horizonte, MG", produto: "Carrinho Bebê Compacto", texto: "Carrinho de bebê compacto que fecha com uma mão só e cabe no bagageiro do avião! Estava monitorando há meses e peguei no menor preço histórico pelo grupo.", foto: "/depoimentos/infantil-carrinho-bebe-compacto.webp", foco: "50% 50%", economia: 310 },
        { nome: "Fernanda K.", cidade: "Curitiba, PR", produto: "Babá Eletrônica Digital", texto: "Babá eletrônica com câmera noturna e sensor de choro! Imagem super nítida no monitor mesmo no quarto escuro. Economizei demais comparado às lojas de enxoval.", foto: "/depoimentos/infantil-baba-eletronica-digital.webp", foco: "50% 50%", economia: 140 },
        { nome: "Lucas M.", cidade: "Campinas, SP", produto: "Cadeirinha Auto Isofix", texto: "Cadeirinha de carro Isofix reclinável do grupo 0 ao 36kg! Muito acolchoada e segura, peguei na promoção relâmpago que soltaram aqui com frete grátis.", foto: "/depoimentos/infantil-cadeirinha-auto-isofix.webp", foco: "50% 50%", economia: 260 },
        { nome: "Mariana C.", cidade: "Porto Alegre, RS", produto: "Tapete Atividades Térmico", texto: "Tapete de atividades térmico dupla face gigante pro meu filho brincar no chão sem pegar friagem! Super fácil de limpar e saiu metade do preço.", foto: "/depoimentos/infantil-tapete-atividades-termico.webp", foco: "50% 50%", economia: 60 },
        { nome: "tatiane B.", cidade: "Rio de Janeiro, RJ", produto: "Kit Mamadeiras Anticólica", texto: "Kit com 3 mamadeiras anticólica + esterilizador de micro-ondas! Produto original lacrado, chegou em 2 dias pelo link promocional que mandaram no grupo.", foto: "/depoimentos/infantil-kit-mamadeiras-anticolica.webp", foco: "50% 50%", economia: 75 },
      ],
    },
  },
  {
    id: "aventura",
    nome: "ACHOU Aventura",
    cor: "#2dbd8f",
    emoji: "🏕️",
    img: "/grupos/aventura.webp",
    w: 422,
    h: 512,
    desc: "Camping, trilha e equipamento outdoor.",
    href: "https://t.me/achou_aventura",
    hero: {
      frase: "Aventure-se sem pagar caro!",
      sub: "Camping, pesca, trilha e equipamento outdoor. Barraca, lanterna e tudo que cabe na mochila.",
      cats: [
        { ico: "⛺", img: "/produtos/aventura-barraca.webp", w: 512, h: 316, nome: "Camping", ex: "Barraca, saco de dormir, colchão inflável e fogareiro" },
        { ico: "🎣", img: "/produtos/aventura-pesca.webp", w: 512, h: 496, nome: "Pesca", ex: "Vara, molinete, carretilha e isca" },
        { ico: "🥾", img: "/produtos/aventura-mochila.webp", w: 319, h: 410, nome: "Trilha", ex: "Mochila, bota, cantil e bastão" },
        { ico: "🔦", img: "/produtos/aventura-canivete.webp", w: 201, h: 215, nome: "Equipamento", ex: "Lanterna, canivete, cooler e bússola" },
      ],
      vitrine: [
        { ico: "⛺", img: "/produtos/aventura-barraca.webp", w: 512, h: 316, nome: "Barraca 4 pessoas", de: 399, por: 259 },
        { ico: "🥾", img: "/produtos/aventura-mochila.webp", w: 319, h: 410, nome: "Mochila de trilha 30L", de: 499, por: 329 },
        { ico: "🎣", img: "/produtos/aventura-pesca.webp", w: 512, h: 496, nome: "Kit pesca com molinete", de: 299, por: 189 },
      ],
      provas: [
        { nome: "Pedro A.", cidade: "Florianópolis, SC", produto: "Barraca Camping 4 Lugares", texto: "Barraca iglu impermeável pra 4 pessoas com coluna d'água de 2500mm! Já peguei chuva forte na serra e não entrou uma gota. Descontão absurdo no link do grupo.", foto: "/depoimentos/aventura-barraca-camping-4-lugares.webp", foco: "50% 50%", economia: 190 },
        { nome: "Gustavo H.", cidade: "Belo Horizonte, MG", produto: "Mochila Cargueira 60L", texto: "Mochila cargueira de 60 litros com armação metálica e capa de chuva! Super ergonômica pra trilha longa, paguei muito menos do que nas lojas de aventura.", foto: "/depoimentos/aventura-mochila-cargueira-60l.webp", foco: "50% 50%", economia: 165 },
        { nome: "Rafael T.", cidade: "Curitiba, PR", produto: "Fogareiro Portátil Camping", texto: "Fogareiro portátil dobrável com acendimento automático + cartucho de gás! Cabe na palma da mão e ferve água em 3 minutos no acampamento. Achado demais!", foto: "/depoimentos/aventura-fogareiro-portatil-camping.webp", foco: "50% 50%", economia: 70 },
        { nome: "Camila G.", cidade: "São Paulo, SP", produto: "Kit 2 Cadeiras Camping", texto: "Cadeira de camping dobrável reforçada com porta-copos e bolsa de transporte! Leve, aguenta peso tranquilo e saiu quase pela metade do preço no cupom.", foto: "/depoimentos/aventura-kit-2-cadeiras-camping.webp", foco: "50% 50%", economia: 110 },
        { nome: "Vinícius L.", cidade: "Niterói, RJ", produto: "Kit Lanternas Trilha LED", texto: "Lanterna tática recarregável de longo alcance + lanterna de cabeça LED! Ilumina a trilha inteira à noite e a bateria dura horas. Valeu muito o alerta do grupo.", foto: "/depoimentos/aventura-kit-lanternas-trilha-led.webp", foco: "50% 50%", economia: 85 },
        { nome: "Eduardo P.", cidade: "Brasília, DF", produto: "Colchão Inflável Bomba Embutida", texto: "Colchão inflável casal com bomba elétrica embutida! Enche sozinho em 2 minutos e não murcha durante a noite. Peguei na oferta relâmpago que postaram aqui.", foto: "/depoimentos/aventura-colchao-inflavel-bomba-embutida.webp", foco: "50% 50%", economia: 130 },
      ],
    },
  },
  {
    id: "viagens",
    nome: "ACHOU Viagens",
    cor: "#27a7e7",
    emoji: "✈️",
    img: "/grupos/viagens.webp",
    w: 366,
    h: 512,
    desc: "Mala, acessório e achados pra viajar.",
    href: "https://t.me/achou_viagens",
    hero: {
      frase: "Viajar já é caro. A mala não precisa ser.",
      sub: "Mala, mochila, organizador e aqueles achados que fazem falta na viagem.",
      cats: [
        { ico: "🧳", img: "/produtos/viagens-mala.webp", w: 247, h: 512, nome: "Malas", ex: "Mala de bordo, média, grande e conjunto" },
        { ico: "🎒", img: "/produtos/viagens-mochila.webp", w: 392, h: 512, nome: "Mochilas", ex: "Mochila de viagem e de notebook" },
        { ico: "👝", img: "/produtos/viagens-organizacao.webp", w: 512, h: 371, nome: "Organização", ex: "Necessaire, organizador de mala e porta-passaporte" },
        { ico: "🔌", img: "/produtos/viagens-acessorios.webp", w: 394, h: 372, nome: "Acessórios", ex: "Adaptador universal, travesseiro de pescoço e cadeado" },
      ],
      vitrine: [
        { ico: "🧳", img: "/produtos/viagens-mala.webp", w: 247, h: 512, nome: "Mala de bordo 10kg", de: 499, por: 299 },
        { ico: "🎒", img: "/produtos/viagens-mochila.webp", w: 392, h: 512, nome: "Mochila de viagem com USB", de: 249, por: 149 },
        { ico: "🔌", img: "/produtos/viagens-acessorios.webp", w: 394, h: 372, nome: "Travesseiro de pescoço", de: 89, por: 49 },
      ],
      provas: [
        { nome: "Carolina M.", cidade: "São Paulo, SP", produto: "Mala de Bordo Rígida 10kg", texto: "Mala de bordo rígida em ABS com rodinhas 360° e cadeado TSA! Já fiz duas viagens com ela e aguentou firme sem riscar. Economizei muito com o cupom do grupo.", foto: "/depoimentos/viagens-mala-de-bordo-rigida-10kg.webp", foco: "50% 50%", economia: 170 },
        { nome: "Henrique F.", cidade: "Rio de Janeiro, RJ", produto: "Kit 6 Organizadores Mala", texto: "Kit com 6 organizadores de mala impermeáveis que multiplicou o espaço da minha bagagem! Tudo separado direitinho, chegou rápido e saiu preço de banana.", foto: "/depoimentos/viagens-kit-6-organizadores-mala.webp", foco: "50% 50%", economia: 55 },
        { nome: "Natália R.", cidade: "Belo Horizonte, MG", produto: "Adaptador Universal Viagem", texto: "Adaptador de tomada universal com 4 portas USB-C de carregamento rápido! Funciona em mais de 150 países e salvou na minha viagem internacional. Achado top!", foto: "/depoimentos/viagens-adaptador-universal-viagem.webp", foco: "50% 50%", economia: 75 },
        { nome: "Leandro S.", cidade: "Curitiba, PR", produto: "Mochila Viagem Expansível", texto: "Mochila antifurto expansível que passa como item pessoal no voo sem pagar bagagem! Cabe notebook, roupas pra 4 dias e tem entrada USB externa. Descontão!", foto: "/depoimentos/viagens-mochila-viagem-expansivel.webp", foco: "50% 50%", economia: 125 },
        { nome: "Bianca L.", cidade: "Porto Alegre, RS", produto: "Travesseiro Pescoço Visco", texto: "Travesseiro de pescoço em espuma viscoelástica com máscara de dormir! Conforto absurdo no voo longo e veio numa bolsinha compacta. Peguei pelo link do grupo.", foto: "/depoimentos/viagens-travesseiro-pescoco-visco.webp", foco: "50% 50%", economia: 50 },
        { nome: "Matheus C.", cidade: "Campinas, SP", produto: "Balança Digital de Bagagem", texto: "Balança digital portátil pra pesar mala antes de ir pro aeroporto! Evitei taxa de excesso de bagagem logo na primeira viagem. Paguei mixaria na promoção.", foto: "/depoimentos/viagens-balanca-digital-de-bagagem.webp", foco: "50% 50%", economia: 40 },
      ],
    },
  },
  {
    id: "perfumes",
    nome: "ACHOU Perfumes",
    cor: "#c57bff",
    emoji: "🧴",
    img: "/grupos/perfumes.webp",
    w: 344,
    h: 353,
    desc: "Perfume importado e nacional com desconto.",
    href: "https://t.me/achou_perfumes",
    hero: {
      frase: "Perfume importado pelo preço justo.",
      sub: "Árabe, importado e nacional. Masculino e feminino, sempre de vendedor confiável.",
      cats: [
        { ico: "🧴", img: "/produtos/perfumes-arabes.webp", w: 223, h: 512, nome: "Árabes", ex: "Lattafa, Armaf, Afnan e companhia" },
        { ico: "🎩", img: "/produtos/perfumes-importados.webp", w: 512, h: 368, nome: "Importados", ex: "Os clássicos das grifes com desconto" },
        { ico: "🇧🇷", img: "/produtos/perfumes-nacionais.webp", w: 512, h: 512, nome: "Nacionais", ex: "Boticário, Natura e Eudora em promoção" },
        { ico: "🎁", img: "/produtos/perfumes-kits.webp", w: 269, h: 325, nome: "Kits e presentes", ex: "Kit, decant e miniatura" },
      ],
      vitrine: [
        { ico: "🧴", img: "/produtos/perfumes-arabes.webp", w: 223, h: 512, nome: "Lattafa Asad 100ml", de: 399, por: 259 },
        { ico: "🎩", img: "/produtos/perfumes-importados.webp", w: 512, h: 368, nome: "Perfume importado masculino 100ml", de: 699, por: 449 },
        { ico: "🎁", img: "/produtos/perfumes-kits.webp", w: 269, h: 325, nome: "Kit de decants 4 frascos", de: 129, por: 79 },
      ],
      provas: [
        { nome: "gabrielly S.", cidade: "São Paulo, SP", produto: "Perfume Importado 100ml", texto: "Perfume importado 100ml original com selo Adipec e lote conferido! Estava caríssimo no shopping e consegui pegar com quase 300 reais de desconto no alerta do grupo.", foto: "/depoimentos/perfumes-perfume-importado-100ml.webp", foco: "50% 50%", economia: 280 },
        { nome: "Lucas V.", cidade: "Rio de Janeiro, RJ", produto: "Perfume Árabe EDP 100ml", texto: "Perfume árabe viral que fixa o dia inteiro e projeta absurdamente! Chegou lacrado em 2 dias pelo link oficial que mandaram aqui no grupo. Melhor compra do mês!", foto: "/depoimentos/perfumes-perfume-arabe-edp-100ml.webp", foco: "50% 50%", economia: 145 },
        { nome: "Isabela M.", cidade: "Belo Horizonte, MG", produto: "Kit Perfume + Hidratante", texto: "Kit presente com perfume 80ml + hidratante corporal da mesma fragrância! Embalagem impecável, saiu mais barato que comprar só o frasco sozinho na loja física.", foto: "/depoimentos/perfumes-kit-perfume-hidratante.webp", foco: "50% 50%", economia: 160 },
        { nome: "Rodrigo F.", cidade: "Curitiba, PR", produto: "Eau de Parfum Masculino", texto: "Eau de Parfum amadeirado pro trabalho que rende elogio onde passo! Peguei na oferta relâmpago de madrugada com cupom acumulativo. Loja 100% confiável.", foto: "/depoimentos/perfumes-eau-de-parfum-masculino.webp", foco: "50% 50%", economia: 210 },
        { nome: "Larissa T.", cidade: "Brasília, DF", produto: "Combo Body Splash Importado", texto: "Body splash e hidratante importado que eu queria há muito tempo! Preço imbatível no link promocional do grupo, chegou super bem embalado com plástico bolha.", foto: "/depoimentos/perfumes-combo-body-splash-importado.webp", foco: "50% 50%", economia: 85 },
        { nome: "Caio N.", cidade: "Salvador, BA", produto: "Perfume Cítrico EDT 100ml", texto: "Perfume fresco cítrico perfeito pro calor daqui! Projeção excelente e paguei quase metade do valor de tabela usando o cupom que soltaram no grupo.", economia: 175 },
      ],
    },
  },
  {
    id: "livros",
    nome: "ACHOU Livros",
    cor: "#c0783c",
    emoji: "📚",
    img: "/grupos/livros.webp",
    w: 512,
    h: 395,
    desc: "Livro, box e leitura em oferta.",
    href: "https://t.me/achou_livros",
    hero: {
      frase: "Mais livros, menos gastos!",
      sub: "Lançamento, clássico, box, mangá e HQ. Preço de livro muda toda hora, a gente avisa quando cai.",
      cats: [
        { ico: "📖", img: "/produtos/livros-romance.webp", w: 419, h: 392, nome: "Ficção e romance", ex: "Lançamentos, clássicos e os mais vendidos" },
        { ico: "📦", img: "/produtos/livros-box.webp", w: 406, h: 512, nome: "Boxes", ex: "Coleção completa pelo preço de um ou dois livros" },
        { ico: "🗯️", img: "/produtos/livros-manga.webp", w: 384, h: 512, nome: "Mangá e HQ", ex: "Volumes avulsos e coleções" },
        { ico: "🧠", img: "/produtos/livros-naoficcao.webp", w: 356, h: 512, nome: "Não ficção", ex: "Negócios, autoajuda, biografia e estudo" },
      ],
      vitrine: [
        { ico: "📦", img: "/produtos/livros-box.webp", w: 406, h: 512, nome: "Box Harry Potter 7 livros", de: 299, por: 179 },
        { ico: "📖", img: "/produtos/livros-romance.webp", w: 419, h: 392, nome: "Mais vendido do mês", de: 69, por: 39 },
        { ico: "🗯️", img: "/produtos/livros-manga.webp", w: 384, h: 512, nome: "Demon Slayer volume 1", de: 49, por: 29 },
      ],
      provas: [
        { nome: "Ana Clara P.", cidade: "São Paulo, SP", produto: "Box Coleção Capa Dura", texto: "Box completo capa dura com 5 livros que tava na minha lista há um tempão! Peguei no cupom progressivo que postaram no grupo e saiu preço de livro único.", foto: "/depoimentos/livros-box-colecao-capa-dura.webp", foco: "50% 50%", economia: 110 },
        { nome: "victor H.", cidade: "Belo Horizonte, MG", produto: "Kit 3 Livros Negócios", texto: "Combo com 3 livros de finanças e negócios pelo link promocional do grupo! Chegaram lacrados no plástico sem nenhum amassado nas pontas. Valeu demais!", foto: "/depoimentos/livros-kit-3-livros-negocios.webp", foco: "50% 50%", economia: 65 },
        { nome: "Mariana D.", cidade: "Curitiba, PR", produto: "Kindle 11ª Geração", texto: "Kindle 11ª geração com luz embutida que peguei na oferta relâmpago! Bateria dura semanas e já li dois livros essa semana. Melhor investimento que fiz.", foto: "/depoimentos/livros-kindle-11a-geracao.webp", foco: "50% 50%", economia: 150 },
        { nome: "Guilherme R.", cidade: "Porto Alegre, RS", produto: "Edição Especial Ilustrada", texto: "Edição especial ilustrada em capa dura que sempre custa uma fortuna! Quando apitou a notificação do grupo eu comprei na hora, chegou perfeito.", foto: "/depoimentos/livros-edicao-especial-ilustrada.webp", foco: "50% 50%", economia: 75 },
        { nome: "Sofia L.", cidade: "Rio de Janeiro, RJ", produto: "Kit 4 Best-Sellers", texto: "Peguei 4 romances best-sellers na promoção leve 4 pague 3 acumulada com cupom do grupo! Cada livro saiu por menos de 20 reais. Estante renovada!", foto: "/depoimentos/livros-kit-4-best-sellers.webp", foco: "50% 50%", economia: 80 },
        { nome: "Daniel C.", cidade: "Campinas, SP", produto: "Box Trilogia Ficção", texto: "Box completo da trilogia de ficção científica em edição de colecionador! Embalagem reforçada, zero avarias e desconto absurdo comparado à livraria do shopping.", foto: "/depoimentos/livros-box-trilogia-ficcao.webp", foco: "50% 50%", economia: 95 },
      ],
    },
  },
  {
    id: "beleza",
    nome: "ACHOU Beleza",
    cor: "#ff5fa2",
    emoji: "💄",
    img: "/grupos/beleza.webp",
    w: 512,
    h: 421,
    desc: "Skincare, maquiagem e cuidado pessoal.",
    href: "https://t.me/achou_beleza",
    hero: {
      frase: "Você mais bonita pagando menos!",
      sub: "Maquiagem, skincare, cabelo e cuidado pessoal. Da marca de farmácia à importada.",
      cats: [
        { ico: "💄", img: "/produtos/beleza-maquiagem.webp", w: 355, h: 244, nome: "Maquiagem", ex: "Base, batom, máscara e paleta" },
        { ico: "🧴", img: "/produtos/beleza-skincare.webp", w: 354, h: 432, nome: "Skincare", ex: "Sérum, hidratante e protetor solar" },
        { ico: "💇", img: "/produtos/beleza-cabelo.webp", w: 369, h: 403, nome: "Cabelo", ex: "Secador, chapinha, shampoo e máscara" },
        { ico: "🪒", img: "/produtos/beleza-cuidado.webp", w: 494, h: 512, nome: "Cuidado pessoal", ex: "Barbeador, depilador e aparador" },
      ],
      vitrine: [
        { ico: "🧴", img: "/produtos/beleza-protetor.webp", w: 177, h: 511, nome: "Protetor solar FPS 60", de: 89, por: 54 },
        { ico: "💇", img: "/produtos/beleza-cabelo.webp", w: 369, h: 403, nome: "Kit secador e chapinha", de: 399, por: 249 },
        { ico: "💄", img: "/produtos/beleza-maquiagem.webp", w: 355, h: 244, nome: "Kit maquiagem", de: 159, por: 99 },
      ],
      provas: [
        { nome: "Júlia F.", cidade: "São Paulo, SP", produto: "Escova Secadora Cerâmica", texto: "Escova secadora giratória com revestimento cerâmico que deixa o cabelo alinhado em 10 minutos! Peguei no cupom relâmpago do grupo, saiu muito abaixo do preço normal.", foto: "/depoimentos/beleza-escova-secadora-ceramica.webp", foco: "50% 50%", economia: 115 },
        { nome: "Camila B.", cidade: "Belo Horizonte, MG", produto: "Kit Cronograma Capilar", texto: "Kit profissional de cronograma capilar com máscara de hidratação, nutrição e reconstrução! Produto original com validade longa, economizei demais comparado ao salão.", foto: "/depoimentos/beleza-kit-cronograma-capilar.webp", foco: "50% 50%", economia: 130 },
        { nome: "fernanda R.", cidade: "Curitiba, PR", produto: "Combo Skincare Facial", texto: "Sérum facial com vitamina C + protetor solar com toque seco! Minha pele mudou da água pro vinho e paguei quase metade do preço da farmácia pelo link do grupo.", foto: "/depoimentos/beleza-combo-skincare-facial.webp", foco: "50% 50%", economia: 85 },
        { nome: "Letícia S.", cidade: "Rio de Janeiro, RJ", produto: "Secador Profissional 2200W", texto: "Secador de cabelo profissional 2200W com íons negativos que tira todo o frizz! Super potente e silencioso, consegui pegar na oferta de madrugada que mandaram aqui.", foto: "/depoimentos/beleza-secador-profissional-2200w.webp", foco: "50% 50%", economia: 140 },
        { nome: "Beatriz T.", cidade: "Campinas, SP", produto: "Óleo Capilar Reparador", texto: "Óleo reparador de pontas famoso que rende muito e deixa um brilho absurdo! Estava esperando baixar pra repor e o cupom do grupo veio na hora certa.", foto: "/depoimentos/beleza-oleo-capilar-reparador.webp", foco: "50% 50%", economia: 65 },
        { nome: "Marina G.", cidade: "Florianópolis, SC", produto: "Prancha Alisadora Titânio", texto: "Chapinha de titânio que esquenta até 230°C em segundos e desliza sem puxar o fio! Chegou lacrada em 2 dias, desconto surreal pelo alerta aqui do grupo.", foto: "/depoimentos/beleza-prancha-alisadora-titanio.webp", foco: "50% 50%", economia: 120 },
      ],
    },
  },
  {
    id: "modafeminina",
    nome: "ACHOU Moda Feminina",
    cor: "#ff6b9d",
    emoji: "👗",
    img: "/grupos/modafeminina.webp",
    w: 386,
    h: 512,
    desc: "Roupa, calçado e acessório feminino.",
    href: "https://t.me/achou_modafeminina",
    hero: {
      frase: "Look novo sem estourar o cartão.",
      sub: "Roupa, calçado, bolsa e acessório. Promoção de marca boa, não aquela peça que nunca chega.",
      cats: [
        { ico: "👗", img: "/produtos/modafem-vestido.webp", w: 168, h: 512, nome: "Roupas", ex: "Vestido, blusa, calça e moda praia" },
        { ico: "👠", img: "/produtos/modafem-sandalia.webp", w: 405, h: 167, nome: "Calçados", ex: "Tênis, sandália, rasteirinha e salto" },
        { ico: "👜", img: "/produtos/modafem-bolsas.webp", w: 210, h: 135, nome: "Bolsas", ex: "Bolsa, mochila e carteira" },
        { ico: "💍", img: "/produtos/modafem-acessorios.webp", w: 456, h: 434, nome: "Acessórios", ex: "Relógio, bijuteria e óculos" },
      ],
      vitrine: [
        { ico: "👟", img: "/produtos/modafem-tenis.webp", w: 432, h: 231, nome: "Tênis feminino casual", de: 299, por: 179 },
        { ico: "👜", img: "/produtos/modafem-bolsas.webp", w: 210, h: 135, nome: "Kit bolsas 3 peças", de: 249, por: 149 },
        { ico: "👗", img: "/produtos/modafem-vestido.webp", w: 168, h: 512, nome: "Vestido frente única", de: 159, por: 89 },
      ],
      provas: [
        { nome: "Isadora M.", cidade: "São Paulo, SP", produto: "Conjunto Fitness Zero Transparência", texto: "Conjunto fitness de legging cintura alta + top com bojo que não fica nada transparente no agachamento! Tecido encorpado e modelagem perfeita. Peguei no cupom do grupo!", economia: 90 },
        { nome: "Luiza C.", cidade: "Belo Horizonte, MG", produto: "Tênis Casual Feminino", texto: "Tênis casual branco em couro sintético super confortável pra usar o dia todo! Combina com tudo e saiu quase metade do preço da loja do shopping.", foto: "/depoimentos/modafeminina-tenis-casual-feminino.webp", foco: "50% 50%", economia: 130 },
        { nome: "Natália V.", cidade: "Curitiba, PR", produto: "Bolsa Tiracolo Estruturada", texto: "Bolsa tiracolo estruturada com acabamento impecável e alça regulável! Parece bolsa de grife cara, mas paguei super barato usando o link promocional do grupo.", foto: "/depoimentos/modafeminina-bolsa-tiracolo-estruturada.webp", foco: "50% 50%", economia: 110 },
        { nome: "Gabriela P.", cidade: "Porto Alegre, RS", produto: "Jaqueta Puffer Feminina", texto: "Jaqueta puffer forrada bem quentinha pro inverno que chegou rápido demais! Super leve, não faz volume exagerado e o desconto do grupo salvou demais.", foto: "/depoimentos/modafeminina-jaqueta-puffer-feminina.webp", foco: "50% 50%", economia: 145 },
        { nome: "Manuela R.", cidade: "Rio de Janeiro, RJ", produto: "Kit 3 Blusas Caneladas", texto: "Kit com 3 croppeds básicos canelados em algodão premium! Caimento lindo no corpo, não dá bolinha na lavagem e saiu preço de banana na oferta relâmpago.", foto: "/depoimentos/modafeminina-kit-3-blusas-caneladas.webp", foco: "50% 50%", economia: 65 },
        { nome: "Clara S.", cidade: "Campinas, SP", produto: "Calça Pantalona Alfaiataria", texto: "Calça pantalona de alfaiataria que veste super bem pro trabalho! Tecido fluido que não amassa fácil, peguei com cupom acumulativo que soltaram aqui.", foto: "/depoimentos/modafeminina-calca-pantalona-alfaiataria.webp", foco: "50% 50%", economia: 85 },
      ],
    },
  },
  {
    id: "modamasculina",
    nome: "ACHOU Moda Masculina",
    cor: "#5b8def",
    emoji: "🧥",
    img: "/grupos/modamasculina.webp",
    w: 464,
    h: 512,
    desc: "Roupa, calçado e acessório masculino.",
    href: "https://t.me/achou_modamasculina",
    hero: {
      frase: "Roupa de marca pelo preço de outlet.",
      sub: "Camiseta, calça, tênis, relógio e acessório. Só peça de marca boa com desconto que vale.",
      cats: [
        { ico: "👕", img: "/produtos/modamasc-camisetas.webp", w: 384, h: 512, nome: "Roupas", ex: "Camiseta, polo, calça e bermuda" },
        { ico: "👟", img: "/produtos/modamasc-calcados.webp", w: 194, h: 216, nome: "Calçados", ex: "Tênis, sapatênis e chinelo" },
        { ico: "⌚", img: "/produtos/modamasc-acessorios.webp", w: 292, h: 258, nome: "Relógios e acessórios", ex: "Relógio, carteira, cinto e óculos" },
        { ico: "🧥", img: "/produtos/modamasc-moletom.webp", w: 379, h: 512, nome: "Inverno", ex: "Moletom, jaqueta e corta-vento" },
      ],
      vitrine: [
        { ico: "👕", img: "/produtos/modamasc-camisetas.webp", w: 384, h: 512, nome: "Kit 3 camisetas básicas", de: 149, por: 89 },
        { ico: "👟", img: "/produtos/modamasc-calcados.webp", w: 194, h: 216, nome: "Kit tênis e chinelo", de: 249, por: 149 },
        { ico: "⌚", img: "/produtos/modamasc-acessorios.webp", w: 292, h: 258, nome: "Kit relógio, óculos e carteira", de: 299, por: 169 },
      ],
      provas: [
        { nome: "Lucas A.", cidade: "São Paulo, SP", produto: "Kit 5 Camisetas Pima", texto: "Kit com 5 camisetas básicas em algodão pima que não desbota e não encolhe na secadora! Caimento perfeito no ombro, saiu cada uma por menos de 35 reais no cupom.", foto: "/depoimentos/modamasculina-kit-5-camisetas-pima.webp", foco: "50% 50%", economia: 120 },
        { nome: "Rafael M.", cidade: "Belo Horizonte, MG", produto: "Tênis Casual Masculino", texto: "Tênis casual de caminhada super leve com amortecimento absurdo pro dia a dia! Estava bem caro no site oficial, mas peguei no alerta do grupo com descontão.", foto: "/depoimentos/modamasculina-tenis-casual-masculino.webp", foco: "50% 50%", economia: 160 },
        { nome: "Bruno T.", cidade: "Curitiba, PR", produto: "Calça Jeans Slim Elastano", texto: "Calça jeans com elastano que não aperta e tem lavagem escura muito bonita! Acabamento top, chegou em 2 dias e economizei demais comparado às lojas do shopping.", foto: "/depoimentos/modamasculina-calca-jeans-slim-elastano.webp", foco: "50% 50%", economia: 95 },
        { nome: "Mateus G.", cidade: "Campinas, SP", produto: "Moletom Canguru Premium", texto: "Moletom canguru flanelado pesado que esquenta de verdade no frio! Costura reforçada, capuz estruturado e saiu quase pela metade do preço na oferta relâmpago.", foto: "/depoimentos/modamasculina-moletom-canguru-premium.webp", foco: "50% 50%", economia: 110 },
        { nome: "thiago P.", cidade: "Rio de Janeiro, RJ", produto: "Kit 3 Bermudas Sarja", texto: "Kit com 3 bermudas cargo em sarja super resistentes pra sair no fim de semana! Bolsos bem fundos, veste super bem e o cupom do grupo deixou muito em conta.", foto: "/depoimentos/modamasculina-kit-3-bermudas-sarja.webp", foco: "50% 50%", economia: 105 },
        { nome: "Felipe C.", cidade: "Porto Alegre, RS", produto: "Relógio Aço Minimalista", texto: "Relógio minimalista à prova d'água com pulseira em aço escovado! Muito elegante no pulso, veio na caixa original com garantia e desconto surreal.", foto: "/depoimentos/modamasculina-relogio-aco-minimalista.webp", foco: "50% 50%", economia: 180 },
      ],
    },
  },
  {
    id: "legos",
    nome: "ACHOU Legos",
    cor: "#ffcf33",
    emoji: "🧱",
    img: "/grupos/legos.webp",
    w: 337,
    h: 246,
    desc: "Sets de LEGO e blocos de montar.",
    href: "https://t.me/achou_legos",
    hero: {
      frase: "LEGO original com desconto de verdade.",
      sub: "Set novo, linha de colecionador e caixa grande. Só LEGO original, nada de genérico.",
      cats: [
        { ico: "🧱", img: "/produtos/legos-creator.webp", w: 512, h: 410, nome: "Lançamentos", ex: "Os sets novos assim que baixam de preço" },
        { ico: "🚀", img: "/produtos/legos-starwars.webp", w: 507, h: 512, nome: "Star Wars e Marvel", ex: "Naves, personagens e cenas clássicas" },
        { ico: "🏎️", img: "/produtos/legos-technic.webp", w: 512, h: 250, nome: "Technic e Speed", ex: "Carros e máquinas com mecanismo de verdade" },
        { ico: "🧒", img: "/produtos/legos-minecraft.webp", w: 502, h: 512, nome: "Pra crianças", ex: "City, Friends, Duplo e Classic" },
      ],
      vitrine: [
        { ico: "🚀", img: "/produtos/legos-starwars.webp", w: 507, h: 512, nome: "LEGO Star Wars AT-AT", de: 799, por: 549 },
        { ico: "🏎️", img: "/produtos/legos-technic.webp", w: 512, h: 250, nome: "LEGO Technic carro", de: 599, por: 399 },
        { ico: "🧱", img: "/produtos/legos-creator.webp", w: 512, h: 410, nome: "LEGO Creator T-Rex 3 em 1", de: 349, por: 229 },
      ],
      provas: [
        { nome: "Pedro K.", cidade: "São Paulo, SP", produto: "LEGO Technic Carro Corrida", texto: "LEGO Technic carro de corrida com mais de 1.400 peças que saiu com desconto absurdo no alerta do grupo! Caixa lacrada impecável, montagem super detalhada.", foto: "/depoimentos/legos-lego-technic-carro-corrida.webp", foco: "50% 50%", economia: 320 },
        { nome: "Lucas F.", cidade: "Curitiba, PR", produto: "LEGO Star Wars Nave", texto: "LEGO Star Wars nave colecionável com minifiguras exclusivas! Estava caríssimo em todas as lojas de brinquedos, mas ativei as notificações do grupo e garanti no menor preço.", foto: "/depoimentos/legos-lego-star-wars-nave.webp", foco: "50% 50%", economia: 240 },
        { nome: "Mariana L.", cidade: "Belo Horizonte, MG", produto: "LEGO Buquê de Flores", texto: "Buquê de Flores LEGO Botanicals pra decorar a sala! Ficou lindo demais no vaso, montagem relaxante e paguei quase metade do valor de tabela pelo link do grupo.", foto: "/depoimentos/legos-lego-buque-de-flores.webp", foco: "50% 50%", economia: 145 },
        { nome: "Gabriel S.", cidade: "Campinas, SP", produto: "LEGO Speed Champions F1", texto: "LEGO Speed Champions fórmula 1 que chegou lacrado em 2 dias! Riquíssimo em detalhes pro tamanho dele, peguei no cupom relâmpago que soltaram aqui.", foto: "/depoimentos/legos-lego-speed-champions-f1.webp", foco: "50% 50%", economia: 80 },
        { nome: "Rafael B.", cidade: "Rio de Janeiro, RJ", produto: "LEGO Ícones Console Retrô", texto: "LEGO Ícones videogame retrô que é uma obra de arte na estante! Tava monitorando há meses e consegui pegar na promoção de madrugada do grupo. Achado épico!", foto: "/depoimentos/legos-lego-icones-console-retro.webp", foco: "50% 50%", economia: 410 },
        { nome: "Thiago M.", cidade: "Porto Alegre, RS", produto: "LEGO Classic 790 Peças", texto: "Caixa criativa LEGO Classic com 790 peças variadas pro meu filho soltar a imaginação! Vem na caixa organizadora amarela e saiu muito mais barata que no shopping.", foto: "/depoimentos/legos-lego-classic-790-pecas.webp", foco: "50% 50%", economia: 115 },
      ],
    },
  },
];

// Todo nicho com "hero" tem página própria (/grupos/<id>). Sem foto, a landing usa o emoji (ico).
export const temLanding = (n: Pick<Nicho, "id" | "hero">) => !!n.hero;
export const NICHOS_LANDING = NICHOS.filter(temLanding);
// Foto de perfil oficial do grupo no Telegram (quadrado lima com a seta).
export const perfilDoNicho = (n: Pick<Nicho, "id">) => `/grupos/perfil/${n.id}.webp`;
export const nichoPorId = (id: string) => NICHOS.find((n) => n.id === id);
// Grupo com landing: vai pra página dele. Sem landing: direto pro Telegram.
export const destinoDoNicho = (n: Nicho) => (temLanding(n) ? `/grupos/${n.id}` : n.href);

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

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
      frase: "Game bom sem pagar preço de lançamento.",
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
      frase: "Seu bicho bem cuidado gastando menos.",
      sub: "Ração, petisco, areia e acessório. Ração em promoção acaba rápido, então a gente avisa na hora.",
      cats: [
        { ico: "🦴", img: "/produtos/pets-racao.webp", w: 264, h: 496, nome: "Ração e petisco", ex: "Ração seca, úmida e sachê das marcas boas" },
        { ico: "🧻", img: "/produtos/pets-tapete.webp", w: 376, h: 401, nome: "Higiene", ex: "Areia, tapete higiênico e antipulgas" },
        { ico: "🎾", img: "/produtos/pets-passeio.webp", w: 322, h: 512, nome: "Passeio e brinquedo", ex: "Coleira, peitoral, guia e brinquedo" },
        { ico: "🛏️", img: "/produtos/pets-caminha.webp", w: 512, h: 442, nome: "Caminha e acessórios", ex: "Cama, casinha, comedouro e arranhador" },
      ],
      vitrine: [
        { ico: "🦴", img: "/produtos/pets-racao.webp", w: 264, h: 496, nome: "Ração Golden 15kg", de: 239, por: 179 },
        { ico: "🧻", img: "/produtos/pets-tapete.webp", w: 376, h: 401, nome: "Tapete higiênico 30 un", de: 119, por: 79 },
        { ico: "🐱", img: "/produtos/pets-caminha.webp", w: 512, h: 442, nome: "Toca arranhador pra gato", de: 299, por: 189 },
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
      frase: "Ferramenta boa pelo preço certo.",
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
      frase: "Tudo pros pequenos, mais barato.",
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
      frase: "Pé na trilha sem gastar muito.",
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
      frase: "Livro bom, preço melhor ainda.",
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
      frase: "Skincare e make sem pagar caro.",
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

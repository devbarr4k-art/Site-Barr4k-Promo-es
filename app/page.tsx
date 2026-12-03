import Image from "next/image";
import { Bolt, Logo } from "@/components/Logo";
import { Motion } from "@/components/Motion";
import { PhoneFeed } from "@/components/PhoneFeed";
import { GateLink } from "@/components/LeadGate";
import { BtnTxt } from "@/components/GruposUI";
import { PostTelegram, type PostOferta } from "@/components/PostTelegram";
import { Rastreio } from "@/components/Rastreio";
import { Check, Cross, TelegramIcon, WhatsIcon } from "@/components/Icons";
import Link from "next/link";
import { nichosDoSite } from "@/lib/landings";
import { emojiPorNome } from "@/lib/automacao/emoji";
import { DESTAQUE, LINKS, NICHOS, OFERTAS, brl, desconto, destinoDoNicho, perfilDoNicho, temLanding } from "@/lib/config";
import { Depoimentos } from "@/components/Depoimentos";

const console8 = DESTAQUE;

// "Um grupo pra cada coisa": o grupo bagunçado ao lado de dois grupos da ACHOU, cada um no seu assunto
type Msg = { t: string; h: string; user?: string; price?: boolean };

const BAGUNCA: Msg[] = [
  { t: "🚨 PLACA DE VÍDEO RTX 4060 R$ 2.299 👉 bit.ly/3xK9q…", h: "10:02", price: true },
  { t: "PAPEL HIGIÊNICO 30 ROLOS 🔥🔥🔥", h: "10:03" },
  { t: "alguém sabe se chega amanhã?", h: "10:04", user: "Marcos" },
  { t: "KIT SKINCARE MÁSCARA FACIAL R$ 89 👉 encurta.do/9fa…", h: "10:05", price: true },
  { t: "MACACO HIDRÁULICO 2 TONELADAS CORREEE", h: "10:06" },
  { t: "📢 ENTRE NO GRUPO VIP POR R$ 19,90", h: "10:06" },
  { t: "RAÇÃO 15KG + FRALDA G + AIR FRYER 🔥", h: "10:08" },
  { t: "link quebrado aqui", h: "10:09", user: "Bia" },
  { t: "VESTIDO FLORAL R$ 79 SÓ HOJE!!!", h: "10:10" },
  { t: "cupom não funciona 😭", h: "10:11", user: "Carla" },
];

const POSTS_GAMES: PostOferta[] = [
  { chamada: "🎮 PS5 COM DESCONTO DE VERDADE", titulo: "PlayStation 5 Digital", img: "/produtos/ps5-v1.webp", w: 474, h: 660, de: 3999, por: 3199, oficial: true, link: "achou.io/o/p5d8w", fechamento: "🏃 Estoque voando, garanta o seu!", hora: "10:02" },
  { chamada: "🕹️ SWITCH NO MENOR PREÇO DO ANO", titulo: "Console Nintendo Switch", img: "/produtos/switch-v1.webp", w: 900, h: 485, de: 2399, por: 1799, link: "achou.io/o/sw1tc", fechamento: "⏳ O preço pode subir a qualquer momento.", hora: "10:41" },
  { chamada: "⌨️ TECLADO MECÂNICO NO MENOR PREÇO", titulo: "Teclado mecânico 75% RGB", img: "/produtos/teclado-v3.webp", w: 330, h: 203, de: 549, por: 389, link: "achou.io/o/k3x9q", fechamento: "⚡ Corre que é por tempo limitado!", hora: "11:15" },
  { chamada: "🎧 CAIU O PREÇO DO FONE BLUETOOTH", titulo: "Fone de ouvido sem fio com cancelamento de ruído", img: "/produtos/fone-bt-v1.webp", w: 347, h: 470, de: 349, por: 199, oficial: true, link: "achou.io/o/f7m2a", fechamento: "👀 Achou? Então aproveita!", hora: "12:03" },
];
const POSTS_ESPORTES: PostOferta[] = [
  { chamada: "🥤 WHEY NO MENOR PREÇO DO MÊS", titulo: "Whey protein concentrado 900g", img: "/produtos/esportes-suplementos-v1.webp", w: 431, h: 512, de: 189, por: 119, link: "achou.io/o/w9h2y", fechamento: "⚡ Corre que é por tempo limitado!", hora: "09:58" },
  { chamada: "👟 TÊNIS DE CORRIDA COM DESCONTO", titulo: "Tênis de corrida amortecido", img: "/produtos/esportes-tenis-v1.webp", w: 512, h: 237, de: 599, por: 349, oficial: true, link: "achou.io/o/t3n1s", fechamento: "🏃 Estoque voando, garanta o seu!", hora: "10:37" },
  { chamada: "🏋️ MONTA A ACADEMIA EM CASA", titulo: "Kit halteres e anilhas 20kg", img: "/produtos/esportes-musculacao-v1.webp", w: 360, h: 489, de: 349, por: 229, link: "achou.io/o/h4lt3", fechamento: "⏳ O preço pode subir a qualquer momento.", hora: "11:22" },
  { chamada: "🚴 BIKE ARO 29 BARATA DE VERDADE", titulo: "Bicicleta aro 29 21 marchas", img: "/produtos/esportes-bike-v1.webp", w: 512, h: 512, de: 1899, por: 1299, link: "achou.io/o/b1k3z", fechamento: "👀 Achou? Então aproveita!", hora: "12:40" },
];

function ChatBagunca() {
  return (
    <div className="chat chat--spam nchat">
      <header className="chat__head">
        <span className="chat__avatar">Z</span>
        <span>
          <strong>Ofertas do Zé</strong>
          <small>grupo · 4.812 membros · de tudo</small>
        </span>
        <span className="chat__unread">+99</span>
      </header>
      <div className="chat__window">
        <div className="chat__scroll">
          {[...BAGUNCA, ...BAGUNCA].map((m, i) => (
            <p key={i} className={`chat__bubble ${m.user ? "is-user" : ""} ${m.price ? "is-price" : ""}`}>
              {m.user && <b>{m.user}</b>}
              {m.t}
              <time>{m.h}</time>
            </p>
          ))}
        </div>
      </div>
      <ul className="chat__verdict">
        <li><Cross /> 16 assuntos misturados</li>
        <li><Cross /> link quebrado</li>
        <li><Cross /> 214 mensagens hoje</li>
      </ul>
    </div>
  );
}

function ChatNicho({ id, sub, posts, so }: { id: string; sub: string; posts: PostOferta[]; so: string }) {
  const n = NICHOS.find((x) => x.id === id)!;
  return (
    <div className="chat chat--achou nchat">
      <header className="chat__head">
        <span className="chat__avatar chat__avatar--nicho">
          <Image src={perfilDoNicho(n)} alt="" width={256} height={256} sizes="40px" />
        </span>
        <span>
          <strong>{n.nome}</strong>
          <small>{sub}</small>
        </span>
      </header>
      <div className="chat__window">
        <div className="chat__scroll">
          {[...posts, ...posts].map((o, i) => (
            <PostTelegram key={i} o={o} />
          ))}
        </div>
      </div>
      <ul className="chat__verdict chat__verdict--good">
        <li><Check /> só {so}</li>
        <li><Check /> preço conferido</li>
        <li><Check /> {posts.length + 3} ofertas hoje</li>
      </ul>
    </div>
  );
}

// Botão com a animação da BB Agency (ref. kr3w.gg): o círculo cresce e enche a pílula,
// o ícone sai e entra de novo, e o texto rola pra cima já na cor nova.
function Btn({
  canal = "telegram",
  origem,
  icon,
  children,
  variant = "lime",
  size = "lg",
  direto,
}: {
  canal?: "telegram" | "whatsapp";
  origem: string;
  icon: React.ReactNode;
  children: string;
  variant?: "lime" | "white";
  size?: "lg" | "sm";
  direto?: string;
}) {
  return (
    <GateLink canal={canal} origem={origem} direto={direto} className={`btn btn--${variant} btn--${size}`}>
      <span className="btn__fill" aria-hidden="true" />
      <span className="btn__ico" aria-hidden="true">
        <span className="btn__ico-a">{icon}</span>
        <span className="btn__ico-b">{icon}</span>
      </span>
      <span className="btn__label">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </GateLink>
  );
}

function CTAButtons({ origem }: { origem: string }) {
  // um botão só: leva pra página dos grupos, onde a pessoa escolhe o nicho (e lá, WhatsApp ou Telegram)
  return (
    <div className="ctas">
      <Link href="/grupos" className="btn btn--lime btn--lg btn--duo" data-origem={origem}>
        <span className="btn__fill" aria-hidden="true" />
        <span className="btn__ico btn__ico--duo" aria-hidden="true">
          <TelegramIcon size={16} />
          <WhatsIcon size={16} />
        </span>
        <span className="btn__label">
          <span>Ver todos os grupos</span>
          <span aria-hidden="true">Ver todos os grupos</span>
        </span>
      </Link>
    </div>
  );
}

function Ticker() {
  const itens = [...OFERTAS, ...OFERTAS];
  return (
    <div className="ticker" aria-label="Ofertas recentes">
      <div className="ticker__track">
        {[0, 1].map((c) => (
          <div key={c} className="ticker__set" aria-hidden={c === 1 ? true : undefined}>
            {itens.map((o, i) => (
              <span key={`${o.id}-${i}`} className="ticker__item">
                <Bolt size={22} />
                <span>{o.nome}</span>
                <s>{brl(o.de)}</s>
                <b>{brl(o.por)}</b>
                <em>-{desconto(o)}%</em>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// Peças que voam na "enxurrada": [tipo, conteúdo, x (vw), y (vh), z inicial (-2200..0), início na timeline, opacidade inicial, fica no final?]
// A 1ª onda já entra visível e espalhada pelo palco (nada de tela preta ou produto solto),
// o spam passa e some pela câmera, e os achados limpos emolduram a frase final.
type PecaTempestade = {
  tipo: "img" | "tag" | "spam";
  c: string;
  x: number;
  y: number;
  z0: number;
  ini: number;
  op0: number;
  fica?: boolean;
};

const TEMPESTADE: PecaTempestade[] = [
  // ── Onda 1: já visível assim que a seção aparece abaixo do letreiro (sem sobreposição)
  { tipo: "img", c: "0", x: -30, y: -12, z0: -380, ini: 0, op0: 1 },
  { tipo: "spam", c: "CORREEEE!!! 🔥", x: 28, y: -22, z0: -460, ini: 0, op0: 0.95 },
  { tipo: "tag", c: "-40%", x: -10, y: 26, z0: -520, ini: 0, op0: 0.9 },
  { tipo: "img", c: "1", x: 29, y: 14, z0: -680, ini: 0, op0: 0.9 },
  { tipo: "spam", c: "GRUPO VIP R$ 19,90", x: -32, y: 20, z0: -760, ini: 0, op0: 0.85 },
  { tipo: "img", c: "4", x: 4, y: -28, z0: -920, ini: 0, op0: 0.8 },
  { tipo: "tag", c: "CUPOM ACHOU15", x: -16, y: -34, z0: -780, ini: 0, op0: 0.85 },

  // ── Onda 2: enxurrada principal (spam + ofertas cruzam a câmera)
  { tipo: "img", c: "2", x: -22, y: 12, z0: -1450, ini: 0.08, op0: 0 },
  { tipo: "tag", c: "MENOR PREÇO 90D", x: 18, y: -8, z0: -1550, ini: 0.14, op0: 0 },
  { tipo: "spam", c: "link expirado", x: 32, y: -28, z0: -1650, ini: 0.2, op0: 0 },
  { tipo: "img", c: "3", x: 24, y: 24, z0: -1750, ini: 0.26, op0: 0 },
  { tipo: "spam", c: "SÓ HOJE!!! ÚLTIMAS UNIDADES", x: -14, y: -24, z0: -1850, ini: 0.34, op0: 0 },
  { tipo: "tag", c: "FRETE GRÁTIS", x: 32, y: -2, z0: -1950, ini: 0.42, op0: 0 },
  { tipo: "img", c: "5", x: -34, y: -4, z0: -2050, ini: 0.5, op0: 0 },
  { tipo: "spam", c: "bit.ly/3xK9q…", x: 10, y: 28, z0: -2150, ini: 0.58, op0: 0 },
  { tipo: "tag", c: "R$ 269,90", x: -22, y: 28, z0: -2200, ini: 0.66, op0: 0 },
  { tipo: "spam", c: "promoção falsa", x: 20, y: -32, z0: -2250, ini: 0.74, op0: 0 },
  { tipo: "spam", c: "CUPOM INVÁLIDO 😭", x: -32, y: -18, z0: -2300, ini: 0.82, op0: 0 },
  { tipo: "tag", c: "-52%", x: 8, y: -16, z0: -2350, ini: 0.9, op0: 0 },
  { tipo: "spam", c: "FRETE R$ 89,00", x: -6, y: 22, z0: -2400, ini: 0.98, op0: 0 },

  // ── Onda 3: o ruído foi embora; só os achados limpos ficam nas bordas com a frase
  { tipo: "img", c: "ps5", x: -33, y: -18, z0: -2400, ini: 1.05, op0: 0, fica: true },
  { tipo: "img", c: "1", x: 34, y: 18, z0: -2400, ini: 1.12, op0: 0, fica: true },
  { tipo: "tag", c: "PIX -10%", x: 31, y: -22, z0: -2400, ini: 1.18, op0: 0, fica: true },
  { tipo: "tag", c: "CONFERIDO", x: -31, y: 22, z0: -2400, ini: 1.24, op0: 0, fica: true },
];

function Tempestade() {
  return (
    <section className="storm" aria-label="A gente garimpa tudo. Só chega o que vale a pena.">
      <div className="storm__stage">
        <div className="storm__space" aria-hidden="true">
          {TEMPESTADE.map((p, i) => {
            const prod = p.tipo === "img" ? (p.c === "ps5" ? console8 : OFERTAS[Number(p.c)]) : null;
            return (
              <div
                key={i}
                className={`storm__item storm__item--${p.tipo}${p.fica ? " is-stay" : ""}`}
                data-z0={p.z0}
                data-ini={p.ini}
                data-op0={p.op0}
                data-stay={p.fica ? "1" : undefined}
                style={{ "--x": p.x, "--y": p.y } as React.CSSProperties}
              >
                {prod ? (
                  <Image src={prod.img} alt="" width={prod.w} height={prod.h} sizes="300px" loading="eager" />
                ) : (
                  <span>{p.c}</span>
                )}
              </div>
            );
          })}
        </div>
        <h2 className="storm__title">
          <span>A gente garimpa tudo.</span>
          <span className="lime">Só chega o que vale a pena.</span>
        </h2>
      </div>
    </section>
  );
}

// Nomes/falas/fotos estavam trocados (26/11/2026): só volta com os dados certos de cada pessoa.
const MOSTRAR_DEPOIMENTOS = true;

function NichoCard({ n }: { n: (typeof NICHOS)[number] }) {
  const externo = !temLanding(n);
  return (
    <a
      href={destinoDoNicho(n)}
      className="nicho"
      style={{ "--cor": n.cor } as React.CSSProperties}
      {...(externo ? { target: "_blank", rel: "noopener" } : {})}
    >
      {n.img ? (
        <span className="nicho__media" aria-hidden="true">
          <Image
            src={n.img}
            alt=""
            width={n.w ?? 512}
            height={n.h ?? 512}
            sizes="120px"
            className="nicho__img"
          />
        </span>
      ) : (
        <span className="nicho__emoji" aria-hidden="true">
          {n.emoji}
        </span>
      )}
      <span className="nicho__nome">{n.nome}</span>
      <span className="nicho__desc">{n.desc}</span>
      <span className="nicho__cta">{externo ? "Entrar no grupo →" : "Ver a página →"}</span>
    </a>
  );
}

function Nichos({ lista }: { lista: typeof NICHOS }) {
  return (
    <section className="nichos" id="grupos" aria-labelledby="nichos-titulo">
      <div className="nichos__head">
        <h2 id="nichos-titulo" className="mega">
          Um grupo pra <span className="lime">cada coisa.</span>
        </h2>
        <p>
          Outros grupos jogam tudo junto e vira bagunça. Na ACHOU são <b>{lista.length} grupos separados por assunto</b>: você entra só no
          que te interessa.
        </p>
      </div>
      <div className="nchats">
        <ChatNicho id="games" sub="canal · só games" so="games" posts={POSTS_GAMES} />
        <ChatBagunca />
        <ChatNicho id="esportes" sub="canal · só academia e esporte" so="academia e esporte" posts={POSTS_ESPORTES} />
      </div>
      {/* carrossel: os grupos passam sozinhos; pausa quando o mouse encosta pra dar pra clicar */}
      <div className="nichos__carr" aria-label={`${lista.length} grupos`}>
        <div className="nichos__track">
          {[0, 1].map((set) => (
            <div key={set} className="nichos__set" aria-hidden={set === 1 ? true : undefined}>
              {lista.map((n) => (
                <NichoCard key={`${set}-${n.id}`} n={n} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="nichos__foot">
        <BtnTxt href="/grupos">Conhecer todos os grupos</BtnTxt>
      </div>
    </section>
  );
}

export default async function Home() {
  // ordem e grupos ocultos vêm do painel (/admin/landings)
  const { todos: grupos } = await nichosDoSite();
  return (
    <>
      <Motion />
      <Rastreio />
      <div className="grain" aria-hidden="true" />

      <header className="nav">
        <a className="nav__brand" href="#topo" aria-label="ACHOU, voltar ao topo"><Logo size={26} /></a>
        <nav className="nav__links" aria-label="Seções">
          <a href="#como-funciona">Como funciona</a>
          <a href="#grupos">Grupos</a>
          <a href="#duvidas">Dúvidas</a>
          <Link href="/promocoes" className="is-promo">Promoções</Link>
        </nav>
        <Link className="nav__promo" href="/promocoes" aria-label="Promoções">🔥 <span>Promoções</span></Link>
        {/* Entrar do topo: grupo principal do WhatsApp (ACHOU Ofertas, recebe todas as ofertas) */}
        <Btn origem="navbar" canal="whatsapp" direto={LINKS.whatsapp} icon={<WhatsIcon size={14} />} size="sm">
          Entrar
        </Btn>
      </header>

      <main id="topo">
        {/* HERO */}
        <section className="hero">
          <div className="hero__grid">
            <div className="hero__copy">
              <h1 className="hero__title">
                <span className="hero__line"><span>A gente acha,</span></span>
                <span className="hero__line"><span>Você <span className="hl">economiza</span><span className="lime">.</span></span></span>
              </h1>
              <p className="hero__sub">
                Enquanto os outros grupos jogam qualquer link, a ACHOU confere o preço, o cupom e a
                loja antes de mandar pro seu celular.
              </p>
              <CTAButtons origem="topo" />
              <p className="hero__promise">
                Grátis, sem spam, e você sai quando quiser.
              </p>
            </div>

            <div className="hero__phone">
              <PhoneFeed
                grupos={grupos.map((g) => {
                  const v = g.hero?.vitrine[0];
                  return { id: g.id, nome: g.nome, emoji: g.emoji, foto: perfilDoNicho(g), oferta: v?.nome ?? "Oferta nova conferida", preco: v ? brl(v.por) : "", ico: v ? (emojiPorNome(v.nome) ?? v.ico) : undefined };
                })}
              />
            </div>
          </div>

          {/* invisível (CSS): só segura o espaço, o layout fica igual ao de antes */}
          <div className="hero__word" aria-hidden="true">
            <span>ACHOU</span>
          </div>
        </section>

        <Ticker />

        <Tempestade />

        <Nichos lista={grupos} />

        {/* A HISTÓRIA DE UMA OFERTA */}
        <section className="drop" id="como-funciona" data-from={console8.de} data-to={console8.por}>
          <div className="drop__stage">
            <div className="drop__glow" aria-hidden="true" />
            <div className="drop__intro">
              <h2>Uma oferta, do começo ao fim.</h2>
              <p>Role a página e veja o que acontece numa terça-feira comum.</p>
            </div>

            <div className="drop__visual">
              <div className="drop__product">
                <Image src={console8.img} alt={console8.nome} width={console8.w} height={console8.h} sizes="(max-width: 900px) 90vw, 620px" quality={95} priority />
                <span className="drop__badge">-{desconto(console8)}%</span>
              </div>
              <div className="drop__pricebox">
                <p className="drop__name">{console8.nome}</p>
                <p className="drop__was">
                  <span>{brl(console8.de)}</span>
                  <span className="drop__strike" />
                </p>
                <p className="drop__price">{brl(console8.de)}</p>
              </div>
            </div>

            <ol className="drop__steps">
              <li className="drop__step">
                <time>09:14</time>
                <p>O preço cai numa loja parceira. Nosso robô percebe na hora.</p>
              </li>
              <li className="drop__step">
                <time>09:16</time>
                <p>Alguém do time confere histórico de preço, frete, vendedor e cupom.</p>
              </li>
              <li className="drop__step">
                <time>09:17</time>
                <p>A oferta chega no seu Telegram e no WhatsApp, com o link certo.</p>
              </li>
              <li className="drop__step">
                <time>09:31</time>
                <p>Esgotou. Quem estava no grupo pagou {brl(console8.de - console8.por)} a menos.</p>
              </li>
            </ol>
          </div>
        </section>

        {MOSTRAR_DEPOIMENTOS && (
          <Depoimentos
            titulo={
              <>
                Quem entrou, <span className="lime">comprou.</span>
              </>
            }
          />
        )}

        {/* NÚMEROS */}
        <section className="stats" aria-label="A ACHOU em números">
          <div className="stat">
            <p className="stat__num">
              <span className="count" data-from="0" data-to="38">38</span>
              <span className="stat__of">
                /<span className="count" data-from="0" data-to="1240">1.240</span>
              </span>
            </p>
            <h3>Só o que vale a pena</h3>
            <p>Promoções que passaram no filtro hoje, de 1.240 analisadas. Se não é o menor preço dos últimos meses, não entra.</p>
          </div>
          <div className="stat">
            <p className="stat__num">
              <span className="count" data-from="0" data-to="100">100</span>
              <span className="stat__of">%</span>
            </p>
            <h3>Conferida 1 por 1</h3>
            <p>A gente garimpa vários grupos e lojas e confere cada oferta — preço e cupom — antes de soltar. Você recebe só as melhores.</p>
          </div>
          <div className="stat">
            <p className="stat__num">
              R$&nbsp;<span className="count" data-from="19.9" data-to="0" data-dec="2">0</span>
            </p>
            <h3>De graça, sempre</h3>
            <p>Sem grupo VIP. A ACHOU ganha uma comissão das lojas e o preço pra você não muda.</p>
          </div>
        </section>

        {/* DÚVIDAS */}
        <section className="faq" id="duvidas">
          <h2 className="mega">Dúvidas</h2>
          <div className="faq__list">
            <details>
              <summary>Precisa pagar alguma coisa?</summary>
              <p>Não. Os grupos são gratuitos e vão continuar assim.</p>
            </details>
            <details>
              <summary>Telegram ou WhatsApp, qual escolher?</summary>
              <p>As ofertas são as mesmas nos dois. No Telegram elas chegam alguns segundos antes e dá pra pesquisar ofertas antigas. No WhatsApp é mais prático pra quem não usa Telegram.</p>
            </details>
            <details>
              <summary>Vou receber mensagem demais?</summary>
              <p>Não. Só o que vale a pena nos horários em que as lojas mais baixam preço. Ninguém do grupo pode mandar mensagem, então não tem conversa paralela.</p>
            </details>
            <details>
              <summary>Vocês vendem os produtos?</summary>
              <p>Não. A compra é feita direto na loja, com a garantia e a política de troca dela.</p>
            </details>
            <details>
              <summary>Como a ACHOU ganha dinheiro?</summary>
              <p>Usamos links de afiliado. Quando você compra por um link nosso, a loja paga uma comissão para a ACHOU. O preço que você paga é exatamente o mesmo.</p>
            </details>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="final">
          <div className="final__glow" aria-hidden="true" />
          <h2 className="final__title">
            <span>A próxima oferta</span>
            <span>já está a caminho.</span>
          </h2>
          <CTAButtons origem="final" />
        </section>
      </main>

      <footer className="foot">
        <div className="foot__row">
          <div className="foot__brand">
            <Logo size={22} />
            <p>A gente acha. Você economiza.</p>
          </div>
          <nav className="foot__links" aria-label="Rodapé">
            <a href="/termos">Termos de uso</a>
            <a href="/privacidade">Privacidade</a>
            <a href={LINKS.telegram} target="_blank" rel="noopener">Telegram</a>
          </nav>
        </div>
        <div className="foot__row foot__row--legal">
          <p>
            A ACHOU participa de programas de afiliados de lojas parceiras. Preços e estoque podem
            mudar a qualquer momento. Imagens meramente ilustrativas.
          </p>
          <p>© 2026 ACHOU · achou.io</p>
        </div>
      </footer>
    </>
  );
}

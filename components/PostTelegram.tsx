import Image from "next/image";
import { brl, desconto, perfilDoNicho, type Nicho } from "@/lib/config";
import { emojiPorNome } from "@/lib/automacao/emoji";

// Post de oferta igual ao que o robô manda no Telegram: foto do produto + a legenda no
// formato do painel (lib/automacao/oferta.ts → TEMPLATE_PADRAO). Ilustrativo.
export type PostOferta = {
  chamada: string;
  titulo: string;
  img: string;
  w: number;
  h: number;
  de: number;
  por: number;
  oficial?: boolean;
  link: string;
  fechamento: string;
  hora: string;
};

export function PostTelegram({ o, grupo, cabecalho = false }: { o: PostOferta; grupo?: Nicho; cabecalho?: boolean }) {
  const off = desconto(o);
  return (
    <article className="tgpost">
      {cabecalho && grupo && (
        <header className="tgpost__head">
          <Image src={perfilDoNicho(grupo)} alt="" width={256} height={256} sizes="34px" />
          <span>
            <b>{grupo.nome}</b>
            <small>canal · agora</small>
          </span>
        </header>
      )}
      <div className="tgpost__foto">
        <Image src={o.img} alt={o.titulo} width={o.w} height={o.h} sizes="300px" />
      </div>
      <div className="tgpost__cap">
        <p>{o.chamada}</p>
        <p className="tgpost__gap">
          {emojiPorNome(o.titulo) ?? "🔥"} <b>{o.titulo}</b>
        </p>
        <p>
          De: <s>{brl(o.de)}</s>
        </p>
        <p>
          Por: <b>{brl(o.por)}</b> ({off}% OFF)
        </p>
        <p>💰 Você economiza {brl(o.de - o.por)}</p>
        {o.oficial && <p>✅ Vendido por loja oficial</p>}
        <p className="tgpost__gap">
          🛒 Compre aqui <b>Mercado Livre</b> 👇
        </p>
        <p className="tgpost__link">{o.link}</p>
        <p>{o.fechamento}</p>
        <time>{o.hora}</time>
      </div>
    </article>
  );
}

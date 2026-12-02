import { PostTelegram, type PostOferta } from "@/components/PostTelegram";
import type { Nicho } from "@/lib/config";
import { Leque } from "@/components/Leque";

// Leque de 3 posts do canal do nicho (mesmo modelo do hero do /grupos), feito com a vitrine dele.
const CHAMADAS = ["DESCONTO DE VERDADE", "NO MENOR PREÇO", "MENOR PREÇO DO MÊS"];
const FECHAMENTOS = ["🏃 Estoque voando, garanta o seu!", "⏳ O preço pode subir a qualquer momento.", "⚡ Corre que é por tempo limitado!"];
const HORAS = ["10:47", "10:31", "10:39"];

// link curtinho "achou.io/o/xxxxx" estável a partir do nome
function slug(s: string) {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h.toString(36).slice(-5).padStart(5, "a");
}

export const CHAMADAS_PADRAO = CHAMADAS;
export const FECHAMENTOS_PADRAO = FECHAMENTOS;

export function postsDoNicho(nicho: Nicho): PostOferta[] {
  return (nicho.hero?.vitrine ?? [])
    .filter((v) => v.img)
    .slice(0, 3)
    .map((v, i) => ({
      chamada: v.chamada?.trim() || `${v.ico} ${CHAMADAS[i]}`,
      titulo: v.nome,
      img: v.img!,
      w: v.w ?? 512,
      h: v.h ?? 512,
      de: v.de,
      por: v.por,
      oficial: i === 0,
      link: `achou.io/o/${slug(v.nome)}`,
      fechamento: v.fechamento?.trim() || FECHAMENTOS[i],
      hora: HORAS[i],
    }));
}

export function PostsNicho({ nicho }: { nicho: Nicho }) {
  const posts = postsDoNicho(nicho);
  if (posts.length === 0) return null;
  return (
    <Leque className="hubposts--land" label={`Exemplos de posts no ${nicho.nome}`}>
      {posts.map((o) => (
        <PostTelegram key={o.link + o.hora} cabecalho grupo={nicho} o={o} />
      ))}
    </Leque>
  );
}

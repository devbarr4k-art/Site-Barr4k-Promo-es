import { PostTelegram, type PostOferta } from "@/components/PostTelegram";
import type { Nicho } from "@/lib/config";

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

export function PostsNicho({ nicho }: { nicho: Nicho }) {
  const posts: PostOferta[] = (nicho.hero?.vitrine ?? [])
    .filter((v) => v.img)
    .slice(0, 3)
    .map((v, i) => ({
      chamada: `${v.ico} ${CHAMADAS[i]}`,
      titulo: v.nome,
      img: v.img!,
      w: v.w ?? 512,
      h: v.h ?? 512,
      de: v.de,
      por: v.por,
      oficial: i === 0,
      link: `achou.io/o/${slug(v.nome)}`,
      fechamento: FECHAMENTOS[i],
      hora: HORAS[i],
    }));
  if (posts.length === 0) return null;
  const [frente, tras, dir] = posts;
  return (
    <div className="hubposts hubposts--land" aria-label={`Exemplos de posts no ${nicho.nome}`}>
      {tras && (
        <div className="hubposts__tras">
          <PostTelegram cabecalho grupo={nicho} o={tras} />
        </div>
      )}
      {dir && (
        <div className="hubposts__dir">
          <PostTelegram cabecalho grupo={nicho} o={dir} />
        </div>
      )}
      <div className="hubposts__frente">
        <PostTelegram cabecalho grupo={nicho} o={frente} />
      </div>
    </div>
  );
}

import Image from "next/image";
import { DEPOIMENTOS, brl, type Depoimento } from "@/lib/config";

function CardDepoimento({ d }: { d: Depoimento }) {
  return (
    <figure className="dep dep--membro">
      {d.foto && (
        <div className="dep__unbox">
          <Image src={d.foto} alt={`${d.produto} que ${d.nome.split(" ")[0]} recebeu`} fill sizes="(max-width: 899px) 310px, 400px" style={d.foco ? { objectPosition: d.foco } : undefined} />
        </div>
      )}
      <div className="dep__head">
        <Image className="dep__av-foto" src={d.avatar} alt="" width={104} height={104} sizes="52px" />
        <span className="dep__quem2">
          <b>{d.nome}</b>
          {d.cidade && <span className="dep__comprou">{d.cidade}</span>}
        </span>
      </div>
      {d.texto && <blockquote>“{d.texto}”</blockquote>}
      <div className="dep__pe">
        <span className="dep__produto">Comprou: {d.produto}</span>
        {d.economia ? (
          <span className="dep__eco">
            <small>economizou</small>
            {brl(d.economia)}
          </span>
        ) : null}
      </div>
    </figure>
  );
}

/** Esteira de depoimentos dos membros da ACHOU (a mesma da home). */
export function Depoimentos({ titulo }: { titulo: React.ReactNode }) {
  return (
    <section className="deps" aria-labelledby="deps-titulo">
      <div className="deps__head">
        <h2 id="deps-titulo" className="mega">
          {titulo}
        </h2>
      </div>
      <div className="deps__row">
        <div className="deps__track">
          {[0, 1].map((c) => (
            <div key={c} className="deps__set" aria-hidden={c === 1 ? true : undefined}>
              {DEPOIMENTOS.map((d) => (
                <CardDepoimento key={d.nome} d={d} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

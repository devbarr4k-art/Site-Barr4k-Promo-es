import { Fragment } from "react";

// Título das landings com uma parte "selecionada" na cor do nicho.
// Dá pra escolher na mão: *texto entre asteriscos* fica colorido e "|" quebra a linha
// (ex.: "*Dê um upgrade*|no setup,|não nos gastos!"). Sem marcação, escolhe sozinho:
// o que vem depois do ponto/vírgula do meio (até 3 palavras), senão as 2 últimas palavras.

/** Frase sem a marcação, pra usar como texto comum (cards, descrição). */
export const fraseLimpa = (frase: string) => frase.replace(/\*/g, "").replace(/\s*\|\s*/g, " ").replace(/\s+/g, " ").trim();

function Marcado({ frase }: { frase: string }) {
  const linhas = frase.split("|").map((l) => l.trim());
  return (
    <>
      {linhas.map((linha, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {linha.split(/(\*[^*]+\*)/).map((parte, k) =>
            parte.startsWith("*") && parte.endsWith("*") && parte.length > 2 ? (
              <span key={k} className="land__hl">
                {parte.slice(1, -1)}
              </span>
            ) : (
              <Fragment key={k}>{parte}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}

export function TituloCor({ frase }: { frase: string }) {
  if (/[*|]/.test(frase)) return <Marcado frase={frase} />;
  const p = frase.split(" ");
  const m = frase.match(/^(.+?[,.])\s+(.+)$/);
  const depois = m && m[1].split(" ").length >= 2 ? m[2].split(" ").length : 0;
  let n = depois >= 2 && depois <= 3 ? depois : p.length >= 3 && p[p.length - 2].length <= 2 ? 3 : 2;
  n = Math.min(n, p.length - 1);
  if (n <= 0) return <span className="land__hl">{frase}</span>;
  return (
    <>
      {p.slice(0, -n).join(" ")}
      {/* frase cortada no ponto/vírgula: a parte colorida começa na linha de baixo, inteira */}
      {n === depois ? <br /> : " "}
      <span className="land__hl">{p.slice(-n).join(" ")}</span>
    </>
  );
}

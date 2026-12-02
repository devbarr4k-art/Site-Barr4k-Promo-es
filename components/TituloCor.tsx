// Título em duas partes: a segunda vai na cor do nicho (como o "NO SEU LUGAR" do /grupos).
// Corta na vírgula/ponto do meio; sem isso, pinta a metade final das palavras.
export function TituloCor({ frase }: { frase: string }) {
  const p = frase.split(" ");
  // depois da vírgula/ponto do meio (até 3 palavras); senão as 2 últimas (3 se a penúltima for "o", "de"...)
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

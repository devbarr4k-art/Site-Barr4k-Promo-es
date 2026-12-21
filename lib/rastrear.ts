// Lado do navegador: manda eventos do funil sem travar nada (sendBeacon).
const CHAVE = "achou_v";

export function visitante() {
  try {
    let v = localStorage.getItem(CHAVE);
    if (!v) {
      v = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(CHAVE, v);
    }
    return v;
  } catch {
    return null;
  }
}

export function rastrear(t: "visita" | "clique" | "grupo", extra: { c?: string; o?: string; u?: string | null; r?: string } = {}) {
  try {
    const corpo = JSON.stringify({ t, v: visitante(), ...extra });
    const blob = new Blob([corpo], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/evento", blob)) fetch("/api/evento", { method: "POST", body: corpo, headers: { "content-type": "application/json" }, keepalive: true });
  } catch {}
}

// De onde a pessoa chegou no site (utm_source ou o site de origem), guardado no navegador dela.
// Vale a última chegada que veio de algum lugar (Instagram, parceiro…); entrada direta não apaga.
// Vai junto no cadastro, pro painel de Leads mostrar de onde o lead veio.
const CHAVE_FONTE = "achou_fonte";

export function guardarFonte(u: string | null, r: string) {
  try {
    const externo = !!u || (!!r && !/^https?:\/\/([\w-]+\.)*achou\.io\b/i.test(r) && !r.startsWith(location.origin));
    if (externo || !localStorage.getItem(CHAVE_FONTE)) {
      localStorage.setItem(CHAVE_FONTE, JSON.stringify({ u: u?.slice(0, 40) ?? null, r: externo ? r.slice(0, 200) : "" }));
    }
  } catch {}
}

export function lerFonte(): { u: string | null; r: string } | null {
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE_FONTE) ?? "null");
    return o && typeof o === "object" ? { u: typeof o.u === "string" ? o.u : null, r: typeof o.r === "string" ? o.r : "" } : null;
  } catch {
    return null;
  }
}

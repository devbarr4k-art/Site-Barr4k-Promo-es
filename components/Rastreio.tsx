"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { guardarFonte, rastrear } from "@/lib/rastrear";

// Conta a visita (uma por aba aberta) com a origem: utm_source ou o site de onde veio.
// Fica no layout: vale pra qualquer página do site (home, landings dos grupos, Premiações…),
// porque tem gente que entra direto numa landing. O painel (/admin) não conta.
export function Rastreio() {
  const caminho = usePathname();
  useEffect(() => {
    if (!caminho || caminho.startsWith("/admin")) return;
    {
      const q = new URLSearchParams(location.search);
      guardarFonte(q.get("utm_source") ?? q.get("ref"), document.referrer);
    }
    try {
      if (sessionStorage.getItem("achou_visita")) return;
      sessionStorage.setItem("achou_visita", "1");
    } catch {}
    const q = new URLSearchParams(location.search);
    rastrear("visita", { u: q.get("utm_source") ?? q.get("ref"), r: document.referrer });
  }, [caminho]);
  return null;
}

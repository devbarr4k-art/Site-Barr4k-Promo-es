import { filtroTemNicho, nichosDe } from "@/lib/automacao/nicho";
import { lerEnsino } from "@/lib/automacao/ensino";
import { lerInicioPromos } from "@/lib/promocoes";
import type { Metadata } from "next";
import Link from "next/link";
import { isLoggedIn } from "@/lib/auth";
import { db, dbPronto, lerConfig } from "@/lib/automacao/db";
import { whatsLigado } from "@/lib/automacao/whatsapp";
import { Logo } from "@/components/Logo";
import { NICHOS } from "@/lib/config";
import LoginForm from "../LoginForm";
import Sair from "../Sair";
import { ABAS, Painel, POR_PAGINA, STATUS, type Canal, type Oferta } from "./Painel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Automação · ACHOU", robots: { index: false, follow: false } };

type SP = { aba?: string; s?: string; p?: string; n?: string; q?: string; ok?: string; erro?: string };

export default async function Automacao({ searchParams }: { searchParams: Promise<SP> }) {
  if (!(await isLoggedIn())) return <LoginForm />;
  const sp = await searchParams;
  // "canais" era a aba antiga (Telegram e WhatsApp juntos)
  const aba = sp.aba === "canais" ? "telegram" : ABAS.some((a) => a === sp.aba) ? sp.aba! : "fila";

  const topo = (
    <header className="adm__top">
      <Logo size={24} />
      <nav className="auto__nav" aria-label="Painel">
        <Link href="/admin">Leads</Link>
        <Link href="/admin/parceiros">Parceiros</Link>
        <Link href="/admin/cookies">Cookies</Link>
        <Link href="/admin/automacao" aria-current="page">
          Automação
        </Link>
        <Link href="/admin/landings">Landing Pages</Link>
        <Link href="/admin/ranking">Sorteio</Link>
      </nav>
      <div className="adm__actions">
        <Sair />
      </div>
    </header>
  );

  if (!dbPronto()) {
    return (
      <main className="adm">
        {topo}
        <p className="adm__aviso">
          Falta ligar o banco: coloque <b>SUPABASE_URL</b> e <b>SUPABASE_SERVICE_ROLE_KEY</b> nas variáveis do projeto na Vercel e rode{" "}
          <b>supabase/automacao.sql</b> no Supabase.
        </p>
      </main>
    );
  }

  // tudo numa rodada só (config, canais, contagens e a página da fila)
  const sFila = STATUS.some(([x]) => x === sp.s) ? sp.s! : "pendente";
  const pFila = Math.max(1, Number(sp.p) || 1);
  // grupo: "" = todos, id do nicho, ou "sem" (ofertas que o robô não encaixou)
  const nFila = sp.n === "sem" || NICHOS.some((x) => x.id === sp.n) ? sp.n! : "";
  // busca no texto da oferta (só letras, números, espaço, ponto e hífen: nada de curinga do Postgres)
  const qFila = (sp.q ?? "").replace(/[^\p{L}\p{N} .-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filtrar = (q: any) => {
    let r = nFila === "sem" ? q.is("nicho", null) : nFila ? q.or(filtroTemNicho(nFila)) : q;
    if (qFila) r = r.ilike("texto_original", `%${qFila}%`);
    return r;
  };
  let cfg, canais, contagens, ofertas, fila;
  try {
    const r = await Promise.all([
      lerConfig(),
      db().from("auto_grupos").select("*").order("criado_em"),
      filtrar(db().from("auto_ofertas").select("*").eq("status", sFila))
        .order(sFila === "enviada" ? "enviado_em" : "criado_em", { ascending: sFila === "aprovada" })
        .range((pFila - 1) * POR_PAGINA, pFila * POR_PAGINA - 1),
      // o que está esperando ou na fila, por nicho (contadores do filtro de grupo)
      db().from("auto_ofertas").select("nicho").in("status", ["pendente", "aprovada"]).limit(5000),
      ...STATUS.map(([s]) => filtrar(db().from("auto_ofertas").select("id", { count: "exact", head: true }).eq("status", s))),
    ]);
    [cfg, { data: canais }, { data: ofertas }, { data: fila }, ...contagens] = r;
    const erro = [r[1], r[2], r[3]].find((x) => x && "error" in x && x.error)?.error;
    if (erro) throw new Error(erro.message);
  } catch (e) {
    const msg = (e as Error).message;
    return (
      <main className="adm">
        {topo}
        <p className="adm__aviso">
          {msg}. Rode o arquivo <b>{/nicho/.test(msg) ? "supabase/nichos.sql" : "supabase/automacao.sql"}</b> no SQL Editor do Supabase.
        </p>
      </main>
    );
  }
  const total = Object.fromEntries(STATUS.map(([s], i) => [s, (contagens[i] as { count: number | null }).count ?? 0]));
  const naFila: Record<string, number> = {};
  for (const o of (fila ?? []) as { nicho: string | null }[]) {
    const ids = nichosDe(o.nicho);
    for (const k of ids.length ? ids : ["sem"]) naFila[k] = (naFila[k] ?? 0) + 1;
  }

  return (
    <Painel
      topo={topo}
      msg={{ ok: sp.ok, erro: sp.erro }}
      cfg={cfg}
      canais={(canais ?? []) as Canal[]}
      ofertas={(ofertas ?? []) as Oferta[]}
      total={total}
      naFila={naFila}
      filtro={{ aba, s: sFila, p: pFila, n: nFila, q: qFila }}
      whats={whatsLigado()}
      ensino={await lerEnsino()}
      promosDesde={await lerInicioPromos()}
    />
  );
}

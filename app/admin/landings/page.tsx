import type { Metadata } from "next";
import Link from "next/link";
import { isLoggedIn } from "@/lib/auth";
import { dbPronto } from "@/lib/automacao/db";
import { lerConfigLandings } from "@/lib/landings";
import { NICHOS_LANDING } from "@/lib/config";
import { Logo } from "@/components/Logo";
import LoginForm from "../LoginForm";
import Sair from "../Sair";
import { Editor } from "./Editor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Landing Pages · ACHOU", robots: { index: false, follow: false } };

export default async function LandingsAdmin({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  if (!(await isLoggedIn())) return <LoginForm />;
  const sp = await searchParams;
  const cfg = dbPronto() ? await lerConfigLandings() : null;
  const inicial = NICHOS_LANDING.some((x) => x.id === sp.n) ? sp.n! : (cfg?.ordem?.find((id) => NICHOS_LANDING.some((x) => x.id === id)) ?? NICHOS_LANDING[0].id);

  return (
    <main className="adm adm--larga">
      <header className="adm__top">
        <Logo size={24} />
        <nav className="auto__nav" aria-label="Painel">
          <Link href="/admin">Leads</Link>
        <Link href="/admin/parceiros">Parceiros</Link>
        <Link href="/admin/cookies">Cookies</Link>
          <Link href="/admin/automacao">Automação</Link>
          <Link href="/admin/landings" aria-current="page">
            Landing Pages
          </Link>
          <Link href="/admin/ranking">Sorteio</Link>
        </nav>
        <div className="adm__actions">
          <Sair />
        </div>
      </header>

      {!cfg ? (
        <p className="adm__aviso">
          Falta ligar o banco: coloque <b>SUPABASE_URL</b> e <b>SUPABASE_SERVICE_ROLE_KEY</b> nas variáveis do projeto na Vercel.
        </p>
      ) : (
        <Editor inicial={inicial} cfg={cfg} />
      )}
    </main>
  );
}

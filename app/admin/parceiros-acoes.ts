"use server";

import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { db, dbPronto } from "@/lib/automacao/db";
import { SLUG, slugDe } from "@/lib/parceiros";

// Painel › Leads: criar e excluir links de parceiro (achou.io/r/slug).

/** Volta pro painel mantendo período/filtro e com um aviso (pm = ok, pe = erro). */
function voltar(f: FormData, msg: string, erro = false, parc?: string) {
  const u = new URLSearchParams(String(f.get("volta") ?? ""));
  u.delete("pm");
  u.delete("pe");
  if (parc !== undefined) {
    if (parc) u.set("parc", parc);
    else u.delete("parc");
  }
  u.set(erro ? "pe" : "pm", msg);
  redirect(`/admin/parceiros?${u.toString()}`);
}

export async function criarParceiro(f: FormData) {
  if (!(await isLoggedIn())) redirect("/admin/parceiros");
  if (!dbPronto()) voltar(f, "Banco não conectado.", true);
  const nome = String(f.get("nome") ?? "")
    .trim()
    .slice(0, 40);
  const slug = slugDe(String(f.get("slug") ?? "").trim() || nome);
  if (!nome) voltar(f, "Diz o nome do parceiro.", true);
  if (!SLUG.test(slug))
    voltar(
      f,
      "O final do link precisa ter de 2 a 30 letras ou números (sem acento nem espaço).",
      true,
    );
  const { error } = await db().from("parceiros").insert({ slug, nome });
  if (error) {
    if (error.code === "23505")
      voltar(
        f,
        `Já existe um link achou.io/r/${slug}. Escolha outro final.`,
        true,
      );
    voltar(
      f,
      /parceiros|schema cache|relation/i.test(error.message)
        ? "Falta rodar o supabase/parceiros.sql no Supabase."
        : `Não salvou: ${error.message}`,
      true,
    );
  }
  voltar(f, `Link criado: achou.io/r/${slug}`);
}

export async function excluirParceiro(f: FormData) {
  if (!(await isLoggedIn())) redirect("/admin/parceiros");
  const slug = String(f.get("slug") ?? "");
  if (!SLUG.test(slug)) voltar(f, "Link inválido.", true);
  // os eventos antigos continuam com o parceiro gravado; só o link para de funcionar
  const { error } = await db().from("parceiros").delete().eq("slug", slug);
  if (error) voltar(f, `Não excluiu: ${error.message}`, true);
  voltar(f, `Link achou.io/r/${slug} excluído.`, false, "");
}

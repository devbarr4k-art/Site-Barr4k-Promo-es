"use server";

import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import { resumoClarity } from "@/lib/clarity";

/** Botão "Atualizar agora" da aba Cookies (usa 4 dos 10 pedidos diários do Clarity). */
export async function atualizarClarity() {
  if (!(await isLoggedIn())) redirect("/admin/cookies");
  const { resumo, aviso } = await resumoClarity(true);
  const msg = aviso ?? resumo?.erro ?? "Números atualizados agora.";
  redirect(`/admin/cookies?${new URLSearchParams({ [aviso || resumo?.erro ? "e" : "m"]: msg }).toString()}`);
}

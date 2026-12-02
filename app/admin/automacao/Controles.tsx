"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

/** Select que envia o formulário assim que muda (sem botão "Salvar"/"Mover"). */
export function SelectAuto({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { pending } = useFormStatus();
  return (
    <select
      {...props}
      data-autosave=""
      disabled={pending || props.disabled}
      aria-busy={pending}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      {children}
    </select>
  );
}

/** Menu suspenso (⋯ ou "Ações"): fecha ao clicar fora, com Esc ou depois de escolher um item. */
export function Menu({ rotulo, children, className = "", alinhar = "dir" }: { rotulo: React.ReactNode; children: React.ReactNode; className?: string; alinhar?: "dir" | "esq" }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const fora = (e: Event) => {
      const d = ref.current;
      if (d?.open && !d.contains(e.target as Node)) d.open = false;
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) ref.current.open = false;
    };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <details ref={ref} className={`amenu amenu--${alinhar} ${className}`}>
      <summary>{rotulo}</summary>
      <div className="amenu__lista" role="menu">
        {children}
      </div>
    </details>
  );
}

/** Interruptor liga/desliga (envia o formulário em volta). */
export function Interruptor({ ligado, rotulo, dica }: { ligado: boolean; rotulo: string; dica: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={`sw ${ligado ? "is-on" : ""}`} role="switch" aria-checked={ligado} disabled={pending} title={dica}>
      <i aria-hidden="true" />
      <span>
        <b>{rotulo}</b>
        <small>{pending ? "salvando…" : ligado ? "ligado" : "desligado"}</small>
      </span>
    </button>
  );
}

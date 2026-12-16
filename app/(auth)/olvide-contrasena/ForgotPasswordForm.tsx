"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { requestPasswordReset, type ForgotPasswordState } from "./actions";

const initialState: ForgotPasswordState = { status: "idle" };

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(requestPasswordReset, initialState);

  if (state.status === "sent") {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          Si <strong>{state.email}</strong> tiene una cuenta, te llegará un correo con un
          enlace para crear una nueva contraseña. Revisa también la carpeta de spam.
        </p>
        <Link href="/login" className="text-center text-sm font-medium text-zinc-600 hover:text-zinc-900">
          Volver a ingresar
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* Aviso si llegaron aquí desde un enlace vencido. Lee la URL, por eso va en Suspense. */}
      <Suspense fallback={null}>
        <ExpiredLinkNotice />
      </Suspense>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className="h-11 rounded-lg border border-zinc-300 px-3 outline-none focus:border-zinc-900"
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="h-11 rounded-lg bg-zinc-900 font-medium text-white disabled:opacity-60"
      >
        {isPending ? "Enviando…" : "Enviar enlace"}
      </button>

      <Link href="/login" className="text-center text-sm font-medium text-zinc-600 hover:text-zinc-900">
        Volver a ingresar
      </Link>
    </form>
  );
}

function ExpiredLinkNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("error") !== "enlace") return null;
  return (
    <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
      El enlace no es válido o ya venció. Pide uno nuevo.
    </p>
  );
}

"use client";

import { useActionState } from "react";
import Link from "next/link";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";
import { resetPassword, type ResetPasswordState } from "./actions";

const initialState: ResetPasswordState = { status: "idle" };

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPassword, initialState);
  const errors = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          ¡Listo! Tu contraseña se actualizó.
        </p>
        <Link
          href="/panel"
          className="flex h-11 items-center justify-center rounded-lg bg-zinc-900 font-medium text-white"
        >
          Ir a mi panel
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <PasswordInput
        id="password"
        label="Nueva contraseña"
        autoComplete="new-password"
        required
        minLength={PASSWORD_MIN_LENGTH}
        error={errors.password}
        hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres.`}
      />
      <PasswordInput
        id="confirmPassword"
        label="Repite la nueva contraseña"
        autoComplete="new-password"
        required
        error={errors.confirmPassword}
      />

      {state.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="h-11 rounded-lg bg-zinc-900 font-medium text-white disabled:opacity-60"
      >
        {isPending ? "Guardando…" : "Guardar contraseña"}
      </button>
    </form>
  );
}

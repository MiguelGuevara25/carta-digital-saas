"use client";

import { useActionState, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";
import { changePassword, type ChangePasswordState } from "./actions";

const initialState: ChangePasswordState = { status: "idle" };

export function ChangePasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    async (prevState: ChangePasswordState, formData: FormData) => {
      const result = await changePassword(prevState, formData);
      if (result.status === "success") {
        toast.success(result.message ?? "Contraseña actualizada.");
        formRef.current?.reset();
      } else if (result.message) {
        toast.error(result.message);
      }
      return result;
    },
    initialState,
  );

  const errors = state.fieldErrors ?? {};

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-5 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs"
    >
      <div>
        <h2 className="font-semibold">Cambiar contraseña</h2>
        <p className="text-sm text-zinc-600">
          Al cambiarla se cerrará tu sesión en los demás dispositivos.
        </p>
      </div>

      <PasswordInput
        id="currentPassword"
        label="Contraseña actual"
        autoComplete="current-password"
        required
        error={errors.currentPassword}
      />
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

      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando…" : "Cambiar contraseña"}
        </Button>
      </div>
    </form>
  );
}

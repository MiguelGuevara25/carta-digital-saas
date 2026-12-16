"use server";

import { createClient } from "@/lib/supabase/server";
import {
  newPasswordSchema,
  passwordFieldErrors,
  type PasswordField,
} from "@/lib/validation/auth";

export type ResetPasswordState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<PasswordField, string>>;
};

// Guarda la nueva contraseña. El usuario ya tiene sesión: la creó /auth/confirm con el enlace del correo.
export async function resetPassword(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: passwordFieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    return {
      status: "error",
      message: "Tu enlace venció. Vuelve a pedir el correo de recuperación.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: translateAuthError(error.code) };

  // Cierra las sesiones abiertas en otros dispositivos (por si alguien más tenía acceso).
  await supabase.auth.signOut({ scope: "others" });

  return { status: "success" };
}

function translateAuthError(code: string | undefined) {
  switch (code) {
    case "same_password":
      return "La nueva contraseña debe ser distinta de la anterior.";
    case "weak_password":
      return "La contraseña es muy débil. Usa una más larga o combina letras y números.";
    default:
      return "No se pudo guardar la contraseña. Intenta de nuevo.";
  }
}

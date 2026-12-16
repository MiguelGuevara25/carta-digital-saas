"use server";

import { createClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { siteUrl } from "@/lib/site";

export type ForgotPasswordState = {
  status: "idle" | "sent" | "error";
  error?: string;
  email?: string;
};

// Envía el correo de recuperación de Supabase.
export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return {
      status: "error",
      error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
      email: String(formData.get("email") ?? ""),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    // Solo se usa si la plantilla de correo usa {{ .ConfirmationURL }}.
    // Con la plantilla recomendada (token_hash) el enlace se arma en la propia plantilla.
    redirectTo: `${siteUrl()}/auth/confirm?next=/restablecer-contrasena`,
  });

  // Por seguridad NO decimos si el correo existe o no (evita que alguien
  // averigüe qué correos tienen cuenta). Solo avisamos si hubo límite de envíos.
  if (error?.status === 429) {
    return {
      status: "error",
      error: "Se enviaron demasiados correos. Espera unos minutos e inténtalo de nuevo.",
      email: parsed.data.email,
    };
  }
  if (error) console.error("resetPasswordForEmail:", error.message);

  return { status: "sent", email: parsed.data.email };
}

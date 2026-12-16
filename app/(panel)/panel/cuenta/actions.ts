"use server";

import { createClient } from "@/lib/supabase/server";
import {
  changePasswordSchema,
  passwordFieldErrors,
  type PasswordField,
} from "@/lib/validation/auth";

export type ChangePasswordState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<PasswordField, string>>;
};

// Cambia la contraseña del dueño desde el panel. Pide la actual para confirmar que es él.
export async function changePassword(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors: passwordFieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email;
  if (typeof email !== "string") {
    return { status: "error", message: "Tu sesión venció. Vuelve a ingresar." };
  }

  // Verificamos la contraseña actual intentando ingresar con ella.
  // Si es correcta, solo renueva la sesión del mismo usuario.
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.currentPassword,
  });
  if (signInError) {
    return {
      status: "error",
      message: "La contraseña actual no es correcta.",
      fieldErrors: { currentPassword: "La contraseña actual no es correcta." },
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    const message =
      error.code === "weak_password"
        ? "La contraseña es muy débil. Usa una más larga o combina letras y números."
        : error.code === "same_password"
          ? "La nueva contraseña debe ser distinta de la actual."
          : "No se pudo cambiar la contraseña. Intenta de nuevo.";
    return { status: "error", message };
  }

  // Cierra la sesión en los demás dispositivos; en este sigue dentro.
  await supabase.auth.signOut({ scope: "others" });

  return { status: "success", message: "Contraseña actualizada." };
}

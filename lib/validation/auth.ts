import { z } from "zod";

// Esquemas de autenticación. Viven aparte para poder reutilizarlos
// en el servidor (acciones) y, si algún día hace falta, en el cliente.

const emailField = z
  .string({ error: "Ingresa tu correo." })
  .trim()
  .min(1, "Ingresa tu correo.")
  .pipe(z.email("Ingresa un correo válido."));

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string({ error: "Ingresa tu contraseña." })
    .min(1, "Ingresa tu contraseña."),
});

export type LoginInput = z.infer<typeof loginSchema>;

// "¿Olvidaste tu contraseña?": solo el correo.
export const forgotPasswordSchema = z.object({ email: emailField });

// Reglas de una contraseña nueva. Supabase exige mínimo 6 por defecto;
// pedimos 8 para que sea un poco más segura.
export const PASSWORD_MIN_LENGTH = 8;
const newPasswordField = z
  .string({ error: "Ingresa la nueva contraseña." })
  .min(
    PASSWORD_MIN_LENGTH,
    `Debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
  )
  .max(72, "Debe tener como máximo 72 caracteres.");

// Nueva contraseña + confirmación (recuperación por correo).
export const newPasswordSchema = z
  .object({
    password: newPasswordField,
    confirmPassword: z.string({ error: "Repite la nueva contraseña." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

// Cambio desde el panel: además pide la contraseña actual.
export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Ingresa tu contraseña actual." })
      .min(1, "Ingresa tu contraseña actual."),
    password: newPasswordField,
    confirmPassword: z.string({ error: "Repite la nueva contraseña." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.password !== data.currentPassword, {
    message: "La nueva contraseña debe ser distinta de la actual.",
    path: ["password"],
  });

export type PasswordField = "currentPassword" | "password" | "confirmPassword";

// Primer mensaje de error por campo, para mostrarlo debajo de cada input.
export function passwordFieldErrors(error: z.ZodError) {
  const errors = z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
  const result: Partial<Record<PasswordField, string>> = {};
  for (const [field, messages] of Object.entries(errors)) {
    if (messages?.[0]) result[field as PasswordField] = messages[0];
  }
  return result;
}

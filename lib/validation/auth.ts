import { z } from "zod";

// Esquema del login. Vive aparte para poder reutilizarlo
// en el servidor (acción) y, si algún día hace falta, en el cliente.
export const loginSchema = z.object({
  email: z
    .string({ error: "Ingresa tu correo." })
    .trim()
    .min(1, "Ingresa tu correo.")
    .pipe(z.email("Ingresa un correo válido.")),
  password: z
    .string({ error: "Ingresa tu contraseña." })
    .min(1, "Ingresa tu contraseña."),
});

export type LoginInput = z.infer<typeof loginSchema>;

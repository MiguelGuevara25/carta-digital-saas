import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre es muy corto.")
    .max(40, "Máximo 40 caracteres."),
});

export type CategoryInput = z.infer<typeof categorySchema>;

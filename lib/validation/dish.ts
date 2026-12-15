import { z } from "zod";

// Etiquetas que el dueño puede elegir (deben coincidir con las de components/menu/DishCard.tsx)
export const DISH_TAGS = ["recomendado", "picante", "nuevo", "vegetariano", "tradicional"] as const;

export const dishSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "El nombre es muy corto.")
    .max(80, "Máximo 80 caracteres."),
  description: z
    .string()
    .trim()
    .max(300, "Máximo 300 caracteres.")
    .transform((v) => v || null), // vacío → null en la base de datos
  // Acepta "25", "25.5", "25.50" y también "25,50" (coma, como se escribe en Perú)
  price: z
    .string()
    .trim()
    .transform((v) => v.replace(",", "."))
    .pipe(z.string().regex(/^\d{1,5}(\.\d{1,2})?$/, "Escribe un precio válido, por ejemplo 25 o 25.50."))
    .transform(Number),
  category_id: z.uuid("Elige una categoría."),
  tags: z.array(z.enum(DISH_TAGS)),
  is_visible: z.boolean(),
});

export type DishInput = z.infer<typeof dishSchema>;
export type DishField = keyof DishInput;

// Lee el FormData del formulario y lo convierte en un objeto para validar
export function dishFromFormData(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    price: String(formData.get("price") ?? ""),
    category_id: String(formData.get("category_id") ?? ""),
    tags: formData.getAll("tags").map(String),
    is_visible: formData.get("is_visible") === "on",
  };
}

import type { Locale } from "@/lib/i18n";

// ÚNICA lista de etiquetas de platos. Para sumar una nueva, agrega una línea aquí:
// - key: lo que se guarda en la base (dishes.tags). No lo cambies una vez usado.
// - tone: "highlight" = color de acento (llama la atención), "brand" = color principal (informativa).
// - label: texto por idioma (TypeScript exige un texto para cada idioma de lib/i18n).
// El orden de esta lista es el orden en que aparecen en el panel.
export const DISH_TAG_LIST = [
  // Destacan el plato
  { key: "recomendado", tone: "highlight", label: { es: "Recomendado", en: "Recommended" } },
  { key: "picante", tone: "highlight", label: { es: "Picante", en: "Spicy" } },
  { key: "nuevo", tone: "highlight", label: { es: "Nuevo", en: "New" } },
  { key: "tradicional", tone: "brand", label: { es: "Tradicional", en: "Traditional" } },
  // Dieta (útiles sobre todo en cafeterías)
  { key: "vegetariano", tone: "brand", label: { es: "Vegetariano", en: "Vegetarian" } },
  { key: "vegano", tone: "brand", label: { es: "Vegano", en: "Vegan" } },
  { key: "sin-gluten", tone: "brand", label: { es: "Sin gluten", en: "Gluten-free" } },
  { key: "sin-azucar", tone: "brand", label: { es: "Sin azúcar", en: "Sugar-free" } },
  { key: "proteico", tone: "brand", label: { es: "Proteico", en: "High protein" } },
  { key: "keto", tone: "brand", label: { es: "Keto", en: "Keto" } },
] as const satisfies readonly {
  key: string;
  tone: "highlight" | "brand";
  label: Record<Locale, string>;
}[];

export type DishTag = (typeof DISH_TAG_LIST)[number]["key"];
export type TagTone = "highlight" | "brand";

// Solo las claves, para validar el formulario (z.enum)
export const DISH_TAGS = DISH_TAG_LIST.map((t) => t.key) as [DishTag, ...DishTag[]];

const BY_KEY = new Map<string, (typeof DISH_TAG_LIST)[number]>(
  DISH_TAG_LIST.map((t) => [t.key, t]),
);

// Texto y estilo de una etiqueta. Una etiqueta que ya no está en la lista
// (p. ej. cargada por SQL) se muestra igual, con la primera letra en mayúscula.
export function tagInfo(tag: string, locale: Locale): { label: string; tone: TagTone } {
  const known = BY_KEY.get(tag);
  if (known) return { label: known.label[locale], tone: known.tone };
  return { label: tag.charAt(0).toUpperCase() + tag.slice(1), tone: "brand" };
}

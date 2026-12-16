import { cacheLife, cacheTag } from "next/cache";
import { supabasePublic } from "@/lib/supabase/public";

// Trae el restaurante con sus categorías y platos, ya ordenados.
// Trae TODOS los idiomas (columna `translations`): una sola caché sirve para /demo y /demo/en.
// RLS ya filtra lo que no es público (restaurantes inactivos, categorías y platos ocultos).
export async function getMenuBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`menu:${slug}`); // Para refrescar esta carta cuando el dueño edite algo

  // 1. El restaurante (solo las columnas que necesita la carta pública)
  const { data: restaurant, error } = await supabasePublic
    .from("restaurants")
    .select(
      "id, slug, name, tagline, logo_url, cover_url, theme, whatsapp, phone, address, maps_url, instagram, facebook, tiktok, hours, currency, timezone, languages, translations"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!restaurant) return null;

  // 2. Sus categorías, cada una con sus platos adentro
  const { data: categories, error: catError } = await supabasePublic
    .from("categories")
    .select(
      "id, name, translations, dishes(id, name, description, price, image_url, tags, is_available, position, translations)"
    )
    .eq("restaurant_id", restaurant.id)
    .order("position")
    .order("position", { referencedTable: "dishes" });

  if (catError) throw new Error(catError.message);

  return { restaurant, categories };
}

// Lista de slugs activos, para pre-generar las cartas al hacer build.
export async function getActiveSlugs() {
  "use cache";
  cacheLife("hours");

  const { data, error } = await supabasePublic.from("restaurants").select("slug");
  if (error) throw new Error(error.message);
  return data.map((r) => r.slug);
}

// Tipo de la carta completa, deducido de la función (no se escribe a mano).
export type Menu = NonNullable<Awaited<ReturnType<typeof getMenuBySlug>>>;

import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_LOCALE, menuLocales, type Locale } from "@/lib/i18n";

// Datos básicos del panel: quién inició sesión y cuál es su restaurante.
// `cache` hace que, aunque el layout y la página la llamen, en cada visita se ejecute UNA sola vez.
export const getPanelContext = cache(async () => {
  const supabase = await createClient();

  // ¿Quién es? (verifica el token; si no hay sesión, al login)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  // Su restaurante. RLS ya impide ver restaurantes ajenos;
  // el filtro por owner_id es para traer el suyo y no otros activos públicos.
  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, slug, name, is_active, currency, languages, timezone")
    .eq("owner_id", claims.sub)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return {
    supabase,
    email: typeof claims.email === "string" ? claims.email : null,
    restaurant, // null si la cuenta aún no tiene restaurante asignado
  };
});

// Idiomas extra que el dueño activó (sin el español), en orden. Ej: ["en"]
export function extraLocales(restaurant: { languages: string[] }): Locale[] {
  return menuLocales(restaurant.languages).filter((l) => l !== DEFAULT_LOCALE);
}

// Para acciones y páginas que SÍ necesitan un restaurante.
// Si la cuenta no tiene uno, no tiene sentido seguir: lanza un error.
export async function requireRestaurant() {
  const { supabase, restaurant } = await getPanelContext();
  if (!restaurant)
    throw new Error("Tu cuenta no tiene un restaurante asignado.");
  return { supabase, restaurant };
}

// Un plato del dueño, para el formulario de edición (null si no existe o no es suyo).
export async function getOwnerDish(dishId: string) {
  const { supabase, restaurant } = await getPanelContext();
  if (!restaurant) return null;

  const { data, error } = await supabase
    .from("dishes")
    .select("id, name, description, price, category_id, tags, is_visible, image_url, translations")
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();

  // Un id con formato inválido también cae aquí: lo tratamos como "no existe"
  if (error) return null;
  return data;
}

// Las categorías del dueño, para el <select> del formulario.
export async function getOwnerCategories() {
  const { supabase, restaurant } = await getPanelContext();
  if (!restaurant) return [];

  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .eq("restaurant_id", restaurant.id)
    .order("position");

  if (error) throw new Error(error.message);
  return data;
}

// Datos editables del restaurante, para la página "Mi restaurante".
export async function getOwnerRestaurantDetails() {
  const { supabase, restaurant } = await requireRestaurant();

  const { data, error } = await supabase
    .from("restaurants")
    .select("name, tagline, logo_url, cover_url, whatsapp, phone, address, maps_url, instagram, facebook, tiktok, hours, theme, languages, translations")
    .eq("id", restaurant.id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

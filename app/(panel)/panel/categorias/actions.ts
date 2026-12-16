"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { extraLocales, requireRestaurant } from "@/lib/data/panel";
import {
  mergeTranslations,
  translationsFromFormData,
} from "@/lib/validation/translations";
import { categorySchema } from "@/lib/validation/category";

// Para acciones simples (switch, borrar): ok o error
export type ActionResult = { ok: true } | { ok: false; error: string };

const visibilitySchema = z.object({
  categoryId: z.uuid(),
  isVisible: z.boolean(),
});

export type CategoryFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: { name?: string };
};

export async function setCategoryVisibility(input: {
  categoryId: string;
  isVisible: boolean;
}): Promise<ActionResult> {
  // 1. Nunca confíes en lo que llega del navegador
  const parsed = visibilitySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Datos inválidos." };

  // 2. ¿Quién es y cuál es su restaurante?
  const { supabase, restaurant } = await requireRestaurant();

  // 3. Actualizar. RLS ya impide tocar categorías ajenas; el filtro por restaurant_id
  //    es una segunda capa y permite saber si realmente se actualizó algo.
  const { data, error } = await supabase
    .from("categories")
    .update({ is_visible: parsed.data.isVisible })
    .eq("id", parsed.data.categoryId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error)
    return { ok: false, error: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0)
    return { ok: false, error: "No encontramos esa categoría." };

  // 4. Borra la caché de la carta pública de este restaurante:
  //    la próxima visita a /demo-selva ya mostrará el cambio.
  updateTag(`menu:${restaurant.slug}`);

  return { ok: true };
}

export async function createCategory(
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  // 1 y 2. Leer y validar el nombre
  const parsed = categorySchema.safeParse({
    name: String(formData.get("name") ?? ""),
  });

  if (!parsed.success) {
    // Tomamos el primer mensaje de error del campo "name"
    const nameError = z.flattenError(parsed.error).fieldErrors.name?.[0];
    return {
      status: "error",
      message: "Revisa el nombre.",
      fieldErrors: { name: nameError },
    };
  }

  // 3. ¿Quién es y cuál es su restaurante?
  const { supabase, restaurant } = await requireRestaurant();

  // 4. La categoría nueva va al final
  const { data: last } = await supabase
    .from("categories")
    .select("position")
    .eq("restaurant_id", restaurant.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  // 5. Insertar
  const { error } = await supabase.from("categories").insert({
    name: parsed.data.name,
    restaurant_id: restaurant.id,
    position: (last?.position ?? 0) + 1,
  });

  if (error) {
    return {
      status: "error",
      message: "No se pudo crear la categoría. Intenta de nuevo.",
    };
  }

  // 6. Refrescar la carta pública
  updateTag(`menu:${restaurant.slug}`);

  // 7. Éxito
  return { status: "success", message: "Categoría creada." };
}

// ---------- Renombrar una categoría ----------

export async function renameCategory(
  categoryId: string,
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  if (!z.uuid().safeParse(categoryId).success) {
    return { status: "error", message: "Categoría inválida." };
  }

  // Mismo esquema que al crear: el usuario solo escribe el nombre
  const parsed = categorySchema.safeParse({
    name: String(formData.get("name") ?? ""),
  });
  if (!parsed.success) {
    const nameError = z.flattenError(parsed.error).fieldErrors.name?.[0];
    return { status: "error", message: "Revisa el nombre.", fieldErrors: { name: nameError } };
  }

  const { supabase, restaurant } = await requireRestaurant();

  // Traducción del nombre (inglés, etc.), junto con lo ya guardado
  const translations = translationsFromFormData(formData, extraLocales(restaurant), {
    name: 40,
  });
  if (!translations.ok) return { status: "error", message: translations.error };

  const { data: current } = await supabase
    .from("categories")
    .select("translations")
    .eq("id", categoryId)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();
  if (!current) return { status: "error", message: "No encontramos esa categoría." };

  const { data, error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      translations: mergeTranslations(current.translations, translations.value),
    })
    .eq("id", categoryId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error) return { status: "error", message: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0) return { status: "error", message: "No encontramos esa categoría." };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Categoría guardada." };
}

// ---------- Borrar una categoría ----------
// OJO: por el "on delete cascade" de la base de datos, también se borran sus platos.

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(categoryId).success) return { ok: false, error: "Categoría inválida." };

  const { supabase, restaurant } = await requireRestaurant();

  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error) return { ok: false, error: "No se pudo borrar. Intenta de nuevo." };
  if (!data || data.length === 0) return { ok: false, error: "No encontramos esa categoría." };

  updateTag(`menu:${restaurant.slug}`);
  return { ok: true };
}

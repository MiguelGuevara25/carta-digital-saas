"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { extraLocales, requireRestaurant } from "@/lib/data/panel";
import { deleteImageByUrl, uploadImage, validateImage } from "@/lib/storage";
import {
  dishFromFormData,
  dishSchema,
  type DishField,
} from "@/lib/validation/dish";
import {
  mergeTranslations,
  translationsFromFormData,
} from "@/lib/validation/translations";

// Campos del plato que se pueden traducir, con su largo máximo (iguales al español)
const DISH_TRANSLATABLE = { name: 80, description: 300 };

export type ActionResult = { ok: true } | { ok: false; error: string };

const toggleSchema = z.object({
  dishId: z.uuid(),
  isAvailable: z.boolean(),
});

// Marca un plato como disponible o agotado, y refresca la carta pública al instante.
export async function setDishAvailability(input: {
  dishId: string;
  isAvailable: boolean;
}): Promise<ActionResult> {
  // 1. Nunca confíes en lo que llega del navegador
  const parsed = toggleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Datos inválidos." };

  // 2. ¿Quién es y cuál es su restaurante?
  const { supabase, restaurant } = await requireRestaurant();

  // 3. Actualizar. RLS ya impide tocar platos ajenos; el filtro por restaurant_id
  //    es una segunda capa y permite saber si realmente se actualizó algo.
  const { data, error } = await supabase
    .from("dishes")
    .update({ is_available: parsed.data.isAvailable })
    .eq("id", parsed.data.dishId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error)
    return { ok: false, error: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0)
    return { ok: false, error: "No encontramos ese plato." };

  // 4. Borra la caché de la carta pública de este restaurante:
  //    la próxima visita a /demo-selva ya mostrará el cambio.
  updateTag(`menu:${restaurant.slug}`);

  return { ok: true };
}

// ---------- Editar un plato ----------

export type DishFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<DishField, string>>;
};

// Se usa con useActionState. `dishId` llega "pegado" con .bind() desde la página.
export async function updateDish(
  dishId: string,
  _prevState: DishFormState,
  formData: FormData,
): Promise<DishFormState> {
  if (!z.uuid().safeParse(dishId).success) {
    return { status: "error", message: "Plato inválido." };
  }

  // 1. Validar los campos del formulario
  const parsed = dishSchema.safeParse(dishFromFormData(formData));
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    const fieldErrors: DishFormState["fieldErrors"] = {};
    for (const [field, messages] of Object.entries(errors)) {
      if (messages?.[0]) fieldErrors[field as DishField] = messages[0];
    }
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors,
    };
  }

  // 2. ¿Quién es y cuál es su restaurante?
  const { supabase, restaurant } = await requireRestaurant();

  // 3. Traducciones (inglés, etc.): se juntan con las ya guardadas
  const translations = translationsFromFormData(
    formData,
    extraLocales(restaurant),
    DISH_TRANSLATABLE,
  );
  if (!translations.ok) return { status: "error", message: translations.error };

  const { data: current } = await supabase
    .from("dishes")
    .select("translations")
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();
  if (!current) return { status: "error", message: "No encontramos ese plato." };

  // 4. Guardar
  const { data, error } = await supabase
    .from("dishes")
    .update({
      ...parsed.data,
      translations: mergeTranslations(current.translations, translations.value),
    })
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error) {
    // 23503 = la categoría no existe o es de otro restaurante (lo impide la llave foránea compuesta)
    if (error.code === "23503") {
      return {
        status: "error",
        message: "Esa categoría no es válida.",
        fieldErrors: { category_id: "Elige una categoría de tu carta." },
      };
    }
    return {
      status: "error",
      message: "No se pudo guardar. Intenta de nuevo.",
    };
  }
  if (!data || data.length === 0)
    return { status: "error", message: "No encontramos ese plato." };

  // 5. Refrescar la carta pública (todos sus idiomas comparten la misma caché)
  updateTag(`menu:${restaurant.slug}`);

  return { status: "success", message: "Plato guardado." };
}

// ---------- Crear un plato ----------

export async function createDish(
  _prevState: DishFormState,
  formData: FormData,
): Promise<DishFormState> {
  // 1. Validar (mismas reglas que al editar)
  const parsed = dishSchema.safeParse(dishFromFormData(formData));
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    const fieldErrors: DishFormState["fieldErrors"] = {};
    for (const [field, messages] of Object.entries(errors)) {
      if (messages?.[0]) fieldErrors[field as DishField] = messages[0];
    }
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors,
    };
  }

  const { supabase, restaurant } = await requireRestaurant();

  const translations = translationsFromFormData(
    formData,
    extraLocales(restaurant),
    DISH_TRANSLATABLE,
  );
  if (!translations.ok) return { status: "error", message: translations.error };

  // 2. El plato nuevo va al final de su categoría
  const { data: last } = await supabase
    .from("dishes")
    .select("position")
    .eq("category_id", parsed.data.category_id)
    .eq("restaurant_id", restaurant.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  // 3. Insertar. Nuevo plato = disponible por defecto
  const { error } = await supabase.from("dishes").insert({
    ...parsed.data,
    translations: mergeTranslations({}, translations.value),
    restaurant_id: restaurant.id,
    position: (last?.position ?? 0) + 1,
  });

  if (error) {
    if (error.code === "23503") {
      return {
        status: "error",
        message: "Esa categoría no es válida.",
        fieldErrors: { category_id: "Elige una categoría de tu carta." },
      };
    }
    return {
      status: "error",
      message: "No se pudo crear el plato. Intenta de nuevo.",
    };
  }

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Plato creado." };
}

// ---------- Borrar un plato ----------

export async function deleteDish(dishId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(dishId).success)
    return { ok: false, error: "Plato inválido." };

  const { supabase, restaurant } = await requireRestaurant();

  const { data, error } = await supabase
    .from("dishes")
    .delete()
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error)
    return { ok: false, error: "No se pudo borrar. Intenta de nuevo." };
  if (!data || data.length === 0)
    return { ok: false, error: "No encontramos ese plato." };

  updateTag(`menu:${restaurant.slug}`);
  return { ok: true };
}

// ---------- Foto de un plato ----------

export async function uploadDishImage(dishId: string, formData: FormData): Promise<ActionResult> {
  if (!z.uuid().safeParse(dishId).success) return { ok: false, error: "Plato inválido." };

  const file = formData.get("image");
  if (!validateImage(file)) {
    return { ok: false, error: "La imagen debe ser JPG, PNG o WebP y pesar menos de 2 MB." };
  }

  const { supabase, restaurant } = await requireRestaurant();

  // El plato debe ser suyo (y necesitamos la foto anterior para borrarla)
  const { data: dish } = await supabase
    .from("dishes")
    .select("id, image_url")
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();
  if (!dish) return { ok: false, error: "No encontramos ese plato." };

  const { url, error: uploadError } = await uploadImage(supabase, restaurant.id, "dishes", dishId, file);
  if (!url) {
    console.error(uploadError);
    return { ok: false, error: "No se pudo subir la imagen. Intenta de nuevo." };
  }

  const { error } = await supabase
    .from("dishes")
    .update({ image_url: url })
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id);
  if (error) return { ok: false, error: "No se pudo guardar la imagen." };

  await deleteImageByUrl(supabase, dish.image_url); // borra la foto anterior
  updateTag(`menu:${restaurant.slug}`);
  return { ok: true };
}

export async function removeDishImage(dishId: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(dishId).success) return { ok: false, error: "Plato inválido." };

  const { supabase, restaurant } = await requireRestaurant();

  const { data: dish } = await supabase
    .from("dishes")
    .select("id, image_url")
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();
  if (!dish) return { ok: false, error: "No encontramos ese plato." };

  const { error } = await supabase
    .from("dishes")
    .update({ image_url: null })
    .eq("id", dishId)
    .eq("restaurant_id", restaurant.id);
  if (error) return { ok: false, error: "No se pudo quitar la imagen." };

  await deleteImageByUrl(supabase, dish.image_url);
  updateTag(`menu:${restaurant.slug}`);
  return { ok: true };
}

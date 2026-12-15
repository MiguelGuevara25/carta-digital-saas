"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireRestaurant } from "@/lib/data/panel";
import {
  restaurantInfoFromFormData,
  restaurantInfoSchema,
  type RestaurantInfoField,
} from "@/lib/validation/restaurant";
import { hoursSchema } from "@/lib/validation/hours";
import { themeSchema } from "@/lib/validation/theme";

export type RestaurantFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<RestaurantInfoField, string>>;
  // Lo que escribió el usuario: si hay error, el formulario lo vuelve a mostrar
  // (React reinicia el formulario después de cada envío y, sin esto, se perdería lo escrito)
  values?: Record<RestaurantInfoField, string>;
};

// Guarda los datos generales y de contacto del restaurante.
export async function updateRestaurantInfo(
  _prevState: RestaurantFormState,
  formData: FormData,
): Promise<RestaurantFormState> {
  const values = restaurantInfoFromFormData(formData);
  const parsed = restaurantInfoSchema.safeParse(values);
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    const fieldErrors: RestaurantFormState["fieldErrors"] = {};
    for (const [field, messages] of Object.entries(errors)) {
      if (messages?.[0]) fieldErrors[field as RestaurantInfoField] = messages[0];
    }
    return { status: "error", message: "Revisa los campos marcados.", fieldErrors, values };
  }

  const { supabase, restaurant } = await requireRestaurant();

  // Solo estas columnas: el dueño NUNCA puede cambiar slug, owner_id, is_active ni currency
  // (además, la base de datos lo impide con permisos por columna, ver SQL del paso 9)
  const { error } = await supabase
    .from("restaurants")
    .update(parsed.data)
    .eq("id", restaurant.id);

  if (error) return { status: "error", message: "No se pudo guardar. Intenta de nuevo.", values };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Datos guardados." };
}

// ---------- Horario ----------

export type HoursFormState = { status: "idle" | "success" | "error"; message?: string };

export async function updateHours(
  _prevState: HoursFormState,
  formData: FormData,
): Promise<HoursFormState> {
  // El horario llega como texto JSON en un input oculto
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("hours") ?? ""));
  } catch {
    return { status: "error", message: "Horario inválido." };
  }

  const parsed = hoursSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Revisa el horario." };
  }

  const { supabase, restaurant } = await requireRestaurant();

  const { error } = await supabase
    .from("restaurants")
    .update({ hours: parsed.data })
    .eq("id", restaurant.id);

  if (error) return { status: "error", message: "No se pudo guardar. Intenta de nuevo." };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Horario guardado." };
}

// ---------- Apariencia (colores y fuentes) ----------

export type ThemeFormState = { status: "idle" | "success" | "error"; message?: string };

export async function updateTheme(
  _prevState: ThemeFormState,
  formData: FormData,
): Promise<ThemeFormState> {
  const get = (key: string) => String(formData.get(key) ?? "");
  const parsed = themeSchema.safeParse({
    primary: get("primary"),
    background: get("background"),
    surface: get("surface"),
    accent: get("accent"),
    text: get("text"),
    font_heading: get("font_heading"),
    font_body: get("font_body"),
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Revisa los colores." };
  }

  const { supabase, restaurant } = await requireRestaurant();

  const { error } = await supabase
    .from("restaurants")
    .update({ theme: parsed.data })
    .eq("id", restaurant.id);

  if (error) return { status: "error", message: "No se pudo guardar. Intenta de nuevo." };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Apariencia guardada." };
}

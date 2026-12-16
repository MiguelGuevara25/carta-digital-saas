"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { extraLocales, requireRestaurant } from "@/lib/data/panel";
import { DEFAULT_LOCALE, EXTRA_LOCALES, isLocale } from "@/lib/i18n";
import {
  mergeTranslations,
  translationsFromFormData,
} from "@/lib/validation/translations";
import {
  restaurantInfoFromFormData,
  restaurantInfoSchema,
  type RestaurantInfoField,
} from "@/lib/validation/restaurant";
import { hoursSchema } from "@/lib/validation/hours";
import { themeSchema } from "@/lib/validation/theme";
import { deleteImageByUrl, uploadImage, validateImage } from "@/lib/storage";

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
      if (messages?.[0])
        fieldErrors[field as RestaurantInfoField] = messages[0];
    }
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors,
      values,
    };
  }

  const { supabase, restaurant } = await requireRestaurant();

  // Traducción de la frase (inglés, etc.), junto con lo ya guardado
  const translations = translationsFromFormData(formData, extraLocales(restaurant), {
    tagline: 100,
  });
  if (!translations.ok) return { status: "error", message: translations.error, values };

  const { data: current } = await supabase
    .from("restaurants")
    .select("translations")
    .eq("id", restaurant.id)
    .single();

  // Solo estas columnas: el dueño NUNCA puede cambiar slug, owner_id, is_active ni currency
  // (además, la base de datos lo impide con permisos por columna, ver SQL del paso 9)
  const { error } = await supabase
    .from("restaurants")
    .update({
      ...parsed.data,
      translations: mergeTranslations(current?.translations, translations.value),
    })
    .eq("id", restaurant.id);

  if (error)
    return {
      status: "error",
      message: "No se pudo guardar. Intenta de nuevo.",
      values,
    };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Datos guardados." };
}

// ---------- Idiomas de la carta ----------

export type LanguagesFormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function updateLanguages(
  _prevState: LanguagesFormState,
  formData: FormData,
): Promise<LanguagesFormState> {
  // Solo idiomas que conocemos; el español (principal) siempre va primero
  const chosen = formData.getAll("languages").map(String);
  if (!chosen.every(isLocale)) return { status: "error", message: "Idioma no válido." };
  const languages = [DEFAULT_LOCALE, ...EXTRA_LOCALES.filter((l) => chosen.includes(l))];

  const { supabase, restaurant } = await requireRestaurant();

  const { error } = await supabase
    .from("restaurants")
    .update({ languages })
    .eq("id", restaurant.id);

  if (error) return { status: "error", message: "No se pudo guardar. Intenta de nuevo." };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Idiomas guardados." };
}

// ---------- Horario ----------

export type HoursFormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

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
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Revisa el horario.",
    };
  }

  const { supabase, restaurant } = await requireRestaurant();

  const { error } = await supabase
    .from("restaurants")
    .update({ hours: parsed.data })
    .eq("id", restaurant.id);

  if (error)
    return {
      status: "error",
      message: "No se pudo guardar. Intenta de nuevo.",
    };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Horario guardado." };
}

// ---------- Apariencia (colores y fuentes) ----------

export type ThemeFormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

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
    header: get("header"),
    layout: get("layout"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Revisa los colores.",
    };
  }

  const { supabase, restaurant } = await requireRestaurant();

  const { error } = await supabase
    .from("restaurants")
    .update({ theme: parsed.data })
    .eq("id", restaurant.id);

  if (error)
    return {
      status: "error",
      message: "No se pudo guardar. Intenta de nuevo.",
    };

  updateTag(`menu:${restaurant.slug}`);
  return { status: "success", message: "Apariencia guardada." };
}

// ---------- Logo y portada ----------

export type BrandImageResult = { ok: true } | { ok: false; error: string };
type BrandImage = "logo" | "cover";
const COLUMN = { logo: "logo_url", cover: "cover_url" } as const;

// `kind` llega "pegado" con .bind() desde la página: "logo" o "cover"
export async function uploadBrandImage(
  kind: BrandImage,
  formData: FormData,
): Promise<BrandImageResult> {
  if (kind !== "logo" && kind !== "cover")
    return { ok: false, error: "Tipo de imagen inválido." };

  const file = formData.get("image");
  if (!validateImage(file)) {
    return {
      ok: false,
      error: "La imagen debe ser JPG, PNG o WebP y pesar menos de 2 MB.",
    };
  }

  const { supabase, restaurant } = await requireRestaurant();
  const column = COLUMN[kind];

  // La imagen anterior, para borrarla después
  const { data: current } = await supabase
    .from("restaurants")
    .select("logo_url, cover_url")
    .eq("id", restaurant.id)
    .single();

  const { url, error: uploadError } = await uploadImage(
    supabase,
    restaurant.id,
    "brand",
    kind,
    file,
  );
  if (!url) {
    console.error(uploadError);
    return {
      ok: false,
      error: "No se pudo subir la imagen. Intenta de nuevo.",
    };
  }

  const { error } = await supabase
    .from("restaurants")
    .update(kind === "logo" ? { logo_url: url } : { cover_url: url })
    .eq("id", restaurant.id);
  if (error) return { ok: false, error: "No se pudo guardar la imagen." };

  await deleteImageByUrl(supabase, current?.[column] ?? null);
  updateTag(`menu:${restaurant.slug}`);
  return { ok: true };
}

export async function removeBrandImage(
  kind: BrandImage,
): Promise<BrandImageResult> {
  if (kind !== "logo" && kind !== "cover")
    return { ok: false, error: "Tipo de imagen inválido." };

  const { supabase, restaurant } = await requireRestaurant();
  const column = COLUMN[kind];

  const { data: current } = await supabase
    .from("restaurants")
    .select("logo_url, cover_url")
    .eq("id", restaurant.id)
    .single();

  const { error } = await supabase
    .from("restaurants")
    .update(kind === "logo" ? { logo_url: null } : { cover_url: null })
    .eq("id", restaurant.id);
  if (error) return { ok: false, error: "No se pudo quitar la imagen." };

  await deleteImageByUrl(supabase, current?.[column] ?? null);
  updateTag(`menu:${restaurant.slug}`);
  return { ok: true };
}

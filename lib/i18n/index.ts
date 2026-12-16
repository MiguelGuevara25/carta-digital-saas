import type { Json } from "@/lib/database.types";
import { es } from "./messages/es";
import { en } from "./messages/en";

// ---------- Idiomas de la carta pública ----------
// Para sumar un idioma (ej. portugués): agrégalo aquí, crea su archivo en ./messages
// y añádelo al check de la base de datos (ver SQL de idiomas). Nada más cambia.

export const LOCALES = {
  es: { name: "Español", short: "ES" },
  en: { name: "English", short: "EN" },
} as const;

export type Locale = keyof typeof LOCALES;

// El idioma en el que el dueño escribe su carta (columnas name, description, tagline...).
// Las traducciones se guardan aparte, en la columna `translations` (jsonb).
export const DEFAULT_LOCALE: Locale = "es";

// Idiomas que se pueden activar además del principal.
export const EXTRA_LOCALES = (Object.keys(LOCALES) as Locale[]).filter(
  (l) => l !== DEFAULT_LOCALE,
);

export const MESSAGES = { es, en } satisfies Record<Locale, typeof es>;
export type Messages = typeof es;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && Object.hasOwn(LOCALES, value);
}

// Idiomas que muestra la carta de un restaurante: siempre el principal primero,
// luego los activados que conocemos (ignora valores raros que haya en la base de datos).
export function menuLocales(languages: readonly string[] | null | undefined): Locale[] {
  const enabled = new Set(languages ?? []);
  return [DEFAULT_LOCALE, ...EXTRA_LOCALES.filter((l) => enabled.has(l))];
}

// /demo (español) · /demo/en (inglés)
export function menuPath(slug: string, locale: Locale) {
  return locale === DEFAULT_LOCALE ? `/${slug}` : `/${slug}/${locale}`;
}

// ---------- Traducciones de contenido (platos, categorías, frase) ----------
// Formato de la columna `translations`:
//   { "en": { "name": "Beef stir-fry", "description": "..." } }

export type Translations = Partial<Record<Locale, Record<string, string>>>;

export function parseTranslations(json: Json | null | undefined): Translations {
  if (!json || typeof json !== "object" || Array.isArray(json)) return {};
  const result: Translations = {};
  for (const locale of EXTRA_LOCALES) {
    const fields = json[locale];
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) continue;
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (typeof value === "string" && value.trim()) clean[key] = value;
    }
    if (Object.keys(clean).length > 0) result[locale] = clean;
  }
  return result;
}

// Idiomas (de `locales`) en los que falta traducir `field`. Sirve para avisar en el panel.
export function missingTranslations(
  translations: Json | null | undefined,
  locales: Locale[],
  field = "name",
): Locale[] {
  const parsed = parseTranslations(translations);
  return locales.filter((l) => l !== DEFAULT_LOCALE && !parsed[l]?.[field]);
}

// Devuelve el texto traducido o, si falta, el original en español.
export function translate<T extends string | null>(
  original: T,
  translations: Json | null | undefined,
  locale: Locale,
  field: string,
): T | string {
  if (locale === DEFAULT_LOCALE) return original;
  return parseTranslations(translations)[locale]?.[field] ?? original;
}

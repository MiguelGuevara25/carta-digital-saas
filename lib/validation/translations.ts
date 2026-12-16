import type { Json } from "@/lib/database.types";
import { DEFAULT_LOCALE, LOCALES, parseTranslations, type Locale } from "@/lib/i18n";

// Traducciones que llegan de un formulario del panel.
// Cada campo se llama "tr-<idioma>-<campo>", por ejemplo "tr-en-name" o "tr-en-description".
// Vacío = sin traducción (la carta mostrará el español).

export const translationInputName = (locale: Locale, field: string) => `tr-${locale}-${field}`;

type Incoming = Partial<Record<Locale, Record<string, string | null>>>;

// `limits`: los campos que se pueden traducir y su largo máximo, ej. { name: 80, description: 300 }
export function translationsFromFormData(
  formData: FormData,
  locales: Locale[],
  limits: Record<string, number>,
): { ok: true; value: Incoming } | { ok: false; error: string } {
  const value: Incoming = {};

  for (const locale of locales) {
    if (locale === DEFAULT_LOCALE) continue;
    const fields: Record<string, string | null> = {};

    for (const [field, max] of Object.entries(limits)) {
      const raw = formData.get(translationInputName(locale, field));
      if (raw === null) continue; // el formulario no trae este campo: no se toca
      const text = String(raw).trim();
      if (text.length > max) {
        return {
          ok: false,
          error: `La traducción (${LOCALES[locale].name}) tiene más de ${max} caracteres.`,
        };
      }
      fields[field] = text || null;
    }
    value[locale] = fields;
  }

  return { ok: true, value };
}

// Junta lo que había guardado con lo que llega del formulario, campo por campo.
// Así no se pierden traducciones de idiomas que hoy están desactivados.
export function mergeTranslations(
  existing: Json | null | undefined,
  incoming: Incoming,
): Record<string, Record<string, string>> {
  const result: Record<string, Record<string, string>> = { ...parseTranslations(existing) };

  for (const [locale, fields] of Object.entries(incoming)) {
    const merged = { ...result[locale] };
    for (const [field, text] of Object.entries(fields ?? {})) {
      if (text) merged[field] = text;
      else delete merged[field];
    }
    if (Object.keys(merged).length > 0) result[locale] = merged;
    else delete result[locale];
  }

  return result;
}

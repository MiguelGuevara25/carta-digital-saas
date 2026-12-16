import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LOCALES, type Locale, type Translations } from "@/lib/i18n";
import { translationInputName } from "@/lib/validation/translations";

type Field = {
  name: string; // "name", "description", "tagline"...
  label: string;
  maxLength: number;
  multiline?: boolean;
  placeholder?: string; // normalmente el texto en español, como guía
};

type Props = {
  locales: Locale[]; // idiomas extra activados (sin el español)
  fields: Field[];
  values: Translations;
  idPrefix?: string; // para que los id no choquen si hay varios formularios en la página
  showEmptyHint?: boolean; // si no hay idiomas activados, explica cómo activarlos
};

// Campos de traducción de un formulario del panel: un bloque por idioma activado.
// Si un campo queda vacío, la carta en ese idioma muestra el texto en español.
export function TranslationFields({
  locales,
  fields,
  values,
  idPrefix = "",
  showEmptyHint = true,
}: Props) {
  if (locales.length === 0) {
    return showEmptyHint ? (
      <p className="text-xs text-zinc-500">
        ¿Tu carta en otro idioma? Actívalo en{" "}
        <Link href="/panel/restaurante#idiomas" className="underline">
          Mi restaurante → Idiomas
        </Link>
        .
      </p>
    ) : null;
  }

  return (
    <>
      {locales.map((locale) => (
        <fieldset
          key={locale}
          className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4"
        >
          <legend className="px-1 text-sm font-medium">
            {LOCALES[locale].name}{" "}
            <span className="font-normal text-zinc-500">
              · opcional, si lo dejas vacío se muestra en español
            </span>
          </legend>

          {fields.map((field) => {
            const name = translationInputName(locale, field.name);
            const id = `${idPrefix}${name}`;
            const defaultValue = values[locale]?.[field.name] ?? "";
            return (
              <div key={field.name} className="flex flex-col gap-1.5">
                <Label htmlFor={id}>{field.label}</Label>
                {field.multiline ? (
                  <textarea
                    id={id}
                    name={name}
                    lang={locale}
                    rows={3}
                    maxLength={field.maxLength}
                    defaultValue={defaultValue}
                    placeholder={field.placeholder}
                    className="rounded-lg border border-input px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                ) : (
                  <Input
                    id={id}
                    name={name}
                    lang={locale}
                    maxLength={field.maxLength}
                    defaultValue={defaultValue}
                    placeholder={field.placeholder}
                  />
                )}
              </div>
            );
          })}
        </fieldset>
      ))}
    </>
  );
}

"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DEFAULT_LOCALE, EXTRA_LOCALES, LOCALES, type Locale } from "@/lib/i18n";
import { updateLanguages, type LanguagesFormState } from "./actions";

const initialState: LanguagesFormState = { status: "idle" };

// Idiomas de la carta. El español siempre está; los demás se activan aquí.
// Al activar uno, la carta muestra el selector "ES | EN" y el panel pide las traducciones.
export function LanguagesForm({
  enabled,
  slug,
}: {
  enabled: Locale[];
  slug: string;
}) {
  const [, formAction, isPending] = useActionState(
    async (prevState: LanguagesFormState, formData: FormData) => {
      const result = await updateLanguages(prevState, formData);
      if (result.status === "success") toast.success(result.message ?? "Guardado");
      else if (result.message) toast.error(result.message);
      return result;
    },
    initialState,
  );

  return (
    <form
      id="idiomas"
      action={formAction}
      className="flex scroll-mt-6 flex-col gap-4 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs"
    >
      <div>
        <h2 className="font-semibold">Idiomas de la carta</h2>
        <p className="text-sm text-zinc-600">
          Tus clientes podrán cambiar de idioma desde la carta. Escribe las
          traducciones en cada plato y categoría; lo que no traduzcas se
          muestra en español.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="flex items-center gap-2 rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-sm text-white">
          {LOCALES[DEFAULT_LOCALE].name} · principal
        </span>
        {EXTRA_LOCALES.map((locale) => (
          <label
            key={locale}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200/80 shadow-xs px-3 py-1.5 text-sm has-checked:border-zinc-900 has-checked:bg-zinc-900 has-checked:text-white"
          >
            <input
              type="checkbox"
              name="languages"
              value={locale}
              defaultChecked={enabled.includes(locale)}
              className="sr-only"
            />
            {LOCALES[locale].name}
          </label>
        ))}
      </div>

      {enabled.length > 0 && (
        <p className="text-xs text-zinc-500">
          Enlaces directos:{" "}
          {enabled.map((locale, i) => (
            <span key={locale}>
              {i > 0 && " · "}
              <a
                href={`/${slug}/${locale}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                /{slug}/{locale}
              </a>
            </span>
          ))}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando…" : "Guardar idiomas"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useActionState, type ComponentProps } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateRestaurantInfo, type RestaurantFormState } from "./actions";
import type { RestaurantInfoField } from "@/lib/validation/restaurant";
import type { Locale, Translations } from "@/lib/i18n";
import { TranslationFields } from "@/components/panel/TranslationFields";

type Values = Record<RestaurantInfoField, string | null>;

const initialState: RestaurantFormState = { status: "idle" };

// Un campo con su label, su error y una ayuda opcional. Evita repetir el mismo bloque 9 veces.
// Va FUERA del formulario: si se definiera adentro, React lo "recrearía" en cada render.
function Field({
  name,
  label,
  hint,
  error,
  ...inputProps
}: { name: RestaurantInfoField; label: string; hint?: string; error?: string } & ComponentProps<"input">) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} aria-invalid={!!error} {...inputProps} />
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-zinc-500">{hint}</p>
      )}
    </div>
  );
}

export function RestaurantInfoForm({
  defaultValues,
  locales,
  translations,
}: {
  defaultValues: Values;
  locales: Locale[]; // idiomas extra activados
  translations: Translations;
}) {
  const [state, formAction, isPending] = useActionState(
    async (prevState: RestaurantFormState, formData: FormData) => {
      const result = await updateRestaurantInfo(prevState, formData);
      if (result.status === "success") toast.success(result.message ?? "Guardado");
      else if (result.message) toast.error(result.message);
      return result;
    },
    initialState
  );

  const errors = state.fieldErrors ?? {};
  // Si hubo error, mostramos lo que el usuario escribió; si no, lo guardado en la base de datos
  const value = (name: RestaurantInfoField) => state.values?.[name] ?? defaultValues[name] ?? "";
  const field = (name: RestaurantInfoField) => ({
    name,
    defaultValue: value(name),
    error: errors[name],
  });

  return (
    <form action={formAction} className="flex flex-col gap-6 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs">
      <section className="flex flex-col gap-4">
        <h2 className="font-semibold">Datos generales</h2>
        <Field {...field("name")} label="Nombre del restaurante" maxLength={60} />
        <Field {...field("tagline")} label="Frase" placeholder="Ej: Sabores auténticos de la selva" maxLength={100} />
        <TranslationFields
          locales={locales}
          values={translations}
          showEmptyHint={false}
          fields={[
            {
              name: "tagline",
              label: "Frase",
              maxLength: 100,
              placeholder: defaultValues.tagline ?? undefined,
            },
          ]}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-semibold">Contacto</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            {...field("whatsapp")}
            label="WhatsApp"
            inputMode="tel"
            placeholder="51 987 654 321"
            hint="Con código de país (51 para Perú)."
          />
          <Field {...field("phone")} label="Teléfono" inputMode="tel" placeholder="51 987 654 321" />
        </div>
        <Field {...field("address")} label="Dirección" placeholder="Av. Los Pinos 123, Lima" maxLength={200} />
        <Field
          {...field("maps_url")}
          label="Enlace de Google Maps"
          inputMode="url"
          placeholder="https://maps.app.goo.gl/…"
          hint="En Google Maps: Compartir → Copiar vínculo. Si lo dejas vacío, se busca la dirección."
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-semibold">Redes sociales</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field {...field("instagram")} label="Instagram" placeholder="@turestaurante" />
          <Field {...field("facebook")} label="Facebook" placeholder="turestaurante" />
          <Field {...field("tiktok")} label="TikTok" placeholder="@turestaurante" />
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

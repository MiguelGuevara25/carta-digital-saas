"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DISH_TAGS } from "@/lib/validation/dish";
import type { Locale, Translations } from "@/lib/i18n";
import { TranslationFields } from "@/components/panel/TranslationFields";
import type { DishFormState } from "./actions";

const TAG_LABELS: Record<(typeof DISH_TAGS)[number], string> = {
  recomendado: "Recomendado",
  picante: "Picante",
  nuevo: "Nuevo",
  vegetariano: "Vegetariano",
  tradicional: "Tradicional",
};

type Props = {
  action: (state: DishFormState, formData: FormData) => Promise<DishFormState>;
  categories: { id: string; name: string }[];
  locales: Locale[]; // idiomas extra activados (para las traducciones)
  defaultValues: {
    name: string;
    description: string | null;
    price: number | null;
    category_id: string;
    tags: string[];
    is_visible: boolean;
    translations: Translations;
  };
  submitLabel: string;
};

const initialState: DishFormState = { status: "idle" };

export function DishForm({
  action,
  categories,
  locales,
  defaultValues,
  submitLabel,
}: Props) {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(
    async (prevState: DishFormState, formData: FormData) => {
      const result = await action(prevState, formData);

      // Esto corre UNA vez por cada envío, no cada vez que el formulario aparece
      if (result.status === "success") {
        toast.success(result.message ?? "Guardado");
        router.push("/panel/platos");
      } else if (result.message) {
        toast.error(result.message);
      }

      return result;
    },
    initialState,
  );

  const errors = state.fieldErrors ?? {};

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaultValues.name}
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="description">Descripción</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={defaultValues.description ?? ""}
          aria-invalid={!!errors.description}
          className="rounded-lg border border-input px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="price">Precio</Label>
          <Input
            id="price"
            name="price"
            inputMode="decimal"
            defaultValue={defaultValues.price?.toFixed(2) ?? ""}
            aria-invalid={!!errors.price}
          />
          {errors.price && (
            <p className="text-sm text-red-600">{errors.price}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category_id">Categoría</Label>
          <select
            id="category_id"
            name="category_id"
            defaultValue={defaultValues.category_id}
            className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category_id && (
            <p className="text-sm text-red-600">{errors.category_id}</p>
          )}
        </div>
      </div>

      <TranslationFields
        locales={locales}
        values={defaultValues.translations}
        fields={[
          {
            name: "name",
            label: "Nombre",
            maxLength: 80,
            placeholder: defaultValues.name || undefined,
          },
          {
            name: "description",
            label: "Descripción",
            maxLength: 300,
            multiline: true,
            placeholder: defaultValues.description ?? undefined,
          },
        ]}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">Etiquetas</legend>
        <div className="flex flex-wrap gap-2">
          {DISH_TAGS.map((tag) => (
            <label
              key={tag}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm has-checked:border-zinc-900 has-checked:bg-zinc-900 has-checked:text-white"
            >
              <input
                type="checkbox"
                name="tags"
                value={tag}
                defaultChecked={defaultValues.tags.includes(tag)}
                className="sr-only"
              />
              {TAG_LABELS[tag]}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          name="is_visible"
          defaultChecked={defaultValues.is_visible}
          className="size-4"
        />
        Mostrar este plato en la carta
      </label>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/panel/platos")}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

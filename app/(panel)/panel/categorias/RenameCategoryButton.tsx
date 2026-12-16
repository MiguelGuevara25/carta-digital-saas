"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TranslationFields } from "@/components/panel/TranslationFields";
import type { Locale, Translations } from "@/lib/i18n";
import { renameCategory, type CategoryFormState } from "./actions";

type Props = {
  categoryId: string;
  categoryName: string;
  locales: Locale[]; // idiomas extra activados
  translations: Translations;
};

const initialState: CategoryFormState = { status: "idle" };

// Un diálogo con un formulario adentro: combina DeleteCategoryButton + NewCategoryForm.
// Además del nombre en español, permite editar su traducción a los idiomas activados.
export function RenameCategoryButton({
  categoryId,
  categoryName,
  locales,
  translations,
}: Props) {
  const [open, setOpen] = useState(false);

  const [state, formAction, isPending] = useActionState(
    async (prevState: CategoryFormState, formData: FormData) => {
      const result = await renameCategory(categoryId, prevState, formData);

      if (result.status === "success") {
        toast.success(result.message ?? "Categoría guardada");
        setOpen(false); // cierra el diálogo
      } else if (result.message) {
        toast.error(result.message);
      }
      return result;
    },
    initialState
  );

  const nameError = state.fieldErrors?.name;
  const inputId = `rename-${categoryId}`; // id único: hay un diálogo por categoría

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        {locales.length > 0 ? "Editar" : "Renombrar"}
      </DialogTrigger>

      <DialogContent>
        <form action={formAction} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>
              {locales.length > 0 ? "Editar categoría" : "Renombrar categoría"}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor={inputId}>Nombre</Label>
            <Input
              id={inputId}
              name="name"
              defaultValue={categoryName}
              maxLength={40}
              aria-invalid={!!nameError}
              autoFocus
            />
            {nameError && <p className="text-sm text-red-600">{nameError}</p>}
          </div>

          <TranslationFields
            locales={locales}
            values={translations}
            idPrefix={`${categoryId}-`}
            showEmptyHint={false}
            fields={[
              {
                name: "name",
                label: "Nombre",
                maxLength: 40,
                placeholder: categoryName,
              },
            ]}
          />

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

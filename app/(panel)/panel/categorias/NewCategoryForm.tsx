"use client";

import { useActionState, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCategory, type CategoryFormState } from "./actions";

const initialState: CategoryFormState = { status: "idle" };

// Formulario de una línea para crear una categoría.
// Después de crear, se queda en la misma página y vacía el input.
export function NewCategoryForm() {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (prevState: CategoryFormState, formData: FormData) => {
      // 1. Llamar a la Server Action
      const result = await createCategory(prevState, formData);

      // 2. Reaccionar UNA vez por envío (no en un useEffect)
      if (result.status === "success") {
        toast.success(result.message ?? "Categoría creada");
        formRef.current?.reset(); // vacía el input para escribir otra
      } else if (result.message) {
        toast.error(result.message);
      }

      // 3. Devolver el resultado: será el nuevo `state`
      return result;
    },
    initialState
  );

  const nameError = state.fieldErrors?.name;

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-1.5">
      <label htmlFor="new-category" className="text-sm font-medium">
        Nueva categoría
      </label>
      <div className="flex gap-2">
        <Input
          id="new-category"
          name="name"
          placeholder="Ej: Menú del día"
          maxLength={40}
          aria-invalid={!!nameError}
          className="bg-white"
        />
        <Button type="submit" disabled={isPending}>
          {isPending ? "Agregando…" : "Agregar"}
        </Button>
      </div>
      {nameError && <p className="text-sm text-red-600">{nameError}</p>}
    </form>
  );
}

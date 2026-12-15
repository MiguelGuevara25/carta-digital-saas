"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteCategory } from "./actions";

type Props = { categoryId: string; categoryName: string; dishCount: number };

export function DeleteCategoryButton({ categoryId, categoryName, dishCount }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteCategory(categoryId);

      if (result.ok) {
        toast.success(`${categoryName} fue eliminada`);
        setOpen(false); // la lista se actualiza sola (updateTag vuelve a pintar la página)
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="destructive" size="sm" />}>Eliminar</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Eliminar &quot;{categoryName}&quot;?</DialogTitle>
          <DialogDescription>
            {dishCount === 0 ? (
              "Esta categoría no tiene platos. Esta acción no se puede deshacer."
            ) : (
              <>
                Esta categoría tiene{" "}
                <strong>
                  {dishCount} {dishCount === 1 ? "plato que también se eliminará" : "platos que también se eliminarán"}
                </strong>
                . Si solo quieres quitarla de la carta por un tiempo, mejor ocúltala.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
            {isPending ? "Eliminando…" : "Sí, eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

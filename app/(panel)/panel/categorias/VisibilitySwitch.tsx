"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setCategoryVisibility } from "./actions";

type Props = { categoryId: string; categoryName: string; isVisible: boolean };

// Muestra u oculta una categoría en la carta. Igual que AvailabilitySwitch de platos.
export function VisibilitySwitch({ categoryId, categoryName, isVisible }: Props) {
  const [optimisticVisible, setOptimisticVisible] = useOptimistic(isVisible);
  const [isPending, startTransition] = useTransition();

  function handleChange(checked: boolean) {
    startTransition(async () => {
      setOptimisticVisible(checked); // cambia al instante en pantalla

      const result = await setCategoryVisibility({ categoryId, isVisible: checked });

      if (result.ok) {
        toast.success(checked ? `${categoryName} ahora se ve en la carta` : `${categoryName} quedó oculta`);
      } else {
        toast.error(result.error); // el switch vuelve solo a como estaba
      }
    });
  }

  return (
    <label className="flex shrink-0 items-center gap-2.5 text-sm">
      <span className={optimisticVisible ? "text-zinc-600" : "font-medium text-zinc-400"}>
        {optimisticVisible ? "Visible" : "Oculta"}
      </span>
      <Switch
        checked={optimisticVisible}
        onCheckedChange={handleChange}
        disabled={isPending}
        aria-label={`Mostrar ${categoryName} en la carta`}
      />
    </label>
  );
}

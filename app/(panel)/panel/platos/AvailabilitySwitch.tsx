"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setDishAvailability } from "./actions";

type Props = { dishId: string; dishName: string; isAvailable: boolean };

export function AvailabilitySwitch({ dishId, dishName, isAvailable }: Props) {
  const [optimisticAvailable, setOptimisticAvailable] =
    useOptimistic(isAvailable);
  const [isPending, startTransition] = useTransition();

  function handleChange(checked: boolean) {
    startTransition(async () => {
      setOptimisticAvailable(checked);

      const result = await setDishAvailability({
        dishId,
        isAvailable: checked,
      });

      if (result.ok) {
        toast.success(
          checked
            ? `${dishName} está disponible`
            : `${dishName} marcado como agotado`,
        );
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <label className="flex shrink-0 items-center gap-2.5 text-sm">
      <span
        className={
          optimisticAvailable ? "text-zinc-600" : "font-medium text-red-600"
        }
      >
        {optimisticAvailable ? "Disponible" : "Agotado"}
      </span>
      <Switch
        checked={optimisticAvailable}
        onCheckedChange={handleChange}
        disabled={isPending}
        aria-label={`Disponibilidad de ${dishName}`}
      />
    </label>
  );
}

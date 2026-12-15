"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { getPanelContext } from "@/lib/data/panel";

export type ActionResult = { ok: true } | { ok: false; error: string };

const toggleSchema = z.object({
  dishId: z.uuid(),
  isAvailable: z.boolean(),
});

// Marca un plato como disponible o agotado, y refresca la carta pública al instante.
export async function setDishAvailability(input: {
  dishId: string;
  isAvailable: boolean;
}): Promise<ActionResult> {
  // 1. Nunca confíes en lo que llega del navegador
  const parsed = toggleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Datos inválidos." };

  // 2. ¿Quién es y cuál es su restaurante?
  const { supabase, restaurant } = await getPanelContext();
  if (!restaurant) return { ok: false, error: "Tu cuenta no tiene un restaurante." };

  // 3. Actualizar. RLS ya impide tocar platos ajenos; el filtro por restaurant_id
  //    es una segunda capa y permite saber si realmente se actualizó algo.
  const { data, error } = await supabase
    .from("dishes")
    .update({ is_available: parsed.data.isAvailable })
    .eq("id", parsed.data.dishId)
    .eq("restaurant_id", restaurant.id)
    .select("id");

  if (error) return { ok: false, error: "No se pudo guardar. Intenta de nuevo." };
  if (!data || data.length === 0) return { ok: false, error: "No encontramos ese plato." };

  // 4. Borra la caché de la carta pública de este restaurante:
  //    la próxima visita a /demo-selva ya mostrará el cambio.
  updateTag(`menu:${restaurant.slug}`);

  return { ok: true };
}

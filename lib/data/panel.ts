import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Datos básicos del panel: quién inició sesión y cuál es su restaurante.
// `cache` hace que, aunque el layout y la página la llamen, en cada visita se ejecute UNA sola vez.
export const getPanelContext = cache(async () => {
  const supabase = await createClient();

  // ¿Quién es? (verifica el token; si no hay sesión, al login)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  // Su restaurante. RLS ya impide ver restaurantes ajenos;
  // el filtro por owner_id es para traer el suyo y no otros activos públicos.
  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, slug, name, is_active, currency")
    .eq("owner_id", claims.sub)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return {
    supabase,
    email: typeof claims.email === "string" ? claims.email : null,
    restaurant, // null si la cuenta aún no tiene restaurante asignado
  };
});

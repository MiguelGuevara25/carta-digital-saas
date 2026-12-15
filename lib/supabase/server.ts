import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import type { Database } from "@/lib/database.types";

// Cliente de servidor con la sesión del usuario (panel del dueño).
// Se crea uno nuevo por petición: cada usuario tiene sus propias cookies.
export async function createClient() {
  const cookieStore = await cookies();

  // Supabase lee la hora (Date.now) para ver si el token venció.
  // Con partialPrefetching, cookies() ya responde durante el prerender,
  // así que hay que avisarle a Next que lo que sigue es por petición.
  await io();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // En un Server Component no se pueden escribir cookies.
            // proxy.ts se encargará de refrescar la sesión.
          }
        },
      },
    }
  );
}

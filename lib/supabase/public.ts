import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

// Cliente para la carta pública: sin sesión ni cookies,
// así las consultas se pueden cachear. Solo aplican las reglas públicas de RLS.
export const supabasePublic = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

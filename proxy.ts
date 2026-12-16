import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Se ejecuta ANTES de cada petición a /panel, /login y /restablecer-contrasena (ver `config` abajo).
// 1. Refresca la sesión de Supabase (renueva el token si está por vencer y lo guarda en cookies).
// 2. Si no iniciaste sesión y quieres entrar a /panel → te manda a /login.
// 3. Si ya iniciaste sesión y entras a /login → te manda a /panel.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Verifica el token (firma incluida). No lo cambies por getSession(): esa no verifica.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;

  if (path.startsWith("/panel") && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // La página de nueva contraseña solo sirve con la sesión que crea el enlace del correo.
  if (path === "/restablecer-contrasena" && !isLoggedIn) {
    return NextResponse.redirect(
      new URL("/olvide-contrasena?error=enlace", request.url),
    );
  }
  if (path === "/login" && isLoggedIn) {
    return NextResponse.redirect(new URL("/panel", request.url));
  }

  return response;
}

// Solo corre en el panel, el login y la página de nueva contraseña. La carta pública no pasa por aquí,
// así sigue siendo rápida y cacheable.
export const config = {
  matcher: ["/panel/:path*", "/login", "/restablecer-contrasena"],
};

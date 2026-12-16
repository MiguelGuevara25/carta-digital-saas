import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Aquí llega el enlace del correo de Supabase (recuperar contraseña).
// Canjea el token por una sesión (guardada en cookies) y lleva al usuario a `next`.
//
// Acepta los dos formatos de enlace:
//  - token_hash + type  → plantilla recomendada; funciona aunque abran el correo en otro navegador.
//  - code               → plantilla por defecto ({{ .ConfirmationURL }}, flujo PKCE);
//                         solo funciona en el MISMO navegador donde se pidió el correo.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }

  return NextResponse.redirect(new URL("/olvide-contrasena?error=enlace", request.url));
}

// Solo rutas internas: evita que alguien use el enlace para mandar a otra web.
function safeNext(value: string | null) {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/restablecer-contrasena";
}

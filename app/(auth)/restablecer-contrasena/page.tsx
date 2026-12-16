import { ResetPasswordForm } from "./ResetPasswordForm";

export const metadata = { title: "Nueva contraseña | Carta digital" };

// proxy.ts manda a /olvide-contrasena a quien llegue aquí sin sesión
// (la sesión la crea /auth/confirm al abrir el enlace del correo).
export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold">Crea una nueva contraseña</h1>
        <p className="mb-6 text-sm text-zinc-600">
          La usarás a partir de ahora para ingresar a tu panel.
        </p>
        <ResetPasswordForm />
      </div>
    </main>
  );
}

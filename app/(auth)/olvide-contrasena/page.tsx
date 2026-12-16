import { ForgotPasswordForm } from "./ForgotPasswordForm";

export const metadata = { title: "Recuperar contraseña | Carta digital" };

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold">¿Olvidaste tu contraseña?</h1>
        <p className="mb-6 text-sm text-zinc-600">
          Escribe el correo con el que ingresas y te enviaremos un enlace para crear una nueva.
        </p>
        <ForgotPasswordForm />
      </div>
    </main>
  );
}

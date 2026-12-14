import { LoginForm } from "./LoginForm";

export const metadata = { title: "Ingresar | Carta digital" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold">Ingresa a tu panel</h1>
        <p className="mb-6 text-sm text-zinc-600">
          Administra la carta de tu restaurante.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}

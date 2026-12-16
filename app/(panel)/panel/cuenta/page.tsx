import { Suspense } from "react";
import { getPanelContext } from "@/lib/data/panel";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const metadata = { title: "Mi cuenta | Panel" };

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mi cuenta</h1>
        <p className="text-sm text-zinc-600">Tus datos de acceso al panel.</p>
      </div>

      <section className="rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs">
        <p className="text-sm font-medium">Correo</p>
        <Suspense fallback={<span className="mt-1 block h-5 w-48 rounded bg-zinc-100" />}>
          <AccountEmail />
        </Suspense>
      </section>

      <ChangePasswordForm />
    </div>
  );
}

async function AccountEmail() {
  const { email } = await getPanelContext();
  return <p className="mt-1 text-zinc-700">{email ?? "—"}</p>;
}

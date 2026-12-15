import { Suspense } from "react";
import { getPanelContext } from "@/lib/data/panel";
import { logout } from "./actions";
import { Toaster } from "@/components/ui/sonner";
import { PanelNav } from "@/components/panel/PanelNav";

export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 print:bg-white">
      <header className="border-b border-zinc-200 bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Suspense
            fallback={<span className="h-5 w-40 rounded bg-zinc-100" />}
          >
            <RestaurantName />
          </Suspense>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
        <div className="mx-auto max-w-3xl px-5">
          <PanelNav />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8">{children}</main>
      <Toaster position="top-center" richColors />
    </div>
  );
}

async function RestaurantName() {
  const { restaurant } = await getPanelContext();
  return (
    <span className="font-semibold">{restaurant?.name ?? "Mi panel"}</span>
  );
}

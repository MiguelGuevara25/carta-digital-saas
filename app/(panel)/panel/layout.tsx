import { Suspense } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { getPanelContext } from "@/lib/data/panel";
import { logout } from "./actions";
import { Toaster } from "@/components/ui/sonner";
import { PanelNav } from "@/components/panel/PanelNav";

// Panel tipo "dashboard":
// - En computadora: menú lateral fijo (nombre del restaurante, secciones, ver carta y cerrar sesión).
// - En celular: barra arriba con el nombre y las secciones en una fila deslizable.
export default function PanelLayout({ children }: LayoutProps<"/panel">) {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 md:flex print:bg-white">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 border-r border-zinc-200 bg-white p-4 md:flex print:hidden">
        <Suspense fallback={<span className="h-10 rounded-lg bg-zinc-100" />}>
          <RestaurantBadge />
        </Suspense>

        <PanelNav variant="sidebar" />

        <div className="mt-auto flex flex-col gap-0.5 border-t border-zinc-100 pt-4">
          <Suspense fallback={null}>
            <ViewMenuLink />
          </Suspense>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            >
              <LogOut className="size-4 text-zinc-400" aria-hidden="true" />
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-zinc-200 bg-white px-5 md:hidden print:hidden">
          <div className="flex h-16 items-center justify-between gap-3">
            <Suspense fallback={<span className="h-10 w-40 rounded-lg bg-zinc-100" />}>
              <RestaurantBadge />
            </Suspense>
            <form action={logout}>
              <button
                type="submit"
                aria-label="Cerrar sesión"
                className="flex size-10 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </form>
          </div>
          <PanelNav variant="bar" />
        </header>

        <main className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-10">{children}</main>
      </div>
      <Toaster position="top-center" richColors />
    </div>
  );
}

// Inicial + nombre del restaurante (arriba del menú)
async function RestaurantBadge() {
  const { restaurant } = await getPanelContext();
  const name = restaurant?.name ?? "Mi panel";
  return (
    <div className="flex min-w-0 items-center gap-3 px-1">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-sm font-semibold text-white">
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{name}</span>
        <span className="block text-xs text-zinc-500">Panel de tu carta</span>
      </span>
    </div>
  );
}

async function ViewMenuLink() {
  const { restaurant } = await getPanelContext();
  if (!restaurant) return null;
  return (
    <a
      href={`/${restaurant.slug}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
    >
      <ExternalLink className="size-4 text-zinc-400" aria-hidden="true" />
      Ver mi carta
    </a>
  );
}

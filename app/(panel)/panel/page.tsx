import { Suspense } from "react";
import { getPanelContext } from "@/lib/data/panel";
import Link from "next/link";
import { ChevronRight, CircleSlash, Layers, Palette, QrCode, UtensilsCrossed, type LucideIcon } from "lucide-react";

export const metadata = { title: "Panel | Carta digital" };

export default function PanelHome() {
  return (
    <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
      <Summary />
    </Suspense>
  );
}

async function Summary() {
  const { supabase, email, restaurant } = await getPanelContext();

  if (!restaurant) {
    return (
      <div className="rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight">
          Tu cuenta aún no tiene un restaurante
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Escríbenos para terminar de configurar tu carta.
        </p>
      </div>
    );
  }

  // Tres conteos en paralelo (no uno detrás del otro)
  const [dishes, soldOut, categories] = await Promise.all([
    supabase
      .from("dishes")
      .select("*", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
    supabase
      .from("dishes")
      .select("*", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id)
      .eq("is_available", false),
    supabase
      .from("categories")
      .select("*", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id),
  ]);

  const soldOutCount = soldOut.count ?? 0;
  const stats: { label: string; value: number; icon: LucideIcon; alert?: boolean }[] = [
    { label: "Platos en tu carta", value: dishes.count ?? 0, icon: UtensilsCrossed },
    { label: "Agotados hoy", value: soldOutCount, icon: CircleSlash, alert: soldOutCount > 0 },
    { label: "Categorías", value: categories.count ?? 0, icon: Layers },
  ];

  const shortcuts: { href: string; title: string; text: string; icon: LucideIcon }[] = [
    { href: "/panel/platos", title: "Platos", text: "Precios, fotos y lo que se acabó hoy", icon: UtensilsCrossed },
    { href: "/panel/categorias", title: "Categorías", text: "Orden y secciones de la carta", icon: Layers },
    { href: "/panel/restaurante", title: "Apariencia y datos", text: "Colores, horario, contacto e idiomas", icon: Palette },
    { href: "/panel/qr", title: "Código QR", text: "Imprímelo para tus mesas", icon: QrCode },
  ];

  // "miércoles 16" con la fecha de HOY en la zona horaria del restaurante (no la del servidor)
  const parts = new Intl.DateTimeFormat("es-PE", {
    weekday: "long",
    day: "numeric",
    timeZone: restaurant.timezone,
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const today = `${part("weekday")} ${part("day")}`;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500 first-letter:uppercase">{today}</p>
          <h1 className="text-2xl font-semibold tracking-tight">Hola de nuevo 👋</h1>
          <p className="mt-1 text-sm text-zinc-600">{email}</p>
        </div>
        <a
          href={`/${restaurant.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Ver mi carta
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, alert }) => (
          <div key={label} className="rounded-xl border border-zinc-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-600">{label}</p>
              <span
                className={`flex size-8 items-center justify-center rounded-lg ${
                  alert ? "bg-red-50 text-red-600" : "bg-zinc-100 text-zinc-500"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-zinc-500">Accesos rápidos</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {shortcuts.map(({ href, title, text, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 rounded-xl border border-zinc-200/80 bg-white p-4 shadow-xs transition-colors hover:border-zinc-300"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{title}</span>
                <span className="block text-sm text-zinc-500">{text}</span>
              </span>
              <ChevronRight className="size-4 text-zinc-400 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

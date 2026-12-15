import { Suspense } from "react";
import { getPanelContext } from "@/lib/data/panel";
import Link from "next/link";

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
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">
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

  const stats = [
    { label: "Platos", value: dishes.count ?? 0 },
    { label: "Agotados hoy", value: soldOut.count ?? 0 },
    { label: "Categorías", value: categories.count ?? 0 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Hola 👋</h1>
        <p className="text-sm text-zinc-600">{email}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-semibold">{stat.value}</p>
            <p className="text-sm text-zinc-600">{stat.label}</p>
          </div>
        ))}
      </div>

      <Link
        href="/panel/platos"
        className="flex h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white font-medium"
      >
        Gestionar platos
      </Link>

      <Link
        href="/panel/categorias"
        className="flex h-11 items-center justify-center rounded-lg border border-zinc-300 bg-white font-medium"
      >
        Gestionar categorías
      </Link>

      <a
        href={`/${restaurant.slug}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-11 items-center justify-center rounded-lg bg-zinc-900 font-medium text-white"
      >
        Ver mi carta
      </a>
    </div>
  );
}

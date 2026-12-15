import { Suspense } from "react";
import Link from "next/link";
import { getPanelContext } from "@/lib/data/panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvailabilitySwitch } from "./AvailabilitySwitch";

export const metadata = { title: "Platos | Panel" };

export default function DishesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/panel"
          className="text-sm text-zinc-500 hover:text-zinc-900"
        >
          ← Volver
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Platos</h1>
        <p className="text-sm text-zinc-600">
          Marca como agotado lo que se acabó hoy. Tu carta se actualiza al
          instante.
        </p>
      </div>

      <Suspense fallback={<p className="text-zinc-500">Cargando platos…</p>}>
        <DishList />
      </Suspense>
    </div>
  );
}

async function DishList() {
  const { supabase, restaurant } = await getPanelContext();
  if (!restaurant) return null;

  // El dueño ve TODOS sus platos, también los ocultos (RLS: regla del dueño)
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, dishes(id, name, price, is_available, is_visible)")
    .eq("restaurant_id", restaurant.id)
    .order("position")
    .order("position", { referencedTable: "dishes" });

  if (error) throw new Error(error.message);

  const formatPrice = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: restaurant.currency,
  });

  return (
    <div className="flex flex-col gap-4">
      {categories.map((category) => (
        <Card key={category.id}>
          <CardHeader>
            <CardTitle>{category.name}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-zinc-100">
            {category.dishes.map((dish) => (
              <div
                key={dish.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p
                    className={
                      dish.is_available
                        ? "font-medium"
                        : "font-medium text-zinc-400 line-through"
                    }
                  >
                    {dish.name}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {formatPrice.format(dish.price)}
                    {!dish.is_visible && " · Oculto en la carta"}
                  </p>
                </div>
                <AvailabilitySwitch
                  dishId={dish.id}
                  dishName={dish.name}
                  isAvailable={dish.is_available}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

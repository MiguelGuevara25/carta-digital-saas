import { Suspense } from "react";
import Link from "next/link";
import { extraLocales, getPanelContext } from "@/lib/data/panel";
import { LOCALES, missingTranslations } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AvailabilitySwitch } from "./AvailabilitySwitch";
import { priceFormatter } from "@/lib/format";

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
        <div className="mt-2 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Platos</h1>
          <Link
            href="/panel/platos/nuevo"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
          >
            + Nuevo plato
          </Link>
        </div>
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
    .select(
      "id, name, dishes(id, name, price, is_available, is_visible, translations)",
    )
    .eq("restaurant_id", restaurant.id)
    .order("position")
    .order("position", { referencedTable: "dishes" });

  if (error) throw new Error(error.message);

  const formatPrice = priceFormatter(restaurant.currency);
  const locales = extraLocales(restaurant);
  const missingLabel = (translations: typeof categories[number]["dishes"][number]["translations"]) => {
    const missing = missingTranslations(translations, locales);
    return missing.length > 0
      ? ` · Sin traducir: ${missing.map((l) => LOCALES[l].short).join(", ")}`
      : "";
  };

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
                  <Link
                    href={`/panel/platos/${dish.id}`}
                    className={
                      dish.is_available
                        ? "font-medium hover:underline"
                        : "font-medium text-zinc-400 line-through hover:underline"
                    }
                  >
                    {dish.name}
                  </Link>
                  <p className="text-sm text-zinc-500">
                    {formatPrice.format(dish.price)}
                    {!dish.is_visible && " · Oculto en la carta"}
                    {missingLabel(dish.translations)}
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

import { Suspense } from "react";
import Link from "next/link";
import {
  extraLocales,
  getOwnerCategories,
  requireRestaurant,
} from "@/lib/data/panel";
import { createDish } from "../actions";
import { DishForm } from "../DishForm";

export const metadata = { title: "Nuevo plato | Panel" };

export default function NewDishPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/panel/platos"
          className="text-sm text-zinc-500 hover:text-zinc-900"
        >
          ← Volver a platos
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Nuevo plato</h1>
      </div>

      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <NewDish />
      </Suspense>
    </div>
  );
}

async function NewDish() {
  const [categories, { restaurant }] = await Promise.all([
    getOwnerCategories(),
    requireRestaurant(),
  ]);

  if (categories.length === 0) {
    return (
      <p className="rounded-2xl bg-white p-6 text-sm text-zinc-600 border border-zinc-200/80 shadow-xs">
        Primero crea una categoría (por ejemplo &quot;Entradas&quot;) para poder
        agregar platos.
      </p>
    );
  }

  return (
    <DishForm
      action={createDish}
      categories={categories}
      locales={extraLocales(restaurant)}
      submitLabel="Crear plato"
      defaultValues={{
        name: "",
        description: null,
        price: null,
        category_id: categories[0].id,
        tags: [],
        is_visible: true,
        translations: {},
      }}
    />
  );
}

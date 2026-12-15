import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnerCategories, getOwnerDish } from "@/lib/data/panel";
import { updateDish } from "../actions";
import { DishForm } from "../DishForm";
import { DeleteDishButton } from "../DeleteDishButton";

export const metadata = { title: "Editar plato | Panel" };

export default function EditDishPage(props: PageProps<"/panel/platos/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/panel/platos"
          className="text-sm text-zinc-500 hover:text-zinc-900"
        >
          ← Volver a platos
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Editar plato</h1>
      </div>

      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <EditDish params={props.params} />
      </Suspense>
    </div>
  );
}

async function EditDish({
  params,
}: Pick<PageProps<"/panel/platos/[id]">, "params">) {
  const { id } = await params;
  const [dish, categories] = await Promise.all([
    getOwnerDish(id),
    getOwnerCategories(),
  ]);

  if (!dish) notFound();

  return (
    <div className="flex flex-col gap-6">
      <DishForm
        action={updateDish.bind(null, dish.id)}
        categories={categories}
        defaultValues={dish}
        submitLabel="Guardar cambios"
      />

      <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-white p-6">
        <div>
          <p className="font-medium">Eliminar plato</p>
          <p className="text-sm text-zinc-600">
            Se quitará de tu carta de forma permanente.
          </p>
        </div>
        <DeleteDishButton dishId={dish.id} dishName={dish.name} />
      </div>
    </div>
  );
}

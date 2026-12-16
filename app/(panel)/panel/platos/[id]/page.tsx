import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  extraLocales,
  getOwnerCategories,
  getOwnerDish,
  requireRestaurant,
} from "@/lib/data/panel";
import { parseTranslations } from "@/lib/i18n";
import { removeDishImage, updateDish, uploadDishImage } from "../actions";
import { ImageUploader } from "@/components/panel/ImageUploader";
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
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Editar plato</h1>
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
  const [dish, categories, { restaurant }] = await Promise.all([
    getOwnerDish(id),
    getOwnerCategories(),
    requireRestaurant(),
  ]);

  if (!dish) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs">
        <div>
          <p className="font-medium">Foto del plato</p>
          <p className="text-sm text-zinc-600">
            Opcional. Una buena foto vende más: luz natural y el plato de cerca.
          </p>
        </div>
        <ImageUploader
          imageUrl={dish.image_url}
          alt={dish.name}
          shape="square"
          maxSize={900}
          onUpload={uploadDishImage.bind(null, dish.id)}
          onRemove={removeDishImage.bind(null, dish.id)}
        />
      </div>

      <DishForm
        action={updateDish.bind(null, dish.id)}
        categories={categories}
        locales={extraLocales(restaurant)}
        defaultValues={{
          ...dish,
          translations: parseTranslations(dish.translations),
        }}
        submitLabel="Guardar cambios"
      />

      <div className="flex items-center justify-between gap-4 border border-red-200 bg-white p-6">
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

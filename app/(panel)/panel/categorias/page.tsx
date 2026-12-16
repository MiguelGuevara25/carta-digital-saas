import { Suspense } from "react";
import Link from "next/link";
import { extraLocales, requireRestaurant } from "@/lib/data/panel";
import { LOCALES, missingTranslations, parseTranslations } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { NewCategoryForm } from "./NewCategoryForm";
import { VisibilitySwitch } from "./VisibilitySwitch";
import { RenameCategoryButton } from "./RenameCategoryButton";
import { DeleteCategoryButton } from "./DeleteCategoryButton";

export const metadata = { title: "Categorías | Panel" };

export default function CategoriesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/panel"
          className="text-sm text-zinc-500 hover:text-zinc-900"
        >
          ← Volver
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Categorías</h1>
        <p className="text-sm text-zinc-600">
          Las secciones de tu carta: Entradas, Fondos, Bebidas…
        </p>
      </div>

      <NewCategoryForm />

      <Suspense
        fallback={<p className="text-zinc-500">Cargando categorías…</p>}
      >
        <CategoryList />
      </Suspense>
    </div>
  );
}

async function CategoryList() {
  const { supabase, restaurant } = await requireRestaurant();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, is_visible, translations, dishes(count)")
    .eq("restaurant_id", restaurant.id)
    .order("position");

  if (error) throw new Error(error.message);

  const locales = extraLocales(restaurant);

  if (categories.length === 0) {
    return (
      <p className="text-sm text-zinc-600">Todavía no tienes categorías.</p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {categories.map((category) => {
        const dishCount = category.dishes[0]?.count ?? 0;
        const missing = missingTranslations(category.translations, locales);

        return (
          <Card key={category.id}>
            <CardContent className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p
                  className={
                    category.is_visible
                      ? "font-medium"
                      : "font-medium text-zinc-400"
                  }
                >
                  {category.name}
                </p>
                <p className="text-sm text-zinc-500">
                  {dishCount} {dishCount === 1 ? "plato" : "platos"}
                  {!category.is_visible && " · Oculta en la carta"}
                  {missing.length > 0 &&
                    ` · Sin traducir: ${missing.map((l) => LOCALES[l].short).join(", ")}`}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <VisibilitySwitch
                  categoryId={category.id}
                  categoryName={category.name}
                  isVisible={category.is_visible}
                />
                <RenameCategoryButton
                  categoryId={category.id}
                  categoryName={category.name}
                  locales={locales}
                  translations={parseTranslations(category.translations)}
                />
                <DeleteCategoryButton
                  categoryId={category.id}
                  categoryName={category.name}
                  dishCount={dishCount}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

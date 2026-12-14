import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getActiveSlugs, getMenuBySlug } from "@/lib/data/menu";
import { MenuThemeRoot } from "@/components/menu/MenuThemeRoot";
import { MenuHeader } from "@/components/menu/MenuHeader";
import { CategoryNav } from "@/components/menu/CategoryNav";

// Cartas que se pre-generan al hacer build
export async function generateStaticParams() {
  const slugs = await getActiveSlugs();
  return slugs.map((slug) => ({ slug }));
}

// La página NO es async: solo arma la estructura y delega la carga.
export default function MenuPage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<p className="p-6">Cargando carta…</p>}>
      <MenuContent params={props.params} />
    </Suspense>
  );
}

async function MenuContent({ params }: Pick<PageProps<"/[slug]">, "params">) {
  const { slug } = await params;
  const menu = await getMenuBySlug(slug);

  if (!menu) notFound();

  const { restaurant, categories } = menu;
  const formatPrice = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: restaurant.currency,
  });

  return (
    <MenuThemeRoot theme={restaurant.theme}>
      <div className="mx-auto max-w-xl">
        <MenuHeader restaurant={restaurant} />
        <CategoryNav
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        />

        <main className="px-5 py-6">
          {categories.map((category) => (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              className="mb-8 scroll-mt-20"
            >
              <h2 className="mb-3 font-heading text-xl font-semibold text-brand">
                {category.name}
              </h2>

              <ul className="space-y-3">
                {category.dishes.map((dish) => (
                  <li
                    key={dish.id}
                    className={dish.is_available ? "" : "opacity-50"}
                  >
                    <div className="flex justify-between gap-4">
                      <span className={dish.is_available ? "" : "line-through"}>
                        {dish.name}
                      </span>
                      <span>{formatPrice.format(dish.price)}</span>
                    </div>
                    {dish.description && (
                      <p className="text-sm">{dish.description}</p>
                    )}
                    {!dish.is_available && <p className="text-sm">Agotado</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </main>
      </div>
    </MenuThemeRoot>
  );
}

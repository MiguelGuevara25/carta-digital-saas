import { notFound } from "next/navigation";
import { getMenuBySlug } from "@/lib/data/menu";
import { MESSAGES, menuLocales, translate, type Locale } from "@/lib/i18n";
import { priceFormatter } from "@/lib/format";
import { MenuThemeRoot } from "./MenuThemeRoot";
import { MenuHeader } from "./MenuHeader";
import { CategoryNav } from "./CategoryNav";
import { DishCard } from "./DishCard";
import { ContactBar } from "./ContactBar";
import { MenuFooter } from "./MenuFooter";

type Props = { slug: string; locale: Locale };

// La carta completa en un idioma. La usan /[slug] (español) y /[slug]/[lang] (otros idiomas).
export async function MenuView({ slug, locale }: Props) {
  const menu = await getMenuBySlug(slug);
  if (!menu) notFound();

  const locales = menuLocales(menu.restaurant.languages);
  // Un idioma que este restaurante no activó → 404 (no mostramos una carta "a medias")
  if (!locales.includes(locale)) notFound();

  // Textos del dueño en el idioma pedido; si falta la traducción, queda el español.
  const restaurant = {
    ...menu.restaurant,
    tagline: translate(menu.restaurant.tagline, menu.restaurant.translations, locale, "tagline"),
  };
  const categories = menu.categories.map((category) => ({
    ...category,
    name: translate(category.name, category.translations, locale, "name"),
    dishes: category.dishes.map((dish) => ({
      ...dish,
      name: translate(dish.name, dish.translations, locale, "name"),
      description: translate(dish.description, dish.translations, locale, "description"),
    })),
  }));

  const formatPrice = priceFormatter(restaurant.currency);

  return (
    <MenuThemeRoot theme={restaurant.theme} lang={MESSAGES[locale].htmlLang}>
      <div className="mx-auto max-w-xl">
        <MenuHeader restaurant={restaurant} locale={locale} locales={locales} />
        <ContactBar restaurant={restaurant} locale={locale} />
        <CategoryNav
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          label={MESSAGES[locale].categoriesLabel}
        />

        <main className="px-5 py-6">
          {categories.map((category) => (
            <section
              key={category.id}
              id={`cat-${category.id}`}
              className="mb-8 scroll-mt-20"
            >
              <h2 className="mb-1 font-heading text-2xl font-semibold text-brand">
                {category.name}
              </h2>

              <ul className="divide-y divide-ink/10">
                {category.dishes.map((dish) => (
                  <li key={dish.id}>
                    <DishCard
                      dish={dish}
                      priceLabel={formatPrice.format(dish.price)}
                      locale={locale}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </main>

        <MenuFooter restaurant={restaurant} locale={locale} />
      </div>
    </MenuThemeRoot>
  );
}

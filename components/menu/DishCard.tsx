import type { Menu } from "@/lib/data/menu";
import { MESSAGES, type Locale } from "@/lib/i18n";
import { tagInfo } from "@/lib/tags";

export type Dish = Menu["categories"][number]["dishes"][number];
type Props = {
  dish: Dish;
  priceLabel: string;
  locale: Locale;
  size?: "card" | "detail"; // "detail" = dentro de la ficha (foto más alta, sin borde ni esquinas)
};

// Tarjeta de plato: foto grande arriba (si tiene) con un sello en la esquina
// para la primera etiqueta destacada ("Recomendado", "Nuevo"…), luego nombre, precio,
// descripción y el resto de etiquetas. Sin foto, la tarjeta queda compacta.
export function DishCard({ dish, priceLabel, locale, size = "card" }: Props) {
  const detail = size === "detail";
  const soldOut = !dish.is_available;
  const tags = dish.tags.map((tag) => ({ key: tag, ...tagInfo(tag, locale) }));
  // El sello sobre la foto: "Agotado" o la primera etiqueta destacada
  const badgeTag = dish.image_url ? tags.find((t) => t.tone === "highlight") : undefined;
  const restTags = tags.filter((t) => t !== badgeTag);

  return (
    <article className={detail ? "" : "overflow-hidden rounded-xl bg-card-soft ring-1 ring-ink/10"}>
      {dish.image_url && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dish.image_url}
            alt={dish.name}
            loading="lazy"
            className={`${detail ? "aspect-[4/3]" : "aspect-[16/10]"} w-full object-cover ${soldOut ? "grayscale" : ""}`}
          />
          {soldOut ? (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-ink px-2 py-1 text-xs font-semibold text-paper">
              {MESSAGES[locale].soldOut}
            </span>
          ) : (
            badgeTag && (
              <span className="absolute left-2.5 top-2.5 rounded-md bg-highlight px-2 py-1 text-xs font-semibold text-on-highlight">
                {badgeTag.label}
              </span>
            )
          )}
        </div>
      )}

      <div className={`flex flex-col gap-1 ${detail ? "p-5 pb-8" : "p-3.5"}`}>
        <div className="flex items-baseline justify-between gap-3">
          <h3
            className={`font-heading font-semibold leading-snug ${detail ? "text-xl" : "text-base"} ${
              soldOut ? "text-ink/60 line-through" : "text-ink"
            }`}
          >
            {dish.name}
          </h3>
          <span
            className={`whitespace-nowrap font-bold ${soldOut ? "text-ink/60" : "text-brand"}`}
          >
            {priceLabel}
          </span>
        </div>

        {dish.description && (
          <p className={`text-sm leading-relaxed ${soldOut ? "text-ink/60" : "text-ink/75"}`}>
            {dish.description}
          </p>
        )}

        {((soldOut && !dish.image_url) || (!soldOut && restTags.length > 0)) && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {soldOut ? (
              <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-medium text-paper">
                {MESSAGES[locale].soldOut}
              </span>
            ) : (
              restTags.map((tag) => (
                <span
                  key={tag.key}
                  className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                    tag.tone === "highlight"
                      ? "bg-highlight/15 text-highlight-ink"
                      : "bg-surface text-ink/80"
                  }`}
                >
                  {tag.label}
                </span>
              ))
            )}
          </div>
        )}
      </div>
    </article>
  );
}

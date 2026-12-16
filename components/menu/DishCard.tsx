import type { Menu } from "@/lib/data/menu";

type Dish = Menu["categories"][number]["dishes"][number];
type Props = { dish: Dish; priceLabel: string };

// Etiquetas conocidas: texto que se muestra y su estilo.
// "highlight" = terracota (llaman la atención), "brand" = verde (informativas).
const TAGS: Record<string, { label: string; tone: "highlight" | "brand" }> = {
  recomendado: { label: "Recomendado", tone: "highlight" },
  picante: { label: "Picante", tone: "highlight" },
  nuevo: { label: "Nuevo", tone: "highlight" },
  vegetariano: { label: "Vegetariano", tone: "brand" },
  tradicional: { label: "Tradicional", tone: "brand" },
};

function tagInfo(tag: string) {
  // Una etiqueta que no está en la lista se muestra igual, con la primera letra en mayúscula
  return (
    TAGS[tag] ?? {
      label: tag.charAt(0).toUpperCase() + tag.slice(1),
      tone: "brand" as const,
    }
  );
}

export function DishCard({ dish, priceLabel }: Props) {
  const soldOut = !dish.is_available;

  return (
    <article className="flex gap-3.5 py-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2.5">
          <h3
            className={`font-heading text-lg font-semibold ${
              soldOut ? "text-ink/60 line-through" : "text-brand"
            }`}
          >
            {dish.name}
          </h3>
          <span
            className={`whitespace-nowrap font-bold ${
              soldOut ? "text-ink/60 line-through" : "text-brand"
            }`}
          >
            {priceLabel}
          </span>
        </div>

        {dish.description && (
          <p
            className={`text-sm leading-relaxed ${soldOut ? "text-ink/60" : "text-ink/80"}`}
          >
            {dish.description}
          </p>
        )}

        {(soldOut || dish.tags.length > 0) && (
          <div className="flex flex-wrap gap-1.5">
            {soldOut && (
              <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-paper">
                Agotado hoy
              </span>
            )}
            {!soldOut &&
              dish.tags.map((tag) => {
                const { label, tone } = tagInfo(tag);
                return (
                  <span
                    key={tag}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      tone === "highlight"
                        ? "bg-highlight/15 text-highlight-ink"
                        : "bg-brand/10 text-brand"
                    }`}
                  >
                    {label}
                  </span>
                );
              })}
          </div>
        )}
      </div>

      {dish.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={dish.image_url}
          alt={dish.name}
          loading="lazy"
          className={`size-22 shrink-0 rounded-xl object-cover ${soldOut ? "grayscale" : ""}`}
        />
      )}
    </article>
  );
}

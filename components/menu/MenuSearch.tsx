"use client";

import { useDeferredValue, useState, type ReactNode } from "react";
import { MESSAGES, type Locale } from "@/lib/i18n";
import type { DishLayout } from "@/lib/theme";
import { DishCard, type Dish } from "./DishCard";
import { DishGrid } from "./DishGrid";

type Item = { dish: Dish; priceLabel: string };
type Filter = { key: string; label: string };
type Props = {
  items: Item[];
  filters: Filter[]; // etiquetas que se pueden usar como filtro (solo las que tiene algún plato)
  layout: DishLayout; // los resultados se muestran igual que la carta
  locale: Locale;
  children: ReactNode;
};

// Quita tildes y mayúsculas: "ají" encuentra "aji" y viceversa
const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Buscador + filtros por etiqueta. Sin texto ni filtro, muestra la carta normal (children, del servidor).
// Con texto o filtro, muestra solo los platos que cumplen TODO lo elegido.
export function MenuSearch({ items, filters, layout, locale, children }: Props) {
  const t = MESSAGES[locale];
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string[]>([]);
  const deferred = useDeferredValue(query.trim());
  const filtering = deferred !== "" || active.length > 0;

  const results = filtering
    ? items.filter(({ dish }) => {
        const matchesText =
          !deferred ||
          normalize(`${dish.name} ${dish.description ?? ""}`).includes(normalize(deferred));
        const matchesTags = active.every((tag) => dish.tags.includes(tag));
        return matchesText && matchesTags;
      })
    : [];

  const toggle = (key: string) =>
    setActive((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  return (
    <>
      <div className="flex flex-col gap-3 px-5 pt-4">
        <label className="relative block">
          <span className="sr-only">{t.searchLabel}</span>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/50"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-11 w-full rounded-lg border border-ink/15 bg-card-soft pl-10 pr-3 text-base text-ink outline-none placeholder:text-ink/50 focus:border-brand"
          />
        </label>

        {filters.length > 0 && (
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5" role="group" aria-label={t.filtersLabel}>
            {filters.map((filter) => {
              const on = active.includes(filter.key);
              return (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(filter.key)}
                  className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors ${
                    on ? "border-brand bg-brand text-on-brand" : "border-ink/15 text-ink/80"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filtering ? (
        <section className="px-5 py-5" aria-live="polite">
          <p className="mb-3 text-sm text-ink/70">
            {results.length > 0
              ? t.searchResults(results.length)
              : t.searchEmpty(deferred || filters.filter((f) => active.includes(f.key)).map((f) => f.label).join(", "))}
          </p>
          {layout === "grid" ? (
            <DishGrid items={results} locale={locale} />
          ) : (
            <ul className="flex flex-col gap-4">
              {results.map(({ dish, priceLabel }) => (
                <li key={dish.id}>
                  <DishCard dish={dish} priceLabel={priceLabel} locale={locale} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        children
      )}
    </>
  );
}

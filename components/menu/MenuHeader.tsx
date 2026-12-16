import type { Menu } from "@/lib/data/menu";
import type { HeaderStyle } from "@/lib/theme";
import { MESSAGES, type Locale } from "@/lib/i18n";
import { OpenStatus } from "./OpenStatus";
import { LanguageSwitcher } from "./LanguageSwitcher";

type Props = {
  restaurant: Menu["restaurant"];
  locale: Locale;
  locales: Locale[]; // idiomas activados (para el selector)
  headerStyle: HeaderStyle; // "color" = franja del color principal; "plain" = mismo fondo de la carta
};

// Cabecera compacta y centrada: logo (si hay), nombre en mayúsculas y la frase debajo.
export function MenuHeader({ restaurant, locale, locales, headerStyle }: Props) {
  const t = MESSAGES[locale];
  const colored = headerStyle === "color";

  return (
    <header
      className={`relative isolate overflow-hidden px-5 pb-5 pt-4 ${
        colored ? "bg-brand text-on-brand" : "bg-paper text-ink"
      }`}
    >
      {colored && restaurant.cover_url && (
        <>
          {/* Foto de portada de fondo + capa del color principal encima para que el texto se lea */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={restaurant.cover_url}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-brand/85" aria-hidden="true" />
        </>
      )}

      <div className="flex min-h-9 items-center justify-between gap-3">
        <OpenStatus
          hours={restaurant.hours}
          timezone={restaurant.timezone}
          locale={locale}
          tone={colored ? "onBrand" : "onPaper"}
        />
        <LanguageSwitcher
          slug={restaurant.slug}
          locales={locales}
          current={locale}
          tone={colored ? "onBrand" : "onPaper"}
        />
      </div>

      <div className="mt-2 flex flex-col items-center text-center">
        {restaurant.logo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={restaurant.logo_url}
            alt={t.logoAlt(restaurant.name)}
            className="mb-2 size-14 rounded-full object-cover"
          />
        )}
        <h1
          className={`font-heading text-[2rem] font-semibold uppercase leading-tight tracking-wide ${
            colored ? "" : "text-brand"
          }`}
        >
          {restaurant.name}
        </h1>
        {restaurant.tagline && (
          <p
            className={`mt-0.5 text-xs font-medium uppercase tracking-[0.14em] ${
              colored ? "text-on-brand/85" : "text-ink/70"
            }`}
          >
            {restaurant.tagline}
          </p>
        )}
        {restaurant.address && (
          <p className={`mt-2 text-xs ${colored ? "text-on-brand/75" : "text-ink/60"}`}>
            {restaurant.address}
          </p>
        )}
      </div>
    </header>
  );
}

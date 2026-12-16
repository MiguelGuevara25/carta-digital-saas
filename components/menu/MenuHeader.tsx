import type { Menu } from "@/lib/data/menu";
import { MESSAGES, type Locale } from "@/lib/i18n";
import { OpenStatus } from "./OpenStatus";
import { LanguageSwitcher } from "./LanguageSwitcher";

type Props = {
  restaurant: Menu["restaurant"];
  locale: Locale;
  locales: Locale[]; // idiomas activados (para el selector)
};

// "Sabor Amazónico" → "SA" (se usa si el restaurante no tiene logo)
const initials = (name: string) => {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

export function MenuHeader({ restaurant, locale, locales }: Props) {
  const t = MESSAGES[locale];

  return (
    <header className="relative isolate flex flex-col gap-3.5 overflow-hidden bg-brand px-6 pb-7 pt-8 text-on-brand">
      {restaurant.cover_url && (
        <>
          {/* Foto de portada de fondo + capa del color principal encima para que el texto se lea */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={restaurant.cover_url}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div
            className="absolute inset-0 -z-10 bg-brand/75"
            aria-hidden="true"
          />
        </>
      )}

      <div className="absolute right-4 top-4">
        <LanguageSwitcher
          slug={restaurant.slug}
          locales={locales}
          current={locale}
        />
      </div>

      {restaurant.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={restaurant.logo_url}
          alt={t.logoAlt(restaurant.name)}
          className="size-16 rounded-full object-cover"
        />
      ) : (
        <div className="flex size-16 items-center justify-center rounded-full border border-surface font-heading text-2xl font-semibold">
          {initials(restaurant.name)}
        </div>
      )}

      <h1 className="font-heading text-4xl font-semibold leading-tight tracking-tight">
        {restaurant.name}
      </h1>

      {restaurant.tagline && (
        <p className="text-on-brand/85">{restaurant.tagline}</p>
      )}

      <div>
        <OpenStatus
          hours={restaurant.hours}
          timezone={restaurant.timezone}
          locale={locale}
        />
      </div>

      {restaurant.address && (
        <p className="flex items-center gap-1.5 text-sm text-on-brand/85">
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {restaurant.address}
        </p>
      )}
    </header>
  );
}

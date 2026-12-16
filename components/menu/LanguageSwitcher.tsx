import Link from "next/link";
import { LOCALES, MESSAGES, menuPath, type Locale } from "@/lib/i18n";

type Props = {
  slug: string;
  locales: Locale[];
  current: Locale;
  tone?: "onBrand" | "onPaper"; // sobre la franja de color o sobre el fondo de la carta
};

// Selector de idioma de la carta: "ES | EN". Solo aparece si el restaurante activó más de un idioma.
// Son enlaces normales (/demo y /demo/en), así cada idioma tiene su propia URL y se puede compartir.
export function LanguageSwitcher({ slug, locales, current, tone = "onBrand" }: Props) {
  const onBrand = tone === "onBrand";
  if (locales.length < 2) return null;

  return (
    <nav
      aria-label={MESSAGES[current].languageLabel}
      className={`flex rounded-full p-1 text-xs font-semibold ${onBrand ? "bg-on-brand/15" : "bg-ink/8"}`}
    >
      {locales.map((locale) => {
        const isActive = locale === current;
        return (
          <Link
            key={locale}
            href={menuPath(slug, locale)}
            hrefLang={locale}
            lang={locale}
            title={LOCALES[locale].name}
            aria-current={isActive ? "true" : undefined}
            className={`rounded-full px-3 py-1.5 transition-colors ${
              isActive
                ? onBrand
                  ? "bg-on-brand text-brand"
                  : "bg-brand text-on-brand"
                : onBrand
                  ? "text-on-brand/85"
                  : "text-ink/75"
            }`}
          >
            {LOCALES[locale].short}
          </Link>
        );
      })}
    </nav>
  );
}

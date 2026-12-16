import Link from "next/link";
import { LOCALES, MESSAGES, menuPath, type Locale } from "@/lib/i18n";

type Props = { slug: string; locales: Locale[]; current: Locale };

// Selector de idioma de la carta: "ES | EN". Solo aparece si el restaurante activó más de un idioma.
// Son enlaces normales (/demo y /demo/en), así cada idioma tiene su propia URL y se puede compartir.
export function LanguageSwitcher({ slug, locales, current }: Props) {
  if (locales.length < 2) return null;

  return (
    <nav
      aria-label={MESSAGES[current].languageLabel}
      className="flex rounded-full bg-on-brand/15 p-1 text-xs font-semibold"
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
              isActive ? "bg-on-brand text-brand" : "text-on-brand/85"
            }`}
          >
            {LOCALES[locale].short}
          </Link>
        );
      })}
    </nav>
  );
}
